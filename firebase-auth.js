// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-app.js";
import { getAuth, signInWithPopup, GithubAuthProvider } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-auth.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyBghh_432SY7YHcAy0D8p_9q9ZXmmKzUiw",
    authDomain: "devvault001.firebaseapp.com",
    projectId: "devvault001",
    storageBucket: "devvault001.firebasestorage.app",
    messagingSenderId: "517606315366",
    appId: "1:517606315366:web:42ef09386abdeb713fa4a7"
};

// Initialize Firebase & Auth
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GithubAuthProvider();

// Request extra GitHub scopes
provider.addScope('repo');

document.addEventListener('DOMContentLoaded', () => {
    const loginBtn = document.getElementById('github-login-btn');
    const statusMsg = document.getElementById('auth-status');

    if (loginBtn) {
        loginBtn.addEventListener('click', async () => {
            const originalText = loginBtn.innerHTML;
            loginBtn.innerHTML = '<i class="ph ph-spinner animate-spin text-2xl"></i> <span class="font-bold text-base">Authenticating...</span>';

            try {
                // Trigger Firebase GitHub Login Popup
                const result = await signInWithPopup(auth, provider);

                // Get the GitHub Access Token
                const credential = GithubAuthProvider.credentialFromResult(result);
                const token = credential.accessToken;
                const user = result.user;

                // Save token to localStorage for the Dashboard to use
                localStorage.setItem('devvault_github_token', token);
                localStorage.setItem('devvault_user_name', user.displayName || user.email);
                localStorage.setItem('devvault_user_avatar', user.photoURL);

                // Success UI
                statusMsg.classList.remove('hidden');
                statusMsg.textContent = `Welcome, ${user.displayName || 'Developer'}! Entering Vault...`;
                statusMsg.className = 'block mb-6 p-4 bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 rounded-lg text-sm text-center font-bold';

                loginBtn.innerHTML = '<i class="ph-fill ph-check-circle text-2xl text-emerald-500"></i> <span class="font-bold text-base text-emerald-500">Authenticated</span>';

                // Redirect to dashboard
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);

            } catch (error) {
                console.error("Authentication Error:", error);
                statusMsg.classList.remove('hidden');
                statusMsg.textContent = `Login Failed: ${error.message}`;
                statusMsg.className = 'block mb-6 p-4 bg-red-950/50 border border-red-900/50 text-red-400 rounded-lg text-sm text-center';
                loginBtn.innerHTML = originalText;
            }
        });
    }
});