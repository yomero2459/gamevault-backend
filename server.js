require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ─── Conectar a MongoDB Atlas ───
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB conectado'))
  .catch(err => console.error('❌ Error de conexión:', err));

// ─── Schema del juego ───
const GameSchema = new mongoose.Schema({
  title:     { type: String, required: true },
  platform:  { type: String, enum: ['ps5','xbox','switch','pc'] },
  genre:     String,
  price:     Number,
  salePrice: Number,
  rating:    Number,
  desc:      String,
}, { timestamps: true });

const Game = mongoose.model('Game', GameSchema);

// ─── RUTAS CRUD ───

// Obtener todos (con filtros opcionales)
app.get('/api/games', async (req, res) => {
  try {
    const { platform, search } = req.query;
    const filter = {};
    if (platform) filter.platform = platform;
    if (search)   filter.title = { $regex: search, $options: 'i' };
    const games = await Game.find(filter).sort({ createdAt: -1 });
    res.json(games);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Insertar uno
app.post('/api/games', async (req, res) => {
  try {
    const game = await Game.create(req.body);
    res.status(201).json(game);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Actualizar
app.put('/api/games/:id', async (req, res) => {
  try {
    const game = await Game.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(game);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Eliminar
app.delete('/api/games/:id', async (req, res) => {
  try {
    await Game.findByIdAndDelete(req.params.id);
    res.json({ deleted: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Health check
app.get('/', (req, res) => res.json({ status: 'ok', msg: 'GameVault API corriendo 🎮' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Servidor en puerto ${PORT}`));
