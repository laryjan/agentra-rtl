/*!
 * Agentra – Deals pipeline drag & drop (native HTML5 DnD, no dependencies)
 */
(function () {
  "use strict";
  const lists = document.querySelectorAll("[data-ag-kanban-list]");
  if (!lists.length) return;
  let dragged = null;

  const money = (n) => "$" + n.toLocaleString("en-US");

  function updateTotals() {
    let grand = 0;
    document.querySelectorAll(".ag-kanban__col").forEach((col) => {
      const cards = col.querySelectorAll(".ag-deal");
      const total = Array.from(cards).reduce((s, c) => s + parseInt(c.dataset.value || 0), 0);
      grand += total;
      col.querySelector("[data-ag-col-count]").textContent = cards.length;
      col.querySelector("[data-ag-col-total]").textContent = money(total);
    });
    const g = document.querySelector("[data-ag-pipeline-total]");
    if (g) g.textContent = money(grand);
  }

  function afterElement(list, y) {
    const els = [...list.querySelectorAll(".ag-deal:not(.is-dragging)")];
    return els.reduce((closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;
      return offset < 0 && offset > closest.offset ? { offset, el: child } : closest;
    }, { offset: Number.NEGATIVE_INFINITY }).el;
  }

  document.querySelectorAll(".ag-deal").forEach((card) => {
    card.addEventListener("dragstart", (e) => {
      dragged = card;
      card.classList.add("is-dragging");
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", "");
    });
    card.addEventListener("dragend", () => {
      card.classList.remove("is-dragging");
      lists.forEach((l) => l.classList.remove("is-over"));
      updateTotals();
      dragged = null;
    });
  });

  lists.forEach((list) => {
    list.addEventListener("dragover", (e) => {
      e.preventDefault();
      list.classList.add("is-over");
      const after = afterElement(list, e.clientY);
      if (!dragged) return;
      if (after) list.insertBefore(dragged, after); else list.appendChild(dragged);
    });
    list.addEventListener("dragleave", (e) => { if (!list.contains(e.relatedTarget)) list.classList.remove("is-over"); });
    list.addEventListener("drop", (e) => {
      e.preventDefault();
      const stage = list.closest(".ag-kanban__col").querySelector("strong").textContent;
      if (dragged && window.agToast) agToast(`${dragged.querySelector("strong").textContent} moved to ${stage}`, stage === "Won" ? "bi-trophy" : "bi-kanban");
    });
  });
})();
