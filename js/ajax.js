/* ============================================================
   SkillForge Academy - AJAX JavaScript File
   AJAX Features:
     1. Load Courses from data/courses.json
     2. Load Resources from data/resources.json
     3. Load Testimonials from data/testimonials.json
     4. Live Course Search (AJAX simulation)
     5. Dynamic Category Filtering via AJAX
     6. Newsletter Subscription Simulation
   ============================================================ */

/* ─── Global State ─── */
const SkillForgeAJAX = {
  allCourses: [],
  allResources: [],
  allTestimonials: [],
  loaded: { courses: false, resources: false, testimonials: false },
};

/* ─────────────────────────────────────────────
   AJAX FEATURE 1: Load Courses from courses.json
   Used on: index.html (popular courses), courses.html
───────────────────────────────────────────── */
function loadCourses(options) {
  options = options || {};
  const targetSelector = options.target || '#courses-grid';
  const limit = options.limit || null;
  const showFilters = options.showFilters || false;
  const featured = options.featured || false;

  const $target = $(targetSelector);
  if (!$target.length) return;

  // Show loading spinner
  $target.html(`
    <div class="loading-spinner" style="grid-column:1/-1">
      <div class="spinner"></div>
    </div>
  `);

  if (window.SkillForgeData && window.SkillForgeData.courses) {
    var courses = window.SkillForgeData.courses;
    SkillForgeAJAX.allCourses = courses;
    SkillForgeAJAX.loaded.courses = true;
    var displayCourses = limit ? courses.slice(0, limit) : courses;
    renderCourses(displayCourses, $target);
    if (typeof AOS !== 'undefined') setTimeout(() => AOS.refresh(), 100);
    return;
  }

  $.ajax({
    url: 'data/courses.json',
    method: 'GET',
    dataType: 'json',
    success: function (courses) {
      SkillForgeAJAX.allCourses = courses;
      SkillForgeAJAX.loaded.courses = true;

      let displayCourses = courses;
      if (limit) displayCourses = courses.slice(0, limit);

      renderCourses(displayCourses, $target);

      // Re-initialize AOS for dynamically loaded content
      if (typeof AOS !== 'undefined') {
        setTimeout(() => AOS.refresh(), 100);
      }
    },
    error: function (xhr, status, error) {
      $target.html(`
        <div class="no-results" style="grid-column:1/-1">
          <i class="fas fa-exclamation-triangle"></i>
          <h3>Unable to load courses</h3>
          <p>Please check your connection and try again.</p>
          <button class="btn btn-primary mt-16" onclick="loadCourses(${JSON.stringify(options)})">
            <i class="fas fa-redo"></i> Retry
          </button>
        </div>
      `);
      console.error('AJAX Error loading courses:', error);
    }
  });
}

/* ─── Render Course Cards ─── */
function renderCourses(courses, $target) {
  if (!courses || courses.length === 0) {
    $target.html(`
      <div class="no-results" style="grid-column:1/-1">
        <i class="fas fa-search"></i>
        <h3>No courses found</h3>
        <p>Try adjusting your filters or search term.</p>
      </div>
    `);
    return;
  }

  let html = '';
  courses.forEach(function (course, index) {
    const discount = Math.round((1 - course.price / course.originalPrice) * 100);
    const badgeClass = getBadgeClass(course.badge);
    const starsHtml = generateStars(course.rating);
    const tagsHtml = course.tags ? course.tags.slice(0, 3).map(t => `<span class="tag">${t}</span>`).join('') : '';
    const highlightsJson = JSON.stringify(course.highlights).replace(/"/g, '&quot;');

    html += `
      <div data-aos="fade-up" data-aos-delay="${(index % 4) * 80}">
        <div class="course-card"
             data-category="${course.category}"
             data-id="${course.id}"
             data-highlights="${highlightsJson}">
          <div class="course-card-thumb">
            <img src="${course.image}" alt="${course.title}" loading="lazy">
            <span class="course-badge ${badgeClass}">${course.badge}</span>
            <div class="course-card-overlay">
              <span style="color:#fff;font-size:0.9rem;font-weight:600">
                <i class="fas fa-eye" style="margin-right:6px"></i>View Details
              </span>
            </div>
          </div>
          <div class="course-card-body">
            <span class="course-category-tag">${course.categoryLabel}</span>
            <h3 class="course-card-title">${course.title}</h3>
            <div class="course-instructor">
              <img src="${course.instructorAvatar}" alt="${course.instructor}" loading="lazy">
              <span>${course.instructor}</span>
            </div>
            <div class="course-rating">
              <div class="stars">${starsHtml}</div>
              <span class="rating-num">${course.rating}</span>
              <span class="reviews">(${course.reviews.toLocaleString()} reviews)</span>
            </div>
            <div class="course-meta">
              <span><i class="fas fa-signal"></i> ${course.level}</span>
              <span><i class="fas fa-clock"></i> ${course.duration}</span>
              <span><i class="fas fa-users"></i> ${(course.students / 1000).toFixed(1)}k</span>
            </div>
            <div class="tags mb-16">${tagsHtml}</div>
            <div class="course-price">
              <span class="price-current">$${course.price}</span>
              <span class="price-original">$${course.originalPrice}</span>
              <span class="price-discount">${discount}% off</span>
            </div>
          </div>
        </div>
      </div>
    `;
  });

  $target.html(html);
}

function getBadgeClass(badge) {
  const map = {
    'Bestseller': 'badge-bestseller',
    'Hot': 'badge-hot',
    'New': 'badge-new',
    'Top Rated': 'badge-top-rated'
  };
  return map[badge] || 'badge-new';
}

function generateStars(rating) {
  let stars = '';
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  for (let i = 0; i < full; i++) stars += '<i class="fas fa-star"></i>';
  if (half) stars += '<i class="fas fa-star-half-alt"></i>';
  return stars;
}

/* ─────────────────────────────────────────────
   AJAX FEATURE 2: Load Resources from resources.json
   Used on: resources.html
───────────────────────────────────────────── */
function loadResources(options) {
  options = options || {};
  const targetSelector = options.target || '#resources-grid';
  const limit = options.limit || null;

  const $target = $(targetSelector);
  if (!$target.length) return;

  $target.html(`
    <div class="loading-spinner" style="grid-column:1/-1">
      <div class="spinner"></div>
    </div>
  `);

  if (window.SkillForgeData && window.SkillForgeData.resources) {
    var resources = window.SkillForgeData.resources;
    SkillForgeAJAX.allResources = resources;
    SkillForgeAJAX.loaded.resources = true;
    var displayResources = limit ? resources.slice(0, limit) : resources;
    renderResources(displayResources, $target);
    if (typeof AOS !== 'undefined') setTimeout(() => AOS.refresh(), 100);
    return;
  }

  $.ajax({
    url: 'data/resources.json',
    method: 'GET',
    dataType: 'json',
    success: function (resources) {
      SkillForgeAJAX.allResources = resources;
      SkillForgeAJAX.loaded.resources = true;

      let displayResources = resources;
      if (limit) displayResources = resources.slice(0, limit);

      renderResources(displayResources, $target);

      if (typeof AOS !== 'undefined') {
        setTimeout(() => AOS.refresh(), 100);
      }
    },
    error: function (xhr, status, error) {
      $target.html(`
        <div class="no-results" style="grid-column:1/-1">
          <i class="fas fa-exclamation-triangle"></i>
          <h3>Unable to load resources</h3>
          <p>Please try refreshing the page.</p>
        </div>
      `);
      console.error('AJAX Error loading resources:', error);
    }
  });
}

/* ─── Render Resource Cards ─── */
function renderResources(resources, $target) {
  if (!resources || resources.length === 0) {
    $target.html(`
      <div class="no-results" style="grid-column:1/-1">
        <i class="fas fa-search"></i>
        <h3>No resources found</h3>
      </div>
    `);
    return;
  }

  let html = '';
  resources.forEach(function (res, index) {
    const tagClass = `tag-${res.type || res.category}`;
    const tagsHtml = res.tags ? res.tags.map(t => `<span class="tag">${t}</span>`).join('') : '';

    html += `
      <div data-aos="fade-up" data-aos-delay="${(index % 3) * 100}">
        <div class="resource-card" data-type="${res.type || res.category}">
          <div class="resource-card-image">
            <img src="${res.image}" alt="${res.title}" loading="lazy">
          </div>
          <div class="resource-card-body">
            <span class="resource-tag ${tagClass}">${res.categoryLabel}</span>
            <h3 style="font-size:1rem;margin-bottom:8px;font-family:var(--font-sans);color:var(--text);line-height:1.4">
              ${res.title}
            </h3>
            <p style="font-size:0.88rem;color:var(--text-light);margin-bottom:14px;line-height:1.6;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">
              ${res.excerpt}
            </p>
            <div class="tags mb-14">${tagsHtml}</div>
            <div style="display:flex;align-items:center;justify-content:space-between;border-top:1px solid var(--border);padding-top:12px;margin-top:12px">
              <div style="display:flex;align-items:center;gap:6px;font-size:0.8rem;color:var(--text-light)">
                <i class="fas fa-user-circle" style="color:var(--primary)"></i>
                <span>${res.author}</span>
              </div>
              <span style="font-size:0.8rem;color:var(--text-lighter)">
                <i class="fas fa-clock" style="margin-right:4px"></i>${res.readTime}
              </span>
            </div>
            <a href="#" class="btn btn-outline btn-sm" style="margin-top:14px;width:100%;justify-content:center">
              <i class="fas fa-arrow-right"></i> Read ${res.type === 'cheatsheet' ? 'Guide' : 'More'}
            </a>
          </div>
        </div>
      </div>
    `;
  });

  $target.html(html);
}

/* ─────────────────────────────────────────────
   AJAX FEATURE 3: Load Testimonials from testimonials.json
   Used on: index.html, success-stories.html
───────────────────────────────────────────── */
function loadTestimonials(options) {
  options = options || {};
  const targetSelector = options.target || '#testimonials-wrapper';
  const swiper = options.swiper || false;
  const limit = options.limit || null;

  const $target = $(targetSelector);
  if (!$target.length) return;

  $target.html(`
    <div class="loading-spinner" style="grid-column:1/-1">
      <div class="spinner"></div>
    </div>
  `);

  if (window.SkillForgeData && window.SkillForgeData.testimonials) {
    var testimonials = window.SkillForgeData.testimonials;
    SkillForgeAJAX.allTestimonials = testimonials;
    SkillForgeAJAX.loaded.testimonials = true;
    var displayTestimonials = limit ? testimonials.slice(0, limit) : testimonials;
    if (swiper) {
      renderTestimonialsSwiper(displayTestimonials, $target);
    } else {
      renderTestimonialCards(displayTestimonials, $target);
    }
    if (typeof AOS !== 'undefined') setTimeout(() => AOS.refresh(), 100);
    return;
  }

  $.ajax({
    url: 'data/testimonials.json',
    method: 'GET',
    dataType: 'json',
    success: function (testimonials) {
      SkillForgeAJAX.allTestimonials = testimonials;
      SkillForgeAJAX.loaded.testimonials = true;

      let displayTestimonials = testimonials;
      if (limit) displayTestimonials = testimonials.slice(0, limit);

      if (swiper) {
        renderTestimonialsSwiper(displayTestimonials, $target);
      } else {
        renderTestimonialCards(displayTestimonials, $target);
      }

      if (typeof AOS !== 'undefined') {
        setTimeout(() => AOS.refresh(), 100);
      }
    },
    error: function (xhr, status, error) {
      $target.html(`
        <div class="no-results" style="grid-column:1/-1">
          <i class="fas fa-exclamation-triangle"></i>
          <h3>Unable to load testimonials</h3>
        </div>
      `);
      console.error('AJAX Error loading testimonials:', error);
    }
  });
}

/* ─── Render Testimonial Cards (grid) ─── */
function renderTestimonialCards(testimonials, $target) {
  let html = '';
  testimonials.forEach(function (t, index) {
    const starsHtml = '⭐'.repeat(t.rating);
    html += `
      <div data-aos="fade-up" data-aos-delay="${(index % 3) * 100}">
        <div class="story-card" data-course="${t.course}">
          <div class="story-card-image">
            <img src="${t.image}" alt="${t.name}" loading="lazy">
            <span class="story-badge">${t.company}</span>
          </div>
          <div class="story-card-body">
            <div class="testimonial-rating" style="margin-bottom:8px">${starsHtml}</div>
            <h3>${t.name}</h3>
            <div class="story-transformation">
              <i class="fas fa-arrow-right"></i>
              ${t.transformation}
            </div>
            <p style="font-size:0.9rem;color:var(--text-light);margin-bottom:16px;font-style:italic;line-height:1.65;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">
              "${t.review}"
            </p>
            <div class="story-salary-jump">
              <div class="salary-before">
                <span>Before</span>
                <strong>${t.salaryBefore}</strong>
              </div>
              <div class="salary-arrow"><i class="fas fa-arrow-right"></i></div>
              <div class="salary-after">
                <span>After</span>
                <strong>${t.salaryAfter}</strong>
              </div>
            </div>
            <div style="margin-top:14px;display:flex;align-items:center;justify-content:space-between">
              <div style="display:flex;align-items:center;gap:8px">
                <img src="${t.avatar}" alt="${t.name}" style="width:32px;height:32px;border-radius:50%;object-fit:cover">
                <div>
                  <div style="font-size:0.85rem;font-weight:600;color:var(--text)">${t.role}</div>
                  <div style="font-size:0.78rem;color:var(--text-light)">${t.country}</div>
                </div>
              </div>
              <span style="font-size:0.78rem;background:var(--primary-glow);color:var(--primary);padding:4px 10px;border-radius:20px;font-weight:600">
                ${t.timeToJob}
              </span>
            </div>
          </div>
        </div>
      </div>
    `;
  });
  $target.html(html);
}

/* ─── Render Testimonials for Swiper ─── */
function renderTestimonialsSwiper(testimonials, $target) {
  let slidesHtml = '';
  testimonials.forEach(function (t) {
    const starsHtml = '<i class="fas fa-star"></i>'.repeat(t.rating);
    slidesHtml += `
      <div class="swiper-slide" style="height:auto">
        <div class="testimonial-card">
          <div class="testimonial-rating">${starsHtml}</div>
          <div class="testimonial-quote">"</div>
          <p class="testimonial-text">${t.review}</p>
          <div class="testimonial-author">
            <img src="${t.avatar}" alt="${t.name}" loading="lazy">
            <div class="testimonial-author-info">
              <strong>${t.name}</strong>
              <span>${t.role} @ ${t.company}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  });

  $target.html(`
    <div class="swiper testimonial-swiper">
      <div class="swiper-wrapper">${slidesHtml}</div>
      <div class="swiper-pagination" style="margin-top:32px;position:static"></div>
    </div>
  `);

  // Initialize the swiper after DOM update
  setTimeout(function () {
    new Swiper('.testimonial-swiper', {
      loop: testimonials.length > 3,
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
  }, 100);
}

/* ─────────────────────────────────────────────
   AJAX FEATURE 4: Live Course Search (AJAX-powered)
   Searches loaded course data with debounce
───────────────────────────────────────────── */
let searchDebounceTimer;

$(document).on('input', '#course-search-live', function () {
  const query = $(this).val().trim().toLowerCase();
  clearTimeout(searchDebounceTimer);

  const $searchResults = $('#search-results-live');
  if (!$searchResults.length) return;

  if (query.length < 2) {
    $searchResults.hide().html('');
    return;
  }

  // Show loading in dropdown
  $searchResults.show().html(`
    <div style="padding:16px;text-align:center;color:var(--text-light)">
      <i class="fas fa-spinner fa-spin" style="margin-right:8px"></i>Searching...
    </div>
  `);

  searchDebounceTimer = setTimeout(function () {
    if (SkillForgeAJAX.loaded.courses) {
      performSearch(query, $searchResults);
    } else if (window.SkillForgeData && window.SkillForgeData.courses) {
      SkillForgeAJAX.allCourses = window.SkillForgeData.courses;
      SkillForgeAJAX.loaded.courses = true;
      performSearch(query, $searchResults);
    } else {
      $.ajax({
        url: 'data/courses.json',
        method: 'GET',
        dataType: 'json',
        success: function (courses) {
          SkillForgeAJAX.allCourses = courses;
          SkillForgeAJAX.loaded.courses = true;
          performSearch(query, $searchResults);
        },
        error: function () {
          $searchResults.html(`
            <div style="padding:16px;color:var(--text-light)">Search unavailable. Please try again.</div>
          `);
        }
      });
    }
  }, 350);
});

function performSearch(query, $results) {
  const matches = SkillForgeAJAX.allCourses.filter(function (course) {
    return course.title.toLowerCase().includes(query) ||
           course.categoryLabel.toLowerCase().includes(query) ||
           course.instructor.toLowerCase().includes(query) ||
           (course.tags && course.tags.some(t => t.toLowerCase().includes(query)));
  });

  if (matches.length === 0) {
    $results.html(`
      <div style="padding:16px 20px;color:var(--text-light);display:flex;align-items:center;gap:10px">
        <i class="fas fa-search" style="color:var(--text-lighter)"></i>
        No courses found for "<strong>${query}</strong>"
      </div>
    `);
    return;
  }

  let html = '<div style="padding:8px 0">';
  matches.slice(0, 6).forEach(function (course) {
    html += `
      <a href="courses.html" style="display:flex;align-items:center;gap:14px;padding:12px 20px;text-decoration:none;transition:background 0.2s;border-radius:8px;margin:2px 8px"
         onmouseover="this.style.background='var(--bg-secondary)'"
         onmouseout="this.style.background='transparent'">
        <img src="${course.image}" alt="${course.title}"
             style="width:48px;height:36px;object-fit:cover;border-radius:6px;flex-shrink:0">
        <div style="min-width:0">
          <div style="font-size:0.9rem;font-weight:600;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${course.title}</div>
          <div style="font-size:0.78rem;color:var(--text-light)">${course.categoryLabel} · $${course.price}</div>
        </div>
      </a>
    `;
  });

  if (matches.length > 6) {
    html += `
      <div style="border-top:1px solid var(--border);margin:8px;padding:12px 12px 4px">
        <a href="courses.html" style="color:var(--primary);font-size:0.88rem;font-weight:600">
          View all ${matches.length} results <i class="fas fa-arrow-right" style="margin-left:4px"></i>
        </a>
      </div>
    `;
  }
  html += '</div>';
  $results.html(html);
}

// Close search results when clicking outside
$(document).on('click', function (e) {
  if (!$(e.target).closest('.search-live-wrapper').length) {
    $('#search-results-live').hide();
  }
});

/* ─────────────────────────────────────────────
   AJAX FEATURE 5: Dynamic Category Filtering (AJAX)
   Filters courses via AJAX on category selection
───────────────────────────────────────────── */
$(document).on('click', '.filter-btn[data-ajax-filter]', function () {
  const $btn = $(this);
  const category = $btn.data('ajax-filter');
  const $grid = $('#courses-grid');

  if (!$grid.length) return;

  $('.filter-btn').removeClass('active');
  $btn.addClass('active');

  if (SkillForgeAJAX.loaded.courses) {
    applyAjaxFilter(category, $grid);
    return;
  }

  $grid.html(`
    <div class="loading-spinner" style="grid-column:1/-1">
      <div class="spinner"></div>
    </div>
  `);

  $.ajax({
    url: 'data/courses.json',
    method: 'GET',
    dataType: 'json',
    success: function (courses) {
      SkillForgeAJAX.allCourses = courses;
      SkillForgeAJAX.loaded.courses = true;
      applyAjaxFilter(category, $grid);
    },
    error: function () {
      $grid.html(`<div class="no-results" style="grid-column:1/-1"><i class="fas fa-exclamation-triangle"></i><h3>Error loading courses</h3></div>`);
    }
  });
});

function applyAjaxFilter(category, $grid) {
  let filtered = SkillForgeAJAX.allCourses;
  if (category !== 'all') {
    filtered = SkillForgeAJAX.allCourses.filter(c => c.category === category);
  }
  renderCourses(filtered, $grid);
  if (typeof AOS !== 'undefined') setTimeout(() => AOS.refresh(), 100);
}

/* ─────────────────────────────────────────────
   AJAX FEATURE 6: Newsletter Subscription (AJAX simulation)
   Sends subscription data via simulated AJAX POST
───────────────────────────────────────────── */
$(document).on('submit', '#newsletter-main', function (e) {
  e.preventDefault();
  const $form = $(this);
  const email = $form.find('input[type="email"]').val().trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    window.showToast('error', 'Please enter a valid email address.');
    return;
  }

  const $btn = $form.find('button[type="submit"]');
  $btn.prop('disabled', true).html('<i class="fas fa-spinner fa-spin"></i> Subscribing...');

  // Simulate AJAX POST to a newsletter API
  $.ajax({
    url: '#', // In production: your newsletter API endpoint
    method: 'POST',
    data: {
      email: email,
      source: 'homepage_newsletter',
      timestamp: new Date().toISOString()
    },
    complete: function () {
      // Always succeed in demo (simulated)
      setTimeout(function () {
        window.showToast('success', `🎉 Welcome aboard! Check ${email} for your welcome gift.`, 5000);
        $form.find('input[type="email"]').val('');
        $btn.prop('disabled', false).html('<i class="fas fa-envelope"></i> Subscribe Free');
      }, 1500);
    }
  });
});

/* ─── Auto-initialize based on current page ─── */
$(document).ready(function () {
  const page = window.location.pathname.split('/').pop() || 'index.html';

  // Home Page: Load popular courses and testimonials
  if (page === 'index.html' || page === '') {
    loadCourses({ target: '#popular-courses-grid', limit: 6 });
    loadTestimonials({ target: '#home-testimonials', swiper: true, limit: 6 });
  }

  // Courses Page: Load all courses with filters
  if (page === 'courses.html') {
    loadCourses({ target: '#courses-grid', limit: null });
  }

  // Resources Page: Load all resources
  if (page === 'resources.html') {
    loadResources({ target: '#resources-grid', limit: null });
  }

  // Success Stories Page: Load all testimonials
  if (page === 'success-stories.html') {
    loadTestimonials({ target: '#stories-grid', swiper: false, limit: null });
  }
});
