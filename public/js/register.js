// public/js/register.js
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('registerForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Get all fields
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const firstName = document.getElementById('firstName').value;
        const lastName = document.getElementById('lastName').value;
        const mobileNumber = document.getElementById('mobileNumber').value;
        const email = document.getElementById('email').value;
        const gender = document.getElementById('gender').value;

        const message = document.getElementById('message');
        message.textContent = ''; 
        message.className = '';

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // Send all fields to the back-end
                body: JSON.stringify({ 
                    username, 
                    password,
                    firstName, 
                    lastName, 
                    mobileNumber, 
                    email, 
                    gender
                })
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('token', data.token);
                message.textContent = 'Registration successful! Redirecting...';
                message.className = 'success';
                setTimeout(() => {
                    window.location.href = 'quiz.html';
                }, 1000);
            } else {
                message.textContent = data.msg || 'Registration failed. Check your inputs.';
                message.className = 'error';
            }
        } catch (error) {
            message.textContent = 'A network error occurred. Server might be down.';
            message.className = 'error';
            console.error('Registration error:', error);
        }
    });
});