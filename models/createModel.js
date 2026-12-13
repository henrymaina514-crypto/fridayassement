const db = require('../config/database');

// Only fixed, application-defined table and column names are passed here.
module.exports = (table, columns) => {
  const fields = Object.keys(columns);
  const dbColumns = Object.values(columns);
  const selection = ['id', ...fields.map(field => `${columns[field]} AS "${field}"`)].join(', ');
  return {
    async getAll() {
      const { rows } = await db.query(`SELECT ${selection} FROM ${table} ORDER BY id`);
      return rows;
    },
    async getOne(id) {
      const { rows } = await db.query(`SELECT ${selection} FROM ${table} WHERE id = $1`, [id]);
      return rows[0] || null;
    },
    async create(data) {
      const placeholders = fields.map((_, i) => `$${i + 1}`).join(', ');
      const { rows } = await db.query(
        `INSERT INTO ${table} (${dbColumns.join(', ')}) VALUES (${placeholders}) RETURNING ${selection}`,
        fields.map(field => data[field])
      );
      return rows[0];
    },
    async update(id, data) {
      const assignments = dbColumns.map((column, i) => `${column} = $${i + 1}`).join(', ');
      const { rows } = await db.query(
        `UPDATE ${table} SET ${assignments} WHERE id = $${fields.length + 1} RETURNING ${selection}`,
        [...fields.map(field => data[field]), id]
      );
      return rows[0] || null;
    },
    async remove(id) {
      const { rowCount } = await db.query(`DELETE FROM ${table} WHERE id = $1`, [id]);
      return rowCount > 0;
    }
  };
};
