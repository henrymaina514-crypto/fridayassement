module.exports = (service, label) => ({
  async getAll(req, res) { res.json(await service.getAll()); },
  async getOne(req, res) {
    const item = await service.getOne(req.params.id);
    return item ? res.json(item) : res.status(404).json({ error: `${label} not found` });
  },
  async create(req, res) { res.status(201).json(await service.create(req.body)); },
  async update(req, res) {
    const item = await service.update(req.params.id, req.body);
    return item ? res.json(item) : res.status(404).json({ error: `${label} not found` });
  },
  async remove(req, res) {
    return await service.remove(req.params.id)
      ? res.json({ message: `${label} deleted` })
      : res.status(404).json({ error: `${label} not found` });
  }
});
