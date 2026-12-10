/* =========================================================
   XID AMOUNT — MOTION & INTERACTION ENGINE (v9 — Mobile Audit Fix)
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
     4. 01 · ABOUT (Portrait Entrance + Dim-to-Lit Bio + Focus Stack)
     ------------------------------------------------------- */
  function initAbout() {
    const textEl = document.getElementById("aboutStatement");
    const beam = document.getElementById("volumetricBeam");
    const portrait = document.getElementById("aboutPortrait");
    if (!textEl) return;

    const words = textEl.textContent.trim().split(/\s+/);
    textEl.innerHTML = words
      .map((word) => `<span class="about-word">${word}</span>`)
      .join(" ");

    const wordSpans = textEl.querySelectorAll(".about-word");

    if (prefersReducedMotion || !hasGSAP || !hasScrollTrigger) {
      wordSpans.forEach((w) => (w.style.color = "#f4f5f4"));
      return;
    }

    if (portrait) {
      gsap.fromTo(
        portrait,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: "expo.out",
          scrollTrigger: {
            trigger: portrait,
            start: "top 86%",
            once: true
          }
        }
      );
    }

    gsap.to(wordSpans, {
      color: "#f4f5f4",
      stagger: 0.025,
      ease: "none",
      scrollTrigger: {
        trigger: "#aboutStatement",
        start: "top 92%",
        end: "bottom 72%",
        scrub: true
      }
    });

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
        { xPercent: -30, opacity: 0.4 },
        {
          xPercent: 90,
          opacity: 1,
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
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.6,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".focus-stack",
          start: "top 86%",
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
     5. 02 · SELECTED WORKS (Cinematic Cover -> In-Place 3D Unfold)
     ------------------------------------------------------- */
  function buildVisualHTML(proj) {
    if (proj.image) {
      const pos = proj.imagePosition || "center center";
      return `<img src="${proj.image}" alt="${proj.title}" loading="lazy" style="object-position: ${pos};" />`;
    }
    const p = proj.poster;
    return `
      <div class="editorial-poster">
        <div class="editorial-poster-glow" style="background: ${p.glow};"></div>
        <div class="editorial-poster-frame">
          <span class="poster-kicker">${p.kicker}</span>
          <div class="poster-display">${p.display}</div>
          <span class="poster-sub">${p.sub}</span>
        </div>
      </div>
    `;
  }

  function initWorksArchive() {
    const worksSection = document.getElementById("works");
    const stage = document.getElementById("deckStage");
    const viewport = document.getElementById("deckViewport");
    const coverWrap = document.getElementById("worksCoverWrap");
    const coverLayer = document.getElementById("worksCoverLayer");
    const sageAura = document.getElementById("deckSageAura");
    const topControls = document.getElementById("deckTopControls");
    const footerBar = document.getElementById("deckFooterBar");
    const pillsWrap = document.getElementById("deckPills");
    const counterEl = document.getElementById("deckCounter");
    const prevBtn = document.getElementById("deckPrevBtn");
    const nextBtn = document.getElementById("deckNextBtn");
    const collapseBtn = document.getElementById("deckCollapseBtn");
    const edgePrevBtn = document.getElementById("deckEdgePrev");
    const edgeNextBtn = document.getElementById("deckEdgeNext");
    const openFullBtn = document.getElementById("openActiveFullBtn");

    if (!stage || !projects.length || !worksSection) return;

    let activeIndex = 0;
    let isExpanded = false;
    let isTransitioning = false;
    let didDrag = false;
    const total = projects.length;

    stage.innerHTML = "";
    pillsWrap.innerHTML = "";

    const layerEls = projects.map((proj, idx) => {
      const card = document.createElement("article");
      card.className = "project-layer";
      card.dataset.index = String(idx);
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-label", `${proj.title} — klik untuk pilih atau buka detail`);

      card.innerHTML = `
        <div class="layer-artboard">${buildVisualHTML(proj)}</div>
        <div class="layer-scrim"></div>
        <div class="layer-top-bar">
          <span class="layer-num">${proj.index} · ${proj.status}</span>
          <span class="layer-year">${proj.year}</span>
        </div>
        <div class="layer-bottom-content">
          <div>
            <span class="layer-meta-category">${proj.category}</span>
            <h3 class="layer-title">${proj.title}</h3>
            <p class="layer-tagline">${proj.tagline}</p>
          </div>
          <span class="layer-open-chip">Buka Detail ↗</span>
        </div>
      `;

      card.addEventListener("click", () => {
        if (!isExpanded || didDrag) return;
        if (idx === activeIndex) openFullModal(idx);
        else goToLayer(idx);
      });

      card.addEventListener("keydown", (e) => {
        if (!isExpanded) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (idx === activeIndex) openFullModal(idx);
          else goToLayer(idx);
        }
      });

      stage.appendChild(card);

      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = "deck-pill";
      pill.setAttribute("role", "tab");
      pill.textContent = `${proj.index} · ${proj.shortLabel || proj.title.split(" ")[0]}`;
      pill.addEventListener("click", () => {
        if (isExpanded) goToLayer(idx);
      });
      pillsWrap.appendChild(pill);

      return card;
    });

    const pillEls = Array.from(pillsWrap.querySelectorAll(".deck-pill"));

    function getSignedOffset(index, current) {
      let diff = index - current;
      const half = Math.floor(total / 2);
      if (diff > half) diff -= total;
      if (diff < -half) diff += total;
      return diff;
    }

    function getLayerTargetProps(idx) {
      const isCompact = window.innerWidth < 768;
      const spacingX = isCompact ? 135 : Math.min(315, window.innerWidth * 0.25);
      const offset = getSignedOffset(idx, activeIndex);
      const abs = Math.abs(offset);
      const isActive = offset === 0;

      return {
        isActive,
        zIndex: 20 - abs * 4,
        xPercent: -50,
        yPercent: -50,
        x: offset * spacingX,
        y: 0,
        z: -abs * 155,
        scale: isActive ? 1 : 0.82,
        rotateY: offset * (isCompact ? -10 : -14),
        opacity: isActive ? 1 : 0.62
      };
    }

    function updateIndicators() {
      pillEls.forEach((p, idx) => {
        const active = idx === activeIndex;
        p.classList.toggle("is-active", active);
        p.setAttribute("aria-selected", String(active));
      });

      if (counterEl) {
        counterEl.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
      }
    }

    function setDeckStackedHidden() {
      layerEls.forEach((el, idx) => {
        const offset = getSignedOffset(idx, activeIndex);
        const abs = Math.abs(offset);
        el.classList.toggle("is-active", offset === 0);
        el.style.zIndex = String(20 - abs * 4);
        if (hasGSAP) {
          gsap.set(el, {
            xPercent: -50,
            yPercent: -50,
            x: 0,
            y: 12,
            z: -180,
            scale: 0.86,
            rotateY: 0,
            opacity: 0
          });
        } else {
          el.style.transform = "translate(-50%, -50%) scale(0.86)";
          el.style.opacity = "0";
        }
      });
      updateIndicators();
    }

    function layoutLayers(animate = true) {
      if (!isExpanded) return;

      layerEls.forEach((el, idx) => {
        const t = getLayerTargetProps(idx);
        el.classList.toggle("is-active", t.isActive);
        el.style.zIndex = String(t.zIndex);

        const props = {
          xPercent: t.xPercent,
          yPercent: t.yPercent,
          x: t.x,
          y: t.y,
          z: t.z,
          scale: t.scale,
          rotateY: t.rotateY,
          opacity: t.opacity
        };

        if (hasGSAP && !prefersReducedMotion) {
          if (animate) {
            gsap.to(el, { ...props, duration: 0.72, ease: "expo.out", overwrite: "auto" });
          } else {
            gsap.set(el, props);
          }
        } else {
          el.style.transform = `translate(-50%, -50%) translate3d(${t.x}px, 0, ${t.z}px) scale(${t.scale}) rotateY(${t.rotateY}deg)`;
          el.style.opacity = String(t.opacity);
        }
      });

      updateIndicators();
    }

    function goToLayer(nextIdx) {
      activeIndex = ((nextIdx % total) + total) % total;
      layoutLayers(true);
    }

    /* Cinematic In-Place Unfold (Option B) */
    function unfoldWorksDeck() {
      if (isExpanded || isTransitioning) return;
      isTransitioning = true;
      isExpanded = true;
      worksSection.dataset.state = "expanded";

      stage.setAttribute("aria-hidden", "false");
      if (topControls) topControls.setAttribute("aria-hidden", "false");
      if (footerBar) footerBar.setAttribute("aria-hidden", "false");
      if (edgePrevBtn) edgePrevBtn.setAttribute("aria-hidden", "false");
      if (edgeNextBtn) edgeNextBtn.setAttribute("aria-hidden", "false");

      const revealControls = [topControls, footerBar, edgePrevBtn, edgeNextBtn].filter(Boolean);

      if (!hasGSAP || prefersReducedMotion) {
        if (coverWrap) coverWrap.style.display = "none";
        revealControls.forEach((el) => {
          el.style.opacity = "1";
        });
        layoutLayers(false);
        isTransitioning = false;
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          if (coverWrap) coverWrap.style.visibility = "hidden";
          isTransitioning = false;
          if (hasScrollTrigger) ScrollTrigger.refresh();
          try {
            viewport.focus({ preventScroll: true });
          } catch {}
        }
      });

      // 1. Cover layer lifts and dissolves cinematically
      tl.to(coverLayer, {
        scale: 1.045,
        y: -14,
        opacity: 0,
        duration: 0.44,
        ease: "power3.inOut"
      });

      // 2. Ambient sage glow breathes outward
      if (sageAura) {
        tl.to(
          sageAura,
          { scale: 1.12, opacity: 1, duration: 0.85, ease: "expo.out" },
          "<0.05"
        );
      }

      // 3. The 3 project cards bloom smoothly from center outward into 3D triptych
      layerEls.forEach((el, idx) => {
        const t = getLayerTargetProps(idx);
        el.classList.toggle("is-active", t.isActive);
        el.style.zIndex = String(t.zIndex);
        const delayOffset = t.isActive ? 0 : 0.09;

        tl.to(
          el,
          {
            xPercent: t.xPercent,
            yPercent: t.yPercent,
            x: t.x,
            y: t.y,
            z: t.z,
            scale: t.scale,
            rotateY: t.rotateY,
            opacity: t.opacity,
            duration: 0.92,
            ease: "expo.out"
          },
          0.18 + delayOffset
        );
      });

      // 4. Controls & bottom pills glide in smoothly
      tl.fromTo(
        revealControls,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.05, ease: "power3.out" },
        0.42
      );

      updateIndicators();
    }

    /* Smooth Fold Back to Cover (if user clicks "← Cover") */
    function collapseWorksDeck() {
      if (!isExpanded || isTransitioning) return;
      isTransitioning = true;
      isExpanded = false;

      const revealControls = [topControls, footerBar, edgePrevBtn, edgeNextBtn].filter(Boolean);

      if (!hasGSAP || prefersReducedMotion) {
        worksSection.dataset.state = "cover";
        if (coverWrap) {
          coverWrap.style.display = "";
          coverWrap.style.visibility = "visible";
        }
        if (coverLayer) {
          coverLayer.style.opacity = "1";
          coverLayer.style.transform = "";
        }
        setDeckStackedHidden();
        isTransitioning = false;
        return;
      }

      if (coverWrap) coverWrap.style.visibility = "visible";

      const tl = gsap.timeline({
        onComplete: () => {
          worksSection.dataset.state = "cover";
          stage.setAttribute("aria-hidden", "true");
          if (topControls) topControls.setAttribute("aria-hidden", "true");
          if (footerBar) footerBar.setAttribute("aria-hidden", "true");
          if (edgePrevBtn) edgePrevBtn.setAttribute("aria-hidden", "true");
          if (edgeNextBtn) edgeNextBtn.setAttribute("aria-hidden", "true");
          isTransitioning = false;
          if (hasScrollTrigger) ScrollTrigger.refresh();
        }
      });

      tl.to(revealControls, {
        opacity: 0,
        y: 8,
        duration: 0.3,
        ease: "power2.in"
      });

      tl.to(
        layerEls,
        {
          x: 0,
          y: 12,
          z: -180,
          scale: 0.86,
          rotateY: 0,
          opacity: 0,
          duration: 0.52,
          ease: "power3.inOut"
        },
        0.04
      );

      if (sageAura) {
        tl.to(sageAura, { scale: 1, duration: 0.6, ease: "power2.out" }, 0.1);
      }

      tl.fromTo(
        coverLayer,
        { scale: 0.96, y: 12, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: 0.58, ease: "expo.out", clearProps: "transform" },
        0.26
      );
    }

    // Cover interactions: click, Enter/Space, subtle cursor spotlight, scroll entrance
    if (coverLayer) {
      coverLayer.addEventListener("pointermove", (e) => {
        const rect = coverLayer.getBoundingClientRect();
        coverLayer.style.setProperty("--cx", `${e.clientX - rect.left}px`);
        coverLayer.style.setProperty("--cy", `${e.clientY - rect.top}px`);
      });

      coverLayer.addEventListener("click", unfoldWorksDeck);
      coverLayer.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          unfoldWorksDeck();
        }
      });

      if (hasGSAP && hasScrollTrigger && !prefersReducedMotion) {
        gsap.fromTo(
          coverLayer,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: "expo.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: coverLayer,
              start: "top 86%",
              once: true
            }
          }
        );
      }
    }

    if (collapseBtn) collapseBtn.addEventListener("click", collapseWorksDeck);
    if (prevBtn) prevBtn.addEventListener("click", () => isExpanded && goToLayer(activeIndex - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => isExpanded && goToLayer(activeIndex + 1));
    if (edgePrevBtn) {
      edgePrevBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (isExpanded) goToLayer(activeIndex - 1);
      });
    }
    if (edgeNextBtn) {
      edgeNextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (isExpanded) goToLayer(activeIndex + 1);
      });
    }
    if (openFullBtn) openFullBtn.addEventListener("click", () => isExpanded && openFullModal(activeIndex));

    // Trackpad 2-finger horizontal swipe (active only after unfold)
    let wheelCooldown = false;
    viewport.addEventListener(
      "wheel",
      (e) => {
        if (!isExpanded) return;
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 22) {
          e.preventDefault();
          if (wheelCooldown) return;
          wheelCooldown = true;
          if (e.deltaX > 0) goToLayer(activeIndex + 1);
          else goToLayer(activeIndex - 1);
          setTimeout(() => {
            wheelCooldown = false;
          }, 420);
        }
      },
      { passive: false }
    );

    // Drag / Touch swipe (active only after unfold)
    let startX = 0;
    let isDragging = false;

    viewport.addEventListener("pointerdown", (e) => {
      if (!isExpanded || e.target.closest(".deck-edge-arrow")) return;
      startX = e.clientX;
      isDragging = true;
      didDrag = false;
    });

    viewport.addEventListener("pointerup", (e) => {
      if (!isExpanded || !isDragging) return;
      isDragging = false;
      const delta = e.clientX - startX;
      if (Math.abs(delta) > 45) {
        didDrag = true;
        if (delta < 0) goToLayer(activeIndex + 1);
        else goToLayer(activeIndex - 1);
        setTimeout(() => {
          didDrag = false;
        }, 80);
      }
    });

    viewport.addEventListener("pointercancel", () => {
      isDragging = false;
      didDrag = false;
    });

    // Keyboard navigation
    viewport.addEventListener("keydown", (e) => {
      if (!isExpanded) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goToLayer(activeIndex + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToLayer(activeIndex - 1);
      } else if (e.key === "Enter") {
        e.preventDefault();
        openFullModal(activeIndex);
      }
    });

    window.addEventListener("resize", () => {
      if (isExpanded) layoutLayers(false);
    });

    // Initialize in calm Cover state
    setDeckStackedHidden();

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

      const galleryLayoutClass = p.galleryLayout ? `case-gallery-grid--${p.galleryLayout}` : "";
      const galleryHTML =
        Array.isArray(p.gallery) && p.gallery.length
          ? `
          <div class="case-gallery-section">
            <h3 class="case-gallery-heading">03 · VISUAL SHOWCASE</h3>
            <div class="case-gallery-grid ${galleryLayoutClass}">
              ${p.gallery
                .map(
                  (item) => `
                  <figure class="case-gallery-item" data-zoom-src="${item.src}" data-zoom-caption="${item.caption || p.title}">
                    <img src="${item.src}" alt="${item.caption || p.title}" loading="lazy" />
                    ${item.caption ? `<figcaption class="case-gallery-caption">${item.caption}</figcaption>` : ""}
                  </figure>`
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
          <div class="case-hero-banner">${buildVisualHTML(p)}</div>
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
              <span class="case-meta-label">TOOLS</span>
              <span class="case-meta-val">${p.tools}</span>
            </div>
            <div>
              <span class="case-meta-label">YEAR</span>
              <span class="case-meta-val">${p.year} · ${p.status}</span>
            </div>
          </div>

          <div class="case-content-grid">
            <div class="case-block">
              <h3>01 · CHALLENGE</h3>
              <p>${p.challenge}</p>
            </div>
            <div class="case-block">
              <h3>02 · APPROACH</h3>
              <p>${p.approach}</p>
            </div>
          </div>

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

      if (activeIndex !== modalCurrentIdx) {
        activeIndex = modalCurrentIdx;
        layoutLayers(false);
      }
    }

    // Gallery Lightbox controls
    const lightbox = document.getElementById("imageLightbox");
    const lightboxImg = document.getElementById("lightboxImg");
    const lightboxCaption = document.getElementById("lightboxCaption");
    const lightboxCloseBtn = document.getElementById("lightboxCloseBtn");
    const lightboxFigure = document.getElementById("lightboxFigure");

    function openLightbox(src, caption) {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = src;
      lightboxImg.alt = caption || "";
      if (lightboxCaption) lightboxCaption.textContent = caption || "";
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      if (hasGSAP && !prefersReducedMotion) {
        gsap.fromTo(lightbox, { opacity: 0 }, { opacity: 1, duration: 0.22, ease: "power2.out" });
        gsap.fromTo(lightboxImg, { scale: 0.94 }, { scale: 1, duration: 0.34, ease: "expo.out" });
      }
    }

    function closeLightbox() {
      if (!lightbox || !lightbox.classList.contains("is-open")) return;
      const done = () => {
        lightbox.classList.remove("is-open");
        lightbox.setAttribute("aria-hidden", "true");
      };
      if (hasGSAP && !prefersReducedMotion) {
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
