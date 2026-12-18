import data from '../data.js';
import { isValidId, nextId, sendNotFound } from './helpers.js';

function validate(body) {
  const fields = ['title', 'venue', 'date'];
  if (!body || fields.some(k => typeof body[k] !== 'string' || !body[k].trim())) return 'title, venue, and date are required';
  if (!Number.isFinite(body.price) || body.price < 0) return 'price must be a non-negative number';
  if (!Number.isInteger(body.capacity) || body.capacity < 0) return 'capacity must be a non-negative integer';
  return null;
}

export const getAll = (req, res) => res.json(data.events);
export const getOne = (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ error: 'id must be a positive integer' });
  const item = data.events.find(x => x.id === Number(req.params.id));
  return item ? res.json(item) : sendNotFound(res, 'Event');
};
export const create = (req, res) => {
  const error = validate(req.body);
  if (error) return res.status(400).json({ error });
  const item = {
    id: nextId(data.events),
    title: req.body.title.trim(),
    venue: req.body.venue.trim(),
    date: req.body.date.trim(),
    price: req.body.price,
    capacity: req.body.capacity
  };
  data.events.push(item);
  return res.status(201).json(item);
};
export const update = (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ error: 'id must be a positive integer' });
  const item = data.events.find(x => x.id === Number(req.params.id));
  if (!item) return sendNotFound(res, 'Event');
  const error = validate(req.body);
  if (error) return res.status(400).json({ error });
  const booked = data.tickets.filter(t => t.eventId === item.id && t.status === 'booked').reduce((n, t) => n + t.quantity, 0);
  if (req.body.capacity < booked) return res.status(400).json({ error: `capacity cannot be less than ${booked} already-booked tickets` });
  Object.assign(item, {
    title: req.body.title.trim(),
    venue: req.body.venue.trim(),
    date: req.body.date.trim(),
    price: req.body.price,
    capacity: req.body.capacity
  });
  return res.json(item);
};
export const remove = (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ error: 'id must be a positive integer' });
  const index = data.events.findIndex(x => x.id === Number(req.params.id));
  if (index < 0) return sendNotFound(res, 'Event');
  data.events.splice(index, 1);
  return res.json({ message: 'Event deleted' });
};
