// server/models/User.js
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    username: { 
        type: String, 
        required: true, 
        unique: true 
    },
    password: { 
        type: String, 
        required: true 
    },
    firstName: { // New Field
        type: String, 
        required: true
    },
    lastName: { // New Field
        type: String, 
        required: true
    },
    mobileNumber: { // New Field
        type: String, 
        required: true,
        match: [/^\d{10}$/, 'Please fill a valid 10-digit mobile number'] // Basic validation for India
    },
    email: { // New Field
        type: String, 
        required: true, 
        unique: true
    },
    gender: { // New Field
        type: String, 
        enum: ['Male', 'Female', 'Other'],
        required: true
    },
    // Past exam details will be handled by the User's score field for simplicity
    score: { 
        type: Number, 
        default: 0 
    },
    date: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('User', UserSchema);