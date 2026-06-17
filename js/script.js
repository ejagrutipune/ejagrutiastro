// Store authorized users list
let authorizedUsers = {};

function renderOAuthDebugInfo() {
    // Google OAuth debug/info removed — no-op to avoid exposing client IDs.
    const debugEl = document.getElementById('oauthDebug');
    if (debugEl) {
        debugEl.innerHTML = '';
    }
}

// Handle Google Sign-In callback response
function handleCredentialResponse(response) {
    console.log('Google Sign-In response received');
    
    if (response.credential) {
        // Decode the JWT token to get user info
        const base64Url = response.credential.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        
        const userInfo = JSON.parse(jsonPayload);
        console.log('User email:', userInfo.email);
        
        // Verify the email against userslist.json
        verifyUserEmail(userInfo.email);
    }
}

// Fetch and verify user email from userslist.json
function verifyUserEmail(userEmail) {
    console.log('Verifying email: ' + userEmail);
    
    // Fetch the users list
    fetch('resources/userslist.json')
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to fetch users list');
            }
            return response.json();
        })
        .then(data => {
            authorizedUsers = data;
            console.log('Users list loaded:', Object.values(authorizedUsers));
            
            // Check if the email exists in the authorized users
            const isAuthorized = Object.values(authorizedUsers).includes(userEmail);
            
            if (isAuthorized) {
                console.log('User authorized! Redirecting to homepage...');
                // Store user email in session storage
                sessionStorage.setItem('userEmail', userEmail);
                sessionStorage.setItem('userName', Object.keys(authorizedUsers).find(key => authorizedUsers[key] === userEmail));
                
                // Redirect to homepage
                window.location.href = 'homepage.html';
            } else {
                console.log('User not authorized! Redirecting to error page...');
                // Store email in session storage for error page
                sessionStorage.setItem('attemptedEmail', userEmail);
                
                // Redirect to error page
                window.location.href = 'error.html';
            }
        })
        .catch(error => {
            console.error('Error verifying user:', error);
            alert('An error occurred while verifying your credentials. Please try again.');
        });
}

// Log when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('Welcome to Ejagruti!');
    // OAuth debug/info is disabled.
    
    // No-op for global onload; keep existing behavior minimal.
});
