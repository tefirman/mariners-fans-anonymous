// Click-to-sort for the Current Roster table on the Managers page.
// Self-contained (no library); scoped to the first table under #current-roster.
document.addEventListener("DOMContentLoaded", function () {
  var heading = document.getElementById("current-roster");
  if (!heading) return;
  // The table may be a direct sibling or wrapped in a div (Material wraps
  // tables for horizontal scrolling), so look inside each following element.
  var table = null;
  for (var el = heading.nextElementSibling; el && !table; el = el.nextElementSibling) {
    table = el.tagName === "TABLE" ? el : el.querySelector("table");
  }
  if (!table) return;

  var body = table.tBodies[0];
  var headers = Array.prototype.slice.call(table.tHead.rows[0].cells);
  var originalOrder = Array.prototype.slice.call(body.rows);

  function cellValue(row, col) {
    var text = row.cells[col].textContent.trim();
    var num = parseFloat(text.replace(/[%,]/g, ""));
    return isNaN(num) ? text.toLowerCase() : num;
  }

  headers.forEach(function (th, col) {
    th.classList.add("mfa-sortable");
    th.tabIndex = 0;
    th.setAttribute("role", "columnheader");
    th.setAttribute("aria-sort", "none");

    function sort() {
      var current = th.getAttribute("aria-sort");
      // First click: numbers high to low, names A to Z. Then toggles.
      var numeric = typeof cellValue(originalOrder[0], col) === "number";
      var dir = current === "none" ? (numeric ? "descending" : "ascending")
                                    : (current === "ascending" ? "descending" : "ascending");
      headers.forEach(function (h) { h.setAttribute("aria-sort", "none"); });
      th.setAttribute("aria-sort", dir);

      var sign = dir === "ascending" ? 1 : -1;
      // Stable: ties keep the page's default order (championships, then win %).
      originalOrder.slice().sort(function (a, b) {
        var x = cellValue(a, col), y = cellValue(b, col);
        if (x < y) return -sign;
        if (x > y) return sign;
        return originalOrder.indexOf(a) - originalOrder.indexOf(b);
      }).forEach(function (row) { body.appendChild(row); });
    }

    th.addEventListener("click", sort);
    th.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sort(); }
    });
  });
});
