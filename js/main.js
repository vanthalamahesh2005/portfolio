// =============================================
//  Mahesh Babu Vanthala - Portfolio JavaScript
// =============================================

document.addEventListener('DOMContentLoaded', () => {
  // ===== Loader =====
  const loader = document.getElementById('loader');
  setTimeout(() => loader.classList.add('hidden'), 1500);

  // ===== Year in Footer =====
  document.getElementById('year').textContent = new Date().getFullYear();

  // ===== Initialize All Sections =====
  initNavbar();
  initTypewriter();
  initNameTypewriter();
  initCountUp();
  renderSkills();
  renderProjects('all');
  renderTimeline();
  initScrollAnimations();
  initContactForm();
  initBackToTop();
});

// ===== NAME TYPEWRITER =====
function initNameTypewriter() {
  const element = document.getElementById('name-typewriter');
  const name = 'mahesh babu';
  let charIndex = 0;
  let deleting = false;

  function typeName() {
    element.textContent = name.substring(0, charIndex);

    if (!deleting && charIndex === name.length) {
      deleting = true;
      setTimeout(typeName, 1400);
      return;
    }
    if (deleting && charIndex === 0) deleting = false;

    charIndex += deleting ? -1 : 1;
    setTimeout(typeName, deleting ? 85 : 130);
  }

  typeName();
}

// ===== NAVBAR =====
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  const links = navLinks.querySelectorAll('.nav-link');

  // Scroll effect
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });

  // Hamburger toggle
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('active');
  });

  // Close menu on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('active');
    });
  });

  // Active link on scroll
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY + 100;
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      const link = navLinks.querySelector(`a[href="#${id}"]`);
      if (link) {
        link.classList.toggle('active', scrollY >= top && scrollY < top + height);
      }
    });
  });
}

// ===== TYPEWRITER =====
function initTypewriter() {
  const element = document.getElementById('typewriter');
  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function type() {
    const currentRole = typewriterRoles[roleIndex];

    if (!isDeleting) {
      element.textContent = currentRole.substring(0, charIndex + 1);
      charIndex++;
      if (charIndex === currentRole.length) {
        setTimeout(() => { isDeleting = true; type(); }, 2000);
        return;
      }
    } else {
      element.textContent = currentRole.substring(0, charIndex - 1);
      charIndex--;
      if (charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % typewriterRoles.length;
      }
    }

    setTimeout(type, isDeleting ? 50 : 100);
  }

  type();
}

// ===== COUNT UP ANIMATION =====
function initCountUp() {
  const counters = document.querySelectorAll('.stat-number[data-count]');
  let counted = false;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !counted) {
        counted = true;
        counters.forEach(counter => {
          const target = parseInt(counter.dataset.count);
          let current = 0;
          const increment = target / 40;
          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              counter.textContent = target;
              clearInterval(timer);
            } else {
              counter.textContent = Math.floor(current);
            }
          }, 40);
        });
      }
    });
  }, { threshold: 0.5 });

  const statsSection = document.querySelector('.hero-stats');
  if (statsSection) observer.observe(statsSection);
}

// ===== RENDER SKILLS =====
function renderSkills() {
  const grid = document.getElementById('skillsGrid');
  const toolsGrid = document.getElementById('toolsGrid');

  // The circumference of our SVG circle (radius=52, C = 2*π*r ≈ 326.73)
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  // Circular skill cards
  grid.innerHTML = skillsData.map((skill, i) => {
    const dashOffset = circumference; // start fully hidden
    return `
    <div class="skill-circle-card" style="animation-delay: ${i * 0.1}s">
      <div class="skill-circle-wrapper">
        <svg width="120" height="120" viewBox="0 0 120 120">
          <circle class="skill-circle-bg" cx="60" cy="60" r="${radius}" />
          <circle
            class="skill-circle-fill"
            cx="60" cy="60" r="${radius}"
            style="stroke: ${skill.color}; stroke-dasharray: ${circumference}; stroke-dashoffset: ${dashOffset}"
            data-level="${skill.level}"
            data-circumference="${circumference}"
          />
        </svg>
        <div class="skill-circle-content">
          <span class="skill-circle-icon">${skill.icon}</span>
          <span class="skill-circle-percent">${skill.level}%</span>
        </div>
      </div>
      <span class="skill-circle-name">${skill.name}</span>
    </div>`;
  }).join('');

  // Tools tags
  toolsGrid.innerHTML = toolsData.map(tool => `
    <span class="tool-tag">${tool}</span>
  `).join('');

  // Animate circular progress on scroll
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const circles = entry.target.querySelectorAll('.skill-circle-fill');
        circles.forEach(circle => {
          const level = parseFloat(circle.dataset.level);
          const circ = parseFloat(circle.dataset.circumference);
          const offset = circ - (circ * level) / 100;
          circle.style.strokeDashoffset = offset;
        });
      }
    });
  }, { threshold: 0.2 });

  observer.observe(grid);
}

// ===== RENDER PROJECTS =====
function renderProjects(filter) {
  const grid = document.getElementById('projectsGrid');
  const filtered = filter === 'all'
    ? projectsData
    : projectsData.filter(p => p.category === filter);

  grid.innerHTML = filtered.map((project, i) => `
    <div class="project-card" style="animation-delay: ${i * 0.15}s">
      <div class="project-image">
        <span class="project-emoji">${project.emoji}</span>
      </div>
      <div class="project-content">
        <h3 class="project-title">${project.title}</h3>
        <p class="project-desc">${project.description}</p>
        <div class="project-tech">
          ${project.tech.map(t => `<span class="tech-tag">${t}</span>`).join('')}
        </div>
        <div class="project-links">
          <a href="${project.github}" class="project-link" target="_blank" rel="noreferrer">
            📂 Code
          </a>
          <a href="${project.live}" class="project-link live" target="_blank" rel="noreferrer">
            🚀 Live Demo
          </a>
        </div>
      </div>
    </div>
  `).join('');

  // Filter buttons
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderProjects(btn.dataset.filter);
    });
  });
}

// ===== RENDER TIMELINE =====
function renderTimeline() {
  const timeline = document.getElementById('timeline');
  timeline.innerHTML = experienceData.map((item, i) => `
    <div class="timeline-item ${i % 2 === 0 ? 'left' : 'right'}">
      <div class="timeline-dot">
        <span>${item.type === 'work' ? '💼' : '🎓'}</span>
      </div>
      <div class="timeline-card">
        <span class="timeline-period">${item.period}</span>
        <h3 class="timeline-role">${item.role}</h3>
        <h4 class="timeline-company">${item.company}</h4>
        <ul class="timeline-desc">
          ${item.description.map(d => `<li>${d}</li>`).join('')}
        </ul>
      </div>
    </div>
  `).join('');
}

// ===== SCROLL ANIMATIONS =====
function initScrollAnimations() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
}

// ===== CONTACT FORM =====
function initContactForm() {
  const form = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    console.log('Form submitted:', data);

    submitBtn.textContent = '✅ Message Sent!';
    submitBtn.style.pointerEvents = 'none';

    setTimeout(() => {
      submitBtn.textContent = 'Send Message →';
      submitBtn.style.pointerEvents = 'auto';
      form.reset();
    }, 3000);
  });
}

// ===== BACK TO TOP =====
function initBackToTop() {
  const btn = document.getElementById('backToTop');

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 500);
  });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

