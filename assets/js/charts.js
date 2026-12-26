/*!
 * Agentra – Chart definitions (ApexCharts)
 * Every chart is theme-aware and re-renders on light/dark or colour change.
 */
(function () {
  "use strict";
  if (!window.ApexCharts) return;

  const charts = [];
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const T = () => ({
    primary: css("--ag-primary") || "#5b4bff",
    accent: "#14d6c4",
    success: "#12b981",
    warning: "#f5a524",
    danger: "#f43f5e",
    info: "#3b82f6",
    violet: "#a78bfa",
    muted: css("--ag-muted") || "#6b7194",
    border: css("--ag-border") || "#e6e8f2",
    text: css("--ag-text"),
    surface: css("--ag-surface"),
    dark: document.documentElement.getAttribute("data-bs-theme") === "dark"
  });

  const base = (t) => ({
    chart: { fontFamily: "Plus Jakarta Sans, sans-serif", toolbar: { show: false }, foreColor: t.muted, background: "transparent",
      animations: { enabled: true, easing: "easeinout", speed: 900, animateGradually: { enabled: true, delay: 120 } }, zoom: { enabled: false } },
    grid: { borderColor: t.border, strokeDashArray: 4, padding: { left: 6, right: 6 } },
    dataLabels: { enabled: false },
    legend: { labels: { colors: t.text }, markers: { radius: 12 }, fontWeight: 600 },
    tooltip: { theme: t.dark ? "dark" : "light" },
    theme: { mode: t.dark ? "dark" : "light" }
  });
  const merge = (a, b) => {
    const o = Array.isArray(a) ? [...a] : { ...a };
    Object.keys(b).forEach((k) => {
      o[k] = b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) && a[k] && typeof a[k] === "object" ? merge(a[k], b[k]) : b[k];
    });
    return o;
  };

  const days = (n) => {
    const out = [], d = new Date(2026, 10, 7);
    for (let i = n - 1; i >= 0; i--) { const x = new Date(d); x.setDate(d.getDate() - i); out.push(x.toLocaleDateString("en-US", { month: "short", day: "numeric" })); }
    return out;
  };
  const wave = (n, base, amp, seed = 1) => Array.from({ length: n }, (_, i) => Math.round(base + Math.sin((i + seed) / 2.2) * amp + Math.cos((i * seed) / 3.1) * amp * 0.5 + i * (amp / n) * 2));

  const defs = {
    // ---------- Sparklines ----------
    spark(el, t) {
      const c = { primary: t.primary, accent: t.accent, warning: t.warning, success: t.success, danger: t.danger }[el.dataset.color] || t.primary;
      return { chart: { type: "area", height: 64, sparkline: { enabled: true } }, stroke: { curve: "smooth", width: 2.5 }, colors: [c],
        fill: { type: "gradient", gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0, stops: [0, 100] } },
        series: [{ name: "Value", data: wave(14, 40, 12, parseInt(el.dataset.seed || 1)) }], yaxis: { min: (m) => m - 8, max: (m) => m + 4 }, tooltip: { fixed: { enabled: false }, x: { show: false }, marker: { show: false } } };
    },

    chartCredits(el, t) {
      return { chart: { type: "radialBar", height: 260 }, series: [72], colors: [t.primary],
        plotOptions: { radialBar: { hollow: { size: "64%" }, track: { background: t.border, strokeWidth: "100%" },
          dataLabels: { name: { offsetY: 22, color: t.muted, fontSize: "13px", fontWeight: 600 }, value: { offsetY: -14, color: t.dark ? "#fff" : "#0d1023", fontSize: "32px", fontWeight: 800, formatter: (v) => v + "%" } } } },
        fill: { type: "gradient", gradient: { shade: "light", type: "horizontal", gradientToColors: [t.accent], stops: [0, 100] } },
        stroke: { lineCap: "round" }, labels: ["72k of 100k used"] };
    },

    chartVolume(el, t) {
      const n = parseInt(el.dataset.range || 30);
      return { chart: { type: "area", height: 372 }, colors: [t.primary, t.accent],
        series: [{ name: "AI handled", data: wave(n, 520, 90, 2) }, { name: "Human handled", data: wave(n, 120, 30, 5) }],
        stroke: { curve: "smooth", width: [3, 2.5], dashArray: [0, 5] },
        fill: { type: "gradient", gradient: { opacityFrom: 0.35, opacityTo: 0.02 } },
        xaxis: { categories: days(n), tickAmount: 8, axisBorder: { show: false }, axisTicks: { show: false }, labels: { rotate: 0 } },
        yaxis: { labels: { formatter: (v) => Math.round(v) } },
        legend: { position: "top", horizontalAlign: "right" },
        markers: { size: 0, hover: { size: 5 } } };
    },

    chartChannels(el, t) {
      return { chart: { type: "donut", height: 220 }, series: [42, 28, 18, 12], labels: ["Web", "WhatsApp", "Email", "Voice"],
        colors: [t.primary, "#22c55e", t.warning, t.accent], legend: { show: false }, stroke: { width: 3, colors: [t.surface] },
        plotOptions: { pie: { donut: { size: "74%", labels: { show: true, value: { fontSize: "24px", fontWeight: 800, color: t.dark ? "#fff" : "#0d1023" },
          total: { show: true, label: "Chats", color: t.muted, formatter: () => "18.2k" } } } } } };
    },

    chartFunnel(el, t) {
      return { chart: { type: "bar", height: 300 }, series: [{ name: "Leads", data: [1384, 812, 466, 214, 92] }],
        plotOptions: { bar: { horizontal: true, borderRadius: 7, barHeight: "62%", distributed: true, dataLabels: { position: "top" } } },
        colors: [t.primary, "#7c6cff", "#9d8bff", "#52d9cb", t.accent],
        dataLabels: { enabled: true, offsetX: 30, style: { fontWeight: 700, fontSize: "12px", colors: [t.text] } },
        grid: { xaxis: { lines: { show: false } }, yaxis: { lines: { show: false } } },
        xaxis: { categories: ["Chatted", "Engaged", "Qualified", "Demo", "Won"], labels: { show: false }, axisBorder: { show: false }, axisTicks: { show: false }, max: 1700 },
        yaxis: { labels: { style: { fontWeight: 600 } } }, legend: { show: false } };
    },

    chartRevenue(el, t) {
      return { chart: { type: "bar", height: 340, stacked: false }, colors: [t.primary, t.accent],
        series: [{ name: "Pipeline", data: [42, 58, 51, 66, 72, 69, 84, 91, 88, 104, 112, 128] }, { name: "Closed", data: [18, 24, 22, 31, 28, 35, 41, 46, 44, 52, 58, 64] }],
        plotOptions: { bar: { columnWidth: "48%", borderRadius: 6, borderRadiusApplication: "end" } },
        xaxis: { categories: ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"], axisBorder: { show: false }, axisTicks: { show: false } },
        yaxis: { labels: { formatter: (v) => "$" + v + "k" } }, legend: { position: "top", horizontalAlign: "right" } };
    },

    chartRadar(el, t) {
      return { chart: { type: "radar", height: 330 }, colors: [t.primary, t.accent],
        series: [{ name: "Nova Support", data: [92, 88, 95, 80, 90, 86] }, { name: "Atlas Sales", data: [78, 94, 82, 91, 76, 88] }],
        labels: ["Accuracy", "Speed", "Tone", "Conversion", "Safety", "CSAT"],
        stroke: { width: 2 }, fill: { opacity: 0.18 }, markers: { size: 3 },
        plotOptions: { radar: { polygons: { strokeColors: t.border, connectorColors: t.border, fill: { colors: ["transparent"] } } } },
        yaxis: { show: false }, legend: { position: "bottom" } };
    },

    chartResponse(el, t) {
      return { chart: { type: "bar", height: 300 }, colors: [t.primary],
        series: [{ name: "Conversations", data: [4820, 6210, 3940, 1820, 860, 340, 180] }],
        plotOptions: { bar: { columnWidth: "55%", borderRadius: 8, distributed: true } },
        fill: { type: "gradient", gradient: { type: "vertical", gradientToColors: [t.accent], stops: [0, 100] } },
        legend: { show: false }, xaxis: { categories: ["<1s", "1-2s", "2-5s", "5-10s", "10-30s", "30-60s", ">60s"], axisBorder: { show: false }, axisTicks: { show: false } } };
    },

    chartAgentRes(el, t) {
      return { chart: { type: "line", height: 300 }, colors: [t.success, t.danger],
        series: [{ name: "AI resolved", type: "column", data: wave(14, 380, 60, 3) }, { name: "Escalated", type: "line", data: wave(14, 40, 10, 7) }],
        stroke: { width: [0, 3], curve: "smooth" }, plotOptions: { bar: { columnWidth: "45%", borderRadius: 5 } },
        fill: { opacity: [0.85, 1] }, xaxis: { categories: days(14), axisBorder: { show: false }, axisTicks: { show: false }, tickAmount: 7, labels: { rotate: 0 } },
        legend: { position: "top", horizontalAlign: "right" }, markers: { size: [0, 4] } };
    },

    chartHeat(el, t) {
      const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const hours = ["00", "03", "06", "09", "12", "15", "18", "21"];
      const series = days.map((d, di) => ({ name: d, data: hours.map((h, hi) => ({ x: h + ":00", y: Math.round((di < 5 ? 40 : 15) + Math.sin(hi / 1.2) * 30 + (hi > 2 && hi < 7 ? 45 : 0) + ((di * 7 + hi * 3) % 11) * 3) })) })).reverse();
      return { chart: { type: "heatmap", height: 320 }, series, colors: [t.primary], dataLabels: { enabled: false }, stroke: { width: 3, colors: [t.surface] },
        plotOptions: { heatmap: { radius: 6, shadeIntensity: 0.6, colorScale: { ranges: [] } } }, legend: { show: false } };
    },

    chartLeadScore(el, t) {
      return { chart: { type: "radialBar", height: 230 }, series: [87], colors: [t.danger],
        plotOptions: { radialBar: { startAngle: -120, endAngle: 120, hollow: { size: "62%" }, track: { background: t.border },
          dataLabels: { name: { offsetY: 24, color: t.muted, fontSize: "12px" }, value: { offsetY: -12, fontSize: "30px", fontWeight: 800, color: t.dark ? "#fff" : "#0d1023", formatter: (v) => v } } } },
        fill: { type: "gradient", gradient: { gradientToColors: [t.warning], stops: [0, 100] } }, stroke: { lineCap: "round" }, labels: ["Hot lead"] };
    }
  };

  // map sparkline ids -> colour + seed
  const sparkColors = ["primary", "accent", "warning", "success", "danger"];
  function sparkFor(el, i) {
    if (!el.dataset.color) {
      const card = el.closest(".ag-stat");
      const icon = card && card.querySelector(".ag-stat__icon");
      const m = icon && icon.className.match(/bg-soft-(\w+)/);
      el.dataset.color = m ? m[1] : sparkColors[i % sparkColors.length];
    }
    el.dataset.seed = el.dataset.seed || (i + 2);
  }

  function renderAll() {
    charts.forEach((c) => c.destroy());
    charts.length = 0;
    const t = T();
    document.querySelectorAll("[id^='spark']").forEach((el, i) => {
      sparkFor(el, i);
      const ch = new ApexCharts(el, merge(base(t), defs.spark(el, t)));
      ch.render(); charts.push(ch);
    });
    Object.keys(defs).forEach((id) => {
      if (id === "spark") return;
      const el = document.getElementById(id);
      if (!el) return;
      const ch = new ApexCharts(el, merge(base(t), defs[id](el, t)));
      ch.render(); charts.push(ch);
    });
  }

  // range switcher (7D / 30D / 90D)
  document.querySelectorAll("[data-ag-chart-range]").forEach((nav) => nav.addEventListener("click", (e) => {
    const b = e.target.closest("[data-range]");
    if (!b) return;
    const el = document.getElementById(nav.dataset.agChartRange);
    el.dataset.range = b.dataset.range;
    renderAll();
  }));

  let timer;
  document.addEventListener("ag:theme", () => { clearTimeout(timer); timer = setTimeout(renderAll, 60); });
  document.addEventListener("ag:ready", renderAll, { once: true });
})();
