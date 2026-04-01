const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const name     = document.getElementById('regName').value.trim();
    const email    = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirm  = document.getElementById('regConfirm').value;
    const error    = document.getElementById('regError');

    if (password !== confirm) { error.textContent = 'Passwords do not match.'; return; }
    if (password.length < 6)  { error.textContent = 'Password must be at least 6 characters.'; return; }

    const users = JSON.parse(localStorage.getItem('sf_users') || '[]');
    if (users.find(u => u.email === email)) { error.textContent = 'Email already registered.'; return; }

    users.push({ name, email, password });
    localStorage.setItem('sf_users', JSON.stringify(users));
    alert('Registration successful! Please login.');
    window.location.href = 'login.html';
  });
}

const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const email    = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const error    = document.getElementById('loginError');

    const users = JSON.parse(localStorage.getItem('sf_users') || '[]');
    const user  = users.find(u => u.email === email && u.password === password);
    if (!user) { error.textContent = 'Invalid email or password.'; return; }

    localStorage.setItem('sf_currentUser', JSON.stringify(user));
    window.location.href = 'dashboard.html';
  });
}