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
  initAnimatedGlobe('heroCanvas', 'hero');
  initAnimatedGlobe('aboutCanvas', 'about');
  initCountUp();
  renderSkills();
  renderProjects('all');
  renderTimeline();
  initScrollAnimations();
  initContactForm();
  initBackToTop();
});

// ===== ANIMATED NETWORK GLOBE + AMBIENT PARTICLES =====
function initAnimatedGlobe(canvasId, sectionType) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const context = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const particles = Array.from({ length: 90 }, (_, index) => ({
    x: (index * 0.61803398875) % 1,
    y: (index * 0.75487766625) % 1,
    radius: 0.5 + ((index * 7) % 10) / 10,
    phase: index * 1.71,
    speed: 0.3 + ((index * 13) % 10) / 18,
  }));
  let width = 0;
  let height = 0;
  let frame = 0;

  function animate(time) {
    draw(time);
    frame = requestAnimationFrame(animate);
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.6);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    draw(performance.now());
  }

  function draw(time) {
    context.clearRect(0, 0, width, height);
    const compact = width < 768;
    const centerX = width * (compact ? 0.28 : 0.24);
    const centerY = height * (compact
      ? (sectionType === 'about' ? 0.24 : 0.74)
      : 0.5);
    const radius = Math.min(
      width * (compact ? (sectionType === 'about' ? 0.34 : 0.38) : 0.255),
      height * (compact ? (sectionType === 'about' ? 0.2 : 0.19) : 0.38),
      compact ? 180 : 270,
    );
    const rotation = reducedMotion ? 0.35 : time * 0.00013;

    // Globe atmosphere and fine circular horizon.
    const glow = context.createRadialGradient(centerX, centerY, radius * 0.2, centerX, centerY, radius * 1.3);
    glow.addColorStop(0, 'rgba(211, 166, 76, 0.07)');
    glow.addColorStop(0.6, 'rgba(157, 124, 61, 0.035)');
    glow.addColorStop(1, 'rgba(157, 124, 61, 0)');
    context.fillStyle = glow;
    context.beginPath();
    context.arc(centerX, centerY, radius * 1.3, 0, Math.PI * 2);
    context.fill();

    context.strokeStyle = 'rgba(219, 181, 98, 0.22)';
    context.lineWidth = 0.8;
    context.beginPath();
    context.arc(centerX, centerY, radius, 0, Math.PI * 2);
    context.stroke();

    const rows = 11;
    const columns = 32;
    const points = [];
    for (let row = 0; row <= rows; row++) {
      const latitude = -Math.PI / 2 + (Math.PI * row) / rows;
      const cosLatitude = Math.cos(latitude);
      points[row] = [];
      for (let column = 0; column <= columns; column++) {
        const longitude = (Math.PI * 2 * column) / columns;
        const angle = longitude + rotation;
        const x3 = cosLatitude * Math.sin(angle);
        const y3 = Math.sin(latitude);
        const z3 = cosLatitude * Math.cos(angle);
        points[row][column] = {
          x: centerX + x3 * radius,
          y: centerY + y3 * radius,
          z: z3,
        };
      }
    }

    context.lineWidth = 0.7;
    for (let row = 0; row <= rows; row++) {
      for (let column = 0; column <= columns; column++) {
        const point = points[row][column];
        if (point.z <= -0.08) continue;
        const alpha = 0.07 + Math.max(0, point.z) * 0.24;

        if (column < columns) {
          const next = points[row][column + 1];
          if (next.z > -0.08) {
            context.strokeStyle = `rgba(214, 174, 85, ${alpha})`;
            context.beginPath();
            context.moveTo(point.x, point.y);
            context.lineTo(next.x, next.y);
            context.stroke();
          }
        }
        if (row < rows) {
          const next = points[row + 1][column];
          if (next.z > -0.08) {
            context.strokeStyle = `rgba(179, 151, 91, ${alpha * 0.8})`;
            context.beginPath();
            context.moveTo(point.x, point.y);
            context.lineTo(next.x, next.y);
            context.stroke();
          }
        }

        if (point.z > 0.12 && (row + column) % 3 === 0) {
          const nodeRadius = 0.7 + point.z * 1.4;
          context.fillStyle = `rgba(255, 220, 141, ${0.24 + point.z * 0.6})`;
          context.shadowColor = 'rgba(233, 190, 95, 0.75)';
          context.shadowBlur = point.z * 7;
          context.beginPath();
          context.arc(point.x, point.y, nodeRadius, 0, Math.PI * 2);
          context.fill();
          context.shadowBlur = 0;
        }
      }
    }

    // Drifting flecks of warm light across the hero.
    particles.forEach((particle) => {
      const drift = reducedMotion ? 0 : (time * 0.000012 * particle.speed) % 1;
      const x = ((particle.x + drift * 0.32) % 1) * width;
      const y = (particle.y + Math.sin(time * 0.0005 + particle.phase) * 0.012) * height;
      const twinkle = 0.2 + (Math.sin(time * 0.001 + particle.phase) + 1) * 0.24;
      context.fillStyle = `rgba(246, 213, 139, ${twinkle})`;
      context.beginPath();
      context.arc(x, y, particle.radius, 0, Math.PI * 2);
      context.fill();
    });

  }

  window.addEventListener('resize', resize, { passive: true });
  resize();
  if (!reducedMotion) frame = requestAnimationFrame(animate);
  window.addEventListener('pagehide', () => cancelAnimationFrame(frame), { once: true });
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

