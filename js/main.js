/* =========================================================
   XID AMOUNT — MOTION & INTERACTION ENGINE (v12)
   ========================================================= */

(() => {
  "use strict";

  const hasGSAP = typeof window.gsap !== "undefined";
  const hasScrollTrigger = typeof window.ScrollTrigger !== "undefined";
  if (hasGSAP && hasScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const projects = Array.isArray(window.XID_PROJECTS) ? window.XID_PROJECTS : [];

  /* -------------------------------------------------------
     1. LIVE BANDUNG CLOCK (WIB)
     ------------------------------------------------------- */
  function initBandungClock() {
    const el = document.getElementById("bandungClock");
    if (!el) return;

    const update = () => {
      try {
        const formatted = new Intl.DateTimeFormat("id-ID", {
          timeZone: "Asia/Jakarta",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false
        }).format(new Date());
        el.textContent = `BDG · ${formatted} WIB`;
      } catch {
        el.textContent = "BDG · WIB";
      }
    };
    update();
    setInterval(update, 15000);
  }

  /* -------------------------------------------------------
     2. PURE BLACK + WHITE OPENING INTRO
     ------------------------------------------------------- */
  let introTimeline = null;

  function unlockAfterIntro() {
    const overlay = document.getElementById("introOverlay");
    if (overlay) overlay.classList.add("is-hidden");
    document.documentElement.classList.remove("is-intro-active");
    animateHeroEntrance();
    if (hasScrollTrigger) ScrollTrigger.refresh();
  }

  function playIntro() {
    const overlay = document.getElementById("introOverlay");
    if (!overlay) {
      document.documentElement.classList.remove("is-intro-active");
      return;
    }

    if (prefersReducedMotion || !hasGSAP) {
      unlockAfterIntro();
      return;
    }

    if (introTimeline) introTimeline.kill();

    overlay.classList.remove("is-hidden");
    document.documentElement.classList.add("is-intro-active");

    const words = overlay.querySelectorAll(".intro-word");
    const brand = overlay.querySelector(".intro-brand");

    gsap.set(overlay, { opacity: 1, yPercent: 0 });
    gsap.set(words, { opacity: 0, y: 24 });
    gsap.set(brand, { opacity: 0, scale: 0.96 });

    introTimeline = gsap.timeline({
      defaults: { ease: "power3.out" },
      onComplete: unlockAfterIntro
    });

    introTimeline
      .to(words, {
        opacity: 1,
        y: 0,
        duration: 0.42,
        stagger: 0.16
      })
      .to(words, {
        opacity: 0,
        y: -16,
        duration: 0.32,
        stagger: 0.04,
        ease: "power2.in"
      }, "+=0.38")
      .to(brand, {
        opacity: 1,
        scale: 1,
        duration: 0.55
      }, "-=0.04")
      .to(brand, {
        opacity: 0,
        scale: 1.03,
        duration: 0.36,
        ease: "power2.in"
      }, "+=0.5")
      .to(overlay, {
        yPercent: -100,
        duration: 0.68,
        ease: "expo.inOut"
      }, "-=0.1");
  }

  function initIntroControls() {
    const skipBtn = document.getElementById("skipIntroBtn");
    const replayBtn = document.getElementById("replayIntroBtn");

    if (skipBtn) {
      skipBtn.addEventListener("click", () => {
        if (introTimeline) introTimeline.kill();
        if (hasGSAP) {
          gsap.to("#introOverlay", {
            opacity: 0,
            duration: 0.3,
            ease: "power2.out",
            onComplete: unlockAfterIntro
          });
        } else {
          unlockAfterIntro();
        }
      });
    }

    const handleReplay = () => {
      const drawer = document.getElementById("mobileDrawer");
      const mBtn = document.getElementById("mobileMenuBtn");
      if (drawer && drawer.classList.contains("is-open")) {
        drawer.classList.remove("is-open");
        drawer.setAttribute("aria-hidden", "true");
        if (mBtn) {
          mBtn.classList.remove("is-open");
          mBtn.setAttribute("aria-expanded", "false");
        }
      }
      window.scrollTo({ top: 0, behavior: "instant" });
      playIntro();
    };

    if (replayBtn) replayBtn.addEventListener("click", handleReplay);
    const mobileReplayBtn = document.getElementById("mobileReplayIntroBtn");
    if (mobileReplayBtn) mobileReplayBtn.addEventListener("click", handleReplay);
  }

  /* -------------------------------------------------------
     3. HERO ENTRANCE & HEADER NAVIGATION
     ------------------------------------------------------- */
  function animateHeroEntrance() {
    if (!hasGSAP || prefersReducedMotion) return;

    gsap.fromTo(
      "#hero .line-inner",
      { yPercent: 110, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.11, ease: "expo.out" }
    );

    gsap.fromTo(
      "#hero .reveal-fade",
      { y: 16, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.65, stagger: 0.07, delay: 0.16, ease: "power3.out" }
    );
  }

  function initScrollProgressAndNav() {
    const bar = document.getElementById("scrollProgressBar");
    const navLinks = document.querySelectorAll(".main-nav .nav-link");
    const sections = ["about", "works", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    window.addEventListener("scroll", () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      if (bar) bar.style.width = `${pct}%`;

      let currentId = "";
      for (const sec of sections) {
        if (scrollTop >= sec.offsetTop - 240) {
          currentId = sec.id;
        }
      }
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === `#${currentId}`);
      });
    }, { passive: true });

    const mobileBtn = document.getElementById("mobileMenuBtn");
    const mobileDrawer = document.getElementById("mobileDrawer");
    if (mobileBtn && mobileDrawer) {
      const toggleDrawer = (force) => {
        const isOpen = typeof force === "boolean" ? force : !mobileDrawer.classList.contains("is-open");
        mobileDrawer.classList.toggle("is-open", isOpen);
        mobileBtn.classList.toggle("is-open", isOpen);
        mobileBtn.setAttribute("aria-expanded", String(isOpen));
        mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
      };
      mobileBtn.addEventListener("click", () => toggleDrawer());
      mobileDrawer.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => toggleDrawer(false));
      });
    }
  }

  /* -------------------------------------------------------
     4. 01 · ABOUT (Full-Contrast Bio + Subtle Entrance)
     ------------------------------------------------------- */
  function initAbout() {
    const beam = document.getElementById("volumetricBeam");
    const portrait = document.getElementById("aboutPortrait");

    if (prefersReducedMotion || !hasGSAP || !hasScrollTrigger) {
      return;
    }

    if (portrait) {
      gsap.fromTo(
        portrait,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "expo.out",
          scrollTrigger: {
            trigger: portrait,
            start: "top 88%",
            once: true
          }
        }
      );
    }

    gsap.fromTo(
      ".profile-meta-row",
      { y: 12, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.55,
        stagger: 0.07,
        ease: "power3.out",
        scrollTrigger: {
          trigger: "#profileMeta",
          start: "top 90%",
          once: true
        }
      }
    );

    if (beam) {
      gsap.fromTo(
        beam,
        { xPercent: -30, opacity: 0.35 },
        {
          xPercent: 90,
          opacity: 0.85,
          ease: "none",
          scrollTrigger: {
            trigger: "#about",
            start: "top bottom",
            end: "bottom top",
            scrub: true
          }
        }
      );
    }

    gsap.fromTo(
      ".focus-item",
      { y: 16, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.55,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".focus-stack",
          start: "top 88%",
          once: true
        }
      }
    );

    document.querySelectorAll(".about-name .line-inner, .section-title .line-inner, .contact-headline .line-inner").forEach((el) => {
      gsap.fromTo(
        el,
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.8,
          ease: "expo.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true
          }
        }
      );
    });
  }

  /* -------------------------------------------------------
     5. 02 · SELECTED WORKS (Instant Split-Card Grid + Case Modal)
     ------------------------------------------------------- */
  function buildVisualHTML(proj, eager = false) {
    if (proj.image) {
      const pos = proj.imagePosition || "center center";
      const loadingAttr = eager ? ' decoding="async"' : ' loading="lazy" decoding="async"';
      return `<img src="${proj.image}" alt="${proj.title}"${loadingAttr} style="object-position: ${pos};" />`;
    }
    const p = proj.poster;
    return `
      <div class="editorial-poster">
        <div class="editorial-poster-frame">
          <span class="poster-kicker">${p.kicker}</span>
          <div class="poster-display">${p.display}</div>
          <span class="poster-sub">${p.sub}</span>
        </div>
      </div>
    `;
  }

  function initWorksArchive() {
    const grid = document.getElementById("worksGrid");
    if (!grid || !projects.length) return;

    const total = projects.length;
    grid.innerHTML = "";

    projects.forEach((proj, idx) => {
      const card = document.createElement("article");
      card.className = proj.liveDemoUrl ? "work-card work-card--has-demo" : "work-card";
      card.dataset.index = String(idx);
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-label", `${proj.title} — buka detail studi kasus`);

      card.innerHTML = `
        <div class="work-card-media">
          ${buildVisualHTML(proj)}
          <span class="work-card-index">${proj.index}</span>
        </div>
        <div class="work-card-body">
          <span class="work-card-category">${proj.category}</span>
          <h3 class="work-card-title">${proj.title}</h3>
          <p class="work-card-desc">${proj.tagline}</p>
          <div class="work-card-footer">
            <span class="work-card-year">${proj.year}</span>
            <div class="work-card-actions">
              ${proj.liveDemoUrl ? `<a href="${proj.liveDemoUrl}" target="_blank" rel="noopener noreferrer" class="work-card-demo" aria-label="Buka Live Demo ${proj.title}"><span>Live Demo</span><span aria-hidden="true">↗</span></a>` : ""}
              <button type="button" class="work-card-cta">
                <span>Buka Detail</span>
                <span aria-hidden="true">↗</span>
              </button>
            </div>
          </div>
        </div>
      `;

      const demoLink = card.querySelector(".work-card-demo");
      if (demoLink) {
        demoLink.addEventListener("click", (e) => {
          e.stopPropagation();
        });
      }

      const ctaBtn = card.querySelector(".work-card-cta");
      if (ctaBtn) {
        ctaBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          openFullModal(idx);
        });
      }

      card.addEventListener("click", () => {
        openFullModal(idx);
      });

      card.addEventListener("keydown", (e) => {
        if (e.target.closest("a, button")) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openFullModal(idx);
        }
      });

      grid.appendChild(card);
    });

    /* -----------------------------------------------------
       FULL-VIEWPORT CASE STUDY MODAL (With Optional Gallery)
       ----------------------------------------------------- */
    const modal = document.getElementById("fullLayerModal");
    const modalPanel = document.getElementById("modalPanel");
    const modalBody = document.getElementById("modalScrollBody");
    const modalIndexEl = document.getElementById("modalProjectIndex");
    const modalCatEl = document.getElementById("modalProjectCategory");
    const closeModalBtn = document.getElementById("closeModalBtn");
    const modalBackdrop = document.getElementById("modalBackdrop");
    const modalPrevBtn = document.getElementById("modalPrevBtn");
    const modalNextBtn = document.getElementById("modalNextBtn");

    let modalCurrentIdx = 0;

    function renderModalProject(idx) {
      modalCurrentIdx = ((idx % total) + total) % total;
      const p = projects[modalCurrentIdx];

      modalIndexEl.textContent = `${p.index} / ${String(total).padStart(2, "0")}`;
      modalCatEl.textContent = p.category;

      const hasStructuredCase = Array.isArray(p.caseStudy) && p.caseStudy.length > 0;
      const caseContentHTML = hasStructuredCase
        ? `
          <div class="case-study-stack">
            ${p.caseStudy
              .map(
                (section) => `
                <section class="case-study-card">
                  <h3>${section.heading}</h3>
                  <p>${section.body}</p>
                </section>`
              )
              .join("")}
          </div>`
        : `
          <div class="case-content-grid">
            <div class="case-block">
              <h3>01 · CHALLENGE</h3>
              <p>${p.challenge}</p>
            </div>
            <div class="case-block">
              <h3>02 · APPROACH</h3>
              <p>${p.approach}</p>
            </div>
          </div>`;

      const baseSectionCount = hasStructuredCase ? p.caseStudy.length : 2;
      const hasHighlights = Array.isArray(p.highlights) && p.highlights.length > 0;
      const highlightsIndexNum = String(baseSectionCount + 1).padStart(2, "0");
      const highlightsHTML = hasHighlights
        ? `
          <div class="case-highlights-section">
            <h3 class="case-highlights-heading">${highlightsIndexNum} · HIGHLIGHTS</h3>
            <ol class="case-highlights-list">
              ${p.highlights
                .map(
                  (item, i) => `
                  <li class="case-highlight-item">
                    <span class="case-highlight-num">${String(i + 1).padStart(2, "0")}</span>
                    <span class="case-highlight-text">${item}</span>
                  </li>`
                )
                .join("")}
            </ol>
          </div>`
        : "";

      const galleryIndexNum = String(
        baseSectionCount + (hasHighlights ? 1 : 0) + 1
      ).padStart(2, "0");
      const galleryLayoutClass = p.galleryLayout ? `case-gallery-grid--${p.galleryLayout}` : "";
      const galleryHTML =
        Array.isArray(p.gallery) && p.gallery.length
          ? `
          <div class="case-gallery-section">
            <h3 class="case-gallery-heading">${galleryIndexNum} · VISUAL SHOWCASE</h3>
            <div class="case-gallery-grid ${galleryLayoutClass}">
              ${p.gallery
                .map(
                  (item) => {
                    const spanClass = item.span ? ` case-gallery-item--${item.span}` : "";
                    return `
                  <figure class="case-gallery-item${spanClass}" data-zoom-src="${item.src}" data-zoom-caption="${item.caption || p.title}">
                    <img src="${item.src}" alt="${item.caption || p.title}" decoding="async" />
                    ${item.caption ? `<figcaption class="case-gallery-caption">${item.caption}</figcaption>` : ""}
                  </figure>`;
                  }
                )
                .join("")}
            </div>
          </div>`
          : "";

      const deliverablesHTML = p.deliverables
        .map((d) => `<span class="case-chip">${d}</span>`)
        .join("");

      const linksHTML = p.links.length
        ? p.links
            .map(
              (l) => `
              <a href="${l.url}" target="_blank" rel="noopener noreferrer" class="btn-primary">
                <span>${l.label}</span>
                <span class="btn-arrow" aria-hidden="true">↗</span>
              </a>`
            )
            .join("")
        : `<a href="mailto:xidamount@gmail.com?subject=Diskusi%20Proyek%20—%20${encodeURIComponent(p.title)}" class="btn-primary">
             <span>Diskusikan Proyek Ini</span>
             <span class="btn-arrow" aria-hidden="true">↗</span>
           </a>`;

      modalBody.innerHTML = `
        <div class="case-wrapper">
          <div class="case-hero-banner">${buildVisualHTML(p, true)}</div>
          <h2 class="case-title" id="modalProjectTitle">${p.title}</h2>
          <p class="case-lead">${p.tagline}</p>

          <div class="case-meta-grid">
            <div>
              <span class="case-meta-label">ROLE</span>
              <span class="case-meta-val">${p.role}</span>
            </div>
            <div>
              <span class="case-meta-label">CONTEXT</span>
              <span class="case-meta-val">${p.client}</span>
            </div>
            <div>
              <span class="case-meta-label">${p.toolsLabel || "TOOLS"}</span>
              <span class="case-meta-val">${p.tools}</span>
            </div>
            <div>
              <span class="case-meta-label">YEAR</span>
              <span class="case-meta-val">${p.year} · ${p.status}</span>
            </div>
          </div>

          ${caseContentHTML}

          ${highlightsHTML}

          ${galleryHTML}

          <div class="case-deliverables-list">${deliverablesHTML}</div>

          <div class="case-links-row">
            ${linksHTML}
            <button type="button" class="btn-outline" id="inlineCloseModalBtn">Kembali ke Works</button>
          </div>
        </div>
      `;

      modalBody.scrollTop = 0;

      const inlineClose = document.getElementById("inlineCloseModalBtn");
      if (inlineClose) inlineClose.addEventListener("click", closeFullModal);

      modalBody.querySelectorAll(".case-gallery-item").forEach((fig) => {
        fig.addEventListener("click", () => {
          openLightbox(fig.dataset.zoomSrc, fig.dataset.zoomCaption);
        });
      });
    }

    // Gallery Lightbox controls
    const lightbox = document.getElementById("imageLightbox");
    const lightboxImg = document.getElementById("lightboxImg");
    const lightboxCaption = document.getElementById("lightboxCaption");
    const lightboxCloseBtn = document.getElementById("lightboxCloseBtn");
    const lightboxFigure = document.getElementById("lightboxFigure");

    function openLightbox(src, caption) {
      if (!lightbox || !lightboxImg || !src) return;
      if (hasGSAP) {
        gsap.killTweensOf([lightbox, lightboxImg]);
      }
      lightboxImg.removeAttribute("src");
      lightboxImg.alt = caption || "";
      lightboxImg.src = src;
      if (lightboxCaption) lightboxCaption.textContent = caption || "";
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      if (hasGSAP && !prefersReducedMotion) {
        gsap.fromTo(lightbox, { opacity: 0 }, { opacity: 1, duration: 0.22, ease: "power2.out" });
        gsap.fromTo(lightboxImg, { scale: 0.94, opacity: 1 }, { scale: 1, opacity: 1, duration: 0.34, ease: "expo.out" });
      } else {
        lightbox.style.opacity = "1";
        lightboxImg.style.opacity = "1";
        lightboxImg.style.transform = "none";
      }
    }

    function closeLightbox() {
      if (!lightbox || !lightbox.classList.contains("is-open")) return;
      const done = () => {
        lightbox.classList.remove("is-open");
        lightbox.setAttribute("aria-hidden", "true");
        if (lightboxImg) lightboxImg.removeAttribute("src");
      };
      if (hasGSAP && !prefersReducedMotion) {
        gsap.killTweensOf([lightbox, lightboxImg]);
        gsap.to(lightbox, { opacity: 0, duration: 0.18, ease: "power2.in", onComplete: done });
      } else {
        done();
      }
    }

    if (lightbox) lightbox.addEventListener("click", closeLightbox);
    if (lightboxFigure) lightboxFigure.addEventListener("click", (e) => e.stopPropagation());
    if (lightboxCloseBtn) {
      lightboxCloseBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        closeLightbox();
      });
    }

    function openFullModal(idx) {
      renderModalProject(idx);
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.documentElement.classList.add("is-modal-open");
      modalBody.scrollTop = 0;

      if (hasGSAP && !prefersReducedMotion) {
        gsap.fromTo(modal, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: "power2.out" });
        gsap.fromTo(modalPanel, { scale: 0.94, y: 20 }, { scale: 1, y: 0, duration: 0.48, ease: "expo.out" });
      } else {
        modal.style.opacity = "1";
      }
    }

    function closeFullModal() {
      const finish = () => {
        modal.classList.remove("is-open");
        modal.setAttribute("aria-hidden", "true");
        document.documentElement.classList.remove("is-modal-open");
      };

      if (hasGSAP && !prefersReducedMotion) {
        gsap.to(modalPanel, { scale: 0.96, y: 14, duration: 0.22, ease: "power2.in" });
        gsap.to(modal, { opacity: 0, duration: 0.24, ease: "power2.in", onComplete: finish });
      } else {
        finish();
      }
    }

    if (closeModalBtn) closeModalBtn.addEventListener("click", closeFullModal);
    if (modalBackdrop) modalBackdrop.addEventListener("click", closeFullModal);
    if (modalPrevBtn) modalPrevBtn.addEventListener("click", () => renderModalProject(modalCurrentIdx - 1));
    if (modalNextBtn) modalNextBtn.addEventListener("click", () => renderModalProject(modalCurrentIdx + 1));

    document.addEventListener("keydown", (e) => {
      if (lightbox && lightbox.classList.contains("is-open")) {
        if (e.key === "Escape") closeLightbox();
        return;
      }
      if (!modal.classList.contains("is-open")) return;
      if (e.key === "Escape") closeFullModal();
      if (e.key === "ArrowRight") renderModalProject(modalCurrentIdx + 1);
      if (e.key === "ArrowLeft") renderModalProject(modalCurrentIdx - 1);
    });
  }

  /* -------------------------------------------------------
     6. COPY EMAIL + TOAST
     ------------------------------------------------------- */
  function initCopyEmail() {
    const btn = document.getElementById("copyEmailBtn");
    const toast = document.getElementById("toast");
    if (!btn || !toast) return;

    let timer = null;
    const showToast = (msg) => {
      toast.textContent = msg;
      toast.classList.add("is-visible");
      clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove("is-visible"), 2500);
    };

    btn.addEventListener("click", async () => {
      const email = btn.dataset.email || "xidamount@gmail.com";
      try {
        await navigator.clipboard.writeText(email);
        showToast(`Disalin: ${email}`);
      } catch {
        const temp = document.createElement("textarea");
        temp.value = email;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
        showToast(`Disalin: ${email}`);
      }
    });
  }

  /* -------------------------------------------------------
     INIT
     ------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    initBandungClock();
    initIntroControls();
    initScrollProgressAndNav();
    initAbout();
    initWorksArchive();
    initCopyEmail();
    playIntro();
  });
})();
