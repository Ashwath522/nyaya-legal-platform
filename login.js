/* ════════════════════════════════════════
   NYAYA — LOGIN / REGISTER LOGIC
   Uses sessionStorage for auth state
════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  // ── Session Check for Navbar ──
  const sessionData = sessionStorage.getItem('nyaya_session');
  if (sessionData) {
    const session = JSON.parse(sessionData);
    if (session.isLoggedIn) {
      const loginLinks = document.querySelectorAll('#nav-links a[href="login.html"]');
      loginLinks.forEach(link => {
        const firstName = session.name.split(' ')[0];
        link.innerHTML = `<span class="gold">${firstName}</span> (Logout)`;
        link.href = "#"; 
        link.addEventListener('click', (e) => {
          e.preventDefault();
          sessionStorage.removeItem('nyaya_session');
          window.location.reload();
        });
      });
      
      // If already logged in, redirect away from login page content
      window.location.href = 'home.html';
      return;
    }
  }

  // ── Tab switching ──
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');

  tabLogin.addEventListener('click', () => {
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
    loginForm.classList.add('active');
    registerForm.classList.remove('active');
    clearErrors();
  });

  tabRegister.addEventListener('click', () => {
    tabRegister.classList.add('active');
    tabLogin.classList.remove('active');
    registerForm.classList.add('active');
    loginForm.classList.remove('active');
    clearErrors();
  });

  // ── Login form submit ──
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const errorEl = document.getElementById('login-error');

    // Validate
    if (!email || !password) {
      errorEl.textContent = 'Please fill in all fields.';
      return;
    }

    if (!isValidEmail(email)) {
      errorEl.textContent = 'Please enter a valid email address.';
      return;
    }

    // Connect to Backend API
    const btn = loginForm.querySelector('.btn-submit');
    btn.textContent = 'Logging in...';
    btn.disabled = true;

    try {
      const response = await fetch('http://localhost:8080/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      // Success — save session
      const sessionData = {
        userId: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
        isLoggedIn: true,
        isAnonymous: false,
        loginTime: new Date().toISOString()
      };
      
      saveSession(sessionData);

      showToast(`Welcome back, ${data.user.name}!`);
      
      // Lawyer check
      if (data.user.role === 'lawyer') {
        try {
          const profileCheck = await fetch(`http://localhost:8080/api/lawyer/check-profile/${data.user.id}`);
          const profileResult = await profileCheck.json();
          if (!profileResult.exists) {
            setTimeout(() => { window.location.href = 'portfolio_setup.html'; }, 1000);
            return;
          }
        } catch (e) { console.error("Profile check failed", e); }
      }

      setTimeout(() => {
        window.location.href = 'home.html';
      }, 1200);

    } catch (error) {
      errorEl.textContent = error.message === 'Failed to fetch' 
        ? 'Cannot connect to server. Is the Spring Boot backend running?' 
        : error.message;
    } finally {
      btn.textContent = 'Login';
      btn.disabled = false;
    }
  });

  // ── Register form submit ──
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const role = document.getElementById('reg-role').value;
    const errorEl = document.getElementById('register-error');

    // Validate
    if (!name || !email || !password) {
      errorEl.textContent = 'Please fill in all fields.';
      return;
    }

    if (!isValidEmail(email)) {
      errorEl.textContent = 'Please enter a valid email address.';
      return;
    }

    if (password.length < 6) {
      errorEl.textContent = 'Password must be at least 6 characters.';
      return;
    }

    // Connect to Backend API
    const btn = registerForm.querySelector('.btn-submit');
    btn.textContent = 'Creating Account...';
    btn.disabled = true;

    try {
      const response = await fetch('http://localhost:8080/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, password, role })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      // Auto login after registration
      const sessionData = {
        userId: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
        isLoggedIn: true,
        isAnonymous: false,
        loginTime: new Date().toISOString()
      };
      saveSession(sessionData);

      showToast(`Account created! Welcome, ${name}!`);
      
      // If lawyer, always send to portfolio setup on first register
      if (data.user.role === 'lawyer') {
        setTimeout(() => { window.location.href = 'portfolio_setup.html'; }, 1000);
        return;
      }

      setTimeout(() => {
        window.location.href = 'home.html';
      }, 1200);

    } catch (error) {
      errorEl.textContent = error.message === 'Failed to fetch' 
        ? 'Cannot connect to server. Is the Spring Boot backend running?' 
        : error.message;
    } finally {
      btn.textContent = 'Create Account';
      btn.disabled = false;
    }
  });

  // ── Anonymous access ──
  document.getElementById('btn-anonymous').addEventListener('click', () => {
    saveSession({
      name: 'Anonymous User',
      email: null,
      role: 'anonymous',
      isLoggedIn: true,
      isAnonymous: true,
      loginTime: new Date().toISOString()
    });

    showToast('Continuing anonymously. Your privacy is protected.');
    setTimeout(() => {
      window.location.href = 'home.html';
    }, 1000);
  });

  // ── Mobile hamburger ──
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  // ── Entrance animations ──
  if (typeof gsap !== 'undefined') {
    gsap.from('.branding-content', {
      opacity: 0, x: -40, duration: 0.8, ease: 'power2.out'
    });

    gsap.from('.form-container', {
      opacity: 0, x: 40, duration: 0.8, delay: 0.2, ease: 'power2.out'
    });
  }

});


/* ════════════════════════════════════════
   UTILITY FUNCTIONS
════════════════════════════════════════ */

function getSession() {
  const data = sessionStorage.getItem('nyaya_session');
  return data ? JSON.parse(data) : null;
}

function saveSession(sessionData) {
  sessionStorage.setItem('nyaya_session', JSON.stringify(sessionData));
}

function clearSession() {
  sessionStorage.removeItem('nyaya_session');
}

function getUsers() {
  const data = localStorage.getItem('nyaya_users');
  return data ? JSON.parse(data) : [];
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function clearErrors() {
  document.querySelectorAll('.form-error').forEach(el => el.textContent = '');
}

function showToast(message) {
  // Remove existing toast
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 2500);
}
