// server/routes/auth.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth'); // Import auth middleware to get user data

// --- POST /api/auth/register (Public) ---
router.post('/register', async (req, res) => {
    // Destructure all new fields
    const { username, password, firstName, lastName, mobileNumber, email, gender } = req.body;
    try {
        let user = await User.findOne({ $or: [{ username }, { email }] });
        if (user) return res.status(400).json({ msg: 'User or Email already exists' });

        // Hash Password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        user = new User({ 
            username, 
            password: hashedPassword,
            firstName, 
            lastName, 
            mobileNumber, 
            email, 
            gender // Save all new fields
        });
        await user.save();
        
        // Generate JWT Token
        const payload = { user: { id: user.id } };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' }, (err, token) => {
            if (err) throw err;
            res.json({ token }); 
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// --- POST /api/auth/login (Public) ---
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        // Log in can be with username OR email for flexibility
        let user = await User.findOne({ $or: [{ username: username }, { email: username }] }); 
        if (!user) return res.status(400).json({ msg: 'Invalid credentials' });

        // Compare Hashed Password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

        // Generate JWT Token
        const payload = { user: { id: user.id } };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' }, (err, token) => {
            if (err) throw err;
            res.json({ token });
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// --- GET /api/auth/me (Protected - New route to fetch user profile) ---
router.get('/me', auth, async (req, res) => {
    try {
        // Select all user data EXCEPT the password
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error fetching user profile');
    }
});

module.exports = router;