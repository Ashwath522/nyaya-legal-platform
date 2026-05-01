/* ════════════════════════════════════════
   NYAYA — PORTFOLIO SETUP LOGIC
   Animations: GSAP
   ════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

    const jailOverlay = document.getElementById('jail-overlay');
    const barsLeft = document.querySelectorAll('.bar-left');
    const barsRight = document.querySelectorAll('.bar-right');
    const lock = document.querySelector('.jail-lock');
    const container = document.querySelector('.portfolio-container');
    const fullNameInput = document.getElementById('full-name');
    const portfolioForm = document.getElementById('portfolio-form');

    // ── Initial State ──
    gsap.set(container, { opacity: 0, scale: 0.95 });
    
    // ── Automatic: Lock Opening Animation on Load ──
    window.addEventListener('load', () => {
        const tl = gsap.timeline({ delay: 0.5 });

        // 1. Shake and Drop the lock
        tl.to(lock, { x: 5, duration: 0.1, repeat: 3, yoyo: true })
          .to(lock, { y: 300, opacity: 0, rotate: 15, duration: 0.8, ease: 'back.in(1.2)' });

        // 2. Slide the bars open (simpler)
        tl.to(barsLeft, { 
            x: '-100%', 
            stagger: 0.05, 
            duration: 1, 
            ease: 'expo.inOut' 
        }, '-=0.4');
        
        tl.to(barsRight, { 
            x: '100%', 
            stagger: 0.05, 
            duration: 1, 
            ease: 'expo.inOut' 
        }, '<');

        // 3. Reveal the portfolio form
        tl.to(jailOverlay, { 
            backgroundColor: 'rgba(0,0,0,0)', 
            duration: 0.8 
        }, '-=0.6');
        
        tl.to(container, { 
            opacity: 1, 
            scale: 1,
            duration: 1, 
            ease: 'power3.out' 
        }, '-=0.5');

        // Cleanup
        setTimeout(() => {
            jailOverlay.style.display = 'none';
        }, 3000);
    });

    // ── Form Submission ──
    portfolioForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Get session data for User ID
        const sessionData = sessionStorage.getItem('nyaya_session');
        if (!sessionData) {
            alert("No active session found. Please log in again.");
            window.location.href = 'login.html';
            return;
        }
        
        const session = JSON.parse(sessionData);
        // Assuming we modified login to include user ID in session
        const userId = session.userId || 1; // Fallback for testing

        const payload = {
            userId: userId,
            age: document.getElementById('age').value,
            gender: document.getElementById('gender').value,
            state: document.getElementById('state').value,
            jurisdiction: document.getElementById('jurisdiction').value,
            position: document.getElementById('position').value,
            specialization: document.getElementById('specialization').value,
            handledCases: document.getElementById('handled-cases').value,
            successfulCases: document.getElementById('success-cases').value,
            topCases: document.getElementById('top-cases').value,
            phone: document.getElementById('phone').value,
            email: document.getElementById('prof-email').value,
            education: document.getElementById('education').value,
            photoUrl: document.getElementById('photo-url').value
        };

        const btn = portfolioForm.querySelector('.btn-submit');
        btn.textContent = 'Initializing...';
        btn.disabled = true;

        try {
            const response = await fetch('http://localhost:8080/api/lawyer/profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                alert("Portfolio Initialized! Redirecting to dashboard...");
                window.location.href = 'home.html';
            } else {
                const err = await response.json();
                alert("Error: " + (err.error || "Failed to save profile"));
            }
        } catch (error) {
            console.error(error);
            alert("Connection error. Is the backend running?");
        } finally {
            btn.textContent = 'Initialize Portfolio';
            btn.disabled = false;
        }
    });

});
