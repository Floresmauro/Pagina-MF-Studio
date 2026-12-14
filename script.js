/* ========================================
   MF-Studio — Interactions
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
  // ── Navbar scroll effect ──
  const navbar = document.getElementById('navbar');
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ── Mobile menu toggle ──
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  const setMenu = (open) => {
    hamburger.classList.toggle('active', open);
    navLinks.classList.toggle('open', open);
    document.documentElement.classList.toggle('menu-open', open);
    document.body.classList.toggle('menu-open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  };

  hamburger.addEventListener('click', () => {
    setMenu(!navLinks.classList.contains('open'));
  });

  // Close mobile menu on link click or Escape
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setMenu(false));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      setMenu(false);
      hamburger.focus();
    }
  });

  // ── Respect reduced motion for the demo video ──
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('video[autoplay]').forEach(v => {
      v.removeAttribute('autoplay');
      v.pause();
      v.controls = true;
    });
  }

  // ── Contact form ──
  const contactForm = document.getElementById('contactForm');
  if (contactForm) contactForm.addEventListener('submit', handleSubmit);

  // ── Reveal on scroll (Intersection Observer) ──
  const reveals = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  reveals.forEach(el => revealObserver.observe(el));

  // ── Stagger siblings (cards, tech items) ──
  document.querySelectorAll('.sol-grid, .tech-grid, .cases-grid, .pricing-grid, .hardware-grid').forEach(grid => {
    const children = grid.querySelectorAll('.reveal');
    children.forEach((child, i) => {
      child.style.transitionDelay = `${i * 0.12}s`;
    });
  });

  // ── FAQ Accordion ──
  document.querySelectorAll('.faq-question').forEach(button => {
    button.addEventListener('click', () => {
      const item = button.closest('.faq-item');
      const isAlreadyActive = item.classList.contains('active');
      
      // Close other open FAQs
      document.querySelectorAll('.faq-item').forEach(other => {
        other.classList.remove('active');
        other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      });

      // Toggle current
      if (!isAlreadyActive) {
        item.classList.add('active');
        button.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // ── Active nav link highlight ──
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

  const highlightNav = () => {
    let current = '';
    sections.forEach(section => {
      const top = section.offsetTop - 120;
      if (window.scrollY >= top) {
        current = section.getAttribute('id');
      }
    });
    navAnchors.forEach(a => {
      a.classList.remove('active');
      if (a.getAttribute('href') === `#${current}`) {
        a.classList.add('active');
      }
    });
  };
  window.addEventListener('scroll', highlightNav, { passive: true });
});

// ── Contact form handler ──
async function handleSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('.form-submit');
  const status = document.getElementById('formStatus');
  const origText = btn.textContent;
  const formData = new FormData(form);

  // Set loading state
  btn.textContent = 'Enviando...';
  btn.disabled = true;
  if (status) { status.textContent = ''; status.classList.remove('error'); }

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: formData,
      headers: {
        'Accept': 'application/json'
      }
    });

    if (response.ok) {
      // Success state
      btn.textContent = '✓ Enviado';
      btn.style.background = 'var(--accent-green)';
      btn.style.boxShadow = '0 4px 24px rgba(16,185,129,.35)';
      form.reset();
      if (status) status.textContent = '¡Gracias! Recibimos tu consulta y te respondemos a la brevedad.';
    } else {
      // Error from server
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || 'Error al enviar');
    }
  } catch (error) {
    console.error('Form submission error:', error);
    btn.textContent = '✕ Error';
    btn.style.background = 'var(--accent-red, #ff4d4d)';
    if (status) {
      status.textContent = 'No pudimos enviar tu consulta. Probá de nuevo o escribinos por WhatsApp.';
      status.classList.add('error');
    }
  } finally {
    // Reset button after delay
    setTimeout(() => {
      btn.textContent = origText;
      btn.style.background = '';
      btn.style.boxShadow = '';
      btn.disabled = false;
    }, 4000);
  }

  return false;
}
