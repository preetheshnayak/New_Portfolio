/* =========================================================================
   Preethesh P Nayak — Cinematic Scroll-Driven 3D Portfolio
   Features:
   - Optional muted looping background video
   - Static 3D skill orbit with pointer interaction
   - Right-side cinematic scene rail & top scroll progress line
   - Dynamic role rotator in hero ("Software Developer" / "Data Analyst" / etc.)
   - Interactive 3D Skill Orbit canvas (drag to spin + scroll-reactive rotation!)
   - 3D cursor tilt + flip project cards, Ctrl+K Command Palette & offline guide
   ========================================================================= */

const yearEl = document.querySelector("[data-year]");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* -------------------------------------------------------------------------
   1. THEME TOGGLE (Defaults to Carbon Emerald-Obsidian)
   ------------------------------------------------------------------------- */
const themeToggle = document.querySelector("[data-theme-toggle]");
const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
let theme = "dark";

try {
  const saved = localStorage.getItem("portfolio-theme-v3");
  if (saved === "light" || saved === "dark") theme = saved;
} catch {
  // ignore
}

const applyTheme = (next) => {
  theme = next;
  document.documentElement.dataset.theme = theme;
  if (colorSchemeMeta) colorSchemeMeta.content = theme;
  if (themeToggle) {
    const label = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
    themeToggle.setAttribute("aria-label", label);
    themeToggle.title = label;
  }
};
applyTheme(theme);

themeToggle?.addEventListener("click", () => {
  applyTheme(theme === "dark" ? "light" : "dark");
  try {
    localStorage.setItem("portfolio-theme-v3", theme);
  } catch {
    // ignore
  }
});

/* -------------------------------------------------------------------------
   2. ROLE ROTATOR (Hero typewriter cycle)
   ------------------------------------------------------------------------- */
const roleEl = document.querySelector("[data-role-rotator]");
if (roleEl && !reducedMotion) {
  const roles = [
    "Software Developer",
    "Data Analyst",
    "Python & SQL Builder",
    "IoT Innovator",
  ];
  let rIdx = 0;
  let charIdx = roles[0].length;
  let deleting = false;

  const tickRole = () => {
    const current = roles[rIdx];
    if (!deleting) {
      roleEl.textContent = current.slice(0, charIdx);
      if (charIdx < current.length) {
        charIdx++;
        setTimeout(tickRole, 62);
      } else {
        deleting = true;
        setTimeout(tickRole, 1800);
      }
    } else {
      roleEl.textContent = current.slice(0, charIdx);
      if (charIdx > 0) {
        charIdx--;
        setTimeout(tickRole, 34);
      } else {
        deleting = false;
        rIdx = (rIdx + 1) % roles.length;
        setTimeout(tickRole, 260);
      }
    }
  };
  setTimeout(tickRole, 1500);
}

/* -------------------------------------------------------------------------
   3. HEADER, NAV & SCENE RAIL
   ------------------------------------------------------------------------- */
const header = document.getElementById("site-header");
const nav = document.querySelector("[data-nav]");
const navToggle = document.querySelector("[data-nav-toggle]");
const navLinks = Array.from(document.querySelectorAll(".nav a"));
const sceneDots = Array.from(document.querySelectorAll("[data-scene-link]"));

if (nav && navToggle) {
  navToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("click", (e) => {
    if (!(e.target instanceof Element)) return;
    if (!nav.contains(e.target) && !navToggle.contains(e.target)) {
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });
}

/* -------------------------------------------------------------------------
   4. MUTED LOOPING BACKGROUND VIDEO + FALLBACK
   ------------------------------------------------------------------------- */
const bgMedia = document.querySelector(".bg-media");
const bgVideo = document.getElementById("bg-video");

if (bgVideo) {
  bgVideo.muted = true;
  bgVideo.loop = true;
  bgVideo.playsInline = true;

  const markReady = () => bgMedia?.classList.add("has-video");
  bgVideo.addEventListener("loadeddata", markReady);
  bgVideo.addEventListener("playing", markReady);
  bgVideo.addEventListener("error", () => bgMedia?.classList.remove("has-video"));

  if (reducedMotion) bgVideo.pause();
  else bgVideo.play()?.catch(() => {});
}

/* Procedural fallback in Jade Teal + Champagne Gold */
const fallbackCanvas = document.getElementById("bg-fallback");
if (fallbackCanvas) {
  const fctx = fallbackCanvas.getContext("2d");
  const resizeBg = () => {
    fallbackCanvas.width = window.innerWidth;
    fallbackCanvas.height = window.innerHeight;
  };
  resizeBg();

  const drawFallback = () => {
    if (!fctx || bgMedia?.classList.contains("has-video")) return;
    const w = fallbackCanvas.width;
    const h = fallbackCanvas.height;

    fctx.fillStyle = theme === "dark" ? "#050a09" : "#f6f3ec";
    fctx.fillRect(0, 0, w, h);

    const orbs = [
      { cx: w * 0.26, cy: h * 0.34, r: w * 0.42, c: "rgba(45,212,191,0.22)" },
      { cx: w * 0.76, cy: h * 0.64, r: w * 0.42, c: "rgba(245,185,113,0.20)" },
    ];
    orbs.forEach((o) => {
      const g = fctx.createRadialGradient(o.cx, o.cy, 10, o.cx, o.cy, o.r);
      g.addColorStop(0, o.c);
      g.addColorStop(1, "transparent");
      fctx.fillStyle = g;
      fctx.fillRect(0, 0, w, h);
    });
  };
  drawFallback();
  window.addEventListener("resize", () => {
    resizeBg();
    drawFallback();
  });
}

/* -------------------------------------------------------------------------
   5. SCROLL PROGRESS & ACTIVE SECTION
   ------------------------------------------------------------------------- */
const scrollBar = document.querySelector("[data-scroll-bar]");
const scenes = Array.from(document.querySelectorAll("[data-scene]"));
let scrollProgress = 0;
let scrollFilmScheduled = false;

const updateScrollFilm = () => {
  const sy = window.scrollY;
  const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  scrollProgress = Math.max(0, Math.min(1, sy / docH));

  header?.classList.toggle("is-scrolled", sy > 12);
  if (scrollBar) scrollBar.style.transform = `scaleX(${scrollProgress})`;
};

const setActiveScene = (scene) => {
  const activeId = `#${scene.id}`;
  navLinks.forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("href") === activeId);
  });
  sceneDots.forEach((dot) => {
    dot.classList.toggle("is-active", dot.getAttribute("data-scene-link") === activeId);
  });
};

const scheduleScrollFilm = () => {
  if (scrollFilmScheduled) return;
  scrollFilmScheduled = true;
  requestAnimationFrame(() => {
    scrollFilmScheduled = false;
    updateScrollFilm();
  });
};

window.addEventListener("scroll", scheduleScrollFilm, { passive: true });
window.addEventListener("resize", scheduleScrollFilm);
updateScrollFilm();

const sceneObserver = new IntersectionObserver((entries) => {
  const activeScene = entries
    .filter((entry) => entry.isIntersecting)
    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (activeScene) setActiveScene(activeScene.target);
}, { rootMargin: "-40% 0px -40% 0px" });
scenes.forEach((scene) => sceneObserver.observe(scene));

/* -------------------------------------------------------------------------
   6. CURSOR SPOTLIGHT & 3D TILT CARDS
   ------------------------------------------------------------------------- */
const spotlight = document.querySelector("[data-spotlight]");
if (window.matchMedia("(hover: hover)").matches) {
  window.addEventListener(
    "pointermove",
    (e) => {
      if (spotlight) {
        spotlight.style.setProperty("--mx", `${e.clientX}px`);
        spotlight.style.setProperty("--my", `${e.clientY}px`);
      }
    },
    { passive: true }
  );

  document.querySelectorAll(".glass-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--cx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--cy", `${e.clientY - rect.top}px`);
    });
  });

  document.querySelectorAll("[data-tilt]").forEach((el) => {
    const max = Number(el.getAttribute("data-tilt-max") || 6);
    el.addEventListener("pointermove", (e) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transform = `perspective(1000px) rotateY(${px * max * 2}deg) rotateX(${-py * max * 2}deg) translateZ(6px)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  });
}

/* -------------------------------------------------------------------------
   7. INTERACTIVE 3D SKILL ORBIT (Drag to Spin)
   ------------------------------------------------------------------------- */
const heroCanvas = document.getElementById("hero-3d");
const heroWrap = document.getElementById("hero-3d-wrap");

if (heroCanvas && heroWrap) {
  const ctx = heroCanvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

  const resizeHero3D = () => {
    const rect = heroWrap.getBoundingClientRect();
    heroCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
    heroCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resizeHero3D();
  const phi = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ].map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return { x: x / len, y: y / len, z: z / len };
  });

  const edges = [];
  for (let i = 0; i < rawVerts.length; i++) {
    for (let j = i + 1; j < rawVerts.length; j++) {
      const a = rawVerts[i];
      const b = rawVerts[j];
      if (Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 1.15) edges.push([i, j]);
    }
  }

  const createRing = (count, radius, tiltX, tiltZ) =>
    Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      const x = Math.cos(a) * radius;
      const y = Math.sin(a) * radius * Math.cos(tiltX);
      const z = Math.sin(a) * radius * Math.sin(tiltX);
      return {
        x: x * Math.cos(tiltZ) - y * Math.sin(tiltZ),
        y: x * Math.sin(tiltZ) + y * Math.cos(tiltZ),
        z,
      };
    });

  const ringA = createRing(64, 1.38, 0.5, 0.25);
  const ringB = createRing(56, 1.62, 1.14, -0.52);

  const dust = Array.from({ length: 72 }, () => {
    const theta = Math.random() * Math.PI * 2;
    const u = Math.random() * 2 - 1;
    const r = 1.12 + Math.random() * 0.96;
    const s = Math.sqrt(1 - u * u);
    return {
      x: r * s * Math.cos(theta),
      y: r * u,
      z: r * s * Math.sin(theta),
      size: Math.random() * 2 + 0.7,
    };
  });

  let rotX = 0.42;
  let rotY = 0;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let hoverX = 0;
  let hoverY = 0;
  let renderFrame = null;
  let animationFrame = null;
  let lastAnimationTime = 0;
  let animationTime = 0;
  let canvasVisible = false;
  let render3D;
  const requestRender3D = () => {
    if (!canvasVisible || renderFrame !== null) return;
    renderFrame = requestAnimationFrame(() => {
      renderFrame = null;
      render3D();
    });
  };
  const stopAnimation = () => {
    if (animationFrame !== null) cancelAnimationFrame(animationFrame);
    animationFrame = null;
    lastAnimationTime = 0;
  };
  const animate3D = (now) => {
    if (!canvasVisible || document.hidden || reducedMotion) {
      animationFrame = null;
      return;
    }

    const frameInterval = 1000 / 30;
    if (!lastAnimationTime || now - lastAnimationTime >= frameInterval) {
      const elapsed = lastAnimationTime ? Math.min(now - lastAnimationTime, 100) : frameInterval;
      rotY += elapsed * 0.00018;
      animationTime += elapsed / 1000;
      lastAnimationTime = now;
      render3D();
    }
    animationFrame = requestAnimationFrame(animate3D);
  };
  const startAnimation = () => {
    if (reducedMotion || document.hidden || !canvasVisible || animationFrame !== null) return;
    animationFrame = requestAnimationFrame(animate3D);
  };

  heroWrap.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    heroWrap.setPointerCapture(e.pointerId);
  });
  heroWrap.addEventListener("pointermove", (e) => {
    const rect = heroWrap.getBoundingClientRect();
    hoverX = (e.clientX - rect.left) / rect.width - 0.5;
    hoverY = (e.clientY - rect.top) / rect.height - 0.5;
    if (dragging) {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      rotY += dx * 0.011;
      rotX += dy * 0.011;
      lastX = e.clientX;
      lastY = e.clientY;
    }
    requestRender3D();
  });
  const endDrag = () => {
    dragging = false;
  };
  heroWrap.addEventListener("pointerup", endDrag);
  heroWrap.addEventListener("pointercancel", endDrag);

  const rotate = (v, rx, ry) => {
    const cy = Math.cos(ry);
    const sy = Math.sin(ry);
    const x1 = v.x * cy - v.z * sy;
    const z1 = v.x * sy + v.z * cy;
    const cx = Math.cos(rx);
    const sx = Math.sin(rx);
    const y2 = v.y * cx - z1 * sx;
    const z2 = v.y * sx + z1 * cx;
    return { x: x1, y: y2, z: z2 };
  };

  const project = (v, w, h, scale) => {
    const fov = 3.6;
    const depth = fov / (fov + v.z + 1.4);
    return {
      x: w / 2 + v.x * scale * depth,
      y: h / 2 + v.y * scale * depth,
      z: v.z,
      depth,
    };
  };

  render3D = () => {
    const w = heroCanvas.width / dpr;
    const h = heroCanvas.height / dpr;
    const scale = Math.min(w, h) * 0.34;
    ctx.clearRect(0, 0, w, h);

    const effX = rotX + hoverY * 0.45;
    const effY = rotY + hoverX * 0.55;

    // Warm jade & champagne core halo
    const coreGrad = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, scale * 0.94);
    if (theme === "dark") {
      coreGrad.addColorStop(0, "rgba(45, 212, 191, 0.52)");
      coreGrad.addColorStop(0.45, "rgba(245, 185, 113, 0.24)");
      coreGrad.addColorStop(1, "transparent");
    } else {
      coreGrad.addColorStop(0, "rgba(13, 148, 136, 0.34)");
      coreGrad.addColorStop(0.5, "rgba(180, 105, 24, 0.14)");
      coreGrad.addColorStop(1, "transparent");
    }
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, scale * 0.94, 0, Math.PI * 2);
    ctx.fill();

    dust.forEach((p) => {
      const pr = project(rotate(p, effX * 0.65, effY * 0.8), w, h, scale);
      const alpha = Math.max(0.12, Math.min(0.75, 0.48 - pr.z * 0.25));
      ctx.fillStyle =
        theme === "dark" ? `rgba(254, 243, 199, ${alpha})` : `rgba(15, 76, 68, ${alpha * 0.65})`;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, p.size * pr.depth * 1.12, 0, Math.PI * 2);
      ctx.fill();
    });

    const drawRing = (ring, color) => {
      ctx.beginPath();
      ring.forEach((pt, idx) => {
        const pr = project(rotate(pt, effX * 0.9, effY * 1.05), w, h, scale);
        if (idx === 0) ctx.moveTo(pr.x, pr.y);
        else ctx.lineTo(pr.x, pr.y);
      });
      ctx.closePath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      const idx = Math.floor((animationTime * 9) % ring.length);
      const pulsePt = project(rotate(ring[idx], effX * 0.9, effY * 1.05), w, h, scale);
      ctx.fillStyle = color.replace(/[\d.]+\)$/, "1)");
      ctx.beginPath();
      ctx.arc(pulsePt.x, pulsePt.y, 4 * pulsePt.depth, 0, Math.PI * 2);
      ctx.fill();
    };
    drawRing(ringA, theme === "dark" ? "rgba(45, 212, 191, 0.58)" : "rgba(13, 148, 136, 0.52)");
    drawRing(ringB, theme === "dark" ? "rgba(245, 185, 113, 0.5)" : "rgba(180, 105, 24, 0.45)");

    const innerPts = rawVerts.map((v) =>
      project(rotate({ x: v.x * 0.58, y: v.y * 0.58, z: v.z * 0.58 }, -effX * 1.2, -effY * 1.3), w, h, scale)
    );
    edges.forEach(([i, j]) => {
      const a = innerPts[i];
      const b = innerPts[j];
      ctx.strokeStyle = theme === "dark" ? "rgba(245, 185, 113, 0.65)" : "rgba(180, 105, 24, 0.48)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    });

    const pts = rawVerts.map((v) => project(rotate(v, effX, effY), w, h, scale));
    edges.forEach(([i, j]) => {
      const a = pts[i];
      const b = pts[j];
      const avgZ = (a.z + b.z) / 2;
      const alpha = Math.max(0.24, Math.min(0.95, 0.64 - avgZ * 0.36));
      ctx.strokeStyle =
        theme === "dark"
          ? `rgba(45, 212, 191, ${alpha})`
          : `rgba(13, 148, 136, ${alpha * 0.85})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    });

    pts.forEach((p) => {
      const r = Math.max(2.2, 4.8 * p.depth);
      ctx.fillStyle = theme === "dark" ? "#fef3c7" : "#0d9488";
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    });
  };
  window.addEventListener("resize", () => {
    resizeHero3D();
    requestRender3D();
  });
  const canvasObserver = new IntersectionObserver(([entry]) => {
    canvasVisible = entry.isIntersecting;
    if (canvasVisible) {
      requestRender3D();
      startAnimation();
    } else {
      stopAnimation();
      if (renderFrame !== null) cancelAnimationFrame(renderFrame);
      renderFrame = null;
    }
  });
  canvasObserver.observe(heroWrap);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAnimation();
    else startAnimation();
  });
}

/* -------------------------------------------------------------------------
   8. PROJECT 3D FLIP (Touch + Keyboard)
   ------------------------------------------------------------------------- */
document.querySelectorAll(".proj-flip").forEach((card) => {
  card.addEventListener("click", () => {
    if (window.matchMedia("(hover: hover)").matches) return;
    card.classList.toggle("is-flipped");
  });
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      card.classList.toggle("is-flipped");
    }
  });
});

/* -------------------------------------------------------------------------
   9. COPY EMAIL + TOAST
   ------------------------------------------------------------------------- */
const toastEl = document.querySelector("[data-toast]");
let toastTimer;
const showToast = (msg) => {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2400);
};

document.querySelectorAll("[data-copy-email]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const email = btn.getAttribute("data-copy-email");
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      showToast(`Copied: ${email}`);
    } catch {
      showToast(`Email: ${email}`);
    }
  });
});

/* -------------------------------------------------------------------------
   10. COMMAND PALETTE (Ctrl+K)
   ------------------------------------------------------------------------- */
const cmdModal = document.querySelector("[data-cmd]");
const cmdInput = document.querySelector("[data-cmd-input]");
const cmdList = document.querySelector("[data-cmd-list]");

const cmdActions = [
  { label: "Go to About", hint: "#about", run: () => (location.hash = "#about") },
  { label: "Go to Skills", hint: "#skills", run: () => (location.hash = "#skills") },
  { label: "Go to Projects", hint: "#projects", run: () => (location.hash = "#projects") },
  { label: "Go to Experience", hint: "#experience", run: () => (location.hash = "#experience") },
  { label: "Go to Education", hint: "#education", run: () => (location.hash = "#education") },
  { label: "Go to Certifications", hint: "#certifications", run: () => (location.hash = "#certifications") },
  { label: "Go to Contact", hint: "#contact", run: () => (location.hash = "#contact") },
  { label: "Open Resume PDF", hint: "PDF", run: () => window.open("resume.pdf", "_blank", "noreferrer") },
  {
    label: "Open LinkedIn Profile",
    hint: "External",
    run: () => window.open("https://www.linkedin.com/in/preethesh-p-nayak-819914328", "_blank", "noreferrer"),
  },
  {
    label: "Copy Email Address",
    hint: "Clipboard",
    run: () => {
      navigator.clipboard?.writeText("preetheshnayak61@gmail.com").catch(() => {});
      showToast("Copied: preetheshnayak61@gmail.com");
    },
  },
  { label: "Toggle Light / Dark Theme", hint: "Theme", run: () => themeToggle?.click() },
];

let cmdFiltered = cmdActions;
const renderCmd = (query = "") => {
  if (!cmdList) return;
  const q = query.trim().toLowerCase();
  cmdFiltered = cmdActions.filter((a) => `${a.label} ${a.hint}`.toLowerCase().includes(q));
  cmdList.innerHTML = "";
  if (!cmdFiltered.length) {
    const empty = document.createElement("p");
    empty.style.padding = "0.9rem";
    empty.style.color = "var(--muted)";
    empty.textContent = "No matching commands.";
    cmdList.append(empty);
    return;
  }
  cmdFiltered.forEach((action, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `cmd__item${idx === 0 ? " is-active" : ""}`;
    btn.innerHTML = `<strong>${action.label}</strong><span>${action.hint}</span>`;
    btn.addEventListener("click", () => {
      closeCmd();
      action.run();
    });
    cmdList.append(btn);
  });
};

const openCmd = () => {
  if (!cmdModal) return;
  cmdModal.hidden = false;
  if (cmdInput) {
    cmdInput.value = "";
    renderCmd("");
    cmdInput.focus();
  }
};
const closeCmd = () => {
  if (!cmdModal) return;
  cmdModal.hidden = true;
};

document.querySelectorAll("[data-cmd-open]").forEach((b) => b.addEventListener("click", openCmd));
document.querySelectorAll("[data-cmd-close]").forEach((b) => b.addEventListener("click", closeCmd));
cmdInput?.addEventListener("input", () => renderCmd(cmdInput.value));
cmdInput?.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && cmdFiltered.length) {
    e.preventDefault();
    const first = cmdFiltered[0];
    closeCmd();
    first.run();
  }
});

document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (cmdModal?.hidden) openCmd();
    else closeCmd();
  } else if (e.key === "Escape") {
    if (cmdModal && !cmdModal.hidden) closeCmd();
    if (assistantPanel && !assistantPanel.hidden) setAssistantOpen(false);
  }
});

/* -------------------------------------------------------------------------
   11. OFFLINE PORTFOLIO ASSISTANT
   ------------------------------------------------------------------------- */
const assistantPanel = document.querySelector("[data-assistant-panel]");
const assistantToggle = document.querySelector("[data-assistant-toggle]");
const assistantClose = document.querySelector("[data-assistant-close]");
const assistantForm = document.querySelector("[data-assistant-form]");
const assistantInput = assistantForm?.querySelector("input");
const assistantMessages = document.querySelector("[data-assistant-messages]");

const getPortfolioAnswer = (question) => {
  const q = question.toLowerCase();
  if (/skill|technolog|language|program|tools?|stack/.test(q)) {
    return "Preethesh works with Python, PHP, C, C++, HTML, CSS, JavaScript, Bootstrap, REST APIs, MySQL, SQL, Power BI, GitHub, VS Code, and Blynk.";
  }
  if (/project|fertili|tank|iot|sintex/.test(q)) {
    return "Featured projects: (1) Fertilizer Management System — full-stack PHP/MySQL/JS CRUD web app; (2) Smart Sintex Tank Cleaner — ESP32, sensors, and Blynk mobile telemetry.";
  }
  if (/intern|experience|work|job|spherenex|codelab/.test(q)) {
    return "Internships: Spherenex (Nexspyder Technologies, Bengaluru, 02/2026–05/2026) on Vendor Performance Analytics using Python, SQL & Power BI; CodeLab Systems (Mangaluru, 03/2024–05/2024) on PHP/MySQL development.";
  }
  if (/educat|degree|college|study|mca|bca/.test(q)) {
    return "MCA at Vivekananda College of Engineering and Technology (2024–2026) and BCA at Sri Rama First Grade College, Kalladka (2021–2024).";
  }
  if (/certif|award|achievement|isro|paper|drishti|technova/.test(q)) {
    return "5 certifications: 2 ISRO courses (Remote Sensing Analytics & Geodata ML with Python), VTU Research Methodology & IPR, DRISHTI-2025 paper (KrishiMitra), and TECHNOVA 2025 presentation (IoT Water Tank Management).";
  }
  if (/contact|email|phone|reach|linkedin|whatsapp/.test(q)) {
    return "Email: preetheshnayak61@gmail.com | Phone/WhatsApp: +91 9480253717 | LinkedIn: linkedin.com/in/preethesh-p-nayak-819914328.";
  }
  if (/resume|cv|download/.test(q)) {
    return "Click the Resume button in the top navigation bar or inside the Contact section to open resume.pdf.";
  }
  if (/address|location|where|based|sullia/.test(q)) {
    return "Based at Kumuda House, Oldgate, Sullia, D K, Karnataka — 574239.";
  }
  if (/hire|available|role|open/.test(q)) {
    return "Preethesh is open to entry-level Software Developer and Data Analyst roles.";
  }
  return "Ask me about Preethesh’s skills, projects, internships, education, certifications, resume, or contact info!";
};

const addMsg = (text, kind) => {
  if (!assistantMessages) return;
  const p = document.createElement("p");
  p.className = `assistant__message assistant__message--${kind}`;
  p.textContent = text;
  assistantMessages.append(p);
  assistantMessages.scrollTop = assistantMessages.scrollHeight;
};

const ask = (text) => {
  const clean = text.trim();
  if (!clean) return;
  addMsg(clean, "user");
  addMsg(getPortfolioAnswer(clean), "bot");
};

const setAssistantOpen = (open) => {
  if (!assistantPanel || !assistantToggle) return;
  assistantPanel.hidden = !open;
  assistantToggle.setAttribute("aria-expanded", String(open));
  if (open) assistantInput?.focus();
  else assistantToggle.focus();
};

assistantToggle?.addEventListener("click", () => setAssistantOpen(assistantPanel?.hidden ?? true));
assistantClose?.addEventListener("click", () => setAssistantOpen(false));
assistantForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!assistantInput) return;
  ask(assistantInput.value);
  assistantInput.value = "";
});
document.querySelectorAll("[data-assistant-prompt]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const prompt = btn.getAttribute("data-assistant-prompt");
    if (prompt) ask(prompt);
  });
});
