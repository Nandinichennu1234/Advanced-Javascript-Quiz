// server/server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose'); // FIX: Removed the duplicate 'require'
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000; // Use port 3000 as defined in .env

// Middleware
app.use(express.json()); // Body parser for JSON data

// DB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected successfully!'))
  .catch(err => console.error('MongoDB connection error:', err));

// Import Routes
const authRoutes = require('./routes/auth');
const quizRoutes = require('./routes/quiz');

// Use Routes - API endpoints start with /api
app.use('/api/auth', authRoutes);
app.use('/api/quiz', quizRoutes);

// Serve Static Files (The Front-end: HTML, CSS, JS)
// This line correctly serves your entire 'public' directory
app.use(express.static(path.join(__dirname, '..', 'public')));

// Fallback/Catch-all Route (Optional, but safe when using static files)
// We are removing the problematic 'app.get(*)' and relying on the static middleware.
// The line below ensures that if the user hits the root URL, it serves index.html.
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});


// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});