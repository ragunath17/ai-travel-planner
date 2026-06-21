require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/trips', require('./routes/tripRoutes'));


app.get('/health', (req, res) => res.status(200).json({ status: 'active', network: 'stable' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Secure Trao API Server executing on port ${PORT}`));