/* ════════════════════════════════════════
   NYAYA — ACTS PAGE LOGIC
   Connects to Indian Kanoon AI System
════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  // ── Session Check for Navbar ──
  const sessionData = sessionStorage.getItem('nyaya_session');
  if (sessionData) {
    const session = JSON.parse(sessionData);
    if (session.isLoggedIn) {
      const loginLink = document.getElementById('nav-login');
      if (loginLink) {
        const firstName = session.name.split(' ')[0];
        loginLink.innerHTML = `<span class="gold">${firstName}</span> (Logout)`;
        loginLink.href = "#"; 
        loginLink.addEventListener('click', (e) => {
          e.preventDefault();
          sessionStorage.removeItem('nyaya_session');
          window.location.reload();
        });
      }
    }
  }

  // ── DOM Elements ──
  const searchInput = document.getElementById('acts-search-input');
  const searchBtn = document.getElementById('acts-search-btn');
  const chips = document.querySelectorAll('.chip');
  const resultsGrid = document.getElementById('results-grid');
  const resultsTitle = document.getElementById('results-title');
  const resultsCount = document.getElementById('results-count');
  const loader = document.getElementById('loader');
  const messageContainer = document.getElementById('message-container');
  const messageText = document.getElementById('message-text');

  // Modal Elements
  const modalOverlay = document.getElementById('act-modal');
  const modalClose = document.getElementById('modal-close');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalLink = document.getElementById('modal-link');

  // ── AI Legal Knowledge Fetch ──
  async function searchAI(query) {
    // Show loader, clear previous
    resultsGrid.innerHTML = '';
    messageContainer.style.display = 'none';
    loader.style.display = 'block';
    resultsTitle.innerHTML = `AI Insight: <span class="gold">"${query}"</span>`;
    // VALIDATION: Block non-legal queries before API call
    if (!isLegalRelated(query)) {
        loader.style.display = 'none';
        showError('I can only help with Indian legal acts. Please ask a law-related question.');
        return;
    }


    try {
      const response = await fetch(`http://localhost:8080/api/legal/search?query=${encodeURIComponent(query)}`);

      if (!response.ok) {
        throw new Error(`AI Service Error: ${response.status}`);
      }

      const data = await response.json();
      loader.style.display = 'none';

      if (data.result) {
        resultsCount.textContent = `AI analysis ready`;
        renderAIResult(data.result, query);
      } else {
        showError('No legal insights found for this query.');
      }

    } catch (error) {
      if (loader) loader.style.display = 'none';
      console.error(error);
      showError('Failed to connect to AI Legal Service. Please check if backend is running.');
      // Fallback
      renderMockResults(query);
    }
  }
  function isLegalRelated(query) {
    const forbidden = ['python', 'javascript', 'java', 'programming', 'recipe', 'weather', 'movie', 'song', 'coding', 'html', 'css', 'sql', 'source code', 'develop'];
    const q = query.toLowerCase();
    return !forbidden.some(term => q.includes(term));
  }


  function renderAIResult(text, query) {
    resultsGrid.innerHTML = '';
    
    const card = document.createElement('div');
    card.className = 'doc-card ai-insight-card';
    card.style.gridColumn = '1 / -1'; // Span full width
    
    // Plain text only - just handle newlines
    const formattedText = text.replace(/\n/g, '<br>');


    card.innerHTML = `
      <div class="doc-badge">NYAYA AI ANALYSIS</div>
      <h3>Legal Brief: ${query}</h3>
      <div class="doc-snippet ai-text" style="max-height: none; -webkit-line-clamp: unset;">${formattedText}</div>
      <div class="doc-footer" style="flex-direction: column; align-items: flex-start; gap: 10px;">
        <button id="act-continue-btn" class="btn btn-primary" style="background:#000; color:#fff; border:2px solid #c9a84c;">Tell me more about this Act</button>
        <span style="font-size: 0.8rem; opacity: 0.7;">Powered by NYAYA AI • Indian Law Knowledge Base</span>
      </div>
    `;

    gsap.fromTo(card, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8 });
    resultsGrid.appendChild(card);

    // Continue Button Logic
    const continueBtn = document.getElementById('act-continue-btn');
    if (continueBtn) {
        continueBtn.addEventListener('click', () => {
             continueBtn.disabled = true;
             continueBtn.textContent = 'Analyzing...';
             // Generate contextual follow-up query
             const followUp = "Please continue explaining the following act in more highly specified detail based on Indian law: " + query;
             searchAI(followUp);
        });
    }
  }

  function showError(msg) {
    resultsGrid.innerHTML = '';
    resultsCount.textContent = '0 Results';
    messageContainer.style.display = 'block';
    messageText.textContent = msg;
  }

  // ── Initial Load: Fetch Trending Acts from Backend ──
  async function loadTrendingActs() {
    resultsGrid.innerHTML = '';
    loader.style.display = 'block';
    resultsCount.textContent = 'Loading core statues...';
    
    try {
      const response = await fetch('http://localhost:8080/api/legal/trending-acts');
      if (!response.ok) throw new Error("Backend offline");
      const acts = await response.json();
      loader.style.display = 'none';
      
      if (acts && acts.length > 0) {
        renderTrendingActs(acts);
      } else {
        renderMockResults("Overview");
      }
    } catch (error) {
      console.error("Failed to load trending acts:", error);
      loader.style.display = 'none';
      renderMockResults("Overview");
    }
  }

  function renderTrendingActs(acts) {
    resultsGrid.innerHTML = '';
    resultsCount.textContent = `Showing core lawyer-grade acts`;
    resultsTitle.innerHTML = `Featured <span class="gold">Statutes</span>`;
    
    acts.forEach((act, index) => {
      const card = document.createElement('div');
      card.className = 'doc-card';
      card.innerHTML = `
        <div class="doc-badge">${act.category}</div>
        <h3>${act.title}</h3>
        <p class="doc-snippet">${act.summary}</p>
        <div class="doc-footer">
          <span>Official legal document</span>
          <button class="view-btn" data-query="${act.title}">Analyze AI Brief →</button>
        </div>
      `;
      
      // Inline event for the button
      card.querySelector('.view-btn').addEventListener('click', () => {
        searchInput.value = act.title;
        searchAI(act.title);
      });

      resultsGrid.appendChild(card);
      gsap.from(card, { opacity: 0, y: 20, delay: index * 0.1, duration: 0.5 });
    });
  }

  // ── MOCK DATA WRAPPER ──
  function renderMockResults(query) {
    resultsCount.textContent = `Lawyer-grade statutes available.`;
    resultsGrid.innerHTML = '';
    
    const mockDocs = [
      {
        title: `Indian Penal Code (IPC), 1860`,
        category: "Criminal Law",
        summary: "Primary criminal code of India for all major offences and punishment definitions."
      },
      {
        title: `Code of Criminal Procedure (CrPC), 1973`,
        category: "Procedural Law",
        summary: "Laws governing the procedural aspects of investigations and court trials."
      }
    ];

    renderTrendingActs(mockDocs);
  }


  // ── Events ──
  
  // Search Bar
  searchBtn.addEventListener('click', () => {
    const q = searchInput.value.trim();
    if (q) {
      removeChipHighlights();
      searchAI(q);
    }
  });

  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      const q = searchInput.value.trim();
      if (q) {
        removeChipHighlights();
        searchAI(q);
      }
    }
  });

  // Filter Chips
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      removeChipHighlights();
      chip.classList.add('active');
      searchInput.value = chip.getAttribute('data-query');
      searchAI(chip.getAttribute('data-query'));
    });
  });

  function removeChipHighlights() {
    chips.forEach(c => c.classList.remove('active'));
  }

  // ── Modal Logic ──
  function openModal(title, text, url) {
    modalTitle.textContent = title;
    modalBody.innerHTML = text + `<br><br><p><i>Note: The Indian Kanoon API returns detailed HTML here. If live, it will render exactly as shown on the Kanoon website.</i></p>`;
    modalLink.href = url;
    modalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
  }

  modalClose.addEventListener('click', () => {
    modalOverlay.classList.remove('open');
    document.body.style.overflow = 'auto';
  });

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
      modalOverlay.classList.remove('open');
      document.body.style.overflow = 'auto';
    }
  });

  // ── Mobile hamburger ──
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  if (hamburger) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
    });
  }

  // Initial load
  const urlParams = new URLSearchParams(window.location.search);
  const passedQuery = urlParams.get('query');
  
  if (passedQuery) {
      searchInput.value = passedQuery;
      searchAI(passedQuery);
  } else {
      loadTrendingActs();
  }

});
