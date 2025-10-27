// server/models/Quiz.js
const mongoose = require('mongoose');

const QuizSchema = new mongoose.Schema({
    question: { type: String, required: true },
    options: { type: [String], required: true },
    answer: { type: String, required: true }
});

const Quiz = mongoose.model('Quiz', QuizSchema);

// === Initial Quiz Data (20 Questions) ===
const initialQuestions = [
    {
        question: "What is the purpose of 'use strict' in JavaScript?",
        options: ["Enables debugging mode.", "Enforces stricter parsing and error handling.", "Prevents variable hoisting.", "Converts code to TypeScript."],
        answer: "Enforces stricter parsing and error handling."
    },
    {
        question: "Which of the following is NOT a JavaScript data type?",
        options: ["Symbol", "Undefined", "Float", "BigInt"],
        answer: "Float"
    },
    {
        question: "Which array method is used to iterate over elements and return a new array?",
        options: ["forEach()", "map()", "filter()", "reduce()"],
        answer: "map()"
    },
    {
        question: "What does the 'await' keyword do in an async function?",
        options: ["It pauses the function execution until the Promise resolves.", "It forces the function to execute synchronously.", "It defines a Promise.", "It handles errors from the Promise."],
        answer: "It pauses the function execution until the Promise resolves."
    },
    {
        question: "In Node.js, which module is primarily used for handling file operations?",
        options: ["http", "path", "fs", "os"],
        answer: "fs"
    },
    {
        question: "Which ES6 feature is used to simplify the creation of asynchronous code?",
        options: ["Generators", "Promises", "Async/Await", "Decorators"],
        answer: "Async/Await"
    },
    {
        question: "What is the correct syntax for a JavaScript anonymous function?",
        options: ["function() {}", "const func = => {}", "() => {}", "const func = function() {}"],
        answer: "const func = function() {}"
    },
    {
        question: "How do you access the query parameters in a URL using Express.js?",
        options: ["req.body", "req.params", "req.query", "req.headers"],
        answer: "req.query"
    },
    {
        question: "Which command installs all Node.js dependencies listed in package.json?",
        options: ["npm start", "npm build", "npm install", "npm run dev"],
        answer: "npm install"
    },
    {
        question: "What is 'hoisting' in JavaScript?",
        options: ["A way to call remote services.", "Moving variable and function declarations to the top of their scope.", "A browser feature for faster loading.", "An asynchronous operation."],
        answer: "Moving variable and function declarations to the top of their scope."
    },
    {
        question: "What is the purpose of a Promise in JavaScript?",
        options: ["To handle synchronous errors.", "To represent the eventual completion (or failure) of an asynchronous operation.", "To manage browser history.", "To define object structures."],
        answer: "To represent the eventual completion (or failure) of an asynchronous operation."
    },
    {
        question: "Which HTTP method is used to update data on the server?",
        options: ["GET", "POST", "PUT", "DELETE"],
        answer: "PUT"
    },
    {
        question: "In MongoDB, what is the equivalent of a SQL 'table'?",
        options: ["Document", "Field", "Schema", "Collection"],
        answer: "Collection"
    },
    {
        question: "What does JWT stand for?",
        options: ["JavaScript Web Tool", "Json Web Token", "Java Workflow Tracker", "JSON Web Type"],
        answer: "Json Web Token"
    },
    {
        question: "Which array method checks if at least one element satisfies a condition?",
        options: ["every()", "some()", "includes()", "find()"],
        answer: "some()"
    },
    {
        question: "How do you define a constant variable in modern JavaScript?",
        options: ["var myVar = 10;", "let myVar = 10;", "const myVar = 10;", "constant myVar = 10;"],
        answer: "const myVar = 10;"
    },
    {
        question: "Which Express.js function is used to define middleware?",
        options: ["app.start()", "app.use()", "app.set()", "app.get()"],
        answer: "app.use()"
    },
    {
        question: "The spread operator (...) can be used to easily merge two or more:",
        options: ["Numbers", "Booleans", "Arrays or Objects", "Strings"],
        answer: "Arrays or Objects"
    },
    {
        question: "What is a closure in JavaScript?",
        options: ["A built-in function to close resources.", "A function bundled together with its lexical environment.", "An external library for closing windows.", "A way to hide variables."],
        answer: "A function bundled together with its lexical environment."
    },
    {
        question: "What is the primary benefit of using Mongoose in a Node.js/MongoDB application?",
        options: ["It accelerates network speed.", "It provides Object Data Modeling (ODM) and schema validation.", "It manages front-end routing.", "It handles password hashing."],
        answer: "It provides Object Data Modeling (ODM) and schema validation."
    }
];

// Helper function to seed the database (Call this only once)
async function seedQuizData() {
    try {
        // Delete old questions before inserting the new 20
        await Quiz.deleteMany({});
        
        await Quiz.insertMany(initialQuestions);
        console.log(`Quiz data seeded successfully! (${initialQuestions.length} questions added)`);
        
    } catch (err) {
        console.error('Error seeding data:', err);
    }
}

// NOTE: This line MUST be run ONCE to insert the 20 questions.
 seedQuizData(); 

module.exports = Quiz;