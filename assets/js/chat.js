/*!
 * Agentra – Live chat inbox & AI playground interactions
 */
(function () {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const esc = (s) => s.replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const now = () => new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const scrollDown = (el) => el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });

  // auto-grow textareas + Enter to send
  $$(".ag-composer textarea").forEach((ta) => {
    ta.addEventListener("input", () => { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 140) + "px"; });
    ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ta.form.requestSubmit(); } });
  });

  // stream text word-by-word into an element
  function stream(el, html, done, speed = 28) {
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    const words = tmp.innerHTML.split(/(\s+)/);
    let i = 0;
    el.innerHTML = "";
    const tick = () => {
      i += 2;
      el.innerHTML = words.slice(0, i).join("") + (i < words.length ? '<span class="text-primary">▍</span>' : "");
      const body = el.closest(".ag-chat__body");
      if (body) body.scrollTop = body.scrollHeight;
      if (i < words.length) setTimeout(tick, speed); else done && done();
    };
    tick();
  }

  function typingBubble(isAi = true) {
    const el = document.createElement("div");
    el.className = "ag-msg is-ai";
    el.innerHTML = `<span class="ag-bot ag-bot-sm bg-gradient-ag" style="--size:32px"><i class="bi bi-stars"></i></span><div><div class="ag-msg__bubble"><div class="ag-typing"><span></span><span></span><span></span></div></div><div class="ag-msg__meta"><i class="bi bi-robot"></i> ${isAi ? "Nova Support is thinking…" : ""}</div></div>`;
    return el;
  }

  /* ---------------- Live chat inbox ---------------- */
  const chat = $("[data-ag-chat]");
  if (chat) {
    const body = $("[data-ag-chat-body]", chat);
    const form = $("[data-ag-chat-form]", chat);
    const ta = $("textarea", form);
    const autopilot = $("[data-ag-autopilot]");
    const replies = [
      "Yes! Everything carries over instantly — your agents, knowledge base and full chat history stay exactly as they are. 🎉",
      "Happy to help with that. I've also attached our annual plan details: you'd save <strong>20%</strong> by switching.",
      "Done ✅ I've logged this on your contact record and notified the account owner."
    ];
    let r = 0;

    function addMine(text) {
      const el = document.createElement("div");
      el.className = "ag-msg is-me";
      el.innerHTML = `<span class="avatar avatar-sm av-1">AR</span><div><div class="ag-msg__bubble">${esc(text)}</div><div class="ag-msg__meta">${now()} · <i class="bi bi-check2-all"></i></div></div>`;
      body.appendChild(el); scrollDown(body);
    }
    function aiReply() {
      const t = typingBubble();
      body.appendChild(t); scrollDown(body);
      setTimeout(() => {
        const bubble = $(".ag-msg__bubble", t);
        $(".ag-msg__meta", t).innerHTML = `<i class="bi bi-robot"></i> Nova Support · ${now()}`;
        stream(bubble, replies[r++ % replies.length]);
      }, 1400);
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = ta.value.trim();
      if (!text) return;
      addMine(text);
      ta.value = ""; ta.style.height = "auto";
      // simulate customer reply then AI follow-up when autopilot is on
      setTimeout(() => {
        const c = document.createElement("div");
        const av = $("[data-ag-chat-avatar]").className.match(/av-\d/)[0];
        c.className = "ag-msg";
        c.innerHTML = `<span class="avatar avatar-sm ${av}">${$("[data-ag-chat-avatar]").firstChild.textContent}</span><div><div class="ag-msg__bubble">Got it, thanks so much! 🙌</div><div class="ag-msg__meta">${now()}</div></div>`;
        body.appendChild(c); scrollDown(body);
        if (autopilot && autopilot.checked) setTimeout(aiReply, 600);
      }, 1500);
    });

    $$(".ag-suggest button", chat).forEach((b) => b.addEventListener("click", () => { ta.value = b.textContent; ta.focus(); ta.dispatchEvent(new Event("input")); }));

    const rewrite = $("[data-ag-rewrite]");
    rewrite && rewrite.addEventListener("click", () => {
      if (!ta.value.trim()) { window.agToast && agToast("Type a draft first, then let AI polish it", "bi-magic"); return; }
      rewrite.innerHTML = '<span class="spinner-border spinner-border-sm"></span>';
      setTimeout(() => {
        ta.value = "Absolutely! Everything carries over seamlessly — your agents, knowledge base and conversation history remain intact. Let me know if there's anything else I can help with. 😊";
        ta.dispatchEvent(new Event("input"));
        rewrite.innerHTML = '<i class="bi bi-magic"></i>';
      }, 800);
    });

    autopilot && autopilot.addEventListener("change", () => window.agToast && agToast(autopilot.checked ? "AI autopilot enabled for this chat" : "You took over this conversation", autopilot.checked ? "bi-robot" : "bi-person-check"));

    // switching threads
    $$("[data-ag-thread]", chat).forEach((th) => th.addEventListener("click", () => {
      $$("[data-ag-thread]", chat).forEach((x) => x.classList.remove("active"));
      th.classList.add("active");
      const badge = $(".badge.rounded-pill", th); if (badge) badge.remove();
      const { name, ini, av, channel } = th.dataset;
      const a = $("[data-ag-chat-avatar]");
      a.className = `avatar av-${av}`; a.innerHTML = `${ini}<span class="status online"></span>`;
      $("[data-ag-chat-name]").textContent = name;
      const ch = $("[data-ag-chat-channel]"); ch.className = `bi ${channel}`;
      const ia = $("[data-ag-info-avatar]"); if (ia) { ia.className = `avatar avatar-xl av-${av} mb-2`; ia.textContent = ini; }
      const inn = $("[data-ag-info-name]"); if (inn) inn.textContent = name;
      const first = name.split(" ")[0];
      body.innerHTML = `<div class="ag-msg-system"><span>Today · Conversation started</span></div>
        <div class="ag-msg"><span class="avatar avatar-sm av-${av}">${ini}</span><div><div class="ag-msg__bubble">${esc($(".ag-thread__msg", th).textContent)}</div><div class="ag-msg__meta">${now()}</div></div></div>`;
      const t = typingBubble(); body.appendChild(t);
      setTimeout(() => { $(".ag-msg__meta", t).innerHTML = `<i class="bi bi-robot"></i> Nova Support · ${now()}`; stream($(".ag-msg__bubble", t), `Hi ${esc(first)}! Thanks for reaching out. Let me look into that for you right away — one moment please. 🔍`); }, 900);
      chat.classList.remove("show-list");
    }));
    const back = $("[data-ag-chat-back]"); back && back.addEventListener("click", () => chat.classList.add("show-list"));
    scrollDown(body);
  }

  /* ---------------- Playground ---------------- */
  const pgForm = $("[data-ag-pg-form]");
  if (pgForm) {
    const body = $("[data-ag-pg-body]");
    const ta = $("textarea", pgForm);
    const counter = $("[data-ag-token-count]");
    let tokens = 0;
    const answers = {
      escalations: `<p>Here's today's escalation summary (<strong>14 chats</strong>):</p><ul class="mb-2"><li><strong>6 × Billing disputes</strong> over $500 — routed to finance as per policy.</li><li><strong>4 × SSO / Okta setup</strong> — needs a technical KB article.</li><li><strong>3 × Negative sentiment</strong> — mostly slow shipping complaints.</li><li><strong>1 × Bug report</strong> — checkout crash on Safari 17.</li></ul><p class="mb-0">💡 <em>Suggestion:</em> adding an SSO guide to the knowledge base could prevent ~30% of these.</p>`,
      email: `<p><strong>Subject:</strong> Agentra security pack + next steps</p><p>Hi Daniel,</p><p>Thanks for the great conversation earlier! As promised, I've attached our SOC 2 Type II report and security whitepaper. Enterprise includes SSO/SAML and custom API rate limits up to <strong>10k req/min</strong>.</p><p class="mb-0">Would Tuesday at 10 AM PT work for a 30-min technical deep-dive?<br><br>Best,<br>Aria</p>`,
      leads: `<p>Based on lead score, intent and deal size, call these first:</p><ol class="mb-2"><li><strong>Daniel Kim</strong> (Helix Labs) — score 87, asked about Enterprise pricing twice.</li><li><strong>Hana Sato</strong> (Kumo Systems) — score 81, demo booked, decision this month.</li><li><strong>Zara Ahmed</strong> (Lumen Health) — score 73, $64k deal in proposal.</li></ol><p class="mb-0">Combined potential: <strong>$144,000</strong> in pipeline. 🚀</p>`,
      default: `<p>Great question! Looking across your workspace, I can see <strong>2,846 conversations</strong> today with an <strong>87% AI resolution rate</strong>.</p><p class="mb-0">Want me to break this down by agent, channel or customer segment?</p>`
    };
    const pick = (q) => /escalat/i.test(q) ? answers.escalations : /email|follow/i.test(q) ? answers.email : /lead|call/i.test(q) ? answers.leads : answers.default;

    function send(text) {
      const empty = $("[data-ag-pg-empty]"); if (empty) empty.remove();
      const me = document.createElement("div");
      me.className = "ag-msg is-me";
      me.innerHTML = `<span class="avatar avatar-sm av-1">AR</span><div><div class="ag-msg__bubble">${esc(text)}</div></div>`;
      body.appendChild(me);
      const t = typingBubble(); $(".ag-msg__meta", t).innerHTML = '<i class="bi bi-stars"></i> Thinking…';
      body.appendChild(t); scrollDown(body);
      setTimeout(() => {
        $(".ag-msg__meta", t).innerHTML = `<i class="bi bi-stars"></i> Agentra-4o · ${now()} <button class="btn btn-sm p-0 text-muted ms-2" title="Copy"><i class="bi bi-clipboard"></i></button><button class="btn btn-sm p-0 text-muted ms-1" title="Good"><i class="bi bi-hand-thumbs-up"></i></button><button class="btn btn-sm p-0 text-muted ms-1" title="Regenerate"><i class="bi bi-arrow-repeat"></i></button>`;
        const html = pick(text);
        stream($(".ag-msg__bubble", t), html, () => {
          tokens += Math.round(html.length / 3.2) + text.length;
          counter.textContent = tokens.toLocaleString() + " tokens";
        }, 22);
      }, 1100);
    }

    pgForm.addEventListener("submit", (e) => { e.preventDefault(); const v = ta.value.trim(); if (!v) return; ta.value = ""; ta.style.height = "auto"; send(v); });
    $$("[data-ag-pg-suggest] button").forEach((b) => b.addEventListener("click", () => send(b.textContent)));
    $$("[data-ag-clear-chat]").forEach((b) => b.addEventListener("click", () => { body.innerHTML = ""; tokens = 0; counter.textContent = "0 tokens"; window.agToast && agToast("Conversation cleared", "bi-arrow-counterclockwise"); }));
  }
})();
