/*!
 * Agentra – Users, Email, CMS & AI Kit interactions
 * All AI output is simulated client-side; swap the `fake*` helpers for real API calls.
 */
(function () {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const toast = (m, i) => window.agToast && agToast(m, i);
  const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const slugify = (s) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-");

  // Stream HTML into an element word by word (simulated LLM streaming)
  function stream(el, html, done, speed = 18) {
    const parts = html.split(/(\s+)/);
    let i = 0;
    el.classList.add("ag-caret");
    const tick = () => {
      i += 3;
      el.innerHTML = parts.slice(0, i).join("");
      if (i < parts.length) setTimeout(tick, speed);
      else { el.classList.remove("ag-caret"); done && done(); }
    };
    tick();
  }
  const thinking = (el, label = "Thinking") => (el.innerHTML = `<div class="d-flex align-items-center gap-2 text-muted"><div class="ag-typing"><span></span><span></span><span></span></div>${label}…</div>`);

  /* ======================= USERS ======================= */
  const users = $("[data-ag-users]");
  if (users) {
    $$("[data-ag-view-btn]").forEach((b) => b.addEventListener("change", () => (users.dataset.agView = b.dataset.agViewBtn)));
    $$("[data-ag-role-filter] [data-filter]").forEach((b) => b.addEventListener("click", () => {
      const f = b.dataset.filter;
      $$("[data-ag-role]", users).forEach((el) => (el.style.display = f === "all" || el.dataset.agRole === f ? "" : "none"));
    }));
  }

  /* ======================= EMAIL ======================= */
  const box = $("[data-ag-mailbox]");
  if (box) {
    const summaries = {
      "Stripe": "Automated payout notice: $12,480 arriving within 2 business days. No action needed.",
      "Sofia Martinez": "Sofia confirmed the Scale upgrade and wants the annual quote sent to finance. Upsell opportunity.",
      "Nova Support (AI)": "Daily digest: 128 chats resolved, 3 escalations. Pricing and order status were top intents.",
      "Hana Sato": "SAML SSO fails with a 403. Likely a certificate or ACS URL mismatch — needs a technical reply.",
      "Marcus Tan": "Marcus shared the Q4 pipeline deck and asks you to add an AI-sourced deals slide before Monday.",
      "GitHub": "PR #482 adding streaming responses to the web widget was merged.",
      "Grace Liu": "Happy customer praising the instant AI refund. Great testimonial candidate."
    };
    $$("[data-ag-mail]", box).forEach((m) => m.addEventListener("click", (e) => {
      if (e.target.closest("[data-ag-star]")) return;
      $$("[data-ag-mail]", box).forEach((x) => x.classList.remove("active"));
      m.classList.add("active"); m.classList.remove("unread");
      const d = m.dataset;
      $("[data-ag-read-subject]").textContent = d.subject;
      $("[data-ag-read-from]").textContent = d.from;
      const av = $("[data-ag-read-avatar]"); av.className = `avatar av-${d.av}`; av.textContent = d.ini;
      const lab = $("[data-ag-read-label]"); lab.className = `badge badge-soft-${d.lc} align-self-start`; lab.textContent = d.label;
      const sum = $("[data-ag-read-summary]");
      thinking(sum, "Summarising");
      setTimeout(() => stream(sum, esc(summaries[d.from] || "Daniel needs the SOC 2 Type II report and a signed DPA before Friday to close the Enterprise deal ($48k).")), 500);
      $("[data-ag-read-body]").innerHTML = `<p>Hi Aria,</p><p>${esc(m.querySelector(".ag-mail-item__snippet").textContent)}</p><p>Let me know what you think.</p><p>Best,<br>${esc(d.from)}</p>`;
      $("[data-ag-reply]").placeholder = `Reply to ${d.from.split(" ")[0]}…`;
      box.classList.add("is-reading");
    }));
    $$("[data-ag-star]", box).forEach((s) => s.addEventListener("click", () => {
      s.classList.toggle("bi-star"); s.classList.toggle("bi-star-fill");
    }));
    const back = $("[data-ag-mail-back]"); back && back.addEventListener("click", () => box.classList.remove("is-reading"));
    const reply = $("[data-ag-reply]");
    $$("[data-ag-smart]").forEach((b) => b.addEventListener("click", () => {
      if (/Draft/.test(b.textContent)) {
        reply.value = "";
        const who = $("[data-ag-read-from]").textContent.split(" ")[0];
        const text = `Hi ${who},\n\nThanks for the update! I'll send over our SOC 2 Type II report and the countersigned DPA today, and our data is hosted in the EU region (Frankfurt).\n\nWould a quick 15-minute call on Thursday help wrap things up?\n\nBest,\nAria`;
        let i = 0; const t = setInterval(() => { reply.value = text.slice(0, i += 4); if (i >= text.length) clearInterval(t); }, 16);
      } else reply.value = b.textContent;
      reply.focus();
    }));
    const send = $("[data-ag-send-reply]");
    send && send.addEventListener("click", () => {
      if (!reply.value.trim()) { toast("Write a reply first", "bi-pencil"); return; }
      reply.value = ""; toast("Reply sent", "bi-send-check");
    });
    // Compose AI
    const cBody = $("[data-ag-compose-body]"), cSub = $("[data-ag-compose-subject]");
    $$("[data-ag-compose-ai]").forEach((b) => b.addEventListener("click", () => {
      const mode = b.dataset.agComposeAi;
      if (mode === "draft") { cSub.value = cSub.value || "Your Agentra Enterprise proposal"; cBody.value = "Hi Daniel,\n\nGreat speaking with you! Attached is your Enterprise proposal, including SSO/SAML, custom API limits and a dedicated success manager.\n\nBased on Brightloop's results, we expect a 50–60% reduction in support costs within 90 days.\n\nShall we schedule the security review this week?\n\nBest regards,\nAria Rhodes"; }
      if (mode === "formal") cBody.value = cBody.value.replace(/^Hi /, "Dear ").replace("Great speaking with you!", "Thank you for your time earlier today.");
      if (mode === "short") cBody.value = cBody.value.split("\n\n").filter((p, i, a) => i === 0 || i === 1 || i === a.length - 1).join("\n\n");
      toast("AI updated your draft", "bi-stars");
    }));
  }

  /* ======================= CMS ======================= */
  // slug generation
  $$("[data-ag-slug-src]").forEach((src) => src.addEventListener("input", () => {
    const s = slugify(src.value);
    const out = $("[data-ag-slug]"); if (out) out.textContent = s;
    const inp = src.form && src.form.querySelector("[data-ag-slug-input]"); if (inp) inp.value = s;
  }));
  // SEO preview + counters
  $$("[data-ag-seo]").forEach((f) => {
    const out = $(f.dataset.agSeo === "title" ? "[data-ag-seo-title-out]" : "[data-ag-seo-desc-out]");
    const len = $(`[data-ag-len-out="${f.id}"]`);
    const upd = () => { if (out) out.textContent = f.value; if (len) { len.textContent = `${f.value.length}/${f.maxLength}`; len.classList.toggle("text-warning", f.value.length > f.maxLength * 0.9); } };
    f.addEventListener("input", upd); upd();
  });
  const seoAi = $("[data-ag-seo-ai]");
  seoAi && seoAi.addEventListener("click", () => {
    const t = $('[data-ag-seo="title"]'), d = $('[data-ag-seo="desc"]');
    t.value = "AI Support Agents Cut Costs 62%: Brightloop Case Study";
    d.value = "Learn how Brightloop used Agentra AI agents to automate 87% of chats, reduce support costs by 62% and lift CSAT to 4.8 in just 30 days.";
    [t, d].forEach((x) => x.dispatchEvent(new Event("input")));
    toast("SEO meta generated", "bi-stars");
  });
  // tags
  const tagIn = $("[data-ag-tag-input]"), tags = $("[data-ag-tags]");
  if (tagIn && tags) {
    tags.addEventListener("click", (e) => { if (e.target.matches(".bi-x")) e.target.closest(".badge").remove(); });
    tagIn.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || !tagIn.value.trim()) return;
      e.preventDefault();
      const b = document.createElement("span");
      b.className = "badge badge-soft-primary";
      b.innerHTML = `${esc(tagIn.value.trim())} <i class="bi bi-x" role="button"></i>`;
      tags.appendChild(b); tagIn.value = "";
    });
  }
  // delete table rows
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ag-delete-row]");
    if (!b) return;
    const tr = b.closest("tr");
    tr.style.transition = "opacity .3s, transform .3s"; tr.style.opacity = 0; tr.style.transform = "translateX(20px)";
    setTimeout(() => tr.remove(), 300);
    toast("Item deleted", "bi-trash");
  });
  // CKEditor for posts
  const ckPost = $("#ckPost");
  if (ckPost && window.ClassicEditor) ClassicEditor.create(ckPost, { toolbar: ["heading", "|", "bold", "italic", "link", "bulletedList", "numberedList", "blockQuote", "insertTable", "mediaEmbed", "|", "undo", "redo"] }).catch((err) => console.error(err));

  // media library
  const media = $$("[data-ag-media]");
  if (media.length) {
    const detail = $("[data-ag-media-detail]");
    media.forEach((m) => m.addEventListener("click", (e) => {
      if (e.target.matches(".form-check-input")) { m.classList.toggle("selected", e.target.checked); return; }
      media.forEach((x) => x.classList.remove("selected"));
      m.classList.add("selected");
      const prev = $("[data-md-preview]", detail);
      prev.style.background = m.querySelector(".ag-media__preview").style.background;
      prev.innerHTML = `<i class="bi ${m.dataset.icon}"></i>`;
      $("[data-md-name]", detail).textContent = m.dataset.name;
      $("[data-md-meta]", detail).textContent = `${m.dataset.type} · ${m.dataset.size}`;
      $("[data-md-alt]", detail).value = "";
    }));
    $$("[data-ag-media-filter]").forEach((r) => r.addEventListener("change", () => {
      media.forEach((m) => (m.style.display = r.value === "All" || m.dataset.type === r.value ? "" : "none"));
    }));
    const altAi = $("[data-ag-alt-ai]");
    altAi && altAi.addEventListener("click", () => {
      const alt = $("[data-md-alt]");
      const name = $("[data-md-name]").textContent.replace(/\.\w+$/, "").replace(/[-_]/g, " ");
      alt.value = ""; const text = `Illustration of ${name} in Agentra brand colours`;
      let i = 0; const t = setInterval(() => { alt.value = text.slice(0, ++i); if (i >= text.length) clearInterval(t); }, 18);
    });
  }

  /* ======================= AI WRITER ======================= */
  const writer = $("[data-ag-writer]");
  if (writer) {
    const out = $("[data-w-out]"), meta = $("[data-w-meta]");
    let tpl = "Sales email";
    $$("[data-ag-tpl]").forEach((t) => t.addEventListener("click", () => {
      $$("[data-ag-tpl]").forEach((x) => x.classList.remove("active"));
      t.classList.add("active"); tpl = t.dataset.agTpl;
      $("[data-ag-tpl-title]").textContent = tpl;
    }));
    const compose = () => {
      const topic = esc($("[data-w-topic]").value || "your product");
      const pts = $("[data-w-points]").value.split(/[,\n]/).map((s) => s.trim()).filter(Boolean).map(esc);
      const li = pts.map((p) => `<li>${p}</li>`).join("");
      const T = {
        "Blog post": `<h4>${topic}: what you need to know</h4><p>Teams everywhere are rethinking customer conversations. Here is why <strong>${topic}</strong> matters right now.</p><h5>Key takeaways</h5><ul>${li}</ul><p>Ready to see it in action? Start a free trial today.</p>`,
        "Ad copy": `<p><strong>Headline:</strong> ${topic} — built for teams that move fast</p><p><strong>Primary text:</strong> ${pts.slice(0, 3).join(" · ")}. Launch in days, not months.</p><p><strong>CTA:</strong> Book a demo →</p>`,
        "Product description": `<h5>${topic}</h5><p>Everything your team needs to deliver instant, accurate answers at scale.</p><ul>${li}</ul>`,
        "LinkedIn post": `<p>We just shipped something big 🚀</p><p><strong>${topic}</strong> is live — and early numbers are wild:</p><ul>${li}</ul><p>What would you automate first? 👇 #AI #CustomerExperience</p>`,
        "Support reply": `<p>Hi there,</p><p>Thanks so much for reaching out about <strong>${topic}</strong> — I completely understand how important this is.</p><p>Here's what I can confirm:</p><ul>${li}</ul><p>If anything is unclear, just reply and I'll jump right in. 😊</p>`
      };
      return T[tpl] || `<p><strong>Subject:</strong> ${topic} — ready when you are</p><p>Hi Daniel,</p><p>Following our conversation, here's a quick summary of why <strong>${topic}</strong> is a great fit for your team:</p><ul>${li}</ul><p>Could we lock in 20 minutes this week to finalise the details?</p><p>Best,<br>Aria</p>`;
    };
    const run = () => {
      thinking(out, "Writing");
      meta.textContent = "Generating with Agentra-4o…";
      setTimeout(() => stream(out, compose(), () => (meta.textContent = `${out.textContent.split(/\s+/).length} words · ${tpl}`)), 700);
    };
    writer.addEventListener("submit", (e) => { e.preventDefault(); run(); });
    $("[data-ag-regen]").addEventListener("click", run);
    $("[data-ag-copy-out]").addEventListener("click", () => { navigator.clipboard && navigator.clipboard.writeText(out.innerText).catch(() => {}); toast("Copied to clipboard", "bi-clipboard-check"); });
    $$("[data-ag-refine]").forEach((b) => b.addEventListener("click", () => {
      if (out.querySelector(".bi-magic")) { toast("Generate something first", "bi-stars"); return; }
      const m = b.dataset.agRefine;
      if (m === "shorter") $$("li", out).slice(2).forEach((li) => li.remove());
      if (m === "formal") out.innerHTML = out.innerHTML.replace(/Hi /g, "Dear ").replace(/ — /g, ", ").replace(/[🚀😊👇]/gu, "");
      if (m === "emoji") $$("li", out).forEach((li, i) => (li.innerHTML = ["✅ ", "⚡ ", "🔒 ", "📉 ", "🚀 "][i % 5] + li.innerHTML));
      if (m === "translate") { thinking(out, "Translating"); setTimeout(() => stream(out, "<p><strong>Asunto:</strong> Listo cuando usted lo esté</p><p>Hola Daniel,</p><p>Tras nuestra conversación, aquí tiene un breve resumen de por qué esta solución encaja perfectamente con su equipo. ¿Podemos reservar 20 minutos esta semana?</p><p>Saludos,<br>Aria</p>"), 600); }
      toast("Output refined", "bi-magic");
    }));
  }

  /* ======================= AI IMAGE ======================= */
  const imagine = $("[data-ag-imagine]");
  if (imagine) {
    imagine.addEventListener("submit", (e) => {
      e.preventDefault();
      const arts = $$("[data-img-grid] .ag-art");
      const order = arts.map((_, i) => i + 1).sort(() => Math.random() - 0.5);
      arts.forEach((a) => a.classList.add("is-generating"));
      const btn = $("button", imagine); btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Generating…';
      arts.forEach((a, i) => setTimeout(() => {
        a.className = `ag-art ag-art-${order[i]}`;
        if (i === arts.length - 1) { btn.disabled = false; btn.innerHTML = '<i class="bi bi-stars"></i> Generate'; toast(`${arts.length} images generated`, "bi-images"); }
      }, 900 + i * 260));
    });
  }

  /* ======================= VOICE ======================= */
  const player = $("[data-ag-player]");
  if (player) {
    const bars = $$("[data-player-bars] span", player), btn = $("[data-player-toggle]", player), time = $("[data-player-time]", player);
    let pos = 0, timer = null;
    const total = 18;
    const set = () => { bars.forEach((b, i) => b.classList.toggle("played", i < pos)); const s = Math.round((pos / bars.length) * total); time.textContent = `0:${String(s).padStart(2, "0")}`; };
    const stop = () => { clearInterval(timer); timer = null; btn.innerHTML = '<i class="bi bi-play-fill"></i>'; player.classList.remove("is-playing"); };
    const play = () => {
      if (pos >= bars.length) pos = 0;
      btn.innerHTML = '<i class="bi bi-pause-fill"></i>'; player.classList.add("is-playing");
      timer = setInterval(() => { pos++; set(); if (pos >= bars.length) stop(); }, (total * 1000) / bars.length);
    };
    btn.addEventListener("click", () => (timer ? stop() : play()));
    $("[data-player-bars]", player).addEventListener("click", (e) => { const i = bars.indexOf(e.target); if (i >= 0) { pos = i; set(); } });
    $$("[data-voice]").forEach((v) => v.addEventListener("change", () => ($("[data-player-voice]").textContent = v.dataset.voice)));
    const gen = $("[data-tts-generate]");
    gen && gen.addEventListener("click", () => {
      gen.disabled = true; gen.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Synthesising…';
      setTimeout(() => { gen.disabled = false; gen.innerHTML = '<i class="bi bi-soundwave"></i> Generate speech'; pos = 0; set(); stop(); play(); toast("Speech generated", "bi-soundwave"); }, 1400);
    });
    // character counter (shared helper also lives in forms.js)
    $$("[data-ag-char-count]").forEach((c) => { const ta = document.getElementById(c.dataset.agCharCount); const u = () => (c.textContent = `${ta.value.length}/${ta.maxLength}`); ta.addEventListener("input", u); u(); });
  }

  /* ======================= CODE ======================= */
  const codegen = $("[data-ag-codegen]");
  if (codegen) {
    const out = $("[data-code-out]"), file = $("[data-code-file]"), explain = $("[data-code-explain]");
    const L = (arr) => arr.map((l) => `<span class="ln">${l || " "}</span>`).join("");
    const samples = {
      JavaScript: null,
      Python: ["askNova.py", L(['<span class="c"># Send a message to an Agentra agent and stream the reply</span>', '<span class="k">import</span> os', '<span class="k">from</span> agentra <span class="k">import</span> <span class="t">Agentra</span>', "", 'client = <span class="t">Agentra</span>(api_key=os.environ[<span class="s">"AGENTRA_KEY"</span>])', "", '<span class="k">def</span> <span class="f">ask_nova</span>(message: <span class="t">str</span>, customer_id: <span class="t">str</span>) -> <span class="t">str</span>:', '    reply = <span class="s">""</span>', '    <span class="k">with</span> client.agents.<span class="f">chat</span>(<span class="s">"nova-support"</span>, message=message,', '                            customer={<span class="s">"id"</span>: customer_id}, stream=<span class="k">True</span>) <span class="k">as</span> stream:', '        <span class="k">for</span> chunk <span class="k">in</span> stream:', '            reply += chunk.delta', '            <span class="f">print</span>(chunk.delta, end=<span class="s">""</span>, flush=<span class="k">True</span>)', "", '        <span class="k">if</span> stream.handoff:', '            client.inbox.<span class="f">assign</span>(stream.conversation_id, team=<span class="s">"support"</span>)', '    <span class="k">return</span> reply'])],
      PHP: ["askNova.php", L(['<span class="t">&lt;?php</span>', '<span class="c">// Send a message to an Agentra agent</span>', '<span class="k">use</span> Agentra\\<span class="t">Client</span>;', "", '<span class="n">$client</span> = <span class="k">new</span> <span class="t">Client</span>(<span class="f">getenv</span>(<span class="s">"AGENTRA_KEY"</span>));', "", '<span class="k">function</span> <span class="f">askNova</span>(<span class="t">Client</span> <span class="n">$client</span>, <span class="t">string</span> <span class="n">$message</span>, <span class="t">string</span> <span class="n">$customerId</span>): <span class="t">string</span> {', '    <span class="n">$res</span> = <span class="n">$client</span>->agents-><span class="f">chat</span>(<span class="s">"nova-support"</span>, [', '        <span class="s">"message"</span>  => <span class="n">$message</span>,', '        <span class="s">"customer"</span> => [<span class="s">"id"</span> => <span class="n">$customerId</span>],', '    ]);', '    <span class="k">if</span> (<span class="n">$res</span>->handoff) {', '        <span class="n">$client</span>->inbox-><span class="f">assign</span>(<span class="n">$res</span>->conversationId, [<span class="s">"team"</span> => <span class="s">"support"</span>]);', '    }', '    <span class="k">return</span> <span class="n">$res</span>->reply;', '}'])],
      cURL: ["request.sh", L(['<span class="c"># Send a message to Nova (non-streaming)</span>', '<span class="f">curl</span> https://api.agentra.io/v1/agents/nova-support/chat \\', '  -H <span class="s">"Authorization: Bearer $AGENTRA_KEY"</span> \\', '  -H <span class="s">"Content-Type: application/json"</span> \\', '  -d <span class="s">\'{</span>', '<span class="s">    "message": "Where is my order #4417?",</span>', '<span class="s">    "customer": { "id": "cus_8f2k" }</span>', '<span class="s">  }\'</span>'])]
    };
    samples.JavaScript = ["askNova.js", out.innerHTML];
    let lang = "JavaScript";
    $$("[data-lang]").forEach((r) => r.addEventListener("change", () => { lang = r.dataset.lang; }));
    codegen.addEventListener("submit", (e) => {
      e.preventDefault();
      const [f, html] = samples[lang];
      out.style.opacity = 0.3;
      setTimeout(() => {
        file.textContent = f;
        out.innerHTML = "";
        // reveal line by line
        const tmp = document.createElement("div"); tmp.innerHTML = html;
        const nodes = Array.from(tmp.children);
        out.style.opacity = 1;
        nodes.forEach((n, i) => setTimeout(() => out.appendChild(n), i * 45));
        toast(`${lang} snippet generated`, "bi-code-slash");
      }, 500);
    });
    const copy = $("[data-ag-code-copy]");
    copy && copy.addEventListener("click", () => { navigator.clipboard && navigator.clipboard.writeText(out.innerText).catch(() => {}); toast("Code copied", "bi-clipboard-check"); });
    const answers = {
      explain: "<strong class='d-block text-heading mb-1'>Explanation</strong>The function opens a streaming chat with the agent, concatenates each delta into <code>reply</code>, and if the agent requests a human it assigns the conversation to the support team before returning the full reply.",
      tests: "<strong class='d-block text-heading mb-1'>Suggested tests</strong>1) returns the full concatenated reply · 2) calls <code>inbox.assign</code> only when <code>handoff</code> is true · 3) propagates API errors · 4) handles an empty stream.",
      optimize: "<strong class='d-block text-heading mb-1'>Optimisations</strong>Reuse a single client instance, collect chunks in an array and <code>join()</code> once, and add an <code>AbortController</code> timeout so long streams can be cancelled.",
      docs: "<strong class='d-block text-heading mb-1'>JSDoc</strong><code>@param {string} message</code> customer message · <code>@param {string} customerId</code> CRM id · <code>@returns {Promise&lt;string&gt;}</code> full agent reply."
    };
    $$("[data-ag-code-action]").forEach((b) => b.addEventListener("click", () => {
      thinking(explain, "Analysing");
      setTimeout(() => stream(explain, answers[b.dataset.agCodeAction]), 600);
    }));
  }
})();
