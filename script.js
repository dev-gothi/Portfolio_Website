/* =========================================================
   Interactive VLSI Portfolio Features
   - Continuous Horizontal Auto-Scrolling Marquee (Grab & Drag + Hover Pause)
   - Live Decrypting Scramble & Laser Scan Credential Effect
   - Dynamic Filtering (Skills & Certificates)
   - Signal Link 3-Step Stepper & Real-Time Email Verification
   - Modals (Project Spec & Credential Verification)
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  /* -1. Intro Logo Video Splash Screen (Smooth Reveal + Zero Post-Intro Lag) */
  const introOverlay = document.getElementById("introOverlay");
  const introVideo = document.getElementById("introVideo");
  const introSkipBtn = document.getElementById("introSkipBtn");
  let introFinished = false;
  let introSafetyTimer = null;

  const finishIntro = () => {
    if (introFinished || !introOverlay) return;
    introFinished = true;
    clearTimeout(introSafetyTimer);

    // Reveal the portfolio right as the overlay fades out
    document.body.classList.remove("intro-active");
    introOverlay.classList.add("is-leaving");

    if (typeof startHeroTyping === "function") startHeroTyping();
    if (typeof cacheSectionBounds === "function") cacheSectionBounds();
    if (typeof updateNavState === "function") updateNavState();

    setTimeout(() => {
      if (introVideo) {
        introVideo.pause();
      }
      introOverlay.hidden = true;
      if (typeof cacheSectionBounds === "function") cacheSectionBounds();
      if (typeof updateNavState === "function") updateNavState();
    }, 620);
  };

  if (introOverlay && introVideo) {
    introVideo.addEventListener("ended", finishIntro);
    introVideo.addEventListener("error", finishIntro);

    if (introSkipBtn) {
      introSkipBtn.addEventListener("click", finishIntro);
    }

    // Attempt autoplay (muted + playsinline works on iOS/Android/Desktop)
    const playPromise = introVideo.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Fallback if device strictly blocks autoplay
        finishIntro();
      });
    }

    // Safety fallback in case video stalls on a slow connection (12s max)
    introSafetyTimer = setTimeout(finishIntro, 12500);
  } else {
    document.body.classList.remove("intro-active");
  }

  /* 0b. Hero Typing Sequence: Dev Gothi (once, static) -> Rotating 3 Roles */
  const typedNameEl = document.getElementById("typedName");
  const typedRoleEl = document.getElementById("typedRole");
  const nameCursorEl = document.getElementById("nameCursor");
  const roleCursorEl = document.getElementById("roleCursor");
  const reduceMotionGlobal = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let heroTypingStarted = false;

  const ROLE_TITLES = [
    "VLSI Engineering Student",
    "Data Analysis and Machine Learning Enthusiast",
    "Python and C Programmer"
  ];

  const startRoleLoop = () => {
    if (!typedRoleEl) return;
    if (nameCursorEl) nameCursorEl.classList.add("is-hidden-cursor");
    if (roleCursorEl) roleCursorEl.classList.remove("is-hidden-cursor");

    let roleIdx = 0;
    let charIdx = 0;
    let isDeleting = false;

    const tickRole = () => {
      const currentText = ROLE_TITLES[roleIdx];

      if (!isDeleting) {
        charIdx += 1;
        typedRoleEl.textContent = currentText.slice(0, charIdx);

        if (charIdx >= currentText.length) {
          // Pause once fully typed so the visitor can read it clearly
          isDeleting = true;
          setTimeout(tickRole, 1800);
          return;
        }
        setTimeout(tickRole, 58);
      } else {
        charIdx -= 1;
        typedRoleEl.textContent = currentText.slice(0, charIdx);

        if (charIdx <= 0) {
          isDeleting = false;
          roleIdx = (roleIdx + 1) % ROLE_TITLES.length;
          setTimeout(tickRole, 320);
          return;
        }
        setTimeout(tickRole, 32);
      }
    };

    typedRoleEl.textContent = "";
    tickRole();
  };

  function startHeroTyping() {
    if (heroTypingStarted || !typedNameEl || !typedRoleEl) return;
    heroTypingStarted = true;

    const fullName = "Dev Gothi";

    if (reduceMotionGlobal) {
      typedNameEl.textContent = fullName;
      typedRoleEl.textContent = ROLE_TITLES[0];
      if (nameCursorEl) nameCursorEl.classList.add("is-hidden-cursor");
      if (roleCursorEl) roleCursorEl.classList.add("is-hidden-cursor");
      return;
    }

    typedNameEl.textContent = "";
    typedRoleEl.textContent = "";
    if (nameCursorEl) nameCursorEl.classList.remove("is-hidden-cursor");
    if (roleCursorEl) roleCursorEl.classList.add("is-hidden-cursor");

    let nameIdx = 0;
    const tickName = () => {
      nameIdx += 1;
      typedNameEl.textContent = fullName.slice(0, nameIdx);

      if (nameIdx < fullName.length) {
        setTimeout(tickName, 105);
      } else {
        // Keep "Dev Gothi" static and start typing the 3 rotating role titles
        setTimeout(startRoleLoop, 450);
      }
    };

    setTimeout(tickName, 260);
  }

  // If no intro overlay is active, start typing immediately
  if (!document.body.classList.contains("intro-active")) {
    startHeroTyping();
  }

  /* 0. Continuous Animated PCB Trace Background Engine */
  const pcbCanvas = document.getElementById("pcbCanvas");
  if (pcbCanvas && pcbCanvas.getContext) {
    const ctx = pcbCanvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cw = 0;
    let ch = 0;
    let traces = [];
    let pointer = { x: -999, y: -999 };
    const GRID = 44;

    const TRACE_PALETTE = [
      { base: "rgba(34, 211, 238, 0.22)", glow: "#22d3ee", pulse: "#e0faff" },
      { base: "rgba(56, 189, 248, 0.2)", glow: "#38bdf8", pulse: "#e0f2fe" }
    ];

    const buildTracePath = (startX, startY) => {
      const points = [{ x: startX, y: startY }];
      let x = startX;
      let y = startY;
      const segments = 5 + Math.floor(Math.random() * 5);
      // 8 PCB-style Manhattan / 45-degree directions
      const dirs = [
        [1, 0], [-1, 0], [0, 1], [0, -1],
        [1, 1], [1, -1], [-1, 1], [-1, -1]
      ];
      let prevDir = dirs[Math.floor(Math.random() * 4)];

      for (let s = 0; s < segments; s += 1) {
        // Favor smooth 45-degree bends (true PCB routing)
        let dir = prevDir;
        if (s > 0 && Math.random() > 0.35) {
          dir = dirs[Math.floor(Math.random() * dirs.length)];
          // Avoid immediate 180-degree reversal
          if (dir[0] === -prevDir[0] && dir[1] === -prevDir[1]) {
            dir = [prevDir[1], -prevDir[0]];
          }
        }
        const steps = 1 + Math.floor(Math.random() * 3);
        const nx = x + dir[0] * GRID * steps;
        const ny = y + dir[1] * GRID * steps;
        if (nx < -GRID || nx > cw + GRID || ny < -GRID || ny > ch + GRID) break;
        points.push({ x: nx, y: ny });
        x = nx;
        y = ny;
        prevDir = dir;
      }

      // Compute cumulative segment lengths for smooth progress drawing
      let totalLen = 0;
      const segLens = [];
      for (let i = 1; i < points.length; i += 1) {
        const len = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
        segLens.push(len);
        totalLen += len;
      }

      const color = TRACE_PALETTE[Math.floor(Math.random() * TRACE_PALETTE.length)];
      const traceObj = {
        points,
        segLens,
        totalLen,
        color,
        drawProgress: Math.random() * 0.9,
        drawSpeed: 0.0022 + Math.random() * 0.0028,
        pulsePos: Math.random(),
        pulseSpeed: 0.0032 + Math.random() * 0.0038,
        width: Math.random() > 0.72 ? 1.85 : 1.2
      };
      traceObj.midPt = points[Math.floor(points.length / 2)];
      return traceObj;
    };

    const samplePoint = (trace, dist) => {
      let rem = Math.max(0, Math.min(trace.totalLen, dist));
      for (let i = 0; i < trace.segLens.length; i += 1) {
        const len = trace.segLens[i];
        if (rem <= len || i === trace.segLens.length - 1) {
          const t = len === 0 ? 0 : rem / len;
          const p0 = trace.points[i];
          const p1 = trace.points[i + 1];
          return { x: p0.x + (p1.x - p0.x) * t, y: p0.y + (p1.y - p0.y) * t };
        }
        rem -= len;
      }
      return trace.points[0];
    };

    const drawPartialPath = (trace, endDist) => {
      if (trace.points.length < 2 || endDist <= 0) return;
      ctx.beginPath();
      ctx.moveTo(trace.points[0].x, trace.points[0].y);
      let rem = endDist;
      for (let i = 0; i < trace.segLens.length; i += 1) {
        const len = trace.segLens[i];
        if (rem >= len) {
          ctx.lineTo(trace.points[i + 1].x, trace.points[i + 1].y);
          rem -= len;
        } else {
          const t = len === 0 ? 0 : rem / len;
          const p0 = trace.points[i];
          const p1 = trace.points[i + 1];
          ctx.lineTo(p0.x + (p1.x - p0.x) * t, p0.y + (p1.y - p0.y) * t);
          break;
        }
      }
    };

    const initPcb = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cw = window.innerWidth;
      ch = window.innerHeight;
      pcbCanvas.width = Math.floor(cw * dpr);
      pcbCanvas.height = Math.floor(ch * dpr);
      pcbCanvas.style.width = `${cw}px`;
      pcbCanvas.style.height = `${ch}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = Math.max(4, Math.floor(cw / GRID));
      const rows = Math.max(4, Math.floor(ch / GRID));
      const count = cw < 640 ? 16 : 30;
      traces = [];

      for (let i = 0; i < count; i += 1) {
        const sx = Math.floor(Math.random() * cols) * GRID + GRID / 2;
        const sy = Math.floor(Math.random() * rows) * GRID + GRID / 2;
        const tr = buildTracePath(sx, sy);
        if (tr.points.length >= 3 && tr.totalLen > 60) {
          traces.push(tr);
        }
      }
    };

    const drawVia = (x, y, color, radius = 3.2, highlight = false) => {
      ctx.beginPath();
      ctx.arc(x, y, highlight ? radius + 1.2 : radius, 0, Math.PI * 2);
      ctx.fillStyle = "#030c12";
      ctx.fill();
      ctx.lineWidth = highlight ? 2 : 1.4;
      ctx.strokeStyle = highlight ? color.pulse : color.glow;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, 1.1, 0, Math.PI * 2);
      ctx.fillStyle = color.pulse;
      ctx.fill();
    };

    const renderPcbFrame = (now = 0) => {
      if (document.hidden || document.body.classList.contains("intro-active")) {
        if (!reduceMotion) requestAnimationFrame(renderPcbFrame);
        return;
      }

      ctx.clearRect(0, 0, cw, ch);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (let idx = 0; idx < traces.length; idx += 1) {
        const tr = traces[idx];
        if (!reduceMotion) {
          tr.drawProgress += tr.drawSpeed;
          if (tr.drawProgress > 1.38) tr.drawProgress = 0;
          tr.pulsePos += tr.pulseSpeed;
          if (tr.pulsePos > 1.22) tr.pulsePos = -0.18;
        } else {
          tr.drawProgress = 1;
        }

        const clampedDraw = Math.min(1, tr.drawProgress);
        const drawDist = clampedDraw * tr.totalLen;
        const nearFade = tr.drawProgress > 1.12 ? Math.max(0.18, 1 - (tr.drawProgress - 1.12) * 3) : 1;

        ctx.globalAlpha = nearFade;

        // 1. Dim etched copper background path
        drawPartialPath(tr, tr.totalLen);
        ctx.strokeStyle = "rgba(34, 211, 238, 0.055)";
        ctx.lineWidth = tr.width;
        ctx.stroke();

        // 2. Actively traced glowing PCB line
        drawPartialPath(tr, drawDist);
        ctx.strokeStyle = tr.color.base;
        ctx.lineWidth = tr.width;
        ctx.stroke();

        // 3. Plated vias at endpoints
        const startPt = tr.points[0];
        const endPt = tr.points[tr.points.length - 1];
        const distPointer = Math.abs(pointer.x - startPt.x) + Math.abs(pointer.y - startPt.y);
        drawVia(startPt.x, startPt.y, tr.color, 3, distPointer < 150);

        if (clampedDraw >= 0.99) {
          const endNear = Math.abs(pointer.x - endPt.x) + Math.abs(pointer.y - endPt.y) < 150;
          drawVia(endPt.x, endPt.y, tr.color, 3.2, endNear);
        }

        // 4. Lightweight layered glow stylus head (ZERO shadowBlur cost)
        if (!reduceMotion && clampedDraw < 1) {
          const head = samplePoint(tr, drawDist);
          ctx.globalAlpha = nearFade * 0.28;
          ctx.beginPath();
          ctx.arc(head.x, head.y, 7, 0, Math.PI * 2);
          ctx.fillStyle = tr.color.glow;
          ctx.fill();

          ctx.globalAlpha = nearFade;
          ctx.beginPath();
          ctx.arc(head.x, head.y, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = tr.color.pulse;
          ctx.fill();
        }

        // 5. Continuous traveling signal pulse (layered stroke instead of shadowBlur)
        if (!reduceMotion && clampedDraw > 0.35 && tr.pulsePos >= 0 && tr.pulsePos <= 1) {
          const pDist = tr.pulsePos * drawDist;
          const tailDist = Math.max(0, pDist - 38);
          const pHead = samplePoint(tr, pDist);
          const pTail = samplePoint(tr, tailDist);

          ctx.globalAlpha = nearFade * 0.26;
          ctx.beginPath();
          ctx.moveTo(pTail.x, pTail.y);
          ctx.lineTo(pHead.x, pHead.y);
          ctx.strokeStyle = tr.color.glow;
          ctx.lineWidth = tr.width + 4.2;
          ctx.stroke();

          ctx.globalAlpha = nearFade * 0.92;
          ctx.beginPath();
          ctx.moveTo(pTail.x, pTail.y);
          ctx.lineTo(pHead.x, pHead.y);
          ctx.strokeStyle = tr.color.pulse;
          ctx.lineWidth = tr.width + 0.6;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(pHead.x, pHead.y, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = tr.color.pulse;
          ctx.fill();
        }

        // 6. Subtle cursor proximity highlight (fast Manhattan distance)
        if (pointer.x > 0 && pointer.y > 0) {
          const midPt = tr.midPt;
          const md = Math.abs(pointer.x - midPt.x) + Math.abs(pointer.y - midPt.y);
          if (md < 200) {
            ctx.globalAlpha = (1 - md / 200) * 0.42;
            drawPartialPath(tr, drawDist);
            ctx.strokeStyle = tr.color.glow;
            ctx.lineWidth = tr.width + 0.7;
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 1;
      if (!reduceMotion) {
        const pulseA = 0.22 + 0.18 * Math.sin(now * 0.002);
        ctx.fillStyle = `rgba(34, 211, 238, ${pulseA})`;
        const padLimit = Math.min(8, traces.length);
        for (let i = 0; i < padLimit; i += 1) {
          const p = traces[i].midPt;
          ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
        }
        requestAnimationFrame(renderPcbFrame);
      }
    };

    initPcb();
    renderPcbFrame(0);

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(initPcb, 180);
    });

    window.addEventListener(
      "pointermove",
      (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      },
      { passive: true }
    );
  }

  const header = document.querySelector(".site-header");
  const navMenu = document.getElementById("navMenu");
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");
  const yearEl = document.getElementById("year");

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* 1. Lightweight Scroll-Spy (Cached Bounds + Instant Click Lock — Zero Flicker/Thrash) */
  let sectionBounds = [];
  let clickLockTimer = null;
  let isClickLocked = false;
  let scrollTicking = false;

  const cacheSectionBounds = () => {
    sectionBounds = Array.from(sections).map((s) => ({
      id: s.getAttribute("id"),
      top: s.offsetTop,
      bottom: s.offsetTop + s.offsetHeight
    }));
  };

  const setActiveNav = (id) => {
    // Guarantee strictly ONE nav link carries .active at any moment
    navLinks.forEach((link) => {
      link.classList.remove("active");
    });
    const match = Array.from(navLinks).find(
      (link) => link.getAttribute("href") === `#${id}`
    );
    if (match) match.classList.add("active");
  };

  const updateNavState = () => {
    scrollTicking = false;
    header.classList.toggle("scrolled", window.scrollY > 18);
    if (isClickLocked) return;

    if (window.scrollY <= 80) {
      setActiveNav("home");
      return;
    }

    const scrollPos = window.scrollY + 150;
    for (let i = 0; i < sectionBounds.length; i += 1) {
      const b = sectionBounds[i];
      if (scrollPos >= b.top && scrollPos < b.bottom) {
        setActiveNav(b.id);
        break;
      }
    }
  };

  cacheSectionBounds();
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateNavState);
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", cacheSectionBounds, { passive: true });
  window.addEventListener(
    "load",
    () => {
      cacheSectionBounds();
      updateNavState();
    },
    { passive: true }
  );
  window.addEventListener(
    "pageshow",
    () => {
      cacheSectionBounds();
      updateNavState();
    },
    { passive: true }
  );
  updateNavState();

  /* 2. Mobile Navigation Toggle & Instant Full-Glow Selection (No Mid-Scroll Flicker / Stuck Focus) */
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const targetId = (link.getAttribute("href") || "").replace("#", "");
      if (targetId) {
        setActiveNav(targetId);
        isClickLocked = true;
        clearTimeout(clickLockTimer);
        clickLockTimer = setTimeout(() => {
          isClickLocked = false;
        }, 700);
      }
      // Clear pointer focus so a second nav pill can never appear stuck glowing
      link.blur();
      if (navMenu) navMenu.classList.remove("open");
      if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  /* 2b. Interactive Education Accordion (Split Info + Orbiting Edge Glow) */
  const eduCards = document.querySelectorAll("#educationList .edu-card");
  const attachCursorGlare = (cards) => {
    cards.forEach((card) => {
      card.addEventListener(
        "pointermove",
        (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
          card.style.setProperty("--my", `${e.clientY - rect.top}px`);
        },
        { passive: true }
      );
    });
  };
  attachCursorGlare(eduCards);
  attachCursorGlare(document.querySelectorAll("#skillsGrid .skill-card"));
  const toggleEduCard = (card) => {
    const details = card.querySelector(".edu-details");
    const cueText = card.querySelector(".cue-text");
    const willExpand = !card.classList.contains("is-expanded");

    // Collapse all other education cards for a clean focused glow
    eduCards.forEach((other) => {
      if (other === card) return;
      other.classList.remove("is-expanded");
      other.setAttribute("aria-expanded", "false");
      const otherDetails = other.querySelector(".edu-details");
      const otherCue = other.querySelector(".cue-text");
      if (otherDetails) otherDetails.hidden = true;
      if (otherCue) otherCue.textContent = "Click to see more details";
    });

    card.classList.toggle("is-expanded", willExpand);
    card.setAttribute("aria-expanded", String(willExpand));
    if (details) details.hidden = !willExpand;
    if (cueText) {
      cueText.textContent = willExpand ? "Hide details" : "Click to see more details";
    }

    // Update cached section bounds since Education section height changed
    setTimeout(cacheSectionBounds, 60);
  };

  eduCards.forEach((card) => {
    card.addEventListener("click", () => toggleEduCard(card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleEduCard(card);
      }
    });
  });

  /* 3. Scroll Reveal & Skill Bar Animation */
  const revealItems = document.querySelectorAll(".reveal");
  const skillBars = document.querySelectorAll(".progress-fill");

  const animateSkills = () => {
    skillBars.forEach((bar) => {
      bar.style.width = bar.getAttribute("data-width") || "0%";
    });
  };

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");

        if (entry.target.querySelector(".progress-fill")) {
          animateSkills();
        }
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );

  revealItems.forEach((el) => revealObserver.observe(el));

  /* 4. Skill Filter Tabs & Interactive Syntax Inspector */
  const skillFilterGroup = document.getElementById("skillFilters");
  const skillCards = document.querySelectorAll("#skillsGrid .skill-card");
  const skillInspector = document.getElementById("skillInspector");
  const inspectorName = document.getElementById("inspectorName");
  const inspectorLang = document.getElementById("inspectorLang");
  const inspectorSyntax = document.getElementById("inspectorSyntax");
  const inspectorNote = document.getElementById("inspectorNote");
  const inspectorKeys = document.getElementById("inspectorKeys");
  const inspectorClose = document.getElementById("inspectorClose");
  let activeSkillCard = null;

  const closeSkillInspector = () => {
    if (!skillInspector) return;
    skillInspector.hidden = true;
    skillCards.forEach((c) => {
      c.classList.remove("is-selected");
      c.setAttribute("aria-expanded", "false");
    });
    activeSkillCard = null;
  };

  const openSkillInspector = (card) => {
    if (!skillInspector) return;
    if (activeSkillCard === card && !skillInspector.hidden) {
      closeSkillInspector();
      return;
    }

    skillCards.forEach((c) => {
      const selected = c === card;
      c.classList.toggle("is-selected", selected);
      c.setAttribute("aria-expanded", String(selected));
    });

    activeSkillCard = card;
    skillInspector.setAttribute("data-accent", card.dataset.accent || "cyan");
    inspectorName.textContent = card.dataset.name || "Skill";
    inspectorLang.textContent = card.dataset.lang || "syntax";
    inspectorSyntax.textContent = card.dataset.syntax || "";
    inspectorNote.textContent = card.dataset.note || "";

    inspectorKeys.innerHTML = "";
    (card.dataset.keys || "")
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean)
      .forEach((key) => {
        const span = document.createElement("span");
        span.textContent = key;
        inspectorKeys.appendChild(span);
      });

    skillInspector.hidden = false;

    if (window.innerWidth <= 768) {
      skillInspector.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  skillCards.forEach((card) => {
    card.addEventListener("click", () => openSkillInspector(card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openSkillInspector(card);
      }
    });
  });

  if (inspectorClose) {
    inspectorClose.addEventListener("click", closeSkillInspector);
  }

  if (skillFilterGroup) {
    const buttons = skillFilterGroup.querySelectorAll(".filter-btn");

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");

        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });

        skillCards.forEach((card) => {
          const category = card.getAttribute("data-category");
          const hidden = filter !== "all" && category !== filter;
          card.classList.toggle("is-hidden", hidden);
          if (hidden && card === activeSkillCard) {
            closeSkillInspector();
          }
        });
      });
    });
  }

  /* 5. Toast Helper */
  const toast = document.getElementById("toast");
  let toastTimer;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3400);
  };

  /* 6. Decrypting Live Interactive Text Scramble */
  const SCRAMBLE_CHARS = "01ABCDEF#X@_$%";
  const activeTimers = new WeakMap();

  const scrambleElement = (el, finalText, duration = 680, onDone) => {
    if (!el || !finalText) return;
    const prev = activeTimers.get(el);
    if (prev) cancelAnimationFrame(prev);

    const startTime = performance.now();
    let lastSwap = 0;

    const tick = (now) => {
      const elapsed = now - startTime;
      const raw = Math.min(1, elapsed / duration);
      // Smooth ease-out cubic so letters settle cleanly
      const eased = 1 - Math.pow(1 - raw, 3);
      const revealCount = Math.floor(eased * finalText.length);

      // Throttle random glyph churn slightly (~45ms) so it reads smoothly without jitter
      if (raw >= 1) {
        el.textContent = finalText;
        activeTimers.delete(el);
        if (typeof onDone === "function") onDone();
        return;
      }

      if (now - lastSwap >= 42) {
        lastSwap = now;
        let out = "";
        for (let i = 0; i < finalText.length; i += 1) {
          const ch = finalText[i];
          if (ch === " " || i < revealCount) {
            out += ch;
          } else {
            out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
          }
        }
        el.textContent = out;
      }

      activeTimers.set(el, requestAnimationFrame(tick));
    };

    activeTimers.set(el, requestAnimationFrame(tick));
  };

  const runDecryptSequence = (card) => {
    const statusText = card.querySelector(".crypto-status-text");
    const badge = card.querySelector(".crypto-badge");
    const titleEl = card.querySelector(".crypto-title");
    const issuerEl = card.querySelector(".crypto-issuer");

    const titleTarget = titleEl ? titleEl.dataset.text || titleEl.textContent : "";
    const issuerTarget = issuerEl ? issuerEl.dataset.text || issuerEl.textContent : "";

    card.classList.remove("is-verified");
    card.classList.add("is-decrypting");
    if (badge) badge.textContent = "DECRYPTING";
    if (statusText) {
      statusText.textContent = statusText.dataset.decrypt || "DECRYPTING_CREDENTIAL...";
    }

    scrambleElement(issuerEl, issuerTarget, 700);
    scrambleElement(titleEl, titleTarget, 900, () => {
      card.classList.remove("is-decrypting");
      card.classList.add("is-verified");
      if (badge) badge.textContent = "VERIFIED";
      if (statusText) {
        statusText.textContent = statusText.dataset.verified || "CREDENTIAL_VERIFIED";
      }
    });
  };

  /* 7. Continuous Horizontal Auto-Scrolling Marquee (Grab & Drag + Hover Pause) */
  const marqueeViewport = document.getElementById("certMarquee");
  const certTrack = document.getElementById("certTrack");
  const certFilterGroup = document.getElementById("certFilters");
  const originalCertCards = certTrack
    ? Array.from(certTrack.querySelectorAll(".crypto-card")).map((c) => c.cloneNode(true))
    : [];

  let offsetX = 0;
  let loopWidth = 0;
  let isHovered = false;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartOffset = 0;
  let movedDistance = 0;
  let activeModalCard = null;
  const SCROLL_SPEED = 0.65; // px per frame

  const bindCardInteractions = (card) => {
    card.addEventListener("mouseenter", () => {
      isHovered = true;
      runDecryptSequence(card);
    });

    card.addEventListener("mouseleave", () => {
      isHovered = false;
    });

    card.addEventListener("click", (e) => {
      // Prevent opening modal if the user just dragged the marquee
      if (movedDistance > 8) return;
      if (e.target.closest(".crypto-open") || e.currentTarget === card) {
        openCertModal(card);
      }
    });
  };

  const buildMarqueeTrack = (filter = "all") => {
    if (!certTrack) return;
    certTrack.innerHTML = "";

    const filtered = originalCertCards.filter((card) => {
      return filter === "all" || card.dataset.category === filter;
    });

    // If there are only a few filtered items (e.g. 2 Achievements), show them once without scrolling
    if (filtered.length <= 2) {
      certTrack.classList.add("is-static");
      certTrack.style.transform = "translate3d(0, 0, 0)";
      filtered.forEach((template) => {
        const clone = template.cloneNode(true);
        bindCardInteractions(clone);
        certTrack.appendChild(clone);
      });
      offsetX = 0;
      loopWidth = 0;
      requestAnimationFrame(() => {
        const visibleCards = certTrack.querySelectorAll(".crypto-card");
        visibleCards.forEach((card, i) => {
          setTimeout(() => {
            if (!document.body.classList.contains("intro-active")) {
              runDecryptSequence(card);
            }
          }, 250 + i * 320);
        });
      });
      return;
    }

    certTrack.classList.remove("is-static");

    // Ensure enough cards so the loop always covers wide screens seamlessly
    const minBaseSet = [];
    while (minBaseSet.length < Math.max(4, filtered.length)) {
      filtered.forEach((c) => minBaseSet.push(c));
    }

    // Append base set + duplicate set for seamless infinite scrolling
    const fullSet = [...minBaseSet, ...minBaseSet];
    fullSet.forEach((template, idx) => {
      const clone = template.cloneNode(true);
      if (idx >= minBaseSet.length) {
        clone.setAttribute("aria-hidden", "true");
      }
      bindCardInteractions(clone);
      certTrack.appendChild(clone);
    });

    offsetX = 0;
    requestAnimationFrame(() => {
      loopWidth = certTrack.scrollWidth / 2;
      // Start with a subtle staggered decrypt animation so cards feel alive immediately
      const visibleCards = certTrack.querySelectorAll(".crypto-card");
      visibleCards.forEach((card, i) => {
        if (i < 3) {
          setTimeout(() => {
            if (!document.body.classList.contains("intro-active")) {
              runDecryptSequence(card);
            }
          }, 350 + i * 420);
        }
      });
    });
  };

  let marqueeVisible = true;
  if (marqueeViewport && "IntersectionObserver" in window) {
    const marqueeObs = new IntersectionObserver(
      (entries) => {
        marqueeVisible = entries[0].isIntersecting;
      },
      { threshold: 0.01 }
    );
    marqueeObs.observe(marqueeViewport);
  }

  const animateMarquee = () => {
    if (
      certTrack &&
      loopWidth > 0 &&
      marqueeVisible &&
      !document.hidden &&
      !document.body.classList.contains("intro-active")
    ) {
      if (!isHovered && !isDragging) {
        offsetX -= SCROLL_SPEED;
      }

      // Seamless modulo wrap
      if (offsetX <= -loopWidth) {
        offsetX += loopWidth;
      } else if (offsetX > 0) {
        offsetX -= loopWidth;
      }

      certTrack.style.transform = `translate3d(${offsetX}px, 0, 0)`;
    }
    requestAnimationFrame(animateMarquee);
  };

  if (marqueeViewport && certTrack) {
    buildMarqueeTrack("all");
    requestAnimationFrame(animateMarquee);

    // Recalculate loop width on resize
    window.addEventListener("resize", () => {
      loopWidth = certTrack.scrollWidth / 2;
    });

    // Grab & Drag with Pointer Events (Mouse + Touch)
    marqueeViewport.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".crypto-open")) return;
      isDragging = true;
      movedDistance = 0;
      dragStartX = e.clientX;
      dragStartOffset = offsetX;
      marqueeViewport.classList.add("is-dragging");
      marqueeViewport.setPointerCapture(e.pointerId);
    });

    marqueeViewport.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const delta = e.clientX - dragStartX;
      movedDistance = Math.max(movedDistance, Math.abs(delta));
      offsetX = dragStartOffset + delta;
    });

    const stopDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      marqueeViewport.classList.remove("is-dragging");
    };

    marqueeViewport.addEventListener("pointerup", stopDrag);
    marqueeViewport.addEventListener("pointercancel", stopDrag);
  }

  // Periodic live re-scan pulse on one random visible card for ambient hardware feel
  setInterval(() => {
    if (
      !certTrack ||
      isHovered ||
      isDragging ||
      !marqueeVisible ||
      document.hidden ||
      document.body.classList.contains("intro-active")
    ) {
      return;
    }
    const cards = Array.from(certTrack.querySelectorAll(".crypto-card"));
    if (cards.length === 0) return;
    const candidate = cards[Math.floor(Math.random() * cards.length)];
    runDecryptSequence(candidate);
  }, 4200);

  // Filter buttons rebuild the marquee cleanly
  if (certFilterGroup) {
    const buttons = certFilterGroup.querySelectorAll(".filter-btn");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");
        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        buildMarqueeTrack(filter);
      });
    });
  }

  /* 8. Credential Inspection Modal */
  const certModal = document.getElementById("certModal");
  const certModalClose = document.getElementById("certModalClose");
  const certModalKind = document.getElementById("certModalKind");
  const certModalTitle = document.getElementById("certModalTitle");
  const certModalIssuer = document.getElementById("certModalIssuer");
  const certModalSummary = document.getElementById("certModalSummary");
  const certModalDate = document.getElementById("certModalDate");
  const certModalId = document.getElementById("certModalId");
  const certModalChecksum = document.getElementById("certModalChecksum");
  const certModalTags = document.getElementById("certModalTags");
  const certModalLink = document.getElementById("certModalLink");
  const certModalRescan = document.getElementById("certModalRescan");

  const openCertModal = (card) => {
    if (!certModal) return;
    activeModalCard = card;

    const realTitle = card.dataset.title || "Credential";
    const realIssuer = `> ${card.dataset.issuer || ""}`;

    certModalKind.textContent = card.dataset.kind || "CREDENTIAL";
    certModalSummary.textContent = card.dataset.summary || "";
    certModalDate.textContent = card.dataset.date || "—";
    certModalId.textContent = card.dataset.id || "—";
    certModalChecksum.textContent = card.dataset.checksum || "0x0000";
    certModalLink.href = card.dataset.link || "#";

    certModalTags.innerHTML = "";
    (card.dataset.tags || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .forEach((tag) => {
        const span = document.createElement("span");
        span.className = "tag tag-accent mono";
        span.textContent = tag;
        certModalTags.appendChild(span);
      });

    certModal.hidden = false;
    document.body.style.overflow = "hidden";

    // Run live decrypt animation inside modal too
    scrambleElement(certModalTitle, realTitle, 640);
    scrambleElement(certModalIssuer, realIssuer, 560);
  };

  const closeCertModal = () => {
    if (!certModal) return;
    certModal.hidden = true;
    document.body.style.overflow = "";
  };

  if (certModalClose) certModalClose.addEventListener("click", closeCertModal);
  if (certModal) {
    certModal.addEventListener("click", (e) => {
      if (e.target === certModal) closeCertModal();
    });
  }
  if (certModalRescan) {
    certModalRescan.addEventListener("click", () => {
      if (!activeModalCard) return;
      scrambleElement(certModalTitle, activeModalCard.dataset.title || "", 680);
      scrambleElement(certModalIssuer, `> ${activeModalCard.dataset.issuer || ""}`, 560);
      scrambleElement(certModalId, activeModalCard.dataset.id || "", 480);
      scrambleElement(certModalChecksum, activeModalCard.dataset.checksum || "", 620);
      runDecryptSequence(activeModalCard);
    });
  }

  /* 9. Project Details Modal */
  const modal = document.getElementById("projectModal");
  const modalCard = modal ? modal.querySelector(".modal-card") : null;
  const modalClose = document.getElementById("modalClose");
  const modalTitle = document.getElementById("modalTitle");
  const modalDescription = document.getElementById("modalDescription");
  const modalGallery = document.getElementById("modalGallery");
  const modalTags = document.getElementById("modalTags");
  const modalLive = document.getElementById("modalLive");
  const modalRepo = document.getElementById("modalRepo");

  const openProjectModal = (card) => {
    modalTitle.textContent = card.dataset.title || "Design";
    modalDescription.textContent = card.dataset.description || "";

    const liveUrl = (card.dataset.live || "").trim();
    const repoUrl = (card.dataset.repo || "").trim();
    if (modalLive) {
      modalLive.hidden = !liveUrl || liveUrl === "#";
      modalLive.style.display = modalLive.hidden ? "none" : "inline-flex";
      if (!modalLive.hidden) modalLive.href = liveUrl;
    }
    if (modalRepo) {
      modalRepo.hidden = !repoUrl || repoUrl === "#";
      modalRepo.style.display = modalRepo.hidden ? "none" : "inline-flex";
      if (!modalRepo.hidden) modalRepo.href = repoUrl;
    }

    if (modalGallery) {
      modalGallery.innerHTML = "";
      const galleryRaw = (card.dataset.gallery || "").trim();
      if (galleryRaw) {
        galleryRaw
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
          .forEach((entry) => {
            const [src, caption] = entry.split("|");
            const fig = document.createElement("figure");
            fig.className = "modal-gallery-item";
            const img = document.createElement("img");
            img.src = src.trim();
            img.alt = caption ? caption.trim() : "Project photo";
            fig.appendChild(img);
            if (caption) {
              const cap = document.createElement("figcaption");
              cap.textContent = caption.trim();
              fig.appendChild(cap);
            }
            modalGallery.appendChild(fig);
          });
        modalGallery.hidden = false;
        if (modalCard) modalCard.classList.add("has-gallery");
      } else {
        modalGallery.hidden = true;
        if (modalCard) modalCard.classList.remove("has-gallery");
      }
    }

    modalTags.innerHTML = "";
    (card.dataset.tags || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .forEach((tag) => {
        const span = document.createElement("span");
        span.className = "tag tag-accent mono";
        span.textContent = tag;
        modalTags.appendChild(span);
      });

    modal.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeProjectModal = () => {
    modal.hidden = true;
    document.body.style.overflow = "";
  };

  document.querySelectorAll(".project-card").forEach((card) => {
    card.addEventListener("click", () => openProjectModal(card));
  });

  if (modalClose) modalClose.addEventListener("click", closeProjectModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeProjectModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (modal && !modal.hidden) closeProjectModal();
      if (certModal && !certModal.hidden) closeCertModal();
    }
  });

  /* 10. Placeholder Datasheet Download notice */
  const cvBtn = document.getElementById("downloadCvBtn");
  if (cvBtn) {
    cvBtn.addEventListener("click", (e) => {
      if (cvBtn.getAttribute("href") === "#contact") {
        e.preventDefault();
        showToast("Replace the Download Datasheet link in index.html with your resume PDF!");
      }
    });
  }

  /* 11. Back to Top Button (works reliably with sticky header) */
  const backToTopBtn = document.getElementById("backToTop");
  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      setActiveNav("home");
      isClickLocked = true;
      clearTimeout(clickLockTimer);
      clickLockTimer = setTimeout(() => {
        isClickLocked = false;
      }, 750);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* 12. Signal Link — Real-Time Email Verification & 3-Step Stepper */
  const contactForm = document.getElementById("contactForm");
  const nameInput = document.getElementById("nameInput");
  const emailInput = document.getElementById("emailInput");
  const subjectInput = document.getElementById("subjectInput");
  const messageInput = document.getElementById("messageInput");
  const emailVerifyStatus = document.getElementById("emailVerifyStatus");
  const stepNodes = document.querySelectorAll("#signalStepper .step-node");
  const stepLines = document.querySelectorAll("#signalStepper .step-line");

  // Comprehensive RFC + real-TLD + provider-typo email validator
  const VALID_TLDS = new Set([
    "com", "org", "net", "edu", "gov", "mil", "int", "info", "biz", "name", "pro", "aero", "coop",
    "io", "ai", "dev", "app", "tech", "xyz", "me", "co", "tv", "cc", "gg", "ly", "to", "sh", "so",
    "cloud", "site", "online", "store", "shop", "blog", "design", "studio", "email", "mail", "live",
    "world", "space", "digital", "systems", "solutions", "engineering", "labs", "work", "page",
    "in", "us", "uk", "ca", "au", "nz", "de", "fr", "es", "it", "nl", "be", "ch", "at", "se", "no",
    "dk", "fi", "pl", "pt", "ie", "ru", "ua", "tr", "il", "ae", "sa", "sg", "my", "id", "ph", "th",
    "vn", "jp", "kr", "cn", "hk", "tw", "pk", "bd", "lk", "np", "br", "mx", "ar", "cl", "za", "ng",
    "eg", "ke", "ac", "eu"
  ]);

  const PROVIDER_TYPOS = {
    "gmai.com": "gmail.com",
    "gmial.com": "gmail.com",
    "gmal.com": "gmail.com",
    "gamil.com": "gmail.com",
    "gmaill.com": "gmail.com",
    "gnail.com": "gmail.com",
    "gmail.con": "gmail.com",
    "gmail.cmo": "gmail.com",
    "gmail.co": "gmail.com",
    "gmail.cm": "gmail.com",
    "gmail.om": "gmail.com",
    "yaho.com": "yahoo.com",
    "yahooo.com": "yahoo.com",
    "yhoo.com": "yahoo.com",
    "yahoo.con": "yahoo.com",
    "outlok.com": "outlook.com",
    "outllok.com": "outlook.com",
    "outlook.con": "outlook.com",
    "hotmial.com": "hotmail.com",
    "hotmal.com": "hotmail.com",
    "hotmail.con": "hotmail.com",
    "iclod.com": "icloud.com",
    "icoud.com": "icloud.com"
  };

  const validateEmail = (rawValue) => {
    const value = String(rawValue || "").trim();
    if (!value) return { ok: false, reason: "empty" };
    if (value.length > 254 || /\s/.test(value)) {
      return { ok: false, reason: "format" };
    }

    const parts = value.split("@");
    if (parts.length !== 2) return { ok: false, reason: "format" };

    const [local, rawDomain] = parts;
    const domain = rawDomain.toLowerCase();

    // Local-part rules (length, allowed chars, no leading/trailing/double dots)
    if (
      local.length < 1 ||
      local.length > 64 ||
      local.startsWith(".") ||
      local.endsWith(".") ||
      local.includes("..") ||
      !/^[a-zA-Z0-9._%+-]+$/.test(local)
    ) {
      return { ok: false, reason: "format" };
    }

    // Domain rules (must contain dot, valid length, no leading/trailing/double dots)
    if (
      domain.length < 4 ||
      domain.length > 253 ||
      !domain.includes(".") ||
      domain.startsWith(".") ||
      domain.endsWith(".") ||
      domain.includes("..")
    ) {
      return { ok: false, reason: "format" };
    }

    const labels = domain.split(".");
    if (labels.length < 2) return { ok: false, reason: "format" };

    // Validate every DNS label
    for (const label of labels) {
      if (
        label.length < 1 ||
        label.length > 63 ||
        label.startsWith("-") ||
        label.endsWith("-") ||
        !/^[a-z0-9-]+$/.test(label)
      ) {
        return { ok: false, reason: "format" };
      }
    }

    // TLD must be letters-only and a recognized real TLD (blocks .2c2om, .c0m, .123, etc.)
    const tld = labels[labels.length - 1];
    if (!/^[a-z]{2,24}$/.test(tld) || !VALID_TLDS.has(tld)) {
      return { ok: false, reason: "tld" };
    }

    // Check common email provider typos
    if (PROVIDER_TYPOS[domain]) {
      return { ok: false, reason: "typo", hint: PROVIDER_TYPOS[domain] };
    }

    // Reject garbled gmail-like domains containing digits (e.g., 12gmai2l.com)
    const rootLabel = labels[labels.length - 2];
    if (/gma[i1l]{1,2}|gmai/.test(rootLabel) && rootLabel !== "gmail" && /\d/.test(rootLabel)) {
      return { ok: false, reason: "typo", hint: "gmail.com" };
    }

    return { ok: true };
  };

  const isEmailValid = (value) => validateEmail(value).ok;
  let emailCheckTimer = null;

  const setEmailStatus = (state, detail = "") => {
    if (!emailVerifyStatus || !emailInput) return;
    emailVerifyStatus.classList.remove("is-valid", "is-checking", "is-invalid");
    emailInput.classList.remove("input-valid", "input-invalid");

    if (state === "idle") {
      emailVerifyStatus.innerHTML = `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg> Real-time verification`;
    } else if (state === "valid") {
      emailVerifyStatus.classList.add("is-valid");
      emailInput.classList.add("input-valid");
      emailVerifyStatus.innerHTML = `&#10003; Signal verified`;
    } else if (state === "checking") {
      emailVerifyStatus.classList.add("is-checking");
      emailVerifyStatus.innerHTML = `Checking format...`;
    } else if (state === "invalid") {
      emailVerifyStatus.classList.add("is-invalid");
      emailInput.classList.add("input-invalid");
      emailVerifyStatus.textContent = detail
        ? `✕ Not a valid signal (did you mean ${detail}?)`
        : `✕ Not a valid signal`;
    }
  };

  const updateStepperOnly = () => {
    const nameOk = nameInput && nameInput.value.trim().length > 1;
    const emailVal = emailInput ? emailInput.value.trim() : "";
    const emailOk = isEmailValid(emailVal);
    const subjectOk = subjectInput && subjectInput.value.trim().length > 1;
    const msgOk = messageInput && messageInput.value.trim().length > 4;

    const step1Done = nameOk && emailOk;
    const step2Done = step1Done && subjectOk && msgOk;

    if (stepNodes.length === 3 && stepLines.length === 2) {
      stepNodes[0].classList.toggle("completed", step1Done);
      stepNodes[0].classList.toggle("active", !step1Done);

      stepLines[0].classList.toggle("active", step1Done);

      stepNodes[1].classList.toggle("active", step1Done && !step2Done);
      stepNodes[1].classList.toggle("completed", step2Done);

      stepLines[1].classList.toggle("active", step2Done);

      stepNodes[2].classList.toggle("active", step2Done);
    }
  };

  const updateSignalStepper = (instantEmailCheck = false) => {
    const emailVal = emailInput ? emailInput.value.trim() : "";
    const result = validateEmail(emailVal);
    clearTimeout(emailCheckTimer);

    if (!emailVal) {
      setEmailStatus("idle");
    } else if (result.ok) {
      setEmailStatus("valid");
    } else if (instantEmailCheck) {
      setEmailStatus("invalid", result.hint || "");
    } else {
      setEmailStatus("checking");
      emailCheckTimer = setTimeout(() => {
        const latest = emailInput ? emailInput.value.trim() : "";
        const latestRes = validateEmail(latest);
        if (!latest) setEmailStatus("idle");
        else if (latestRes.ok) setEmailStatus("valid");
        else setEmailStatus("invalid", latestRes.hint || "");
      }, 750);
    }

    updateStepperOnly();
  };

  [nameInput, subjectInput, messageInput].forEach((input) => {
    if (input) input.addEventListener("input", updateStepperOnly);
  });

  if (emailInput) {
    emailInput.addEventListener("input", () => updateSignalStepper(false));
    emailInput.addEventListener("blur", () => {
      if (emailInput.value.trim()) updateSignalStepper(true);
    });
  }

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const subject = subjectInput.value.trim();
      const message = messageInput.value.trim();
      const emailCheck = validateEmail(email);

      if (!name || !email || !subject || !message) {
        if (email && !emailCheck.ok) setEmailStatus("invalid", emailCheck.hint || "");
        showToast("Please complete all required signal fields before transmitting.");
        return;
      }

      if (!emailCheck.ok) {
        setEmailStatus("invalid", emailCheck.hint || "");
        showToast(
          emailCheck.hint
            ? `Signal rejected: did you mean ${emailCheck.hint}?`
            : "Signal rejected: not a valid email signal."
        );
        emailInput.focus();
        return;
      }

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Transmitting Signal...";
      }

      fetch("https://formsubmit.co/ajax/dev030807@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
          _subject: `[Portfolio I/O] ${subject}`,
          _template: "table"
        })
      })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then(() => {
          showToast(`Signal transmitted from ${name}! Sent to dev030807@gmail.com.`);
          contactForm.reset();
          updateSignalStepper(true);
        })
        .catch(() => {
          showToast("Signal failed to send. Please email dev030807@gmail.com directly.");
        })
        .finally(() => {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHtml;
          }
        });
    });
  }
});
