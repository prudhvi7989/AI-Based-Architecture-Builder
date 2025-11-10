const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { sequelize } = require('./models');
const authRoutes = require('./routes/auth');
const builderRoutes = require('./routes/builder');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// quick health
app.get('/', (req, res) => res.send('AI Architecture Builder - Backend'));

// routes
app.use('/api/auth', authRoutes);
app.use('/api/builder', builderRoutes);

// serve frontend in production (optional)
if (process.env.SERVE_FRONTEND === 'true') {
  app.use(express.static(path.join(__dirname, '../../frontend/dist')));
  app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../../frontend/dist/index.html')));
}

const PORT = process.env.PORT || 4000;
(async () => {
  try {
    await sequelize.sync({ alter: true });
    app.listen(PORT, () => console.log('Server listening on', PORT));
  } catch (err) {
    console.error('DB error', err);
  }
})();
