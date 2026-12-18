import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pgMem from 'pg-mem';
const { newDb } = pgMem;
import pool from '../config/database.js';
import app from '../index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schema = fs.readFileSync(path.join(__dirname, '../database/schema.sql'), 'utf8');

test('catalog API CRUD, validation and existing routes', async (t) => {
  let client;
  let emulatedPool;
  if (process.env.TEST_DATABASE_URL) {
    const { Client } = await import('pg');
    client = new Client({ connectionString: process.env.TEST_DATABASE_URL });
    await client.connect();
    await client.query('BEGIN');
    const schemaName = `test_${process.pid}_${Date.now()}`;
    await client.query(`CREATE SCHEMA ${schemaName}`);
    await client.query(`SET LOCAL search_path TO ${schemaName}`);
    await client.query(schema);
    // Keep the outer transaction usable after an expected constraint failure.
    pool.query = async (...args) => {
      await client.query('SAVEPOINT api_request');
      try {
        const result = await client.query(...args);
        await client.query('RELEASE SAVEPOINT api_request');
        return result;
      } catch (error) {
        await client.query('ROLLBACK TO SAVEPOINT api_request');
        await client.query('RELEASE SAVEPOINT api_request');
        throw error;
      }
    };
  } else {
    const db = newDb();
    db.public.none(schema);
    const { Pool } = db.adapters.createPg();
    emulatedPool = new Pool();
    pool.query = async (...args) => {
      try { return await emulatedPool.query(...args); }
      catch (error) {
        // pg-mem does not always attach PostgreSQL's SQLSTATE to FK errors.
        if (!error.code && /foreign key constraint/i.test(error.message)) error.code = '23503';
        throw error;
      }
    };
  }
  const server = await new Promise(resolve => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    if (client) { await client.query('ROLLBACK'); await client.end(); }
    if (emulatedPool) await emulatedPool.end();
    await pool.end();
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  let token = '';
  async function request(method, url, body, auth = false) {
    const headers = { 'content-type': 'application/json' };
    if (auth && token) headers.authorization = `Bearer ${token}`;
    const response = await fetch(base + url, {
      method,
      ...(body === undefined ? {} : { headers, body: JSON.stringify(body) }),
      ...(body === undefined && auth && token ? { headers } : {})
    });
    const result = { status: response.status, body: await response.json() };
    return result;
  }
  // Register and log in to obtain a bearer token for authenticated routes.
  const regBody = { name: 'Test User', email: 'test@example.com', password: 'password123' };
  const regResult = await request('POST', '/api/auth/register', regBody, false);
  token = regResult.body.token;
  async function expect(method, url, status, body) {
    const result = await request(method, url, body, true);
    assert.equal(result.status, status, `${method} ${url}: ${JSON.stringify(result.body)}`);
    return result.body;
  }
  const c1 = { name: 'Books', description: 'Printed' };
  const c2 = { name: 'Stationery', description: 'Paper' };
  const category = await expect('POST', '/api/categories', 201, c1);
  assert.equal(category.name, c1.name);
  assert.equal((await expect('GET', '/api/categories', 200)).length, 1);
  assert.equal((await expect('GET', `/api/categories/${category.id}`, 200)).name, c1.name);
  assert.equal((await expect('PUT', `/api/categories/${category.id}`, 200, c2)).name, c2.name);
  await expect('POST', '/api/categories', 409, c2);
  await expect('POST', '/api/categories', 400, { name: '' });
  await expect('GET', '/api/categories/0', 400);
  await expect('GET', '/api/categories/999999', 404);

  const p1 = { name: 'Notebook', description: 'Pages', price: 12.5, categoryId: category.id };
  const p2 = { name: 'Pen', description: '', price: 3.25, categoryId: category.id };
  await expect('POST', '/api/products', 400, { ...p1, price: -1 });
  await expect('POST', '/api/products', 400, { ...p1, price: 1.234 });
  await expect('POST', '/api/products', 409, { ...p1, categoryId: 999999 });
  const product = await expect('POST', '/api/products', 201, p1);
  assert.equal(product.categoryId, category.id);
  assert.equal(Number(product.price), p1.price);
  assert.equal((await expect('GET', '/api/products', 200)).length, 1);
  assert.equal((await expect('GET', `/api/products/${product.id}`, 200)).name, p1.name);
  assert.equal((await expect('PUT', `/api/products/${product.id}`, 200, p2)).name, p2.name);
  await expect('DELETE', `/api/categories/${category.id}`, 409);

  const r1 = { productId: product.id, author: 'Reader', rating: 5, comment: 'Great' };
  const r2 = { productId: product.id, author: 'Reviewer', rating: 4, comment: 'Good' };
  await expect('POST', '/api/reviews', 400, { ...r1, rating: 6 });
  await expect('POST', '/api/reviews', 409, { ...r1, productId: 999999 });
  const review = await expect('POST', '/api/reviews', 201, r1);
  assert.equal(review.productId, product.id);
  assert.equal((await expect('GET', '/api/reviews', 200)).length, 1);
  assert.equal((await expect('GET', `/api/reviews/${review.id}`, 200)).rating, 5);
  assert.equal((await expect('PUT', `/api/reviews/${review.id}`, 200, r2)).rating, 4);
  await expect('DELETE', `/api/products/${product.id}`, 409);
  await expect('DELETE', `/api/reviews/${review.id}`, 200);
  await expect('GET', `/api/reviews/${review.id}`, 404);
  await expect('DELETE', `/api/products/${product.id}`, 200);
  await expect('GET', `/api/products/${product.id}`, 404);
  await expect('DELETE', `/api/categories/${category.id}`, 200);
  await expect('GET', `/api/categories/${category.id}`, 404);
  await expect('PUT', '/api/products/999999', 404, p2);
  await expect('DELETE', '/api/reviews/999999', 404);
  assert.ok(Array.isArray(await expect('GET', '/api/users', 200)));
  assert.ok(Array.isArray(await expect('GET', '/api/events', 200)));
  assert.ok(Array.isArray(await expect('GET', '/api/tickets', 200)));
});
