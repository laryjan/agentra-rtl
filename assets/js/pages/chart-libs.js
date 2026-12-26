/*!
 * Agentra – Flot, Morris, Chart.js, Chartist, Sparkline & Peity demos
 * Each block runs only when its library and target elements exist.
 * Colours are read from CSS variables so every chart follows the active theme.
 */
(function () {
  "use strict";
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const pal = () => ({
    primary: css("--ag-primary") || "#5b4bff", accent: "#14d6c4", warning: "#f5a524", danger: "#f43f5e",
    success: "#12b981", info: "#3b82f6", muted: css("--ag-muted"), border: css("--ag-border"), text: css("--ag-text"),
    surface: css("--ag-surface"), surface3: css("--ag-surface-3")
  });
  const alpha = (hex, a) => { const h = hex.replace("#", ""); const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const timers = [];

  /* ---------------- Flot ---------------- */
  function flot(p) {
    if (!window.jQuery || !jQuery.plot) return;
    const $ = jQuery;
    const opts = {
      grid: { borderWidth: 0, hoverable: true, color: p.muted, tickColor: p.border, margin: { left: 4, right: 4 } },
      legend: { show: false },
      xaxis: { font: { color: p.muted, size: 11 } }, yaxis: { font: { color: p.muted, size: 11 } }
    };
    let tip = $(".ag-flot-tip");
    if (!tip.length) tip = $('<div class="ag-flot-tip"></div>').appendTo("body");
    const hover = (el) => el.on("plothover", (e, pos, item) => {
      if (item) tip.text(`${item.series.label || ""} ${item.datapoint[1]}`).css({ top: item.pageY - 36, left: item.pageX - 20 }).show();
      else tip.hide();
    });

    if ($("#flotLine").length) {
      const ai = months.map((m, i) => [i, Math.round(420 + Math.sin(i / 1.6) * 90 + i * 22)]);
      const hu = months.map((m, i) => [i, Math.round(140 + Math.cos(i / 2) * 30)]);
      hover($("#flotLine"));
      $.plot("#flotLine", [{ label: "AI", data: ai, color: p.primary }, { label: "Human", data: hu, color: p.accent }],
        $.extend(true, {}, opts, { series: { lines: { show: true, lineWidth: 3 }, points: { show: true, radius: 4, fillColor: p.surface } }, xaxis: { ticks: months.map((m, i) => [i, m]) } }));
    }
    if ($("#flotBar").length) {
      const data = [["Web", 540], ["WhatsApp", 380], ["Email", 210], ["Ads", 160], ["Referral", 120]];
      hover($("#flotBar"));
      $.plot("#flotBar", [{ label: "Leads", data: data.map((d, i) => [i, d[1]]), color: p.primary }],
        $.extend(true, {}, opts, { series: { bars: { show: true, barWidth: 0.55, align: "center", fill: 0.9, lineWidth: 0 } }, xaxis: { ticks: data.map((d, i) => [i, d[0]]) }, legend: { show: false } }));
    }
    if ($("#flotArea").length) {
      const mk = (b, a) => months.map((m, i) => [i, Math.round(b + Math.sin(i / 1.5 + a) * b * 0.25 + i * b * 0.03)]);
      $.plot("#flotArea", [{ label: "Chat", data: mk(40, 0), color: p.primary }, { label: "Voice", data: mk(22, 1), color: p.accent }, { label: "Email", data: mk(14, 2), color: p.warning }],
        $.extend(true, {}, opts, { series: { stack: true, lines: { show: true, fill: 0.35, lineWidth: 2 } }, xaxis: { ticks: months.map((m, i) => [i, m]) } }));
    }
    if ($("#flotRealtime").length) {
      const n = 80; let data = [], last = 50;
      const next = () => { last = Math.max(5, Math.min(95, last + (Math.random() - 0.5) * 18)); return last; };
      for (let i = 0; i < n; i++) data.push(next());
      const series = () => data.map((v, i) => [i, v]);
      const plot = $.plot("#flotRealtime", [{ data: series(), color: p.primary }],
        $.extend(true, {}, opts, { series: { lines: { show: true, lineWidth: 2.5, fill: true, fillColor: { colors: [alpha(p.primary, 0.3), alpha(p.primary, 0)] } }, shadowSize: 0 }, yaxis: { min: 0, max: 100 }, xaxis: { show: false }, legend: { show: false } }));
      timers.push(setInterval(() => { data.shift(); data.push(next()); plot.setData([series()]); plot.draw(); }, 600));
    }
  }

  /* ---------------- Morris ---------------- */
  function morris(p) {
    if (!window.Morris) return;
    const opts = { resize: true, gridTextColor: p.muted, gridLineColor: p.border, hideHover: "auto", gridTextFamily: "Plus Jakarta Sans" };
    const data = months.slice(0, 9).map((m, i) => ({ m: "2026-" + String(i + 1).padStart(2, "0"), a: Math.round(300 + i * 42 + Math.sin(i) * 60), b: Math.round(110 + i * 18 + Math.cos(i) * 30) }));
    const clear = (id) => { const el = document.getElementById(id); if (el) el.innerHTML = ""; return el; };
    if (clear("morrisLine")) Morris.Line(Object.assign({ element: "morrisLine", data, xkey: "m", ykeys: ["a", "b"], labels: ["AI", "Human"], lineColors: [p.primary, p.accent], lineWidth: 3, pointSize: 4, pointFillColors: [p.surface], pointStrokeColors: [p.primary, p.accent], smooth: true, xLabelFormat: (d) => months[d.getMonth()] }, opts));
    if (clear("morrisArea")) Morris.Area(Object.assign({ element: "morrisArea", data, xkey: "m", ykeys: ["a", "b"], labels: ["Pipeline $k", "Closed $k"], lineColors: [p.primary, p.accent], fillOpacity: 0.25, lineWidth: 2, pointSize: 0, behaveLikeLine: true, xLabelFormat: (d) => months[d.getMonth()] }, opts));
    if (clear("morrisBar")) Morris.Bar(Object.assign({ element: "morrisBar", data: [{ y: "Nova", a: 91, b: 9 }, { y: "Atlas", a: 84, b: 16 }, { y: "Echo", a: 88, b: 12 }, { y: "Iris", a: 93, b: 7 }, { y: "Sage", a: 79, b: 21 }], xkey: "y", ykeys: ["a", "b"], labels: ["Resolved %", "Escalated %"], barColors: [p.primary, p.danger], barSizeRatio: 0.5, barGap: 4 }, opts));
    if (clear("morrisDonut")) Morris.Donut({ element: "morrisDonut", resize: true, data: [{ label: "Billing", value: 32 }, { label: "Technical", value: 28 }, { label: "Sales", value: 24 }, { label: "Other", value: 16 }], colors: [p.primary, p.accent, p.warning, p.danger], labelColor: p.text, backgroundColor: p.surface, formatter: (y) => y + "%" });
  }

  /* ---------------- Chart.js ---------------- */
  const cjs = [];
  function chartjs(p) {
    if (!window.Chart) return;
    cjs.forEach((c) => c.destroy()); cjs.length = 0;
    Chart.defaults.font.family = "Plus Jakarta Sans, sans-serif";
    Chart.defaults.color = p.muted;
    Chart.defaults.borderColor = p.border;
    Chart.defaults.plugins.legend.labels.usePointStyle = true;
    const mk = (id, cfg) => { const el = document.getElementById(id); if (el) cjs.push(new Chart(el, Object.assign({ options: {} }, cfg, { options: Object.assign({ responsive: true, maintainAspectRatio: false }, cfg.options) }))); };

    const lineEl = document.getElementById("cjsLine");
    if (lineEl) {
      const g = lineEl.getContext("2d").createLinearGradient(0, 0, 0, 280);
      g.addColorStop(0, alpha(p.primary, 0.35)); g.addColorStop(1, alpha(p.primary, 0));
      mk("cjsLine", { type: "line", data: { labels: months, datasets: [
        { label: "Conversations", data: [320, 410, 380, 520, 580, 560, 690, 720, 700, 810, 880, 940], borderColor: p.primary, backgroundColor: g, fill: true, tension: 0.42, borderWidth: 3, pointRadius: 0, pointHoverRadius: 6 },
        { label: "Leads", data: [80, 95, 90, 120, 140, 130, 160, 170, 165, 190, 210, 230], borderColor: p.accent, borderDash: [6, 6], tension: 0.42, borderWidth: 2, pointRadius: 0 }] },
        options: { interaction: { intersect: false, mode: "index" }, scales: { x: { grid: { display: false } } } } });
    }
    mk("cjsDoughnut", { type: "doughnut", data: { labels: ["Starter", "Scale", "Enterprise"], datasets: [{ data: [48, 36, 16], backgroundColor: [p.accent, p.primary, p.warning], borderColor: p.surface, borderWidth: 4, hoverOffset: 8 }] }, options: { cutout: "72%", plugins: { legend: { position: "bottom" } } } });
    mk("cjsBar", { type: "bar", data: { labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], datasets: [{ label: "AI", data: [420, 510, 480, 560, 600, 300, 260], backgroundColor: p.primary, borderRadius: 8, barPercentage: 0.6 }, { label: "Human", data: [120, 140, 110, 160, 150, 60, 40], backgroundColor: p.accent, borderRadius: 8, barPercentage: 0.6 }] }, options: { scales: { x: { grid: { display: false } } } } });
    mk("cjsRadar", { type: "radar", data: { labels: ["Accuracy", "Speed", "Tone", "Conversion", "Safety", "CSAT"], datasets: [{ label: "Nova", data: [92, 88, 95, 80, 90, 86], borderColor: p.primary, backgroundColor: alpha(p.primary, 0.2), pointBackgroundColor: p.primary }, { label: "Atlas", data: [78, 94, 82, 91, 76, 88], borderColor: p.accent, backgroundColor: alpha(p.accent, 0.2), pointBackgroundColor: p.accent }] }, options: { scales: { r: { grid: { color: p.border }, angleLines: { color: p.border }, pointLabels: { color: p.muted }, ticks: { display: false } } } } });
    mk("cjsPolar", { type: "polarArea", data: { labels: ["Pricing", "Orders", "Integrations", "Refunds", "Bugs"], datasets: [{ data: [24, 19, 15, 11, 6], backgroundColor: [alpha(p.primary, 0.75), alpha(p.accent, 0.75), alpha(p.info, 0.75), alpha(p.warning, 0.75), alpha(p.danger, 0.75)], borderColor: p.surface }] }, options: { scales: { r: { grid: { color: p.border }, ticks: { display: false } } }, plugins: { legend: { position: "right" } } } });
    mk("cjsBubble", { type: "bubble", data: { datasets: [{ label: "Enterprise", data: [{ x: 70, y: 48, r: 18 }, { x: 40, y: 64, r: 22 }, { x: 85, y: 36, r: 14 }], backgroundColor: alpha(p.primary, 0.6) }, { label: "Scale", data: [{ x: 55, y: 32, r: 12 }, { x: 30, y: 18, r: 9 }, { x: 75, y: 21, r: 10 }], backgroundColor: alpha(p.accent, 0.6) }] }, options: { scales: { x: { title: { display: true, text: "Win probability %" } }, y: { title: { display: true, text: "Deal value $k" } } } } });
  }

  /* ---------------- Chartist ---------------- */
  function chartist() {
    if (!window.Chartist) return;
    const C = window.Chartist;
    if (document.getElementById("ctLine")) new C.LineChart("#ctLine", { labels: months.slice(0, 8), series: [[12, 9, 14, 11, 18, 16, 22, 26], [6, 8, 7, 10, 9, 12, 11, 14]] }, { showArea: true, fullWidth: true, chartPadding: { right: 20 }, lineSmooth: C.Interpolation.cardinal({ tension: 0.3 }), axisY: { onlyInteger: true } });
    if (document.getElementById("ctBar")) new C.BarChart("#ctBar", { labels: ["Q1", "Q2", "Q3", "Q4"], series: [[80, 120, 140, 180], [40, 60, 50, 90], [20, 30, 40, 35]] }, { stackBars: true, axisY: { onlyInteger: true } });
    if (document.getElementById("ctDonut")) new C.PieChart("#ctDonut", { series: [62, 23, 15] }, { donut: true, donutWidth: 34, startAngle: 270, total: 200, showLabel: false });
    if (document.getElementById("ctPie")) new C.PieChart("#ctPie", { labels: ["Web", "WhatsApp", "Email", "Voice"], series: [42, 28, 18, 12] }, { labelInterpolationFnc: (v, i) => [42, 28, 18, 12][i] + "%", chartPadding: 20, labelOffset: 40 });
  }

  /* ---------------- jQuery Sparkline ---------------- */
  function sparkline(p) {
    if (!window.jQuery || !jQuery.fn.sparkline) return;
    const $ = jQuery;
    $(".jq-spark").each(function () {
      const el = $(this), t = el.data("type"), c = p[el.data("color")] || p.primary;
      const vals = String(el.data("values")).split(",").map(Number);
      const base = { type: t, height: el.data("height") || 40, width: el.data("width") || (t === "line" ? 140 : undefined) };
      const cfg = {
        line: { lineColor: c, fillColor: alpha(c, 0.15), lineWidth: 2.5, spotColor: false, minSpotColor: false, maxSpotColor: c, highlightLineColor: p.border, spotRadius: 3.5 },
        bar: { barColor: c, barWidth: 7, barSpacing: 4, negBarColor: p.danger },
        tristate: { posBarColor: p.success, negBarColor: p.danger, zeroBarColor: p.muted, barWidth: 7, barSpacing: 4 },
        pie: { sliceColors: [p.primary, p.accent, p.warning, p.danger], width: 70, height: 70, borderWidth: 0 },
        discrete: { lineColor: c, lineHeight: 26, width: 200 },
        box: { boxFillColor: alpha(p.primary, 0.15), boxLineColor: p.primary, medianColor: p.danger, whiskerColor: p.muted, width: 200 },
        bullet: { targetColor: p.danger, performanceColor: p.primary, rangeColors: [p.surface3, alpha(p.primary, 0.2), alpha(p.primary, 0.3)], width: 260, height: 26 }
      }[t] || {};
      el.sparkline(vals, Object.assign(base, cfg));
    });
  }

  /* ---------------- Peity ---------------- */
  function peity(p) {
    if (!window.jQuery || !jQuery.fn.peity) return;
    const $ = jQuery;
    // resolve CSS variables inside data-peity fills (SVG attributes can't use var())
    $("[data-peity]").each(function () {
      const raw = this.getAttribute("data-peity-src") || this.getAttribute("data-peity");
      this.setAttribute("data-peity-src", raw);
      $(this).attr("data-peity", raw.replace(/var\((--[\w-]+)\)/g, (m, v) => css(v))).removeData("peity");
    });
    $(".peity-pie").peity("pie");
    $(".peity-donut").peity("donut");
    $(".peity-line").peity("line", { width: 140, height: 40, stroke: p.primary, strokeWidth: 2 });
    $(".peity-bar").peity("bar", { width: 140, height: 40, padding: 0.2 });
    const live = $(".peity-live").peity("line", { width: 160, height: 40, fill: alpha(p.accent, 0.2), stroke: p.accent, strokeWidth: 2 });
    if (live.length && !live.data("timer")) {
      live.data("timer", setInterval(() => { const v = live.text().split(","); v.shift(); v.push(Math.round(Math.random() * 10)); live.text(v.join(",")).change(); }, 1000));
    }
  }

  function renderAll() {
    const p = pal();
    timers.forEach(clearInterval); timers.length = 0;
    flot(p); morris(p); chartjs(p); chartist(); sparkline(p); peity(p);
  }
  document.addEventListener("ag:ready", renderAll, { once: true });
  let t; document.addEventListener("ag:theme", () => { clearTimeout(t); t = setTimeout(renderAll, 80); });
  // Flot & Sparkline need a redraw on resize
  let r; window.addEventListener("resize", () => { clearTimeout(r); r = setTimeout(() => { const p = pal(); if (window.jQuery && jQuery.plot) flot(p); sparkline(p); }, 250); });
})();
