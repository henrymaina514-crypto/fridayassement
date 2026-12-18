import data from '../data.js';
import { isValidId, nextId, sendNotFound } from './helpers.js';

function validate(body) {
  if (!body || typeof body.name !== 'string' || !body.name.trim() || typeof body.email !== 'string' || !body.email.trim()) return 'name and email are required';
  if (!/^\S+@\S+\.\S+$/.test(body.email.trim())) return 'email must be valid';
  return null;
}

export const getAll = (req, res) => res.json(data.users);
export const getOne = (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ error: 'id must be a positive integer' });
  const item = data.users.find(x => x.id === Number(req.params.id));
  return item ? res.json(item) : sendNotFound(res, 'User');
};
export const create = (req, res) => {
  const error = validate(req.body);
  if (error) return res.status(400).json({ error });
  const item = {
    id: nextId(data.users),
    name: req.body.name.trim(),
    email: req.body.email.trim()
  };
  data.users.push(item);
  return res.status(201).json(item);
};
export const update = (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ error: 'id must be a positive integer' });
  const item = data.users.find(x => x.id === Number(req.params.id));
  if (!item) return sendNotFound(res, 'User');
  const error = validate(req.body);
  if (error) return res.status(400).json({ error });
  Object.assign(item, { name: req.body.name.trim(), email: req.body.email.trim() });
  return res.json(item);
};
export const remove = (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ error: 'id must be a positive integer' });
  const index = data.users.findIndex(x => x.id === Number(req.params.id));
  if (index < 0) return sendNotFound(res, 'User');
  data.users.splice(index, 1);
  return res.json({ message: 'User deleted' });
};
