import data from '../data.js';
import { isValidId, nextId, sendNotFound } from './helpers.js';

function validate(body) {
  if (!body || !Number.isInteger(body.userId) || !Number.isInteger(body.eventId) || !Number.isInteger(body.quantity) || body.quantity < 1) return 'userId, eventId, and a positive integer quantity are required';
  if (!['booked', 'cancelled'].includes(body.status)) return "status must be 'booked' or 'cancelled'";
  if (!data.users.some(u => u.id === body.userId)) return 'userId does not exist';
  if (!data.events.some(e => e.id === body.eventId)) return 'eventId does not exist';
  return null;
}
function capacityError(ticket, replacingId) {
  if (ticket.status !== 'booked') return null;
  const event = data.events.find(e => e.id === ticket.eventId);
  const alreadyBooked = data.tickets.filter(t => t.eventId === ticket.eventId && t.status === 'booked' && t.id !== replacingId).reduce((n, t) => n + t.quantity, 0);
  return alreadyBooked + ticket.quantity > event.capacity ? 'booking exceeds event capacity' : null;
}

export const getAll = (req, res) => res.json(data.tickets);
export const getOne = (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ error: 'id must be a positive integer' });
  const item = data.tickets.find(x => x.id === Number(req.params.id));
  return item ? res.json(item) : sendNotFound(res, 'Ticket');
};
export const create = (req, res) => {
  const error = validate(req.body);
  if (error) return res.status(400).json({ error });
  const item = {
    id: nextId(data.tickets),
    userId: req.body.userId,
    eventId: req.body.eventId,
    quantity: req.body.quantity,
    status: req.body.status
  };
  const full = capacityError(item);
  if (full) return res.status(400).json({ error: full });
  data.tickets.push(item);
  return res.status(201).json(item);
};
export const update = (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ error: 'id must be a positive integer' });
  const item = data.tickets.find(x => x.id === Number(req.params.id));
  if (!item) return sendNotFound(res, 'Ticket');
  const error = validate(req.body);
  if (error) return res.status(400).json({ error });
  const updated = {
    id: item.id,
    userId: req.body.userId,
    eventId: req.body.eventId,
    quantity: req.body.quantity,
    status: req.body.status
  };
  const full = capacityError(updated, item.id);
  if (full) return res.status(400).json({ error: full });
  Object.assign(item, updated);
  return res.json(item);
};
export const remove = (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ error: 'id must be a positive integer' });
  const index = data.tickets.findIndex(x => x.id === Number(req.params.id));
  if (index < 0) return sendNotFound(res, 'Ticket');
  data.tickets.splice(index, 1);
  return res.json({ message: 'Ticket deleted' });
};
