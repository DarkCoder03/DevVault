// DevVault is a secure, local-first GitHub repository and code snippet manager.

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Terminal Typing Effect ---
    const terminalContainer = document.getElementById('terminal-logs');

    if (terminalContainer) {
        const logs = [
            { text: "$ initializing devvault core ... ", status: "v2.4.1", color: "text-emerald-400" },
            { text: "$ connecting to database ... ", status: "OK", color: "text-emerald-400" },
            { text: "$ loading github discovery engine ... ", status: "OK", color: "text-emerald-400" },
            { text: "$ encrypting snippet vault at rest ... ", status: "OK", color: "text-emerald-400" },
            { text: "$ access level: ", status: "LOCKED", color: "text-blue-400 font-bold" },
            { text: "$ awaiting credentials ", status: "", color: "" }
        ];

        let logIndex = 0;
        let charIndex = 0;
        let currentLineDiv = null;

        function typeWriter() {
            if (logIndex >= logs.length) {
                const cursor = document.createElement('span');
                cursor.className = 'terminal-cursor';
                currentLineDiv.appendChild(cursor);
                return;
            }

            const currentLog = logs[logIndex];

            if (charIndex === 0) {
                currentLineDiv = document.createElement('div');
                currentLineDiv.className = 'mb-1';
                terminalContainer.appendChild(currentLineDiv);
            }

            if (charIndex < currentLog.text.length) {
                currentLineDiv.textContent = currentLog.text.substring(0, charIndex + 1);
                charIndex++;
                setTimeout(typeWriter, 30);
            } else {
                if (currentLog.status) {
                    const statusSpan = document.createElement('span');
                    statusSpan.className = currentLog.color;
                    statusSpan.textContent = currentLog.status;
                    currentLineDiv.appendChild(statusSpan);
                }

                logIndex++;
                charIndex = 0;
                setTimeout(typeWriter, 300);
            }
        }

        setTimeout(typeWriter, 500);
    }

    // --- 2. Show/Hide Password Toggle ---
    const togglePasswordBtn = document.getElementById('toggle-password');
    const passwordInput = document.getElementById('password');

    if (togglePasswordBtn) {
        togglePasswordBtn.addEventListener('click', () => {
            const isPassword = passwordInput.getAttribute('type') === 'password';
            passwordInput.setAttribute('type', isPassword ? 'text' : 'password');
            togglePasswordBtn.textContent = isPassword ? 'HIDE' : 'SHOW';
        });
    }

    // --- 3. Temp Database & Authentication Logic ---
    const tempUsersDB = [
        { email: "test123@gmail.com", password: "12345", role: "admin" }
    ];

    const authForm = document.getElementById('auth-form');
    const statusMsg = document.getElementById('status-message');

    if (authForm) {
        authForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const email = document.getElementById('email').value;
            const password = passwordInput.value;
            const submitBtn = document.getElementById('submit-btn');
            const isLogin = submitBtn.textContent.trim() === 'Log in';

            const originalBtnText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="ph ph-spinner animate-spin text-xl text-black"></i>';

            setTimeout(() => {
                statusMsg.classList.remove('hidden');

                if (isLogin) {
                    const userExists = tempUsersDB.find(u => u.email === email && u.password === password);

                    if (userExists) {
                        statusMsg.textContent = 'Access Granted. Entering Dashboard...';
                        statusMsg.className = 'block mb-4 p-3 bg-emerald-500 text-black rounded-lg text-sm text-center font-bold';

                        setTimeout(() => {
                            window.location.href = 'dashboard.html';
                        }, 800);
                    } else {
                        statusMsg.textContent = 'Invalid Credentials';
                        statusMsg.className = 'block mb-4 p-3 bg-red-950/50 border border-red-900/50 text-red-400 rounded-lg text-sm text-center';
                    }
                } else {
                    const confirmPass = document.getElementById('confirm-password').value;
                    if (password !== confirmPass) {
                        statusMsg.textContent = 'Passwords do not match.';
                        statusMsg.className = 'block mb-4 p-3 bg-red-950/50 border border-red-900/50 text-red-400 rounded-lg text-sm text-center';
                    } else {
                        tempUsersDB.push({ email: email, password: password, role: "user" });
                        statusMsg.textContent = 'Account created! You may now log in.';
                        statusMsg.className = 'block mb-4 p-3 bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 rounded-lg text-sm text-center font-bold';
                    }
                }

                submitBtn.innerHTML = originalBtnText;
            }, 800);
        });
    }
});