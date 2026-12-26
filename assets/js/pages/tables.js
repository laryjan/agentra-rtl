/*!
 * Agentra – DataTables setup
 */
(function () {
  "use strict";
  if (!window.jQuery || !jQuery.fn.DataTable) return;
  const $ = jQuery;
  const table = $("#dtContacts").DataTable({
    pageLength: 8,
    lengthMenu: [8, 16, 24],
    order: [[4, "desc"]],
    language: { search: "", searchPlaceholder: "Search contacts…", lengthMenu: "_MENU_ per page", info: "Showing _START_–_END_ of _TOTAL_", paginate: { previous: "‹", next: "›" } }
  });

  // row selection
  $("#dtContacts tbody").on("click", "tr", function () { $(this).toggleClass("selected"); });

  // stage filter (exact match on column)
  $("[data-dt-filter]").on("change", function () {
    const v = this.value;
    table.column($(this).data("dt-filter")).search(v ? "^" + v + "$" : "", { regex: true, smart: false }).draw();
  });

  // CSV export of the current (filtered) rows – no extra plugin needed
  $("[data-dt-export]").on("click", function () {
    const head = table.columns().header().toArray().map((h) => h.textContent.trim());
    const rows = table.rows({ search: "applied" }).nodes().toArray().map((tr) =>
      Array.from(tr.cells).map((td) => '"' + td.innerText.replace(/\s+/g, " ").trim().replace(/"/g, '""') + '"').join(","));
    const blob = new Blob([[head.join(","), ...rows].join("\n")], { type: "text/csv" });
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "agentra-contacts.csv" });
    a.click(); URL.revokeObjectURL(a.href);
    window.agToast && agToast(`Exported ${rows.length} contacts`, "bi-filetype-csv");
  });
})();
