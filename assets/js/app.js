/*!
 * Agentra – AI Agents, Chat & CRM Admin Dashboard
 * Core application script · v1.0.0
 * Vanilla JS, no jQuery required.
 */
(function () {
  "use strict";

  const html = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------------------------------------------------------
   * 1. Preloader + AOS
   * ------------------------------------------------------- */
  const start = Date.now();
  function hidePreloader() {
    const pre = $("#agPreloader");
    const delay = Math.max(0, 700 - (Date.now() - start));
    setTimeout(() => {
      if (pre) pre.classList.add("is-hidden");
      document.body.classList.remove("is-loading");
      if (window.AOS) AOS.init({ duration: 750, easing: "ease-out-cubic", once: true, offset: 30 });
      document.dispatchEvent(new CustomEvent("ag:ready"));
    }, delay);
  }
  if (document.readyState === "complete") hidePreloader();
  else window.addEventListener("load", hidePreloader);

  /* ---------------------------------------------------------
   * 2. Toast helper (global: window.agToast)
   * ------------------------------------------------------- */
  function toast(msg, icon = "bi-check2-circle") {
    let wrap = $("#agToasts");
    if (!wrap || !window.bootstrap) return;
    const el = document.createElement("div");
    el.className = "toast align-items-center";
    el.setAttribute("role", "status");
    el.innerHTML = `<div class="d-flex align-items-center p-3 gap-3"><span class="ag-bot ag-bot-sm bg-gradient-ag" style="--size:34px"><i class="bi ${icon}"></i></span><div class="small fw-semibold flex-grow-1"></div><button type="button" class="btn-close" data-bs-dismiss="toast"></button></div>`;
    el.querySelector(".flex-grow-1").textContent = msg;
    wrap.appendChild(el);
    const t = new bootstrap.Toast(el, { delay: 3200 });
    el.addEventListener("hidden.bs.toast", () => el.remove());
    t.show();
  }
  window.agToast = toast;

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-ag-toast]");
    if (t) { if (t.tagName === "A" && t.getAttribute("href") === "#") e.preventDefault(); toast(t.dataset.agToast, t.dataset.agToastIcon); }
  });

  /* ---------------------------------------------------------
   * 3. Sidebar
   * ------------------------------------------------------- */
  const isDesktop = () => window.matchMedia("(min-width: 1200px)").matches;
  $$("[data-ag-sidebar-toggle]").forEach((btn) => btn.addEventListener("click", () => {
    if (isDesktop()) {
      const mini = html.getAttribute("data-ag-sidebar") === "mini";
      setSidebar(mini ? "full" : "mini");
    } else {
      document.body.classList.toggle("sidebar-open");
    }
  }));
  $$("[data-ag-sidebar-close]").forEach((b) => b.addEventListener("click", () => document.body.classList.remove("sidebar-open")));

  function setSidebar(v) {
    if (v === "mini") html.setAttribute("data-ag-sidebar", "mini"); else html.removeAttribute("data-ag-sidebar");
    store.set("ag-sidebar", v === "mini" ? "mini" : null);
    syncCustomizer();
    setTimeout(() => window.dispatchEvent(new Event("resize")), 320);
  }

  // keep active link in view
  const activeLink = $(".ag-sidebar .ag-nav__link.active, .ag-sidebar .ag-nav__sub a.active");
  if (activeLink) {
    const body = $(".ag-sidebar__body");
    if (body) {
      const top = activeLink.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop;
      if (top > body.clientHeight - 80) body.scrollTop = top - body.clientHeight / 2;
    }
  }

  /* ---------------------------------------------------------
   * 4. Theme (mode + accent colour) & customizer
   * ------------------------------------------------------- */
  function setMode(mode) {
    html.setAttribute("data-bs-theme", mode);
    store.set("ag-theme", mode);
    syncCustomizer();
    document.dispatchEvent(new CustomEvent("ag:theme", { detail: mode }));
  }
  function setColor(c) {
    if (c) html.setAttribute("data-ag-color", c); else html.removeAttribute("data-ag-color");
    store.set("ag-color", c || null);
    syncCustomizer();
    document.dispatchEvent(new CustomEvent("ag:theme"));
  }
  // generic attribute setter for layout colours (sidebar / header)
  function setAttr(attr, key, v) {
    if (v) html.setAttribute(attr, v); else html.removeAttribute(attr);
    store.set(key, v || null);
    syncCustomizer();
  }
  function setDir(dir) {
    const link = document.getElementById("agStyle");
    html.setAttribute("dir", dir);
    store.set("ag-dir", dir === "rtl" ? "rtl" : null);
    if (link) link.href = link.href.replace(/style(\.rtl)?\.min\.css/, dir === "rtl" ? "style.rtl.min.css" : "style.min.css");
    syncCustomizer();
    setTimeout(() => window.dispatchEvent(new Event("resize")), 200);
    document.dispatchEvent(new CustomEvent("ag:theme"));
  }
  function syncCustomizer() {
    const mode = html.getAttribute("data-bs-theme") || "light";
    $$("[data-ag-dir]").forEach((i) => (i.checked = i.value === (html.getAttribute("dir") || "ltr")));
    $$("input[data-ag-sidebar-color]").forEach((i) => (i.checked = i.value === (html.getAttribute("data-ag-sidebar-color") || "")));
    $$("input[data-ag-header]").forEach((i) => (i.checked = i.value === (html.getAttribute("data-ag-header") || "")));
    $$("[data-ag-mode]").forEach((i) => (i.checked = i.value === mode));
    const side = html.getAttribute("data-ag-sidebar") === "mini" ? "mini" : "full";
    $$("[data-ag-side]").forEach((i) => (i.checked = i.value === side));
    const col = html.getAttribute("data-ag-color") || "";
    $$(".ag-swatches [data-ag-color]").forEach((b) => b.classList.toggle("active", b.dataset.agColor === col));
  }
  syncCustomizer();

  $$("[data-ag-theme-toggle]").forEach((b) => b.addEventListener("click", () => setMode(html.getAttribute("data-bs-theme") === "dark" ? "light" : "dark")));
  $$("[data-ag-mode]").forEach((i) => i.addEventListener("change", () => setMode(i.value)));
  $$("[data-ag-side]").forEach((i) => i.addEventListener("change", () => setSidebar(i.value)));
  $$(".ag-swatches [data-ag-color]").forEach((b) => b.addEventListener("click", () => setColor(b.dataset.agColor)));
  $$("[data-ag-dir]").forEach((i) => i.addEventListener("change", () => setDir(i.value)));
  $$("input[data-ag-sidebar-color]").forEach((i) => i.addEventListener("change", () => setAttr("data-ag-sidebar-color", "ag-sidebar-color", i.value)));
  $$("input[data-ag-header]").forEach((i) => i.addEventListener("change", () => setAttr("data-ag-header", "ag-header", i.value)));
  $$("[data-ag-reset]").forEach((b) => b.addEventListener("click", () => {
    setMode("light"); setColor(""); setSidebar("full"); setDir("ltr");
    setAttr("data-ag-sidebar-color", "ag-sidebar-color", ""); setAttr("data-ag-header", "ag-header", "");
    toast("Theme reset to default", "bi-arrow-counterclockwise");
  }));

  /* ---------------------------------------------------------
   * 5. Animate on view: counters & progress bars
   * ------------------------------------------------------- */
  const fmt = new Intl.NumberFormat("en-US");
  function countUp(el) {
    const target = parseFloat(el.dataset.agCounter);
    const dur = 1600, t0 = performance.now();
    const step = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt.format(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const io = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      if (el.dataset.agCounter !== undefined) countUp(el);
      if (el.dataset.agProgress !== undefined) el.style.width = el.dataset.agProgress + "%";
      io.unobserve(el);
    });
  }, { threshold: 0.2 }) : null;
  document.addEventListener("ag:ready", () => {
    $$("[data-ag-counter],[data-ag-progress]").forEach((el) => {
      if (io) io.observe(el);
      else if (el.dataset.agProgress) el.style.width = el.dataset.agProgress + "%";
      else el.textContent = fmt.format(el.dataset.agCounter);
    });
  });

  /* ---------------------------------------------------------
   * 6. Micro-interactions: ripple, tilt, back-to-top
   * ------------------------------------------------------- */
  document.addEventListener("pointerdown", (e) => {
    const btn = e.target.closest(".btn-primary, .btn-gradient");
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const s = Math.max(r.width, r.height);
    const span = document.createElement("span");
    span.className = "ag-ripple";
    span.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    if (getComputedStyle(btn).position === "static") btn.style.position = "relative";
    btn.style.overflow = "hidden";
    btn.appendChild(span);
    setTimeout(() => span.remove(), 650);
  });

  if (window.matchMedia("(hover: hover) and (min-width: 992px)").matches) {
    $$("[data-ag-tilt]").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => (card.style.transform = ""));
    });
  }

  const toTop = $("[data-ag-to-top]");
  if (toTop) {
    window.addEventListener("scroll", () => toTop.classList.toggle("show", window.scrollY > 400), { passive: true });
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  /* ---------------------------------------------------------
   * 7. Command palette (Ctrl/Cmd + K)
   * ------------------------------------------------------- */
  const cmd = $("#agCommand");
  if (cmd && window.bootstrap) {
    const modal = bootstrap.Modal.getOrCreateInstance(cmd);
    const input = $("[data-ag-command-input]", cmd);
    let idx = 0;
    const items = () => $$("[data-ag-command-list] a", cmd).filter((a) => a.style.display !== "none");
    const mark = () => items().forEach((a, i) => a.classList.toggle("is-active", i === idx));
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); modal.toggle(); }
    });
    cmd.addEventListener("shown.bs.modal", () => { input.value = ""; filter(); input.focus(); });
    const filter = () => {
      const q = input.value.toLowerCase();
      $$("[data-ag-command-list] a", cmd).forEach((a) => (a.style.display = a.textContent.toLowerCase().includes(q) ? "" : "none"));
      idx = 0; mark();
    };
    input.addEventListener("input", filter);
    input.addEventListener("keydown", (e) => {
      const list = items();
      if (e.key === "ArrowDown") { e.preventDefault(); idx = (idx + 1) % list.length; mark(); }
      if (e.key === "ArrowUp") { e.preventDefault(); idx = (idx - 1 + list.length) % list.length; mark(); }
      if (e.key === "Enter" && list[idx]) window.location.href = list[idx].href;
    });
  }

  /* ---------------------------------------------------------
   * 8. Lists: search, filter pills, table filters, check-all
   * ------------------------------------------------------- */
  // generic pill state for non-tab pills
  $$(".nav-pills-soft").forEach((nav) => nav.addEventListener("click", (e) => {
    const b = e.target.closest(".nav-link");
    if (!b || b.hasAttribute("data-bs-toggle")) return;
    $$(".nav-link", nav).forEach((n) => n.classList.remove("active"));
    b.classList.add("active");
  }));

  // card search: hides closest grid column (or element itself)
  $$("[data-ag-search]").forEach((input) => input.addEventListener("input", () => {
    const q = input.value.toLowerCase().trim();
    $$(input.dataset.agSearch).forEach((el) => {
      // hide the grid column wrapping a card, but never a column that holds several items
      const col = el.closest(".row > [class*='col']");
      const target = col && col.querySelectorAll(input.dataset.agSearch).length === 1 ? col : el;
      target.style.display = el.textContent.toLowerCase().includes(q) ? "" : "none";
    });
  }));

  // agent filter pills
  $$("[data-ag-filter]").forEach((nav) => nav.addEventListener("click", (e) => {
    const b = e.target.closest("[data-filter]");
    if (!b) return;
    const f = b.dataset.filter;
    $$("[data-ag-filter-item]").forEach((el) => {
      const show = f === "all" || el.dataset.agFilterItem === f;
      el.style.display = show ? "" : "none";
      if (show) { el.classList.remove("aos-animate"); requestAnimationFrame(() => el.classList.add("aos-animate")); }
    });
  }));

  // table search
  $$("[data-ag-table-search]").forEach((input) => input.addEventListener("input", () => {
    const q = input.value.toLowerCase();
    $$(`#${input.dataset.agTableSearch} tbody tr`).forEach((tr) => (tr.style.display = tr.textContent.toLowerCase().includes(q) ? "" : "none"));
  }));
  // table stage filter
  $$("[data-ag-table-filter]").forEach((nav) => nav.addEventListener("click", (e) => {
    const b = e.target.closest("[data-filter]");
    if (!b) return;
    $$(`#${nav.dataset.agTableFilter} tbody tr`).forEach((tr) => (tr.style.display = b.dataset.filter === "all" || tr.dataset.agRowStage === b.dataset.filter ? "" : "none"));
  }));
  // check all
  $$("[data-ag-check-all]").forEach((cb) => cb.addEventListener("change", () => {
    $$("tbody .form-check-input", cb.closest("table")).forEach((c) => (c.checked = cb.checked));
  }));

  /* ---------------------------------------------------------
   * 9. Forms: validation, password, strength, OTP, ranges, copy
   * ------------------------------------------------------- */
  $$("[data-ag-validate]").forEach((form) => form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.classList.add("was-validated"); return; }
    const btn = form.querySelector("button:not([type=button])");
    if (btn) { btn.disabled = true; btn.dataset.html = btn.innerHTML; btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Please wait…'; }
    setTimeout(() => {
      if (form.dataset.agRedirect) { window.location.href = form.dataset.agRedirect; return; }
      if (btn) { btn.disabled = false; btn.innerHTML = btn.dataset.html; }
      form.classList.remove("was-validated");
      toast(form.dataset.agSuccess || "Changes saved successfully");
      const oc = form.closest(".offcanvas"); if (oc && window.bootstrap) bootstrap.Offcanvas.getInstance(oc)?.hide();
    }, 900);
  }));

  $$("[data-ag-pw-toggle]").forEach((b) => b.addEventListener("click", () => {
    const i = $(b.dataset.agPwToggle);
    i.type = i.type === "password" ? "text" : "password";
    b.innerHTML = `<i class="bi bi-eye${i.type === "password" ? "" : "-slash"}"></i>`;
  }));

  $$("[data-ag-strength]").forEach((input) => input.addEventListener("input", () => {
    const v = input.value;
    let s = 0;
    if (v.length >= 8) s++; if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++; if (/\d/.test(v)) s++; if (/[^A-Za-z0-9]/.test(v)) s++;
    const colors = ["#f43f5e", "#f5a524", "#3b82f6", "#12b981"];
    const labels = ["Weak", "Fair", "Good", "Strong"];
    const bars = $$("[data-ag-strength-bar] span");
    bars.forEach((b, i) => (b.style.background = i < s ? colors[s - 1] : "var(--ag-surface-3)"));
    const txt = $("[data-ag-strength-text]");
    if (txt) txt.textContent = v ? `Password strength: ${labels[Math.max(s - 1, 0)]}` : "Use 8+ characters with a mix of letters, numbers & symbols.";
  }));

  $$("[data-ag-otp]").forEach((wrap) => {
    const inputs = $$("input", wrap);
    inputs.forEach((inp, i) => {
      inp.addEventListener("input", () => { inp.value = inp.value.replace(/\D/g, ""); if (inp.value && inputs[i + 1]) inputs[i + 1].focus(); });
      inp.addEventListener("keydown", (e) => { if (e.key === "Backspace" && !inp.value && inputs[i - 1]) inputs[i - 1].focus(); });
      inp.addEventListener("paste", (e) => {
        const d = (e.clipboardData.getData("text") || "").replace(/\D/g, "").slice(0, inputs.length);
        if (!d) return; e.preventDefault();
        d.split("").forEach((c, k) => (inputs[k].value = c));
        inputs[Math.min(d.length, inputs.length) - 1].focus();
      });
    });
    const form = wrap.closest("form");
    form && form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (inputs.some((i) => !i.value)) { inputs.forEach((i) => i.classList.toggle("is-invalid", !i.value)); return; }
      toast("Verified! Redirecting…", "bi-shield-check");
      setTimeout(() => (window.location.href = "index.html"), 900);
    });
  });

  $$("[data-ag-range]").forEach((r) => {
    const out = r.previousElementSibling && r.previousElementSibling.querySelector("[data-ag-range-out]");
    r.addEventListener("input", () => out && (out.textContent = r.value));
  });

  $$("[data-ag-copy]").forEach((b) => b.addEventListener("click", () => {
    const el = $(b.dataset.agCopy);
    const val = el.value || el.textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(val) : Promise.reject()).catch(() => {}).finally(() => toast("Copied to clipboard", "bi-clipboard-check"));
  }));

  $$("[data-ag-mark-read]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault(); e.stopPropagation();
    $$(".ag-notify.unread").forEach((n) => n.classList.remove("unread"));
    $$(".ag-icon-btn .ag-dot").forEach((d) => d.remove());
  }));

  $$("[data-ag-agent-switch],[data-ag-integration]").forEach((sw) => sw.addEventListener("change", () => {
    const name = sw.dataset.agAgentSwitch || sw.dataset.agIntegration;
    toast(`${name} ${sw.checked ? (sw.dataset.agAgentSwitch ? "is now live" : "connected") : (sw.dataset.agAgentSwitch ? "paused" : "disconnected")}`, sw.checked ? "bi-play-circle" : "bi-pause-circle");
  }));

  // billing toggle
  $$("[data-ag-billing-toggle]").forEach((t) => t.addEventListener("change", () => {
    $$("[data-ag-price]").forEach((p) => {
      p.style.opacity = 0;
      setTimeout(() => { p.textContent = t.checked ? p.dataset.yearly : p.dataset.monthly; p.style.transition = "opacity .3s"; p.style.opacity = 1; }, 150);
    });
  }));

  // dropzone
  $$("[data-ag-dropzone]").forEach((dz) => {
    const input = $("input[type=file]", dz);
    const list = dz.parentElement.querySelector("[data-ag-upload-list]");
    const add = (files) => {
      Array.from(files).forEach((f) => {
        toast(`${f.name} added`, "bi-file-earmark-arrow-up");
        if (!list) return;
        const row = document.createElement("div");
        row.className = "ag-list-item";
        row.innerHTML = `<span class="ag-file-icon bg-soft-primary text-soft-primary"><i class="bi bi-file-earmark"></i></span><div class="flex-grow-1 min-w-0"><strong class="small d-block text-truncate"></strong><div class="progress mt-1" style="height:5px"><div class="progress-bar progress-bar-gradient" style="width:0"></div></div></div>`;
        row.querySelector("strong").textContent = f.name;
        list.appendChild(row);
        setTimeout(() => (row.querySelector(".progress-bar").style.width = "100%"), 50);
      });
    };
    dz.addEventListener("click", () => input && input.click());
    input && input.addEventListener("change", () => add(input.files));
    ["dragenter", "dragover"].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add("is-over"); }));
    ["dragleave", "drop"].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove("is-over"); }));
    dz.addEventListener("drop", (e) => add(e.dataTransfer.files));
  });

  // retrieval test
  $$("[data-ag-retrieval]").forEach((f) => f.addEventListener("submit", (e) => {
    e.preventDefault();
    const out = $("[data-ag-retrieval-out]");
    const keep = out.innerHTML;
    out.innerHTML = '<div class="ag-skeleton mb-2" style="height:70px"></div><div class="ag-skeleton" style="height:70px"></div>';
    setTimeout(() => (out.innerHTML = keep), 900);
  }));

  /* ---------------------------------------------------------
   * 10. Agent builder: steps + live preview
   * ------------------------------------------------------- */
  const steps = $("[data-ag-steps]");
  if (steps) {
    let cur = 0;
    const stepEls = $$(".ag-step", steps), panes = $$(".ag-step-pane");
    const next = $("[data-ag-step-next]"), prev = $("[data-ag-step-prev]");
    const go = (n) => {
      cur = Math.max(0, Math.min(n, stepEls.length - 1));
      stepEls.forEach((s, i) => { s.classList.toggle("active", i === cur); s.classList.toggle("done", i < cur); });
      panes.forEach((p, i) => p.classList.toggle("active", i === cur));
      prev.style.visibility = cur === 0 ? "hidden" : "visible";
      next.innerHTML = cur === stepEls.length - 1 ? '<i class="bi bi-rocket-takeoff"></i> Deploy agent' : 'Continue <i class="bi bi-arrow-right"></i>';
    };
    stepEls.forEach((s, i) => s.addEventListener("click", () => go(i)));
    next.addEventListener("click", () => cur === stepEls.length - 1 ? toast("Agent deployed to production 🚀", "bi-rocket-takeoff") : go(cur + 1));
    prev.addEventListener("click", () => go(cur - 1));
    go(0);

    $$("[data-ag-preview]").forEach((inp) => {
      const sync = () => $$(`[data-ag-preview-out="${inp.dataset.agPreview}"]`).forEach((o) => (o.textContent = inp.value));
      inp.addEventListener("input", sync); inp.addEventListener("change", sync);
    });
    $$("[data-ag-preview-color] button").forEach((b) => b.addEventListener("click", () => {
      $$("[data-ag-preview-color] button").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      $("[data-ag-preview-head]").style.background = b.dataset.color;
    }));
  }

  // mini chat (agent builder preview)
  $$("[data-ag-mini-form]").forEach((form) => form.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("input", form);
    const body = $("[data-ag-mini-chat]");
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    const me = document.createElement("div");
    me.className = "ag-msg is-me";
    me.innerHTML = '<div><div class="ag-msg__bubble"></div></div>';
    me.querySelector(".ag-msg__bubble").textContent = text;
    body.appendChild(me);
    const ai = document.createElement("div");
    ai.className = "ag-msg is-ai";
    ai.innerHTML = '<div><div class="ag-msg__bubble"><div class="ag-typing"><span></span><span></span><span></span></div></div></div>';
    body.appendChild(ai);
    body.scrollTop = body.scrollHeight;
    setTimeout(() => {
      ai.querySelector(".ag-msg__bubble").textContent = "Thanks! I found this in our help center: refunds are processed within 5–7 business days. Want me to start one for you?";
      body.scrollTop = body.scrollHeight;
    }, 1200);
  }));

  /* ---------------------------------------------------------
   * 11. Dashboard live feed
   * ------------------------------------------------------- */
  const feed = $("[data-ag-live-feed]");
  if (feed) {
    const events = [
      ["primary", "bi-robot", "<strong>Echo Onboard</strong> completed onboarding for <strong>OrbitCart</strong>", "just now"],
      ["success", "bi-person-check", "<strong>Atlas Sales</strong> qualified a new lead from Stackforge", "just now · score 82"],
      ["info", "bi-calendar-check", "<strong>Iris Booking</strong> scheduled a demo with Kumo Systems", "just now"],
      ["warning", "bi-lightning-charge", "Workflow <strong>Refund auto-approval</strong> ran 12 times", "just now"]
    ];
    let k = 0;
    setInterval(() => {
      if (document.hidden) return;
      const [c, ic, txt, t] = events[k++ % events.length];
      const li = document.createElement("li");
      li.style.animation = "ag-msg-in .5s ease both";
      li.innerHTML = `<span class="ag-timeline__icon bg-soft-${c} text-soft-${c}"><i class="bi ${ic}"></i></span><p class="mb-0 small">${txt}</p><small class="text-muted">${t}</small>`;
      feed.prepend(li);
      if (feed.children.length > 8) feed.lastElementChild.remove();
    }, 6000);
  }

  /* ---------------------------------------------------------
   * 12. Countdown & misc
   * ------------------------------------------------------- */
  $$("[data-ag-countdown]").forEach((cd) => {
    const end = new Date(cd.dataset.agCountdown).getTime();
    const pad = (n) => String(n).padStart(2, "0");
    const tick = () => {
      const d = Math.max(0, end - Date.now());
      $("[data-d]", cd).textContent = pad(Math.floor(d / 864e5));
      $("[data-h]", cd).textContent = pad(Math.floor((d % 864e5) / 36e5));
      $("[data-m]", cd).textContent = pad(Math.floor((d % 36e5) / 6e4));
      $("[data-s]", cd).textContent = pad(Math.floor((d % 6e4) / 1e3));
    };
    tick(); setInterval(tick, 1000);
  });

  $$("[data-ag-year]").forEach((y) => (y.textContent = new Date().getFullYear()));

  // Bootstrap tooltips & popovers
  if (window.bootstrap) {
    $$('[data-bs-toggle="tooltip"]').forEach((el) => new bootstrap.Tooltip(el));
    $$('[data-bs-toggle="popover"]').forEach((el) => new bootstrap.Popover(el));
  }

  /* ---------------------------------------------------------
   * 13. Showcase cards: reveal demo markup (</> button)
   * ------------------------------------------------------- */
  const pretty = (htmlStr) => {
    let depth = 0;
    return htmlStr.replace(/>\s*</g, ">\n<").split("\n").map((line) => {
      const l = line.trim();
      if (/^<\/\w/.test(l)) depth = Math.max(depth - 1, 0);
      const out = "  ".repeat(depth) + l;
      if (/^<\w[^>]*[^/]>$/.test(l) && !/^<(input|img|br|hr|meta|link)/.test(l) && !/<\/\w+>$/.test(l)) depth++;
      return out;
    }).join("\n");
  };
  $$("[data-ag-code-toggle]").forEach((btn) => btn.addEventListener("click", () => {
    const body = btn.closest(".card").querySelector(".card-body");
    let pre = body.querySelector("pre.ag-code-snippet");
    if (pre) { pre.remove(); btn.classList.remove("active"); return; }
    const demo = body.querySelector(".ag-demo");
    const clone = demo.cloneNode(true);
    clone.querySelectorAll("[data-ag-progress]").forEach((e) => (e.style.width = ""));
    pre = document.createElement("pre");
    pre.className = "ag-code ag-code-snippet mt-4 small";
    pre.style.maxHeight = "320px";
    pre.style.overflow = "auto";
    pre.textContent = pretty(clone.innerHTML.trim());
    const copy = document.createElement("button");
    copy.className = "btn btn-sm btn-light float-end ms-2";
    copy.innerHTML = '<i class="bi bi-clipboard"></i> Copy';
    copy.addEventListener("click", () => { navigator.clipboard && navigator.clipboard.writeText(pre.textContent.replace(/^Copy/, "")).catch(() => {}); toast("Code copied", "bi-clipboard-check"); });
    body.appendChild(pre);
    pre.prepend(copy);
    btn.classList.add("active");
  }));
})();
