/* =========================================================
   Godswill Eze Emmanuel — Portfolio
   Same features as before: sidebar nav, image slider, project
   filters + live links, counters, enrollment + contact forms
   (both hand off to WhatsApp). New: CV picker, colour palette.
   ========================================================= */
(() => {
  "use strict";

  const WHATSAPP = "2348036359839";

  /* Real profiles (taken from the site's own contact links) */
  const SOCIAL_LINKS = {
    facebook: "https://www.facebook.com/godswill.emmanuel.341731",
    x: "https://x.com/1Godswilleze",
    github: "https://github.com/godswillemmanuel01",
    linkedin: "https://linkedin.com/in/godswillemmanuel",
    instagram: "https://www.instagram.com/officialgodswillemmanuel"
  };

  /* Projects. Anything WITH a url opens on click; everything else shows "Not hosted yet". */
  const projects = [
    {
      title: "Blog Site",
      category: "websites",
      description: "A modern blog experience for sharing thoughtful content and stories online.",
      tags: ["HTML", "CSS", "JavaScript"],
      url: "https://godswillblog.netlify.app/",
      image: "assets/img/blog-preview.svg"
    },
    {
      title: "ObiBest",
      category: "websites",
      description: "A polished brand website focused on a clean interface, smooth responsiveness, and a strong online presence.",
      tags: ["HTML", "CSS", "JavaScript"],
      url: "https://obibest.netlify.app/",
      image: "https://image.thum.io/get/width/1200/https://obibest.netlify.app/"
    },
    { title: "Modern Business Website", category: "websites", description: "A responsive business website with a clean technology-focused interface.", tags: ["HTML", "CSS", "JavaScript"] },
    { title: "Dashboard Interface", category: "web-apps", description: "A responsive dashboard concept designed for efficient data and workflow management.", tags: ["JavaScript", "UI", "Responsive"] },
    { title: "Tech Landing Page", category: "landing", description: "A conversion-focused landing page with a premium visual system.", tags: ["HTML", "CSS", "UI"] },
    { title: "Creative Portfolio", category: "websites", description: "A modern portfolio experience designed to showcase work and professional services.", tags: ["Frontend", "UI", "CSS"] },
    { title: "Mobile App UI", category: "ui-design", description: "A polished mobile interface concept with a strong visual hierarchy and clean components.", tags: ["UI Design", "UX", "Prototype"] },
    { title: "Web Application Concept", category: "web-apps", description: "A responsive application interface focused on usability and fast interaction.", tags: ["JavaScript", "Web App", "UI"] }
  ];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const body = document.body;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Colour palette ---------- */
  const swatches = $$(".swatch");
  const themeMeta = $("#themeColorMeta");
  const THEME_BG = { indigo: "#f7f7fd", emerald: "#f5faf8", rose: "#fdf6f9", amber: "#fdf9f4", ocean: "#f5f9fc" };

  function applyTheme(name, save) {
    if (!THEME_BG[name]) name = "indigo";
    root.setAttribute("data-theme", name);
    swatches.forEach(s => s.setAttribute("aria-checked", String(s.dataset.themePick === name)));
    if (themeMeta) themeMeta.content = THEME_BG[name];
    if (save) { try { localStorage.setItem("gw-theme", name); } catch (e) {} }
  }
  applyTheme(root.getAttribute("data-theme"), false);

  swatches.forEach(s => s.addEventListener("click", () => {
    applyTheme(s.dataset.themePick, true);
    s.classList.remove("pop"); void s.offsetWidth; s.classList.add("pop");
  }));

  /* ---------- Scroll lock (shared by drawer + modals) ---------- */
  function syncLock() {
    root.classList.toggle("lock", body.classList.contains("menu-open") || $$(".modal.open").length > 0);
  }

  /* ---------- Sidebar ---------- */
  const menuBtn = $("#menuBtn");
  const drawer = $("#drawer");
  const scrim = $("#scrim");

  // Slide the nav button to the sidebar's top-right corner so the same button closes it
  function placeMenuBtn(open) {
    if (!open) { menuBtn.style.removeProperty("--mx"); return; }
    menuBtn.style.setProperty("--mx", "0px");
    const gutter = window.innerWidth <= 560 ? 26 : 36;
    const target = Math.min(window.innerWidth, root.clientWidth) - gutter;
    const dx = target - menuBtn.getBoundingClientRect().right;
    menuBtn.style.setProperty("--mx", Math.max(0, Math.round(dx)) + "px");
  }
  window.addEventListener("resize", () => { if (body.classList.contains("menu-open")) placeMenuBtn(true); });

  function setDrawer(open) {
    body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    drawer.setAttribute("aria-hidden", String(!open));
    placeMenuBtn(open);
    if ("inert" in drawer) drawer.inert = !open;
    syncLock();
  }
  setDrawer(false);

  menuBtn.addEventListener("click", () => setDrawer(!body.classList.contains("menu-open")));
  scrim.addEventListener("click", () => setDrawer(false));

  function goTo(hash) {
    const target = hash === "#home" ? document.body : $(hash);
    if (!target) return;
    if (hash === "#home") window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    else target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", hash);
  }

  $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
    const hash = a.getAttribute("href");
    if (hash.length < 2) return;
    e.preventDefault();
    const wasOpen = body.classList.contains("menu-open");
    if (wasOpen) setDrawer(false);
    // wait one frame so the scroll lock is released before scrolling
    requestAnimationFrame(() => goTo(hash));
  }));

  /* ---------- Modals ---------- */
  let lastFocus = null;
  function openModal(modal, focusSel) {
    lastFocus = document.activeElement;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    syncLock();
    setTimeout(() => (focusSel ? $(focusSel, modal) : $(".modal-close", modal))?.focus({ preventScroll: true }), 60);
  }
  function closeModal(modal) {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    syncLock();
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $$(".modal").forEach(m => {
    $$("[data-close]", m).forEach(el => el.addEventListener("click", () => closeModal(m)));
  });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    const open = $(".modal.open");
    if (open) closeModal(open);
    else if (body.classList.contains("menu-open")) setDrawer(false);
  });

  /* ---------- CV / Resume picker ---------- */
  const cvModal = $("#cvModal");
  $$("[data-open-cv]").forEach(btn => btn.addEventListener("click", () => {
    if (body.classList.contains("menu-open")) setDrawer(false);
    openModal(cvModal, ".doc");
  }));
  $$(".doc", cvModal).forEach(a => a.addEventListener("click", () => setTimeout(() => closeModal(cvModal), 350)));

  /* ---------- Header state + progress bar ---------- */
  const header = $("#header");
  const progress = $("#progress");
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    const max = root.scrollHeight - window.innerHeight;
    header.classList.toggle("scrolled", y > 24);
    progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    ticking = false;
  }
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- Scroll reveal ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach(el => io.observe(el));
  } else reveals.forEach(el => el.classList.add("in"));

  /* ---------- Active nav link ---------- */
  const navLinks = $$(".d-link");
  const sections = $$("main section[id]");
  if ("IntersectionObserver" in window) {
    const so = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        navLinks.forEach(l => l.classList.toggle("active", l.getAttribute("href") === `#${en.target.id}`));
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(s => so.observe(s));
  }

  /* ---------- Counters ---------- */
  const counters = $$("[data-count]");
  function runCounter(el) {
    const target = Number(el.dataset.count);
    if (reduceMotion) { el.textContent = target + "+"; return; }
    const start = performance.now(), dur = 1100;
    const tick = now => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + "+";
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  if ("IntersectionObserver" in window) {
    const co = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { runCounter(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach(c => { c.textContent = "0+"; co.observe(c); });
  }

  /* ---------- Image slider ---------- */
  const slider = $("#slider");
  const slides = $$(".slide", slider);
  const dotsWrap = $("#sliderDots");
  let current = 0, timer = null;

  const dots = slides.map((_, i) => {
    const d = document.createElement("button");
    d.type = "button";
    d.className = "dot-btn" + (i === 0 ? " active" : "");
    d.setAttribute("aria-label", `Go to image ${i + 1}`);
    d.addEventListener("click", () => { show(i); restart(); });
    dotsWrap.appendChild(d);
    return d;
  });

  function show(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, n) => s.classList.toggle("active", n === current));
    dots.forEach((d, n) => d.classList.toggle("active", n === current));
  }
  function restart() {
    clearInterval(timer);
    if (!reduceMotion && !document.hidden) timer = setInterval(() => show(current + 1), 5000);
  }
  $("#prevSlide").addEventListener("click", () => { show(current - 1); restart(); });
  $("#nextSlide").addEventListener("click", () => { show(current + 1); restart(); });
  document.addEventListener("visibilitychange", restart);

  // swipe
  let sx = null;
  slider.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  slider.addEventListener("touchend", e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) { show(current + (dx < 0 ? 1 : -1)); restart(); }
    sx = null;
  }, { passive: true });
  restart();

  /* ---------- Projects ---------- */
  const grid = $("#projectGrid");
  const filterBtns = $$(".filter");
  const toast = $("#toast");
  const toastText = $("#toastText");
  let toastTimer;

  function showToast(msg) {
    toastText.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
  }

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const label = c => c.replace("-", " ");

  function projectCard(p, i) {
    const live = Boolean(p.url && p.url.trim());
    const el = document.createElement(live ? "a" : "button");
    el.className = "project" + (live ? "" : " is-error");
    el.style.setProperty("--i", i);

    const tags = p.tags.map(t => `<span>${esc(t)}</span>`).join("");
    const media = live
      ? `<div class="p-media"><span class="p-initial" aria-hidden="true">${esc(p.title[0])}</span><span class="p-host" aria-hidden="true">${esc(new URL(p.url).hostname)}</span>${p.image ? `<img src="${esc(p.image)}" alt="Preview of ${esc(p.title)}" loading="lazy" decoding="async">` : ""}<span class="p-tag">${esc(label(p.category))}</span></div>`
      : `<div class="p-media"><div class="p-error"><svg class="ico"><use href="#i-alert"/></svg>Not hosted yet</div><span class="p-tag">${esc(label(p.category))}</span></div>`;
    const foot = live
      ? `<div class="p-foot"><span>View project</span><svg class="ico"><use href="#i-arrow"/></svg></div>`
      : `<div class="p-foot"><span>Not hosted yet</span><svg class="ico"><use href="#i-alert"/></svg></div>`;

    el.innerHTML = `${media}<div class="p-body"><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p><div class="p-tags">${tags}</div>${foot}</div>`;

    if (live) {
      el.href = p.url; el.target = "_blank"; el.rel = "noopener noreferrer";
      el.setAttribute("aria-label", `${p.title} — open project`);
      const img = $("img", el);
      if (img) {
        img.addEventListener("load", () => img.classList.add("loaded"));
        img.addEventListener("error", () => img.remove()); // keeps the tidy placeholder
        if (img.complete && img.naturalWidth) img.classList.add("loaded");
      }
    } else {
      el.type = "button";
      el.setAttribute("aria-label", `${p.title} — Not hosted yet`);
      el.addEventListener("click", () => {
        el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake");
        showToast("Not hosted yet — this project is currently unavailable.");
      });
    }
    return el;
  }

  function renderProjects(filter = "all") {
    const frag = document.createDocumentFragment();
    projects.filter(p => filter === "all" || p.category === filter).forEach((p, i) => frag.appendChild(projectCard(p, i)));
    grid.replaceChildren(frag);
    if (!grid.children.length) grid.innerHTML = `<p style="color:var(--muted)">No projects in this category yet.</p>`;
  }
  renderProjects();

  filterBtns.forEach(btn => btn.addEventListener("click", () => {
    filterBtns.forEach(b => b.classList.toggle("active", b === btn));
    renderProjects(btn.dataset.filter);
  }));

  /* ---------- Enrollment ---------- */
  const enrollModal = $("#enrollModal");
  const enrollForm = $("#enrollForm");
  const phoneQuestion = $("#phoneQuestion");
  const deviceNotice = $("#deviceNotice");

  $("#enrollBtn").addEventListener("click", () => openModal(enrollModal, "#fullName"));

  $$('input[name="laptop"]').forEach(input => input.addEventListener("change", () => {
    const hasLaptop = input.value === "Yes";
    phoneQuestion.classList.toggle("show", !hasLaptop);
    if (hasLaptop) {
      deviceNotice.classList.remove("show");
      $$('input[name="mobile"]').forEach(r => (r.checked = false));
    }
  }));
  $$('input[name="mobile"]').forEach(input => input.addEventListener("change", () => {
    deviceNotice.classList.toggle("show", input.value === "No");
  }));

  enrollForm.addEventListener("submit", e => {
    e.preventDefault();
    const name = $("#fullName").value.trim();
    const phone = $("#phoneNumber").value.trim();
    const email = $("#emailAddress").value.trim();
    const laptop = $('input[name="laptop"]:checked')?.value || "Not selected";
    const mobile = $('input[name="mobile"]:checked')?.value || "Not applicable";

    const message =
`Hello Godswill, I would like to enroll in your Frontend Development Training.

Full Name: ${name}
Phone Number: ${phone}
Email: ${email}
Laptop: ${laptop}
Good Mobile Phone: ${mobile}

I would like to receive more information about the training.`;

    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  });

  /* ---------- Contact -> WhatsApp ---------- */
  $("#contactForm").addEventListener("submit", e => {
    e.preventDefault();
    const name = $("#contactName").value.trim();
    const email = $("#contactEmail").value.trim();
    const subject = $("#contactSubject").value.trim();
    const message = $("#contactMessage").value.trim();

    const text =
`Hello Godswill,

My name is ${name}.
Email: ${email}
Subject: ${subject}

Message:
${message}`;

    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  });

  /* Social links stay centralised here */
  const socialMap = { Facebook: "facebook", X: "x", GitHub: "github", LinkedIn: "linkedin", Instagram: "instagram" };
  $$(".socials a").forEach(a => {
    const key = socialMap[a.getAttribute("aria-label")];
    if (key) a.href = SOCIAL_LINKS[key];
  });
})();
