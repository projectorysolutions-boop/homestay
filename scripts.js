/* ═══════════════════════════════════════════════════════════
   VQuint × Maison Terra — Interactions
   ═══════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
    initNavScroll();
    initMobileMenu();
    initScrollAnimations();
    initCountUp();
});

/* ─── NAVIGATION SCROLL EFFECT ─── */
function initNavScroll() {
    const nav = document.getElementById('mainNav');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;

        if (scrollY > 80) {
            nav.classList.add('nav--scrolled');
        } else {
            nav.classList.remove('nav--scrolled');
        }

        lastScroll = scrollY;
    }, { passive: true });
}

/* ─── MOBILE MENU ─── */
function initMobileMenu() {
    const toggle = document.getElementById('mobileToggle');
    const links = document.getElementById('navLinks');

    if (!toggle || !links) return;

    toggle.addEventListener('click', () => {
        links.classList.toggle('nav__links--open');
        toggle.classList.toggle('is-active');
    });

    // Close on link click
    links.querySelectorAll('.nav__link').forEach(link => {
        link.addEventListener('click', () => {
            links.classList.remove('nav__links--open');
            toggle.classList.remove('is-active');
        });
    });
}

/* ─── SCROLL ANIMATIONS (Intersection Observer) ─── */
function initScrollAnimations() {
    const elements = document.querySelectorAll('[data-animate]');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = entry.target.dataset.delay || 0;
                setTimeout(() => {
                    entry.target.classList.add('is-visible');
                }, parseInt(delay));
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -60px 0px'
    });

    elements.forEach(el => observer.observe(el));
}

/* ─── COUNT-UP ANIMATION ─── */
function initCountUp() {
    const counters = document.querySelectorAll('[data-count]');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.dataset.count);
                animateCount(el, target);
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(c => observer.observe(c));
}

function animateCount(el, target) {
    const duration = 1800;
    const start = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease-out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);

        el.textContent = current;

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

/* ─── SMOOTH SCROLL ─── */
function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

/* ─── BOOKING FORM — Multi-Step ─── */
let currentStep = 1;

function nextStep(step) {
    // Basic validation for step 1
    if (currentStep === 1) {
        const nameInput = document.querySelector('[data-form-step="1"] input[type="text"]');
        const emailInput = document.querySelector('[data-form-step="1"] input[type="email"]');

        if (nameInput && !nameInput.value.trim()) {
            nameInput.focus();
            nameInput.style.borderColor = 'rgba(196, 64, 64, 0.6)';
            setTimeout(() => nameInput.style.borderColor = '', 2000);
            return;
        }
        if (emailInput && !emailInput.value.trim()) {
            emailInput.focus();
            emailInput.style.borderColor = 'rgba(196, 64, 64, 0.6)';
            setTimeout(() => emailInput.style.borderColor = '', 2000);
            return;
        }
    }

    showStep(step);
}

function prevStep(step) {
    showStep(step);
}

function showStep(step) {
    // Hide all steps
    document.querySelectorAll('.booking__form-step').forEach(s => {
        s.classList.remove('booking__form-step--active');
    });

    // Show target step
    const target = document.querySelector(`[data-form-step="${step}"]`);
    if (target) {
        target.classList.add('booking__form-step--active');
    }

    // Update step indicators
    document.querySelectorAll('.booking__step').forEach(s => {
        const stepNum = parseInt(s.dataset.step);
        s.classList.remove('booking__step--active', 'booking__step--done');

        if (stepNum === step) {
            s.classList.add('booking__step--active');
        } else if (stepNum < step) {
            s.classList.add('booking__step--done');
        }
    });

    currentStep = step;

    // Scroll to form
    const wrapper = document.querySelector('.booking__form-wrapper');
    if (wrapper) {
        wrapper.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });
    }
}

function submitInquiry() {
    // Generate reference code
    const ref = 'VQ-2026-' + Math.random().toString(36).substring(2, 6).toUpperCase();
    const refEl = document.getElementById('refCode');
    if (refEl) refEl.textContent = ref;

    // Hide all steps, show success
    document.querySelectorAll('.booking__form-step').forEach(s => {
        s.classList.remove('booking__form-step--active');
    });

    const success = document.querySelector('[data-form-step="success"]');
    if (success) {
        success.classList.add('booking__form-step--active');
    }

    // Mark all steps done
    document.querySelectorAll('.booking__step').forEach(s => {
        s.classList.remove('booking__step--active');
        s.classList.add('booking__step--done');
    });
}

/* ─── CONCIERGE FORM — Single-Step Submit ─── */
function submitConcierge() {
    const form = document.getElementById('conciergeForm');
    const nameInput = document.getElementById('cf-name');
    const emailInput = document.getElementById('cf-email');

    // Basic validation
    if (!nameInput.value.trim()) {
        nameInput.focus();
        nameInput.style.borderColor = '#c44040';
        setTimeout(() => nameInput.style.borderColor = '', 2000);
        return;
    }
    if (!emailInput.value.trim() || !emailInput.value.includes('@')) {
        emailInput.focus();
        emailInput.style.borderColor = '#c44040';
        setTimeout(() => emailInput.style.borderColor = '', 2000);
        return;
    }

    // Generate reference
    const ref = 'VQ-2026-' + Math.random().toString(36).substring(2, 6).toUpperCase();
    document.getElementById('conciergeRef').textContent = ref;

    // Hide form, show success
    form.style.display = 'none';
    const success = document.getElementById('conciergeSuccess');
    success.classList.add('concierge__success--active');
}

/* ─── PROPERTY PRE-SELECT ─── */
function preselectProperty(name) {
    // Try new concierge form first, fallback to legacy
    const select = document.getElementById('cf-property') || document.getElementById('propertySelect');
    if (select) {
        for (let i = 0; i < select.options.length; i++) {
            if (select.options[i].text.includes(name)) {
                select.selectedIndex = i;
                break;
            }
        }
        // Scroll to concierge section
        const section = document.getElementById('booking');
        if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

/* ─── AVAILABILITY PULSE — Simulated Real-Time ─── */
(function simulateAvailabilityPulse() {
    const pulseTexts = document.querySelectorAll('.pulse-text');
    if (!pulseTexts.length) return;

    // Simulated next-available windows
    const windows = [
        'Available — Next: Mar 8–22',
        'Available — Next: Mar 15–29',
        'Available — Next: Apr 1–14',
    ];

    let index = 0;
    setInterval(() => {
        index = (index + 1) % windows.length;
        const mainPulse = document.querySelector('.property-feature__availability-pulse .pulse-text');
        if (mainPulse) {
            mainPulse.style.opacity = '0';
            setTimeout(() => {
                mainPulse.textContent = windows[index];
                mainPulse.style.opacity = '1';
            }, 300);
        }
    }, 5000);
})();
