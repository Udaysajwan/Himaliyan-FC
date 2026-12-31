(() => {
  'use strict';

  // Footer year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Mobile navigation toggle
  const navToggle = document.querySelector('.nav-toggle');
  const primaryNav = document.getElementById('primary-nav');

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isOpen));
      primaryNav.classList.toggle('is-open', !isOpen);
    });

    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        primaryNav.classList.remove('is-open');
      });
    });
  }

  // Scroll reveal animation
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Auto-embed YouTube video if placeholder ID has been replaced
  const videoFrame = document.querySelector('.video-frame');
  if (videoFrame) {
    const videoId = (videoFrame.dataset.youtubeId || '').trim();
    if (videoId && videoId !== 'PLACEHOLDER_YOUTUBE_VIDEO_ID') {
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`;
      iframe.title = 'Himalayan FC Featured YouTube Video';
      iframe.loading = 'lazy';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      videoFrame.innerHTML = '';
      videoFrame.appendChild(iframe);
    }
  }

  // Smooth Carousel & Slide Effects
  const scroller = document.getElementById('photo-carousel');
  const allSlides = scroller ? Array.from(scroller.querySelectorAll('.carousel-slide')) : [];
  const dotsWrap = document.getElementById('carousel-dots');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');

  const getVisibleSlides = () => allSlides.filter((s) => !s.hidden);

  const buildDots = () => {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    const visible = getVisibleSlides();
    visible.forEach((slide, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = idx === 0 ? 'carousel-dot active' : 'carousel-dot';
      dot.setAttribute('aria-label', `Go to slide ${idx + 1}`);
      dot.addEventListener('click', () => {
        slide.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      });
      dotsWrap.appendChild(dot);
    });
  };

  const getActiveSlideIndex = () => {
    if (!scroller) return 0;
    const visible = getVisibleSlides();
    if (!visible.length) return 0;
    const rect = scroller.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    let closest = 0;
    let minDist = Infinity;
    visible.forEach((slide, idx) => {
      const sr = slide.getBoundingClientRect();
      const dist = Math.abs(sr.left + sr.width / 2 - center);
      if (dist < minDist) {
        minDist = dist;
        closest = idx;
      }
    });
    return closest;
  };

  const updateActiveDot = () => {
    if (!dotsWrap) return;
    const activeIdx = getActiveSlideIndex();
    dotsWrap.querySelectorAll('.carousel-dot').forEach((dot, idx) => {
      dot.classList.toggle('active', idx === activeIdx);
    });
  };

  if (scroller) {
    buildDots();

    const stepSlide = (delta) => {
      const visible = getVisibleSlides();
      if (!visible.length) return;
      const current = getActiveSlideIndex();
      const next = (current + delta + visible.length) % visible.length;
      visible[next].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    };

    prevBtn?.addEventListener('click', () => stepSlide(-1));
    nextBtn?.addEventListener('click', () => stepSlide(1));

    let scrollRaf = 0;
    scroller.addEventListener('scroll', () => {
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      scrollRaf = requestAnimationFrame(updateActiveDot);
    });

    // WAAPI scroll-driven fallback for browsers without native animation-timeline: view()
    if (
      !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
      matchMedia('(prefers-reduced-motion: no-preference)').matches
    ) {
      const anims = new Map();
      allSlides.forEach((slide) => {
        const anim = slide.animate(
          { scale: ['0.88', '1', '0.88'], opacity: ['0.7', '1', '0.7'] },
          { duration: 1, fill: 'both' }
        );
        anim.pause();
        anims.set(slide, anim);
      });

      const tickFallback = () => {
        const sr = scroller.getBoundingClientRect();
        allSlides.forEach((slide) => {
          if (slide.hidden) return;
          const anim = anims.get(slide);
          if (!anim) return;
          const er = slide.getBoundingClientRect();
          const progress = Math.max(0, Math.min(1, (er.left + er.width / 2 - sr.left) / sr.width));
          anim.currentTime = progress;
        });
      };

      scroller.addEventListener('scroll', tickFallback);
      window.addEventListener('resize', tickFallback);
      tickFallback();
    }

    // Photo filter buttons
    document.querySelectorAll('[data-photo-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.photoFilter;
        document.querySelectorAll('[data-photo-filter]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        allSlides.forEach((slide) => {
          slide.hidden = filter !== 'all' && slide.dataset.sport !== filter;
        });
        buildDots();
        scroller.scrollTo({ left: 0, behavior: 'smooth' });
      });
    });
  }

  // Native <dialog> Pop-Up Lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxSport = document.getElementById('lightbox-sport');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let activeTriggers = [];
  let activeIndex = 0;

  const showLightboxSlide = (index) => {
    if (!activeTriggers.length) return;
    activeIndex = (index + activeTriggers.length) % activeTriggers.length;
    const trigger = activeTriggers[activeIndex];
    if (lightboxImg) {
      lightboxImg.src = trigger.dataset.src || '';
      lightboxImg.alt = trigger.dataset.title || 'Himalayan FC team photo';
    }
    if (lightboxTitle) lightboxTitle.textContent = trigger.dataset.title || '';
    if (lightboxCaption) lightboxCaption.textContent = trigger.dataset.caption || '';
    if (lightboxSport) lightboxSport.textContent = trigger.dataset.sport || 'Club';
  };

  allSlides.forEach((slide) => {
    const trigger = slide.querySelector('.slide-trigger');
    if (!trigger || !lightbox) return;
    trigger.addEventListener('click', () => {
      activeTriggers = getVisibleSlides()
        .map((s) => s.querySelector('.slide-trigger'))
        .filter(Boolean);
      const idx = activeTriggers.indexOf(trigger);
      showLightboxSlide(idx >= 0 ? idx : 0);
      if (typeof lightbox.showModal === 'function') {
        lightbox.showModal();
      }
    });
  });

  lightboxClose?.addEventListener('click', () => lightbox?.close());
  lightboxPrev?.addEventListener('click', () => showLightboxSlide(activeIndex - 1));
  lightboxNext?.addEventListener('click', () => showLightboxSlide(activeIndex + 1));

  // Light-dismiss fallback for browsers without <dialog closedby="any">
  if (lightbox && !('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    lightbox.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e, lightbox);
    });
    lightbox.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, lightbox)) {
        lightbox.close();
      }
    });
  }

  // Keyboard arrow navigation when lightbox is open
  document.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.open) return;
    if (e.key === 'ArrowLeft') showLightboxSlide(activeIndex - 1);
    if (e.key === 'ArrowRight') showLightboxSlide(activeIndex + 1);
  });

  // Load Matches & Collaborations from single JSON file
  const matchesContainer = document.getElementById('matches-list');
  const collabContainer = document.getElementById('collaborations-list');
  let cachedMatches = [];

  const escapeHtml = (str = '') =>
    String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');

  const renderMatches = (filter = 'all') => {
    if (!matchesContainer) return;
    const list = filter === 'all' ? cachedMatches : cachedMatches.filter((m) => m.sport === filter);

    if (!list.length) {
      matchesContainer.innerHTML = `<p class="data-status">No matches listed for this filter yet. Update <code>data/club-data.json</code> to add fixtures.</p>`;
      return;
    }

    matchesContainer.innerHTML = list
      .map((m) => {
        const badgeClass = m.sport === 'basketball' ? 'badge-gold' : 'badge-blue';
        const sportLabel = m.sport === 'basketball' ? 'Basketball' : 'Football';
        return `
          <article class="match-card">
            <div class="match-card-top">
              <span class="badge ${badgeClass}">${sportLabel}</span>
              <span class="match-status">${escapeHtml(m.status || 'TBD')}</span>
            </div>
            <h3>${escapeHtml(m.competition)}</h3>
            <div class="match-details">
              <div><strong>Opponent:</strong> ${escapeHtml(m.opponent)}</div>
              <div><strong>Date &amp; Time:</strong> ${escapeHtml(m.date)} &bull; ${escapeHtml(m.time)}</div>
              <div><strong>Venue:</strong> ${escapeHtml(m.venue)}</div>
              ${m.notes ? `<div><strong>Notes:</strong> ${escapeHtml(m.notes)}</div>` : ''}
            </div>
            <div class="match-result-box">Result: ${escapeHtml(m.result)}</div>
          </article>
        `;
      })
      .join('');
  };

  const renderCollaborations = (items = []) => {
    if (!collabContainer) return;
    if (!items.length) {
      collabContainer.innerHTML = `<p class="data-status">No collaborations listed yet. Add partners in <code>data/club-data.json</code>.</p>`;
      return;
    }

    const featured = items.filter((c) => c.featured);
    const others = items.filter((c) => !c.featured);

    const featuredHtml = featured
      .map(
        (c) => `
          <article class="collab-featured">
            ${
              c.image
                ? `<div class="collab-featured-media">
                     <img src="${escapeHtml(c.image)}" alt="${escapeHtml(c.name)} official sponsor banner" loading="lazy" />
                   </div>`
                : ''
            }
            <div class="collab-featured-body">
              <span class="badge badge-gold">${escapeHtml(c.tier)}</span>
              <h3>${escapeHtml(c.name)}</h3>
              ${c.tagline ? `<p class="collab-tagline">${escapeHtml(c.tagline)}</p>` : ''}
              <p>${escapeHtml(c.description)}</p>
              ${
                c.website
                  ? `<a class="btn btn-primary" href="${escapeHtml(c.website)}" target="_blank" rel="noopener noreferrer">
                       Visit Sponsor Website &#8599;
                     </a>`
                  : ''
              }
            </div>
          </article>
        `
      )
      .join('');

    const othersHtml = others.length
      ? `<div class="collab-secondary-grid">
           ${others
             .map(
               (c) => `
                 <article class="collab-card">
                   <span class="badge badge-blue">${escapeHtml(c.tier)}</span>
                   <h3>${escapeHtml(c.name)}</h3>
                   ${c.tagline ? `<p><strong>${escapeHtml(c.tagline)}</strong></p>` : ''}
                   <p>${escapeHtml(c.description)}</p>
                   ${
                     c.website
                       ? `<a class="btn btn-outline" href="${escapeHtml(c.website)}" target="_blank" rel="noopener noreferrer">
                            Learn More &#8599;
                          </a>`
                       : ''
                   }
                 </article>
               `
             )
             .join('')}
         </div>`
      : '';

    collabContainer.innerHTML = featuredHtml + othersHtml;
  };

  document.querySelectorAll('[data-match-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-match-filter]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderMatches(btn.dataset.matchFilter);
    });
  });

  fetch('data/club-data.json')
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      cachedMatches = Array.isArray(data.matches) ? data.matches : [];
      renderMatches('all');
      renderCollaborations(Array.isArray(data.collaborations) ? data.collaborations : []);
    })
    .catch(() => {
      if (matchesContainer) {
        matchesContainer.innerHTML = `<p class="data-status">Could not load <code>data/club-data.json</code>. If opening locally, run a simple local server (for example VS Code Live Server or <code>python -m http.server</code>) so browsers allow reading local JSON.</p>`;
      }
      if (collabContainer) {
        collabContainer.innerHTML = `
          <article class="collab-featured">
            <div class="collab-featured-media">
              <img src="assets/images/sponsor-banner.jpeg" alt="Kedling Freight official sponsor of Himalayan FC" loading="lazy" />
            </div>
            <div class="collab-featured-body">
              <span class="badge badge-gold">Official Club Sponsor</span>
              <h3>Kedling Freight</h3>
              <p class="collab-tagline">Your Cargo, Our Priority — Reliable Logistics. Stronger Club.</p>
              <p>Proud official sponsor supporting Himalayan FC's football and basketball squads, kits, and community tournaments.</p>
              <a class="btn btn-primary" href="https://kedlingfreight.com/" target="_blank" rel="noopener noreferrer">
                Visit Sponsor Website &#8599;
              </a>
            </div>
          </article>
        `;
      }
    });
})();
