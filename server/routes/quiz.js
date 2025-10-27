// server/routes/quiz.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Quiz = require('../models/Quiz');
const User = require('../models/User');

// --- GET /api/quiz/questions (Protected) ---
// Fetches 10 random quiz questions (without the correct answer)
router.get('/questions', auth, async (req, res) => {
    try {
        // Use MongoDB's $sample to get a random set of 10 questions
        const questions = await Quiz.aggregate([
            { $sample: { size: 10 } }, // Selects 10 random documents
            { $project: { answer: 0 } } // Excludes the 'answer' field
        ]);
        
        res.json(questions);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error fetching questions');
    }
});

// --- POST /api/quiz/submit (Protected) ---
// Calculates score and updates user record (Uses the length of the submitted answers)
router.post('/submit', auth, async (req, res) => {
    const { answers } = req.body; 
    let score = 0;

    try {
        const questions = await Quiz.find(); // Fetch ALL questions including answers for comparison
        
        // Calculate the score
        answers.forEach(submittedAnswer => {
            const question = questions.find(q => q._id.toString() === submittedAnswer.id);
            if (question && question.answer === submittedAnswer.selected) {
                score += 1; // 1 point per correct answer
            }
        });

        // Update the user's highest score
        const user = await User.findById(req.user.id);
        if (user) {
            user.score = Math.max(user.score, score); // Keep the highest score
            await user.save();
        }

        // Return score out of the number of questions attempted (10)
        res.json({ score, totalQuestions: answers.length }); 

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error submitting quiz');
    }
});

module.exports = router;