// server/middleware/auth.js
const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
    // Get token from header
    const token = req.header('Authorization');

    // Check if not token (if no Authorization header or token missing)
    if (!token) {
        return res.status(401).json({ msg: 'No token, authorization denied' });
    }
    
    // Extract the token part, ignoring "Bearer "
    const tokenParts = token.split(' ');
    const jwtToken = tokenParts[1];

    if (!jwtToken) {
        return res.status(401).json({ msg: 'Token format invalid' });
    }

    try {
        // Verify token
        const decoded = jwt.verify(jwtToken, process.env.JWT_SECRET);
        
        // Add user payload to the request object
        req.user = decoded.user; 
        next(); // Move to the next middleware/route handler
    } catch (err) {
        res.status(401).json({ msg: 'Token is not valid' });
    }
};