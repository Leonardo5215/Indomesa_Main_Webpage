/* ============================================
   INDOMESA S.R.L. — Main JavaScript
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ---------- Navbar Scroll Effect ----------
  const navbar = document.querySelector('.navbar');
  const handleScroll = () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll);

  // ---------- Mobile Menu ----------
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('active');
      document.body.classList.toggle('no-scroll');
    });

    // Close menu when a link is clicked
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
        document.body.classList.remove('no-scroll');
      });
    });
  }

  // ---------- Active Nav Link on Scroll ----------
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-links a[href^="#"]');

  const activateNavLink = () => {
    const scrollPos = window.scrollY + 150;
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      if (scrollPos >= top && scrollPos < top + height) {
        navItems.forEach(item => {
          item.classList.remove('active');
          if (item.getAttribute('href') === `#${id}`) {
            item.classList.add('active');
          }
        });
      }
    });
  };
  window.addEventListener('scroll', activateNavLink);

  // ---------- Scroll Reveal (Intersection Observer) ----------
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // ---------- Animated Counters ----------
  const counters = document.querySelectorAll('[data-count]');
  let countersAnimated = false;

  const animateCounters = () => {
    if (countersAnimated) return;

    counters.forEach(counter => {
      const target = parseInt(counter.getAttribute('data-count'));
      const suffix = counter.getAttribute('data-suffix') || '';
      const prefix = counter.getAttribute('data-prefix') || '';
      const duration = 2000;
      const startTime = performance.now();

      const updateCounter = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Ease out cubic
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(easeOut * target);

        counter.textContent = prefix + current.toLocaleString() + suffix;

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = prefix + target.toLocaleString() + suffix;
        }
      };

      requestAnimationFrame(updateCounter);
    });

    countersAnimated = true;
  };

  // Trigger counter animation when hero stats come into view
  const statsSection = document.querySelector('.hero-stats');
  if (statsSection) {
    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounters();
          statsObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    statsObserver.observe(statsSection);
  }

  // ---------- Smooth Scroll for Anchor Links ----------
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ---------- Form Handling ----------
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name    = contactForm.querySelector('#name')?.value.trim() || '';
      const company = contactForm.querySelector('#company')?.value.trim() || '';
      const email   = contactForm.querySelector('#email')?.value.trim() || '';
      const service = contactForm.querySelector('#service')?.value || '';
      const message = contactForm.querySelector('#message')?.value.trim() || '';

      // 1) Save to platform localStorage so it appears in Solicitudes de Servicios
      const existing = JSON.parse(localStorage.getItem('indomesa_solicitudes') || '[]');
      existing.unshift({
        id: Date.now(),
        fecha: new Date().toLocaleDateString('es-DO'),
        nombre: name,
        empresa: company,
        email,
        servicio: service || 'Consulta General',
        mensaje: message,
        estado: 'nueva'
      });
      localStorage.setItem('indomesa_solicitudes', JSON.stringify(existing));

      // 2) Open mailto to info@indomesa.com pre-filled with the form data
      const subject = encodeURIComponent(`Solicitud de Auditoría — ${company || name}`);
      const body = encodeURIComponent(
        `Nombre: ${name}\nEmpresa: ${company}\nEmail: ${email}\nServicio de interés: ${service}\n\nMensaje:\n${message}`
      );
      window.location.href = `mailto:info@indomesa.com?subject=${subject}&body=${body}`;

      // 3) Show success feedback
      const submitBtn = contactForm.querySelector('.btn-submit');
      const originalText = submitBtn.innerHTML;
      submitBtn.innerHTML = '✓ ¡Solicitud enviada!';
      submitBtn.style.background = 'linear-gradient(135deg, #2ecc71, #27ae60)';

      setTimeout(() => {
        submitBtn.innerHTML = originalText;
        submitBtn.style.background = '';
        contactForm.reset();
      }, 3500);
    });
  }


  // ---------- Parallax Effect on Hero ----------
  const heroGlow = document.querySelector('.hero-glow');
  if (heroGlow) {
    window.addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 30;
      const y = (e.clientY / window.innerHeight - 0.5) * 30;
      heroGlow.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
    });
  }

  // ---------- Typewriter Effect for Hero Label ----------
  const heroLabel = document.querySelector('.hero-label');
  if (heroLabel) {
    const text = heroLabel.textContent;
    heroLabel.textContent = '';
    heroLabel.style.visibility = 'visible';
    let charIndex = 0;

    const typeWriter = () => {
      if (charIndex < text.length) {
        heroLabel.textContent += text.charAt(charIndex);
        charIndex++;
        setTimeout(typeWriter, 50);
      }
    };

    setTimeout(typeWriter, 500);
  }
});

// ---------- Package Tab Switcher (global) ----------
function switchPkg(type, btn) {
  // Toggle panels
  document.getElementById('pkg-domotica').style.display = type === 'domotica' ? '' : 'none';
  document.getElementById('pkg-bms').style.display = type === 'bms' ? '' : 'none';
  // Toggle active tab button
  document.querySelectorAll('.pkg-tab').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');
}
