// public/js/quiz.js

// State Variables
let questions = [];
let currentQuestionIndex = 0;
let userAnswers = [];
let timerInterval;
const TIME_LIMIT_SECONDS = 600; // 10 minutes (10 * 60)
let timeRemaining = TIME_LIMIT_SECONDS;
const token = localStorage.getItem('token');
let userProfile = {}; // To store user profile data

// DOM Elements
const quizContainer = document.getElementById('quiz-container');
const resultContainer = document.getElementById('result-container');
const questionIndexElement = document.getElementById('question-index');
const questionTextElement = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const nextButton = document.getElementById('next-btn');
const submitButton = document.getElementById('submit-btn');
const messageElement = document.getElementById('message');
const logoutButton = document.getElementById('logout-btn');
const timerElement = document.getElementById('timer');
const retryButton = document.getElementById('retry-btn'); // New element

// Profile DOM Elements
const displayName = document.getElementById('display-name');
const profileEmail = document.getElementById('profile-email');
const profileMobile = document.getElementById('profile-mobile');
const profileScore = document.getElementById('profile-score');


// --- Profile Fetch ---
async function fetchUserProfile() {
    if (!checkAuth()) return;
    try {
        const response = await fetch('/api/auth/me', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.status === 401) {
            handleLogout('Session expired. Please log in again.');
            return;
        }
        userProfile = await response.json();
        
        // Display user info on the quiz page
        displayName.textContent = `${userProfile.firstName} ${userProfile.lastName}`;
        profileEmail.textContent = userProfile.email;
        profileMobile.textContent = userProfile.mobileNumber;
        profileScore.textContent = userProfile.score; // Highest score
        
    } catch (error) {
        console.error('Error fetching user profile:', error);
    }
}

// --- Timer Functions ---
function startTimer() {
    clearInterval(timerInterval); 
    timeRemaining = TIME_LIMIT_SECONDS;
    updateTimerDisplay();

    timerInterval = setInterval(() => {
        timeRemaining--;
        updateTimerDisplay();

        if (timeRemaining <= 0) {
            clearInterval(timerInterval);
            submitQuiz(true); 
        }
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    timerElement.textContent = `Time Left: ${formattedTime}`;

    if (timeRemaining <= 60) {
        timerElement.style.color = '#ff0000';
    } else {
        timerElement.style.color = '#007bff'; // Reverting to blue from CSS
    }
}

// --- Initialization and Token Check ---
function checkAuth() {
    if (!token) {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

// --- Main Quiz Flow ---
async function fetchQuizQuestions() {
    if (!checkAuth()) return;

    try {
        const response = await fetch('/api/quiz/questions', {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.status === 401) {
            handleLogout('Session expired. Please log in again.');
            return;
        }

        if (!response.ok) {
            throw new Error('Failed to fetch questions.');
        }

        questions = await response.json();
        if (questions.length > 0) {
            startTimer();
            displayQuestion();
        } else {
            questionTextElement.textContent = 'No questions available.';
        }

    } catch (error) {
        messageElement.textContent = `Error: ${error.message}`;
        console.error('Quiz Error:', error);
    }
}

function displayQuestion() {
    const question = questions[currentQuestionIndex];
    questionIndexElement.textContent = `Question ${currentQuestionIndex + 1} of ${questions.length}`;
    questionTextElement.textContent = question.question;
    optionsContainer.innerHTML = '';
    nextButton.disabled = true;

    question.options.forEach(option => {
        const button = document.createElement('button');
        button.className = 'option-btn';
        button.textContent = option;
        button.onclick = () => selectOption(button, option, question._id);
        optionsContainer.appendChild(button);
    });

    const existingAnswer = userAnswers.find(a => a.id === question._id);
    if (existingAnswer) {
        document.querySelectorAll('.option-btn').forEach(btn => {
            if (btn.textContent === existingAnswer.selected) {
                btn.classList.add('selected');
            }
        });
        nextButton.disabled = false;
    }
    
    // Check if it's the last question to update the button display
    if (currentQuestionIndex === questions.length - 1) {
        nextButton.style.display = 'none';
        submitButton.style.display = 'block';
    } else {
        nextButton.style.display = 'block';
        submitButton.style.display = 'none';
    }
}

function selectOption(selectedButton, selectedOption, questionId) {
    document.querySelectorAll('.option-btn').forEach(btn => btn.classList.remove('selected'));
    
    selectedButton.classList.add('selected');
    nextButton.disabled = false;

    const existingIndex = userAnswers.findIndex(a => a.id === questionId);
    if (existingIndex > -1) {
        userAnswers[existingIndex].selected = selectedOption;
    } else {
        userAnswers.push({ id: questionId, selected: selectedOption });
    }
}

nextButton.onclick = () => {
    if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        displayQuestion();
    } 
};

// --- Submit Quiz ---
async function submitQuiz(timedOut = false) {
    clearInterval(timerInterval);
    submitButton.disabled = true;
    nextButton.disabled = true;
    
    messageElement.textContent = timedOut ? 'Time is up! Submitting answers...' : 'Submitting quiz...';
    messageElement.className = '';

    try {
        const response = await fetch('/api/quiz/submit', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ answers: userAnswers })
        });

        if (response.status === 401) {
            handleLogout('Session expired. Please log in.');
            return;
        }

        const data = await response.json();
        const score = data.score;
        const totalQuestions = data.totalQuestions;

        if (response.ok) {
            // Display Results
            quizContainer.style.display = 'none';
            resultContainer.style.display = 'block';
            timerElement.style.display = 'none'; 
            
            // Display username and score
            document.getElementById('final-score').innerHTML = 
                `<span class="icon user"></span> ${userProfile.username}'s Score: ${score} / ${totalQuestions}`;
            
            // Fetch updated profile to show new high score if applicable
            await fetchUserProfile();
            
            messageElement.textContent = timedOut ? 'Quiz submitted due to timeout.' : '';
            messageElement.className = timedOut ? 'error' : '';
        } else {
            messageElement.textContent = data.msg || 'Quiz submission failed.';
            messageElement.className = 'error';
        }

    } catch (error) {
        messageElement.textContent = 'A network error occurred during submission.';
        messageElement.className = 'error';
        console.error('Submission error:', error);
    } finally {
        submitButton.disabled = false;
        nextButton.disabled = false;
    }
}


// --- Retry Quiz Function ---
function retryQuiz() {
    // Reset state variables
    currentQuestionIndex = 0;
    userAnswers = [];
    questions = [];
    timeRemaining = TIME_LIMIT_SECONDS;

    // Reset DOM visibility
    resultContainer.style.display = 'none';
    quizContainer.style.display = 'block';
    timerElement.style.display = 'block';
    messageElement.textContent = '';
    
    // Fetch a new set of 10 random questions
    fetchQuizQuestions();
}


// --- Global Event Handlers ---
submitButton.onclick = () => submitQuiz(false);
retryButton.onclick = retryQuiz; // New event handler

function handleLogout(msg = 'Logging out...') {
    clearInterval(timerInterval); 
    localStorage.removeItem('token');
    messageElement.textContent = msg;
    messageElement.className = 'error';
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
}

logoutButton.onclick = () => handleLogout('Logging out...');

// Start the page by fetching profile and questions
fetchUserProfile();
fetchQuizQuestions();