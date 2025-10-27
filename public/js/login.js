// public/js/login.js
document.addEventListener('DOMContentLoaded', () => {
    // Check if token exists, if so, redirect immediately (already logged in)
    if (localStorage.getItem('token')) {
        window.location.href = 'quiz.html';
        return;
    }

    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const message = document.getElementById('message');
        message.textContent = ''; // Clear previous messages

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('token', data.token); // Store the JWT
                window.location.href = 'quiz.html'; // Redirect to the quiz page
            } else {
                message.textContent = data.msg || 'Login failed. Please check credentials.';
                message.className = 'error';
            }
        } catch (error) {
            message.textContent = 'A network error occurred. Server might be down.';
            message.className = 'error';
            console.error('Login error:', error);
        }
    });
});