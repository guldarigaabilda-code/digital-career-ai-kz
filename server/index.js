require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const aiRoutes = require('./routes/ai');
const newsRoutes = require('./routes/news');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, '../public')));

// API routes
app.use('/api/ai', aiRoutes);
app.use('/api/news', newsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    mode: process.env.OPENAI_API_KEY ? 'real-ai' : 'demo',
    timestamp: new Date().toISOString()
  });
});

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`DIGITAL CAREER AI running on http://0.0.0.0:${PORT}`);
  console.log(`AI Mode: ${process.env.OPENAI_API_KEY ? 'REAL AI' : 'DEMO (knowledge base)'}`);
});
