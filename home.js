/* ════════════════════════════════════════
   NYAYA — HOME PAGE SCRIPTS
   GSAP + ScrollTrigger Animations
════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  // Register ScrollTrigger
  gsap.registerPlugin(ScrollTrigger);

  // ══════════════════════════════════════
  //  SESSION CHECK — Update Navbar
  // ══════════════════════════════════════
  const sessionData = sessionStorage.getItem('nyaya_session');
  if (sessionData) {
    const session = JSON.parse(sessionData);
    if (session.isLoggedIn) {
      const loginLinks = document.querySelectorAll('a[href="login.html"]');
      loginLinks.forEach(link => {
        // Change text to user's first name
        const firstName = session.name.split(' ')[0];
        link.innerHTML = `<span class="gold">${firstName}</span> (Logout)`;
        link.href = "#"; // Prevent navigation
        link.addEventListener('click', (e) => {
          e.preventDefault();
          sessionStorage.removeItem('nyaya_session');
          window.location.reload();
        });
      });

      // --- LAWYER NOTIFICATIONS ---
      if (session.role === 'lawyer' || session.role === 'LAWYER') {
        const msgLink = document.getElementById('lawyer-messages-link');
        const badge = document.getElementById('msg-badge');
        
        if (msgLink) {
            msgLink.style.display = 'block';
            
            async function checkUnread() {
                try {
                    const res = await fetch(`http://localhost:8080/api/chat/unread-count/${session.userId}`);
                    if (res.ok) {
                        const data = await res.json();
                        if (data.unreadCount > 0) {
                            badge.textContent = data.unreadCount;
                            badge.style.display = 'inline-block';
                        } else {
                            badge.style.display = 'none';
                        }
                    }
                } catch (e) { console.error("Badge fail", e); }
            }
            
            checkUnread();
            setInterval(checkUnread, 10000); // Check every 10s
        }
      }
    }
  }

  // ══════════════════════════════════════
  //  NAVBAR — Scroll behavior
  // ══════════════════════════════════════
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 80) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Mobile menu toggle
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  // Close mobile menu on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  // ══════════════════════════════════════
  //  HERO — Typewriter effect
  // ══════════════════════════════════════
  const typewriterText = "Your Right to Justice";
  const typewriterEl = document.querySelector('.typewriter-text');
  let charIndex = 0;

  function typeWriter() {
    if (charIndex < typewriterText.length) {
      const char = typewriterText[charIndex];
      // Wrap certain words in gold
      typewriterEl.innerHTML = formatHeroText(typewriterText.substring(0, charIndex + 1));
      charIndex++;
      setTimeout(typeWriter, 60);
    } else {
      // After typewriter completes, reveal subtitle and buttons
      revealHeroElements();
    }
  }

  function formatHeroText(text) {
    // Make "Justice" and "AI" gold
    return text
      .replace(/Justice/g, '<span class="gold">Justice</span>')
      .replace(/AI/g, '<span class="gold">AI</span>');
  }

  function revealHeroElements() {
    gsap.to('.hero-sub', {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power2.out'
    });

    gsap.to('.hero-buttons', {
      opacity: 1,
      y: 0,
      duration: 0.8,
      delay: 0.3,
      ease: 'power2.out'
    });

    gsap.to('.scroll-indicator', {
      opacity: 1,
      duration: 0.8,
      delay: 0.6,
      ease: 'power2.out'
    });
  }

  // Start typewriter after a short delay
  setTimeout(typeWriter, 500);

  // ══════════════════════════════════════
  //  SCROLL REVEAL — Fade up sections
  // ══════════════════════════════════════
  const revealElements = document.querySelectorAll('.reveal-up');

  revealElements.forEach(el => {
    gsap.to(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none'
      },
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power2.out'
    });
  });

  // ══════════════════════════════════════
  //  CASES CAROUSEL
  // ══════════════════════════════════════
  const track = document.getElementById('carousel-track');
  const cards = track.querySelectorAll('.case-card');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const dotsContainer = document.getElementById('carousel-dots');

  let currentSlide = 0;
  let cardsPerView = getCardsPerView();
  let totalPages = Math.ceil(cards.length / cardsPerView);
  let autoPlayTimer;

  function getCardsPerView() {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  function buildDots() {
    dotsContainer.innerHTML = '';
    for (let i = 0; i < totalPages; i++) {
      const dot = document.createElement('button');
      dot.classList.add('carousel-dot');
      if (i === 0) dot.classList.add('active');
      dot.setAttribute('aria-label', `Page ${i + 1}`);
      dot.addEventListener('click', () => goToSlide(i));
      dotsContainer.appendChild(dot);
    }
  }

  function updateDots() {
    dotsContainer.querySelectorAll('.carousel-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === currentSlide);
    });
  }

  function goToSlide(index) {
    if (index < 0) index = totalPages - 1;
    if (index >= totalPages) index = 0;
    currentSlide = index;

    const cardWidth = cards[0].offsetWidth + 32; // card width + gap
    const offset = currentSlide * cardsPerView * cardWidth;
    track.style.transform = `translateX(-${offset}px)`;

    updateDots();
  }

  function startAutoPlay() {
    autoPlayTimer = setInterval(() => {
      goToSlide(currentSlide + 1);
    }, 4500);
  }

  function stopAutoPlay() {
    clearInterval(autoPlayTimer);
  }

  prevBtn.addEventListener('click', () => {
    stopAutoPlay();
    goToSlide(currentSlide - 1);
    startAutoPlay();
  });

  nextBtn.addEventListener('click', () => {
    stopAutoPlay();
    goToSlide(currentSlide + 1);
    startAutoPlay();
  });

  // Handle resize
  window.addEventListener('resize', () => {
    cardsPerView = getCardsPerView();
    totalPages = Math.ceil(cards.length / cardsPerView);
    buildDots();
    goToSlide(0);
  });

  buildDots();
  startAutoPlay();

  // ══════════════════════════════════════
  //  MINI GAVEL STRIKE — Cases section
  // ══════════════════════════════════════
  const miniGavel = document.getElementById('mini-gavel');

  if (miniGavel) {
    ScrollTrigger.create({
      trigger: '#top-cases',
      start: 'top 70%',
      onEnter: () => {
        gsap.timeline()
          .fromTo(miniGavel, 
            { rotation: -30 },
            { rotation: 15, duration: 0.25, ease: 'power3.in' }
          )
          .to(miniGavel, { rotation: 0, duration: 0.15, ease: 'bounce.out' })
          .to(miniGavel, { rotation: -10, duration: 0.2, ease: 'power2.in' })
          .to(miniGavel, { rotation: 5, duration: 0.15, ease: 'bounce.out' })
          .to(miniGavel, { rotation: 0, duration: 0.1, ease: 'power1.out' });
      },
      once: true
    });
  }

  // ══════════════════════════════════════
  //  LAWYER PROGRESS BARS — Animate on scroll
  // ══════════════════════════════════════
  const progressFills = document.querySelectorAll('.progress-fill');

  progressFills.forEach(fill => {
    const targetWidth = fill.getAttribute('data-width');
    ScrollTrigger.create({
      trigger: fill,
      start: 'top 90%',
      onEnter: () => {
        fill.style.width = targetWidth + '%';
      },
      once: true
    });
  });

  // ══════════════════════════════════════
  //  LOCK ANIMATION — Anonymous section
  // ══════════════════════════════════════
  const lockShackle = document.getElementById('lock-shackle');

  if (lockShackle) {
    ScrollTrigger.create({
      trigger: '#anonymous-help',
      start: 'top 70%',
      onEnter: () => {
        gsap.fromTo(lockShackle,
          { y: -12 },
          { y: 0, duration: 0.6, ease: 'bounce.out', delay: 0.3 }
        );
      },
      once: true
    });
  }

  // ══════════════════════════════════════
  //  STAT COUNTERS — Count up on scroll
  // ══════════════════════════════════════
  const statCounts = document.querySelectorAll('.stat-count');

  statCounts.forEach(counter => {
    const target = parseInt(counter.getAttribute('data-target'));

    ScrollTrigger.create({
      trigger: counter,
      start: 'top 90%',
      onEnter: () => {
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 2,
          ease: 'power1.out',
          onUpdate: () => {
            let display = Math.floor(obj.val);
            if (target >= 1000) {
              display = display.toLocaleString('en-IN');
            }
            counter.textContent = display + (target >= 100 ? '+' : '');
          }
        });
      },
      once: true
    });
  });

  // ══════════════════════════════════════
  //  ACTS CARDS — Staggered entrance
  // ══════════════════════════════════════
  gsap.utils.toArray('.act-card').forEach((card, i) => {
    gsap.to(card, {
      scrollTrigger: {
        trigger: card,
        start: 'top 85%',
        toggleActions: 'play none none none'
      },
      opacity: 1,
      y: 0,
      duration: 0.8,
      delay: i * 0.1,
      ease: 'power2.out'
    });
  });

  // ══════════════════════════════════════
  //  STEP CARDS — Staggered entrance
  // ══════════════════════════════════════
  gsap.utils.toArray('.step-card').forEach((card, i) => {
    gsap.to(card, {
      scrollTrigger: {
        trigger: card,
        start: 'top 85%',
        toggleActions: 'play none none none'
      },
      opacity: 1,
      y: 0,
      duration: 0.7,
      delay: i * 0.15,
      ease: 'power2.out'
    });
  });

  // ══════════════════════════════════════
  //  LAWYER CARDS — Dynamic Fetching & Animation
  // ══════════════════════════════════════
  const lawyersGrid = document.getElementById('lawyers-grid-dynamic');

  async function fetchLawyers() {
    if (!lawyersGrid) return;

    // Get current user session to filter self
    const sessionData = sessionStorage.getItem('nyaya_session');
    const currentUser = sessionData ? JSON.parse(sessionData) : null;
    const currentUserId = currentUser ? currentUser.userId : null;

    try {
      const response = await fetch('http://localhost:8080/api/lawyer/profiles');
      if (!response.ok) throw new Error("Failed to fetch profiles");
      
      let profiles = await response.json();
      
      // Filter out current user's own profile
      if (currentUserId) {
        profiles = profiles.filter(p => p.user.id !== currentUserId);
      }
      
      if (profiles.length === 0) {
        lawyersGrid.innerHTML = `
          <div class="empty-state" style="grid-column: 1/-1; text-align: center; padding: 40px; border: 1px dashed #c9a84c;">
            <p>Our top lawyers are currently in court. Check back soon!</p>
          </div>
        `;
        return;
      }

      // Clear loading state
      lawyersGrid.innerHTML = '';

      profiles.forEach((profile, i) => {
        const initials = profile.user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        const successRate = profile.handledCases > 0 ? Math.round((profile.successfulCases / profile.handledCases) * 100) : 0;
        
        const cardHTML = `
          <div class="lawyer-card-wrapper dynamic-lawyer" style="opacity: 0; transform: translateY(30px);">
            <div class="lawyer-card premium-layout">
              <div class="lawyer-front">
                <div class="layout-top">
                  <div class="lawyer-avatar-container">
                    ${profile.photoUrl ? `<img src="${profile.photoUrl}" class="lawyer-img">` : `<div class="lawyer-avatar">${initials}</div>`}
                    <h3 class="lawyer-name-bottom">${profile.user.name}</h3>
                  </div>
                  <div class="lawyer-info-right">
                    <span class="specialization-tag">${profile.specialization || 'General Law'}</span>
                    <p class="lawyer-spec">${profile.jurisdiction || 'High Court'}</p>
                    <div class="lawyer-stars">★★★★★</div>
                  </div>
                </div>
                
                <div class="lawyer-stat">
                  <span>Success Rate</span>
                  <div class="progress-bar"><div class="progress-fill" style="width: 0%" data-width="${successRate}"></div></div>
                  <span class="stat-num">${successRate}%</span>
                </div>
                
                <div class="contact-details" style="display: none; margin-top: 15px; padding: 10px; border-top: 1px solid #333;">
                  <p>📞 ${profile.phone || 'N/A'}</p>
                  <p>✉️ ${profile.email || profile.user.email}</p>
                </div>
              </div>
              
              <div class="lawyer-back">
                <h3>${profile.user.name}</h3>
                <p>${profile.position || 'Advocate'}</p>
                <div class="action-buttons">
                  <button class="btn btn-gold btn-sm toggle-contact">Contact Now</button>
                  <button class="btn btn-outline btn-sm start-chat" data-id="${profile.user.id}">Start Conversation</button>
                </div>
                <a href="lawyer_portfolio.html?id=${profile.user.id}" class="view-profile-link">View Full Portfolio →</a>
              </div>
            </div>
          </div>
        `;
        lawyersGrid.insertAdjacentHTML('beforeend', cardHTML);
      });

      // Add Interactivity
      document.querySelectorAll('.toggle-contact').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const card = btn.closest('.lawyer-card');
            const details = card.querySelector('.contact-details');
            const isVisible = details.style.display === 'block';
            details.style.display = isVisible ? 'none' : 'block';
            btn.textContent = isVisible ? 'Contact Now' : 'Hide Contact';
            // Flip the card back if it was flipped
            card.classList.contains('flipped') ? card.classList.remove('flipped') : null;
        });
      });

      document.querySelectorAll('.start-chat').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const lawyerId = btn.getAttribute('data-id');
            window.location.href = `lawyer_chat.html?lawyerId=${lawyerId}`;
        });
      });

      // Animate the new cards
      gsap.to('.dynamic-lawyer', {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: lawyersGrid,
          start: 'top 85%'
        },
        onComplete: () => {
          // Animate the progress bars inside cards
          document.querySelectorAll('.dynamic-lawyer .progress-fill').forEach(fill => {
            const width = fill.getAttribute('data-width');
            gsap.to(fill, { width: width + '%', duration: 1.5, ease: 'power2.out' });
          });
        }
      });

    } catch (error) {
      console.error("Error loading lawyers:", error);
      lawyersGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #ff4444;">Unable to load lawyers. Please check your connection.</p>';
    }
  }

  fetchLawyers();

});
