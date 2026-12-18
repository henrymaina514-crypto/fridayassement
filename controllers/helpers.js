export const isValidId = value => /^\d+$/.test(value) && Number(value) > 0;
export const nextId = items => items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
export const sendNotFound = (res, kind) => res.status(404).json({ error: `${kind} not found` });
