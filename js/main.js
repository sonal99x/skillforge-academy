/* ============================================================
   SkillForge Academy - Main JavaScript File
   Features: jQuery, Dark/Light Mode, Sticky Navbar,
   Mobile Menu, Smooth Scroll, Counters, Filtering,
   FAQ Accordion, Modals, Form Validation, Swiper, AOS
   ============================================================ */

$(document).ready(function () {

  /* ─────────────────────────────────────────────
     FEATURE: AOS (Animate On Scroll) Initialization
  ───────────────────────────────────────────── */
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 750,
      easing: 'ease-out-cubic',
      once: true,
      offset: 60,
      delay: 50,
    });
  }

  /* ─────────────────────────────────────────────
     FEATURE: Reading Progress Bar
  ───────────────────────────────────────────── */
  $('body').prepend('<div class="progress-bar-top" id="reading-progress"></div>');

  $(window).on('scroll', function () {
    const scrollTop = $(this).scrollTop();
    const docHeight = $(document).height() - $(this).height();
    const progress = (scrollTop / docHeight) * 100;
    $('#reading-progress').css('width', progress + '%');
  });

  /* ─────────────────────────────────────────────
     JQUERY FEATURE: Dark / Light Mode Toggle
  ───────────────────────────────────────────── */
  const savedTheme = localStorage.getItem('skillforge-theme') || 'light';
  $('html').attr('data-theme', savedTheme);
  updateThemeIcon(savedTheme);

  $('#theme-toggle').on('click', function () {
    const current = $('html').attr('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    $('html').attr('data-theme', next);
    localStorage.setItem('skillforge-theme', next);
    updateThemeIcon(next);
  });

  function updateThemeIcon(theme) {
    const icon = theme === 'dark' ? 'fa-sun' : 'fa-moon';
    $('#theme-toggle i').removeClass('fa-sun fa-moon').addClass(icon);
  }

  /* ─────────────────────────────────────────────
     JQUERY FEATURE: Sticky Navbar on Scroll
  ───────────────────────────────────────────── */
  $(window).on('scroll', function () {
    const scrollY = $(this).scrollTop();
    if (scrollY > 50) {
      $('#navbar').addClass('scrolled');
    } else {
      $('#navbar').removeClass('scrolled');
    }
  });

  /* ─────────────────────────────────────────────
     JQUERY FEATURE: Mobile Menu Toggle
  ───────────────────────────────────────────── */
  // Create overlay dynamically
  if ($('#nav-overlay').length === 0) {
    $('body').append('<div class="nav-overlay" id="nav-overlay"></div>');
  }

  $('#mobile-menu-toggle').on('click', function () {
    openMobileMenu();
  });

  $('#nav-overlay').on('click', function () {
    closeMobileMenu();
  });

  // Close menu on nav link click
  $('.nav-link').on('click', function () {
    closeMobileMenu();
  });

  function openMobileMenu() {
    $('#nav-menu').addClass('open');
    $('#nav-overlay').addClass('show');
    $('body').css('overflow', 'hidden');
    $('#mobile-menu-toggle i').removeClass('fa-bars').addClass('fa-times');
  }

  function closeMobileMenu() {
    $('#nav-menu').removeClass('open');
    $('#nav-overlay').removeClass('show');
    $('body').css('overflow', '');
    $('#mobile-menu-toggle i').removeClass('fa-times').addClass('fa-bars');
  }

  /* ─────────────────────────────────────────────
     JQUERY FEATURE: Smooth Scroll to Sections
  ───────────────────────────────────────────── */
  $('a[href^="#"]').on('click', function (e) {
    const target = $(this.getAttribute('href'));
    if (target.length) {
      e.preventDefault();
      const offset = target.offset().top - parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height'), 10) - 20;
      $('html, body').animate({ scrollTop: offset }, 600, 'swing');
    }
  });

  /* ─────────────────────────────────────────────
     JQUERY FEATURE: Back to Top Button
  ───────────────────────────────────────────── */
  $('body').append('<button id="back-to-top" aria-label="Back to top"><i class="fas fa-arrow-up"></i></button>');

  $(window).on('scroll', function () {
    if ($(this).scrollTop() > 400) {
      $('#back-to-top').addClass('show');
    } else {
      $('#back-to-top').removeClass('show');
    }
  });

  $(document).on('click', '#back-to-top', function () {
    $('html, body').animate({ scrollTop: 0 }, 500, 'swing');
  });

  /* ─────────────────────────────────────────────
     JQUERY FEATURE: Active Navigation Link Highlight
  ───────────────────────────────────────────── */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  $('.nav-link').each(function () {
    const href = $(this).attr('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      $(this).addClass('active');
    }
  });

  /* ─────────────────────────────────────────────
     JQUERY FEATURE: Animated Counters (CountUp)
  ───────────────────────────────────────────── */
  let countersStarted = false;

  function startCounters() {
    if (countersStarted) return;
    countersStarted = true;

    $('.stat-number[data-count]').each(function () {
      const $el = $(this);
      const target = parseInt($el.data('count'), 10);
      const suffix = $el.data('suffix') || '';
      const prefix = $el.data('prefix') || '';
      let current = 0;
      const duration = 2000;
      const increment = target / (duration / 16);

      const timer = setInterval(function () {
        current += increment;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        $el.text(prefix + Math.floor(current).toLocaleString() + suffix);
      }, 16);
    });
  }

  // Intersection Observer for triggering counters
  if ('IntersectionObserver' in window) {
    const statsObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          startCounters();
          statsObserver.disconnect();
        }
      });
    }, { threshold: 0.3 });

    const statsSection = document.querySelector('.stats-section');
    if (statsSection) statsObserver.observe(statsSection);
  }

  /* ─────────────────────────────────────────────
     JQUERY FEATURE: FAQ Accordion
  ───────────────────────────────────────────── */
  $(document).on('click', '.faq-question', function () {
    const $item = $(this).closest('.faq-item');
    const $answer = $item.find('.faq-answer');
    const isOpen = $item.hasClass('active');

    // Close all others
    $('.faq-item.active').not($item).each(function () {
      $(this).removeClass('active');
      $(this).find('.faq-answer').slideUp(300);
    });

    if (isOpen) {
      $item.removeClass('active');
      $answer.slideUp(300);
    } else {
      $item.addClass('active');
      $answer.slideDown(300);
    }
  });

  /* ─────────────────────────────────────────────
     JQUERY FEATURE: FAQ Search Filter
  ───────────────────────────────────────────── */
  $(document).on('input', '#faq-search', function () {
    const query = $(this).val().toLowerCase().trim();
    $('.faq-item').each(function () {
      const question = $(this).find('.faq-question').text().toLowerCase();
      const answer = $(this).find('.faq-answer').text().toLowerCase();
      const match = question.includes(query) || answer.includes(query);
      $(this).toggle(match);
    });
    if (query === '') {
      $('.faq-item').show();
    }
  });

  /* ─────────────────────────────────────────────
     JQUERY FEATURE: Course Filter Buttons
  ───────────────────────────────────────────── */
  $(document).on('click', '.filter-btn', function () {
    $('.filter-btn').removeClass('active');
    $(this).addClass('active');

    const filter = $(this).data('filter');
    filterCourses(filter);
  });

  function filterCourses(category) {
    const $cards = $('.course-card');
    if (category === 'all') {
      $cards.parent().show();
      $cards.parent().css('animation', 'fadeInUp 0.4s ease forwards');
    } else {
      $cards.each(function () {
        const cardCat = $(this).data('category');
        if (cardCat === category) {
          $(this).parent().show().css('animation', 'fadeInUp 0.4s ease forwards');
        } else {
          $(this).parent().hide();
        }
      });
    }
    checkNoResults('.courses-grid');
  }

  function checkNoResults(gridSelector) {
    const $grid = $(gridSelector);
    if ($grid.length === 0) return;
    const visible = $grid.children(':visible').length;
    if (visible === 0) {
      if ($grid.find('.no-results').length === 0) {
        $grid.append(`
          <div class="no-results" style="grid-column:1/-1">
            <i class="fas fa-search"></i>
            <h3>No courses found</h3>
            <p>Try a different filter or search term.</p>
          </div>
        `);
      }
    } else {
      $grid.find('.no-results').remove();
    }
  }

  /* ─────────────────────────────────────────────
     JQUERY FEATURE: Course Search Input Filter
  ───────────────────────────────────────────── */
  $(document).on('input', '#course-search', function () {
    const query = $(this).val().toLowerCase().trim();
    const $cards = $('.course-card');

    $cards.each(function () {
      const title = $(this).find('.course-card-title').text().toLowerCase();
      const instructor = $(this).find('.course-instructor span').text().toLowerCase();
      const category = $(this).find('.course-category-tag').text().toLowerCase();
      const match = title.includes(query) || instructor.includes(query) || category.includes(query);
      $(this).parent().toggle(match);
    });

    // Reset filter buttons if typing
    if (query !== '') {
      $('.filter-btn').removeClass('active');
      $('.filter-btn[data-filter="all"]').addClass('active');
    }

    checkNoResults('.courses-grid');
  });

  /* ─────────────────────────────────────────────
     JQUERY FEATURE: Modal System
  ───────────────────────────────────────────── */
  // Open modal
  $(document).on('click', '[data-modal]', function () {
    const modalId = $(this).data('modal');
    openModal(modalId);
  });

  // Close modal via close button
  $(document).on('click', '.modal-close, [data-modal-dismiss]', function () {
    closeModal();
  });

  // Close modal on overlay click
  $(document).on('click', '.modal-overlay', function (e) {
    if ($(e.target).hasClass('modal-overlay')) {
      closeModal();
    }
  });

  // Close modal on Escape key
  $(document).on('keydown', function (e) {
    if (e.key === 'Escape') { closeModal(); closeMobileMenu(); }
  });

  function openModal(id) {
    $('#' + id).addClass('active');
    $('body').css('overflow', 'hidden');
  }

  function closeModal() {
    $('.modal-overlay').removeClass('active');
    $('body').css('overflow', '');
  }

  /* ─────────────────────────────────────────────
     JQUERY FEATURE: Course Detail Modal (dynamic)
  ───────────────────────────────────────────── */
  $(document).on('click', '.course-card .btn-outline', function (e) {
    e.stopPropagation();
    const $card = $(this).closest('.course-card');
    openCourseModal($card);
  });

  $(document).on('click', '.course-card', function () {
    openCourseModal($(this));
  });

  function openCourseModal($card) {
    const title = $card.find('.course-card-title').text();
    const instructor = $card.find('.course-instructor span').text();
    const instructorImg = $card.find('.course-instructor img').attr('src');
    const rating = $card.find('.rating-num').text();
    const reviews = $card.find('.reviews').text();
    const price = $card.find('.price-current').text();
    const origPrice = $card.find('.price-original').text();
    const category = $card.find('.course-category-tag').text();
    const img = $card.find('.course-card-thumb img').attr('src');
    const level = $card.find('.course-meta span:nth-child(1)').text().trim();
    const duration = $card.find('.course-meta span:nth-child(2)').text().trim();

    const highlights = $card.data('highlights') || [
      'Industry-leading curriculum',
      'Real-world projects',
      'Certificate of completion',
      'Lifetime access',
      'Expert instructor support'
    ];

    let highlightHtml = '';
    if (Array.isArray(highlights)) {
      highlights.forEach(function(h) {
        highlightHtml += `<li><i class="fas fa-check-circle" style="color:var(--secondary);margin-right:8px"></i>${h}</li>`;
      });
    }

    const modalHtml = `
      <div class="modal-overlay active" id="course-modal-dynamic">
        <div class="modal" style="max-width:820px">
          <div class="modal-header">
            <h3 class="modal-title">${title}</h3>
            <button class="modal-close"><i class="fas fa-times"></i></button>
          </div>
          <div class="modal-body">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px">
              <div>
                <img src="${img}" alt="${title}" style="width:100%;border-radius:12px;margin-bottom:16px;max-height:200px;object-fit:cover" loading="lazy">
                <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
                  <img src="${instructorImg}" alt="${instructor}" style="width:40px;height:40px;border-radius:50%;object-fit:cover">
                  <div>
                    <div style="font-weight:600;font-size:0.95rem;color:var(--text)">${instructor}</div>
                    <div style="font-size:0.8rem;color:var(--text-light)">Course Instructor</div>
                  </div>
                </div>
                <div style="background:var(--bg-secondary);border-radius:12px;padding:16px">
                  <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;text-align:center">
                    <div>
                      <div style="font-weight:700;color:var(--text);font-family:var(--font-sans)">${rating} ⭐</div>
                      <div style="font-size:0.78rem;color:var(--text-light)">${reviews}</div>
                    </div>
                    <div>
                      <div style="font-weight:700;color:var(--text);font-family:var(--font-sans)">${level}</div>
                      <div style="font-size:0.78rem;color:var(--text-light)">Level</div>
                    </div>
                    <div>
                      <div style="font-weight:700;color:var(--text);font-family:var(--font-sans)">${duration}</div>
                      <div style="font-size:0.78rem;color:var(--text-light)">Duration</div>
                    </div>
                    <div>
                      <div style="font-weight:700;color:var(--primary);font-family:var(--font-sans)">${category}</div>
                      <div style="font-size:0.78rem;color:var(--text-light)">Category</div>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <h4 style="margin-bottom:16px;font-family:var(--font-sans)">What You'll Learn</h4>
                <ul style="list-style:none;margin-bottom:24px">${highlightHtml}</ul>
                <div style="margin-top:auto">
                  <div style="font-size:0.85rem;color:var(--text-light);margin-bottom:8px">Course Price</div>
                  <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px">
                    <span style="font-size:2rem;font-weight:800;font-family:var(--font-sans);color:var(--text)">${price}</span>
                    <span style="text-decoration:line-through;color:var(--text-lighter)">${origPrice}</span>
                  </div>
                  <a href="courses.html" class="btn btn-primary btn-lg" style="width:100%;justify-content:center">
                    <i class="fas fa-rocket"></i> Enroll Now
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Remove existing dynamic modal
    $('#course-modal-dynamic').remove();
    $('body').append(modalHtml);
    $('body').css('overflow', 'hidden');

    $('#course-modal-dynamic .modal-overlay').on('click', function(e) {
      if ($(e.target).is(this)) closeModal();
    });
  }

  /* ─────────────────────────────────────────────
     JQUERY FEATURE: Form Validation (Contact + Newsletter)
  ───────────────────────────────────────────── */
  $(document).on('submit', '#contact-form', function (e) {
    e.preventDefault();
    let valid = true;

    // Validate Name
    const name = $('#contact-name').val().trim();
    if (name.length < 2) {
      showError('#contact-name', 'Please enter your full name (minimum 2 characters).');
      valid = false;
    } else {
      showSuccess('#contact-name');
    }

    // Validate Email
    const email = $('#contact-email').val().trim();
    if (!isValidEmail(email)) {
      showError('#contact-email', 'Please enter a valid email address.');
      valid = false;
    } else {
      showSuccess('#contact-email');
    }

    // Validate Subject
    const subject = $('#contact-subject').val().trim();
    if (subject.length < 3) {
      showError('#contact-subject', 'Please enter a subject for your message.');
      valid = false;
    } else {
      showSuccess('#contact-subject');
    }

    // Validate Message
    const message = $('#contact-message').val().trim();
    if (message.length < 20) {
      showError('#contact-message', 'Please enter a message of at least 20 characters.');
      valid = false;
    } else {
      showSuccess('#contact-message');
    }

    if (valid) {
      const $btn = $(this).find('button[type="submit"]');
      $btn.prop('disabled', true).html('<i class="fas fa-spinner fa-spin"></i> Sending...');

      // Simulate AJAX submission
      setTimeout(function () {
        showToast('success', 'Message sent successfully! We\'ll respond within 24 hours.');
        $('#contact-form')[0].reset();
        $('.form-control').removeClass('success error');
        $btn.prop('disabled', false).html('<i class="fas fa-paper-plane"></i> Send Message');
      }, 1800);
    }
  });

  // Newsletter form submission
  $(document).on('submit', '.newsletter-form, #footer-newsletter', function (e) {
    e.preventDefault();
    const $input = $(this).find('input[type="email"]');
    const email = $input.val().trim();

    if (!isValidEmail(email)) {
      showToast('error', 'Please enter a valid email address.');
      return;
    }

    const $btn = $(this).find('button[type="submit"]');
    $btn.prop('disabled', true).html('<i class="fas fa-spinner fa-spin"></i>');

    setTimeout(function () {
      showToast('success', '🎉 Subscribed! Check your inbox for a welcome email.');
      $input.val('');
      $btn.prop('disabled', false).html('Subscribe');
    }, 1200);
  });

  function showError(selector, message) {
    $(selector).addClass('error').removeClass('success');
    const errorEl = $(selector).siblings('.form-error');
    if (errorEl.length) {
      errorEl.html('<i class="fas fa-exclamation-circle"></i> ' + message).addClass('show');
    }
  }

  function showSuccess(selector) {
    $(selector).addClass('success').removeClass('error');
    $(selector).siblings('.form-error').removeClass('show');
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  /* ─────────────────────────────────────────────
     FEATURE: Toast Notification System
  ───────────────────────────────────────────── */
  window.showToast = function (type, message, duration) {
    duration = duration || 3500;
    const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', info: 'fa-info-circle' };
    const icon = icons[type] || icons.info;

    $('#skillforge-toast').remove();

    const $toast = $(`
      <div class="toast ${type}" id="skillforge-toast">
        <i class="fas ${icon}"></i>
        <span class="toast-message">${message}</span>
      </div>
    `);

    $('body').append($toast);
    setTimeout(() => $toast.addClass('show'), 10);
    setTimeout(() => {
      $toast.removeClass('show');
      setTimeout(() => $toast.remove(), 350);
    }, duration);
  };

  /* ─────────────────────────────────────────────
     FEATURE: Hero Swiper Slider
  ───────────────────────────────────────────── */
  if (document.querySelector('.hero-swiper')) {
    new Swiper('.hero-swiper', {
      loop: true,
      autoplay: { delay: 5000, disableOnInteraction: false },
      effect: 'fade',
      fadeEffect: { crossFade: true },
      speed: 1500,
    });
  }

  /* ─────────────────────────────────────────────
     FEATURE: Testimonials Swiper Slider
  ───────────────────────────────────────────── */
  if (document.querySelector('.testimonial-swiper')) {
    new Swiper('.testimonial-swiper', {
      loop: true,
      autoplay: { delay: 4500, disableOnInteraction: false },
      slidesPerView: 1,
      spaceBetween: 24,
      speed: 700,
      pagination: { el: '.testimonial-swiper .swiper-pagination', clickable: true },
      breakpoints: {
        768: { slidesPerView: 2 },
        1024: { slidesPerView: 3 },
      },
    });
  }

  /* ─────────────────────────────────────────────
     FEATURE: Skill Progress Bar Animation
  ───────────────────────────────────────────── */
  if ('IntersectionObserver' in window) {
    const skillObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          $(entry.target).find('.skill-bar-fill').each(function () {
            const width = $(this).data('width') || '80%';
            $(this).css('width', width);
          });
        }
      });
    }, { threshold: 0.3 });

    document.querySelectorAll('.skill-bars').forEach(el => skillObserver.observe(el));
  }

  /* ─────────────────────────────────────────────
     FEATURE: Scroll-Triggered Section Reveal
  ───────────────────────────────────────────── */
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal-on-scroll').forEach(el => revealObserver.observe(el));
  }

  /* ─────────────────────────────────────────────
     FEATURE: Tab System
  ───────────────────────────────────────────── */
  $(document).on('click', '.tab-btn', function () {
    const tabGroup = $(this).closest('.tabs-nav').data('tabs');
    const target = $(this).data('tab');

    $(this).closest('.tabs-nav').find('.tab-btn').removeClass('active');
    $(this).addClass('active');

    $(`[data-tab-content="${tabGroup}"] .tab-pane`).removeClass('active').hide();
    $(`[data-tab-content="${tabGroup}"] #${target}`).addClass('active').fadeIn(300);
  });

  /* ─────────────────────────────────────────────
     FEATURE: Dynamic Navigation Scrollspy
  ───────────────────────────────────────────── */
  if (window.location.pathname.includes('index') || window.location.pathname === '/' || window.location.pathname === '') {
    $(window).on('scroll', function () {
      const scrollPos = $(this).scrollTop() + 120;
      $('section[id]').each(function () {
        const top = $(this).offset().top;
        const bottom = top + $(this).outerHeight();
        const id = $(this).attr('id');
        if (scrollPos >= top && scrollPos <= bottom) {
          $('.nav-link').removeClass('active');
          $(`.nav-link[href="#${id}"]`).addClass('active');
        }
      });
    });
  }

  /* ─────────────────────────────────────────────
     FEATURE: Alert Banner dismiss
  ───────────────────────────────────────────── */
  $(document).on('click', '.alert-banner-close', function () {
    $(this).closest('.alert-banner').slideUp(200);
  });

  /* ─────────────────────────────────────────────
     FEATURE: Copy to Clipboard for code snippets
  ───────────────────────────────────────────── */
  $(document).on('click', '.copy-btn', function () {
    const text = $(this).siblings('code').text();
    navigator.clipboard.writeText(text).then(function () {
      showToast('success', 'Copied to clipboard!', 2000);
    });
  });

  /* ─────────────────────────────────────────────
     FEATURE: Lazy loading polyfill for older browsers
  ───────────────────────────────────────────── */
  if ('loading' in HTMLImageElement.prototype === false) {
    const images = document.querySelectorAll('img[loading="lazy"]');
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src || img.src;
          observer.unobserve(img);
        }
      });
    });
    images.forEach(img => observer.observe(img));
  }

  /* ─────────────────────────────────────────────
     FEATURE: Keyboard navigation for modal
  ───────────────────────────────────────────── */
  $(document).on('keydown', '.modal-overlay.active', function (e) {
    if (e.key === 'Tab') {
      const focusable = $(this).find('button, a, input, select, textarea, [tabindex]').filter(':visible');
      const first = focusable.first();
      const last = focusable.last();
      if (e.shiftKey && document.activeElement === first[0]) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last[0]) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ─────────────────────────────────────────────
     FEATURE: Resource Filter (Resources page)
  ───────────────────────────────────────────── */
  $(document).on('click', '.resource-filter-btn', function () {
    $('.resource-filter-btn').removeClass('active');
    $(this).addClass('active');
    const filter = $(this).data('filter');

    if (filter === 'all') {
      $('.resource-card').parent().show().css('animation', 'fadeInUp 0.4s ease forwards');
    } else {
      $('.resource-card').each(function () {
        const type = $(this).data('type');
        if (type === filter) {
          $(this).parent().show().css('animation', 'fadeInUp 0.4s ease forwards');
        } else {
          $(this).parent().hide();
        }
      });
    }
  });

  /* ─────────────────────────────────────────────
     FEATURE: Testimonial filter (Success Stories)
  ───────────────────────────────────────────── */
  $(document).on('click', '.story-filter-btn', function () {
    $('.story-filter-btn').removeClass('active');
    $(this).addClass('active');
    const filter = $(this).data('filter');

    if (filter === 'all') {
      $('.story-card').parent().show();
    } else {
      $('.story-card').each(function () {
        const course = $(this).data('course');
        if (course === filter) {
          $(this).parent().show();
        } else {
          $(this).parent().hide();
        }
      });
    }
  });

  /* ─────────────────────────────────────────────
     FEATURE: Initialize page with animation class
  ───────────────────────────────────────────── */
  $('main').addClass('page-transition');

}); // End document.ready
