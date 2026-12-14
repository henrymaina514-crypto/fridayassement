const express = require('express');
const cors = require('cors');
const usersRouter = require('./routes/usersRoute');
const eventsRouter = require('./routes/eventsRoute');
const ticketsRouter = require('./routes/ticketsRoute');
const catalogRouter = require('./routes/catalogRoutes');
const authRouter = require('./routes/authRoute');
const authenticate = require('./middleware/authenticate');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRouter);
app.use('/api', authenticate);
app.use('/api/users', usersRouter);
app.use('/api/events', eventsRouter);
app.use('/api/tickets', ticketsRouter);
app.use('/api', catalogRouter);
app.get('/', (req, res) => res.json({ message: 'Event Ticketing System API' }));
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON' });
  if (err.status === 400) return res.status(400).json({ error: err.message });
  if (err.status === 503) return res.status(503).json({ error: err.message });
  if (err.code === '23505') return res.status(409).json({ error: 'A record with that unique value already exists' });
  if (err.code === '23503' || err.code === '23001') return res.status(409).json({ error: 'Related record does not exist or is still in use' });
  if (err.code === '23514' || err.code === '23502') return res.status(400).json({ error: 'Record violates a database constraint' });
  console.error(err);
  return res.status(500).json({ error: 'Internal server error' });
});

if (require.main === module) app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
module.exports = app;
