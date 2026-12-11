const express = require('express');
const cors = require('cors');
const usersRouter = require('./routes/usersRoute');
const eventsRouter = require('./routes/eventsRoute');
const ticketsRouter = require('./routes/ticketsRoute');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use('/api/users', usersRouter);
app.use('/api/events', eventsRouter);
app.use('/api/tickets', ticketsRouter);
app.get('/', (req, res) => res.json({ message: 'Event Ticketing System API' }));
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
