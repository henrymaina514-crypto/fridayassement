exports.isValidId = value => /^\d+$/.test(value) && Number(value) > 0;
exports.nextId = items => items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
exports.sendNotFound = (res, kind) => res.status(404).json({ error: `${kind} not found` });
