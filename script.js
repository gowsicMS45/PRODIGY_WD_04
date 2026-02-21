/* ════════════════════════════════════════════════════════════
   GOWSIC M S – PORTFOLIO  |  script.js
   ════════════════════════════════════════════════════════════ */

'use strict';

/* ══════════════════════════════════════
   1. PAGE LOADER
══════════════════════════════════════ */
const loaderOverlay = document.getElementById('loaderOverlay');
const loaderFill = document.getElementById('loaderFill');

let loadPct = 0;
const loadInterval = setInterval(() => {
    loadPct += Math.random() * 18 + 6;
    if (loadPct > 100) loadPct = 100;
    loaderFill.style.width = `${loadPct}%`;

    if (loadPct >= 100) {
        clearInterval(loadInterval);
        setTimeout(() => {
            loaderOverlay.classList.add('hidden');
            document.body.classList.remove('loading');
            initRevealAnimations();   // kick off scroll reveals
        }, 400);
    }
}, 80);

/* ══════════════════════════════════════
   2. CUSTOM CURSOR
══════════════════════════════════════ */
const cursorDot = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');
let mouseX = 0, mouseY = 0;
let ringX = 0, ringY = 0;

window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.left = `${mouseX}px`;
    cursorDot.style.top = `${mouseY}px`;
});

// Ring follows with lag
function animateCursorRing() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    cursorRing.style.left = `${ringX}px`;
    cursorRing.style.top = `${ringY}px`;
    requestAnimationFrame(animateCursorRing);
}
animateCursorRing();

// Hover grow effect on interactive elements
const hoverTargets = 'a, button, .project-card, .contact-link, .skill-chip, .stat-card, .qs-item, .nav-link';
document.querySelectorAll(hoverTargets).forEach(el => {
    el.addEventListener('mouseenter', () => cursorRing.classList.add('hovered'));
    el.addEventListener('mouseleave', () => cursorRing.classList.remove('hovered'));
});

/* ══════════════════════════════════════
   3. SCROLL PROGRESS BAR
══════════════════════════════════════ */
const scrollProgress = document.getElementById('scrollProgress');
window.addEventListener('scroll', () => {
    const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const pct = Math.round((scrollTop / scrollHeight) * 100);
    scrollProgress.style.width = `${pct}%`;
}, { passive: true });

/* ══════════════════════════════════════
   4. NAVBAR – SCROLL SHRINK + ACTIVE SECTION
══════════════════════════════════════ */
const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navLinks');

// Scrolled class
window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
    updateActiveNav();
    handleBackToTop();
}, { passive: true });

function updateActiveNav() {
    const scrollY = window.scrollY + 120;
    sections.forEach(section => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        const id = section.getAttribute('id');
        if (scrollY >= top && scrollY < top + height) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.dataset.section === id) link.classList.add('active');
            });
        }
    });
}
updateActiveNav();

// Hamburger toggle
hamburger.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
});

// Close menu on link click
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', false);
    });
});

/* ══════════════════════════════════════
   5. THEME TOGGLE
══════════════════════════════════════ */
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const html = document.documentElement;

// Restore saved theme
const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
setTheme(savedTheme);

themeToggle.addEventListener('click', () => {
    const next = html.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('portfolio-theme', next);
});

function setTheme(theme) {
    html.dataset.theme = theme;
    if (theme === 'dark') {
        themeIcon.classList.replace('bx-sun', 'bx-moon');
        themeIcon.className = 'bx bx-moon';
    } else {
        themeIcon.className = 'bx bx-sun';
    }
    // Update particle color if canvas active
    if (window.particleSystem) window.particleSystem.updateTheme(theme);
}

/* ══════════════════════════════════════
   6. PARTICLE CANVAS
══════════════════════════════════════ */
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
let animId;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas, { passive: true });

const PARTICLE_COUNT = 80;
const isDark = () => html.dataset.theme === 'dark';

function createParticle() {
    return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        radius: Math.random() * 1.8 + 0.5,
        opacity: Math.random() * 0.6 + 0.2,
        pulse: Math.random() * Math.PI * 2,
    };
}

for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push(createParticle());
}

function getParticleColor(opacity) {
    if (isDark()) return `rgba(124, 58, 237, ${opacity})`;
    return `rgba(124, 58, 237, ${opacity * 0.6})`;
}

function drawParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        p.pulse += 0.02;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        const pulseOp = p.opacity * (0.7 + 0.3 * Math.sin(p.pulse));

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = getParticleColor(pulseOp);
        ctx.fill();

        // Draw connections
        particles.slice(i + 1).forEach(p2 => {
            const dx = p.x - p2.x;
            const dy = p.y - p2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 110) {
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.strokeStyle = getParticleColor((1 - dist / 110) * 0.2 * (isDark() ? 1 : 0.5));
                ctx.lineWidth = 0.6;
                ctx.stroke();
            }
        });
    });

    animId = requestAnimationFrame(drawParticles);
}
drawParticles();

window.particleSystem = {
    updateTheme: () => { } // color updates automatically via isDark()
};

/* ══════════════════════════════════════
   7. TYPING EFFECT (HERO)
══════════════════════════════════════ */
const typingEl = document.getElementById('typingText');
const skills = [
    'HTML',
    'CSS',
    'JavaScript',
    'Responsive Design',
    'DOM Manipulation',
    'Game Logic',
];
let skillIdx = 0;
let charIdx = 0;
let deleting = false;
let pauseTimer = null;

function typeSkill() {
    const current = skills[skillIdx];

    if (!deleting) {
        typingEl.textContent = current.slice(0, charIdx + 1);
        charIdx++;
        if (charIdx === current.length) {
            deleting = true;
            pauseTimer = setTimeout(typeSkill, 1800);
            return;
        }
    } else {
        typingEl.textContent = current.slice(0, charIdx - 1);
        charIdx--;
        if (charIdx === 0) {
            deleting = false;
            skillIdx = (skillIdx + 1) % skills.length;
            pauseTimer = setTimeout(typeSkill, 300);
            return;
        }
    }

    setTimeout(typeSkill, deleting ? 60 : 100);
}
// Start typing after loader is done (≈ 1.5s)
setTimeout(typeSkill, 1600);

/* ══════════════════════════════════════
   8. SCROLL REVEAL ANIMATIONS
══════════════════════════════════════ */
function initRevealAnimations() {
    const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = entry.target.dataset.delay || 0;
                setTimeout(() => {
                    entry.target.classList.add('revealed');
                }, parseInt(delay));
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach(el => observer.observe(el));
}

/* ══════════════════════════════════════
   9. ANIMATED STAT COUNTERS
══════════════════════════════════════ */
const statValues = document.querySelectorAll('.stat-value[data-target]');

function animateCounter(el) {
    const target = parseInt(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const duration = 1800;
    const start = performance.now();

    function step(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3); // cubic ease-out
        const value = Math.floor(ease * target);
        el.textContent = `${value}${suffix}`;
        if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

statValues.forEach(el => counterObserver.observe(el));

/* ══════════════════════════════════════
   10. SKILL BARS
══════════════════════════════════════ */
const skillFills = document.querySelectorAll('.skill-bar-fill');

const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const fill = entry.target;
            const width = fill.dataset.width;
            setTimeout(() => {
                fill.style.width = `${width}%`;
            }, 200);
            skillObserver.unobserve(fill);
        }
    });
}, { threshold: 0.3 });

skillFills.forEach(fill => skillObserver.observe(fill));

/* ══════════════════════════════════════
   11. PROJECT CARD 3D TILT EFFECT
══════════════════════════════════════ */
const projectCards = document.querySelectorAll('.project-card');

projectCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) / (rect.width / 2);
        const dy = (e.clientY - cy) / (rect.height / 2);
        const rotX = -dy * 8;
        const rotY = dx * 8;

        card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.02)`;
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.transition = 'transform 0.5s cubic-bezier(0.4,0,0.2,1)';
        setTimeout(() => { card.style.transition = ''; }, 500);
    });
});

/* ══════════════════════════════════════
   12. BUTTON RIPPLE EFFECT
══════════════════════════════════════ */
document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
        const ripple = this.querySelector('.btn-ripple');
        if (!ripple) return;

        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 2;
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;

        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        ripple.style.opacity = '1';

        setTimeout(() => { ripple.style.opacity = '0'; }, 600);
    });
});

/* ══════════════════════════════════════
   13. SMOOTH SCROLL FOR NAV LINKS
══════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
    });
});

/* ══════════════════════════════════════
   14. PARALLAX HERO CONTENT
══════════════════════════════════════ */
const heroContent = document.querySelector('.hero-content');
const heroVisual = document.querySelector('.hero-visual');

window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    if (scrollY < window.innerHeight) {
        if (heroContent) heroContent.style.transform = `translateY(${scrollY * 0.12}px)`;
        if (heroVisual) heroVisual.style.transform = `translateY(${scrollY * 0.08}px)`;
    }
}, { passive: true });

/* ══════════════════════════════════════
   15. BACK TO TOP BUTTON
══════════════════════════════════════ */
const backToTop = document.getElementById('backToTop');

function handleBackToTop() {
    backToTop.classList.toggle('visible', window.scrollY > 400);
}

backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ══════════════════════════════════════
   16. CONTACT FORM HANDLER
   → Powered by Web3Forms → ms.gowsic45@gmail.com
   → Get your FREE key at: https://web3forms.com
══════════════════════════════════════ */
const CONTACT_EMAIL = 'ms.gowsic45@gmail.com';
const W3F_API = 'https://api.web3forms.com/submit';
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');
const sendMsgBtn = document.getElementById('sendMessageBtn');

contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const subject = document.getElementById('contactSubject').value.trim();
    const message = document.getElementById('contactMessage').value.trim();
    const keyEl = document.getElementById('w3fAccessKey');

    // ── Validation ──────────────────────────────
    if (!name || !email || !subject || !message) {
        setFormStatus('⚠️ Please fill in all fields.', 'error');
        return;
    }
    if (!isValidEmail(email)) {
        setFormStatus('⚠️ Please enter a valid email address.', 'error');
        return;
    }
    if (!keyEl || keyEl.value === 'YOUR_ACCESS_KEY_HERE' || keyEl.value.trim() === '') {
        setFormStatus('⚠️ Access key missing. See setup instructions below.', 'error');
        return;
    }

    // ── Loading state ────────────────────────────
    sendMsgBtn.disabled = true;
    sendMsgBtn.querySelector('span').textContent = 'Sending...';
    sendMsgBtn.style.opacity = '0.75';

    try {
        // Build form payload for Web3Forms
        const payload = {
            access_key: keyEl.value.trim(),
            subject: `📩 Portfolio Message: ${subject}`,
            from_name: 'Portfolio Contact Form',
            name: name,
            email: email,
            message: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`,
            botcheck: '',
        };

        const res = await fetch(W3F_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(payload),
        });
        const data = await res.json();

        if (data.success) {
            contactForm.reset();
            setFormStatus('✅ Message sent! I\'ll reply to you soon 🙌', 'success');
            showToast('📬 Message delivered to ms.gowsic45@gmail.com');
        } else {
            console.error('Web3Forms error:', data);
            setFormStatus('❌ Failed to send. Please try again or email directly.', 'error');
        }
    } catch (err) {
        console.error('Network error:', err);
        setFormStatus('❌ Network error. Please check your connection and try again.', 'error');
    } finally {
        sendMsgBtn.disabled = false;
        sendMsgBtn.querySelector('span').textContent = 'Send Message';
        sendMsgBtn.style.opacity = '';
        setTimeout(() => setFormStatus('', ''), 7000);
    }
});

function setFormStatus(msg, type) {
    formStatus.textContent = msg;
    formStatus.className = `form-status ${type}`;
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* ══════════════════════════════════════
   17. FOOTER YEAR
══════════════════════════════════════ */
const footerYear = document.getElementById('footerYear');
if (footerYear) footerYear.textContent = new Date().getFullYear();

/* ══════════════════════════════════════
   18. ANIMATED FLOATING SHAPES  – parallax
══════════════════════════════════════ */
const shapes = document.querySelectorAll('.shape');
window.addEventListener('mousemove', (e) => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;

    shapes.forEach((shape, i) => {
        const depth = (i + 1) * 6;
        shape.style.transform = `translate(${dx * depth}px, ${dy * depth}px)`;
    });
}, { passive: true });

/* ══════════════════════════════════════
   19. NAVBAR HIGHLIGHT UX (debounced)
══════════════════════════════════════ */
function debounce(fn, ms) {
    let t;
    return (...args) => {
        clearTimeout(t);
        t = setTimeout(() => fn(...args), ms);
    };
}
window.addEventListener('scroll', debounce(updateActiveNav, 60), { passive: true });

/* ══════════════════════════════════════
   20. RESUME DOWNLOAD FALLBACK
══════════════════════════════════════ */
const dlResume = document.getElementById('downloadResumeBtn');
if (dlResume) {
    dlResume.addEventListener('click', function (e) {
        // If no actual resume.pdf exists, show a toast instead of broken link
        const href = this.getAttribute('href');
        if (href === 'resume.pdf') {
            e.preventDefault();
            showToast('📄 Resume will be available soon! Connect via LinkedIn for now.');
        }
    });
}

/* ══════════════════════════════════════
   21. TOAST NOTIFICATION
══════════════════════════════════════ */
function showToast(message, duration = 3500) {
    const existing = document.querySelector('.toast-notification');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.textContent = message;
    toast.style.cssText = `
    position: fixed;
    bottom: 80px;
    left: 50%;
    transform: translateX(-50%) translateY(20px);
    background: var(--bg-card);
    border: 1px solid var(--border-color);
    color: var(--text-primary);
    padding: 14px 24px;
    border-radius: 12px;
    font-size: 0.9rem;
    font-weight: 500;
    z-index: 9000;
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    box-shadow: 0 8px 32px rgba(0,0,0,0.4);
    opacity: 0;
    transition: opacity 0.3s ease, transform 0.3s ease;
    white-space: nowrap;
    max-width: 90vw;
    text-align: center;
  `;
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateX(-50%) translateY(0)';
        });
    });

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(10px)';
        setTimeout(() => toast.remove(), 350);
    }, duration);
}

/* ══════════════════════════════════════
   22. INTERSECTION: ENSURE HERO REVEALS
══════════════════════════════════════ */
// Reveal hero immediately after loader clears
window.addEventListener('load', () => {
    setTimeout(() => {
        document.querySelectorAll('#home .reveal-up, #home .reveal-right').forEach((el, i) => {
            setTimeout(() => el.classList.add('revealed'), i * 120);
        });
    }, 500);
});

/* ══════════════════════════════════════
   23. SECTION COLOUR-SHIFT BACKGROUND
══════════════════════════════════════ */
// Subtle hue glow behind active section
const sectionHues = {
    home: '#7c3aed',
    about: '#06b6d4',
    skills: '#7c3aed',
    projects: '#f59e0b',
    achievements: '#06b6d4',
    contact: '#7c3aed',
};

const bgObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const id = entry.target.id;
            const col = sectionHues[id];
            if (col) {
                document.querySelector('.shape-1').style.background =
                    `radial-gradient(circle, ${col}, transparent)`;
            }
        }
    });
}, { threshold: 0.4 });

sections.forEach(s => bgObserver.observe(s));

/* ══════════════════════════════════════
   24. LIVE DEMO BUTTONS – real links active
══════════════════════════════════════ */
// All live demo buttons now link to GitHub Pages – no interception needed.

console.log('%c Gowsic M S – Portfolio loaded! 🚀', 'color:#7c3aed;font-size:1.2rem;font-weight:bold;');
