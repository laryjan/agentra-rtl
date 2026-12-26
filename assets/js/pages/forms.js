/*!
 * Agentra – Form pages: wizard, CKEditor, pickers, steppers, live validation
 */
(function () {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const toast = (m, i) => window.agToast && agToast(m, i);

  /* ---------- Wizards (any number per page) ---------- */
  $$("[data-ag-wizard]").forEach((form) => {
    const steps = $$(".ag-step", form), panes = $$(".ag-step-pane", form);
    const next = $("[data-wiz-next]", form), prev = $("[data-wiz-prev]", form);
    let cur = 0;
    const valid = (pane) => {
      const fields = $$("input, select, textarea", pane).filter((f) => f.willValidate);
      const ok = fields.every((f) => f.checkValidity());
      pane.classList.toggle("was-validated", !ok);
      return ok;
    };
    const go = (n) => {
      cur = Math.max(0, Math.min(n, steps.length - 1));
      steps.forEach((s, i) => { s.classList.toggle("active", i === cur); s.classList.toggle("done", i < cur); });
      panes.forEach((p, i) => p.classList.toggle("active", i === cur));
      prev.style.visibility = cur === 0 ? "hidden" : "visible";
      const last = cur === steps.length - 1;
      const hasFinal = panes[panes.length - 1].querySelector("a, .modal-icon");
      next.style.display = last && hasFinal ? "none" : "";
      next.innerHTML = last ? '<i class="bi bi-check2"></i> Finish' : (cur === steps.length - 2 && hasFinal ? 'Finish <i class="bi bi-check2"></i>' : 'Next <i class="bi bi-arrow-right"></i>');
    };
    next.addEventListener("click", () => {
      if (!valid(panes[cur])) return;
      if (cur === steps.length - 1) { toast("Wizard completed", "bi-check2-circle"); return; }
      go(cur + 1);
    });
    prev.addEventListener("click", () => go(cur - 1));
    steps.forEach((s, i) => s.addEventListener("click", () => { if (i <= cur || valid(panes[cur])) go(i); }));
    go(0);
  });

  /* ---------- CKEditor 5 ---------- */
  if (window.ClassicEditor) {
    const classic = $("#ckClassic");
    if (classic) {
      ClassicEditor.create(classic, {
        toolbar: ["heading", "|", "bold", "italic", "link", "bulletedList", "numberedList", "|", "blockQuote", "insertTable", "mediaEmbed", "|", "undo", "redo"]
      }).then((ed) => {
        const out = $("[data-ck-html]"), words = $("[data-ck-words]"), chars = $("[data-ck-chars]");
        const sync = () => {
          const html = ed.getData();
          const text = html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").trim();
          if (out) out.textContent = html;
          if (words) words.textContent = text ? text.split(/\s+/).length : 0;
          if (chars) chars.textContent = text.replace(/\s+/g, " ").length;
        };
        ed.model.document.on("change:data", sync); sync();
        const btn = $("[data-ck-get]");
        btn && btn.addEventListener("click", () => { navigator.clipboard && navigator.clipboard.writeText(ed.getData()).catch(() => {}); toast("HTML copied to clipboard", "bi-clipboard-check"); });
      }).catch((e) => console.error(e));
    }
    const compact = $("#ckCompact");
    if (compact) ClassicEditor.create(compact, { toolbar: ["bold", "italic", "link", "bulletedList", "|", "undo", "redo"] }).catch((e) => console.error(e));
  }

  /* ---------- Flatpickr ---------- */
  if (window.flatpickr) {
    const today = new Date();
    const cfg = {
      date: { dateFormat: "M j, Y" },
      datetime: { enableTime: true, dateFormat: "M j, Y · H:i" },
      range: { mode: "range", dateFormat: "M j", defaultDate: [today, new Date(today.getTime() + 6 * 864e5)] },
      multiple: { mode: "multiple", dateFormat: "M j", conjunction: ", " },
      time: { enableTime: true, noCalendar: true, dateFormat: "H:i", defaultDate: "09:30" },
      weekdays: { dateFormat: "D, M j", disable: [(d) => d.getDay() === 0 || d.getDay() === 6] },
      inline: { inline: true, defaultDate: today }
    };
    const rtl = document.documentElement.getAttribute("dir") === "rtl";
    $$("[data-fp]").forEach((el) => flatpickr(el, Object.assign({ disableMobile: true, position: rtl ? "auto right" : "auto left" }, cfg[el.dataset.fp] || {})));
  }

  /* ---------- Colour inputs ---------- */
  const colorInputs = $$("[data-ag-color-input]");
  const preview = $("[data-color-preview]");
  colorInputs.forEach((inp) => inp.addEventListener("input", () => {
    const out = inp.parentElement.querySelector("[data-color-out]");
    if (out) out.textContent = inp.value;
    if (preview) preview.style.background = `linear-gradient(135deg, ${colorInputs[0].value}, ${colorInputs[1].value})`;
  }));

  /* ---------- Steppers ---------- */
  $$("[data-ag-stepper]").forEach((g) => {
    const input = $("input", g);
    $$("[data-step]", g).forEach((b) => b.addEventListener("click", () => {
      input.value = Math.max(0, (parseInt(input.value, 10) || 0) + parseInt(b.dataset.step, 10));
    }));
  });

  /* ---------- Character counter ---------- */
  $$("[data-ag-char-count]").forEach((c) => {
    const ta = document.getElementById(c.dataset.agCharCount);
    const upd = () => (c.textContent = `${ta.value.length}/${ta.maxLength}`);
    ta.addEventListener("input", upd); upd();
  });

  $$("[data-ag-reset-form]").forEach((b) => b.addEventListener("click", () => b.form.classList.remove("was-validated")));

  /* ---------- Live validation ---------- */
  const live = $("[data-ag-live-validate]");
  if (live) {
    const f = (r) => $(`[data-rule="${r}"]`, live);
    const rules = {
      username: (v) => /^[a-z0-9_]{4,16}$/.test(v),
      password: (v) => v.length >= 8 && /[A-Z]/.test(v) && /\d/.test(v) && /[^A-Za-z0-9]/.test(v),
      confirm: (v) => v.length > 0 && v === f("password").value,
      phone: (v) => /^\+?[\d\s-]{10,18}$/.test(v) && v.replace(/\D/g, "").length >= 10 && v.replace(/\D/g, "").length <= 15
    };
    const pwRules = { len: (v) => v.length >= 8, upper: (v) => /[A-Z]/.test(v), num: (v) => /\d/.test(v), sym: (v) => /[^A-Za-z0-9]/.test(v) };
    const check = () => {
      let all = true;
      Object.keys(rules).forEach((r) => {
        const el = f(r), ok = rules[r](el.value);
        if (el.value) { el.classList.toggle("is-valid", ok); el.classList.toggle("is-invalid", !ok && r !== "password"); }
        else el.classList.remove("is-valid", "is-invalid");
        all = all && ok;
      });
      const pv = f("password").value;
      $$("[data-pw-rules] li", live).forEach((li) => {
        const ok = pwRules[li.dataset.r](pv);
        li.classList.toggle("ok", ok);
        li.querySelector("i").className = ok ? "bi bi-check-circle-fill" : "bi bi-circle";
      });
      $("[data-live-submit]", live).disabled = !all;
    };
    live.addEventListener("input", check);
    live.addEventListener("submit", (e) => { e.preventDefault(); toast("Account created 🎉", "bi-person-check"); });
  }
})();
