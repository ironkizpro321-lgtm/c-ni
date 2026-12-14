// ===== search.js: ô tìm kiếm trong website (không cần gõ dấu) =====
(function () {
  var DATA = window.SEARCH_DATA || [];
  var nav = document.querySelector("nav");
  if (!nav || !DATA.length) return;

  // Bỏ dấu tiếng Việt + chữ thường. Trả về chuỗi mới và bảng đối chiếu vị trí.
  function fold(s) {
    var out = "", map = [];
    for (var i = 0; i < s.length; i++) {
      var c = s[i].normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/đ/g, "d");
      for (var j = 0; j < c.length; j++) { out += c[j]; map.push(i); }
    }
    return { t: out, map: map };
  }

  var ready = false;
  function prepare() {
    if (ready) return;
    DATA.forEach(function (d) { d.n = fold(d.text).t; d.ns = fold(d.page + " " + d.section).t; });
    ready = true;
  }

  // Dựng form
  var form = document.createElement("form");
  form.className = "site-search";
  form.setAttribute("role", "search");
  form.innerHTML =
    '<input type="search" class="ss-input" placeholder="Tìm trong website…" aria-label="Tìm kiếm trong website" autocomplete="off">' +
    '<div class="ss-results" hidden></div>';
  nav.appendChild(form);
  var input = form.querySelector(".ss-input");
  var box = form.querySelector(".ss-results");

  function search(q) {
    var terms = fold(q).t.split(/\s+/).filter(Boolean);
    if (!terms.length || fold(q).t.replace(/\s/g, "").length < 2) return null;
    var hits = [];
    DATA.forEach(function (d) {
      var score = 0;
      for (var i = 0; i < terms.length; i++) {
        var inText = d.n.indexOf(terms[i]) !== -1;
        var inHead = d.ns.indexOf(terms[i]) !== -1;
        if (!inText) return; // từ khoá phải nằm trong chính đoạn văn
        score += 1 + (inHead ? 1 : 0);
      }
      if (d.h) score += 2; // tiêu đề được ưu tiên
      hits.push({ d: d, s: score });
    });
    hits.sort(function (a, b) { return b.s - a.s; });
    return { terms: terms, hits: hits.slice(0, 8), total: hits.length };
  }

  // Cắt đoạn trích quanh từ khoá và tô sáng
  function snippet(text, terms) {
    var f = fold(text), first = -1;
    terms.forEach(function (t) {
      var p = f.t.indexOf(t);
      if (p !== -1 && (first === -1 || p < first)) first = p;
    });
    var start = 0, end = text.length;
    if (first !== -1 && text.length > 150) {
      start = Math.max(0, f.map[first] - 45);
      end = Math.min(text.length, start + 150);
    } else if (text.length > 150) { end = 150; }
    var frag = document.createDocumentFragment();
    if (start > 0) frag.appendChild(document.createTextNode("…"));
    var ranges = [];
    terms.forEach(function (t) {
      var p = f.t.indexOf(t);
      while (p !== -1) {
        var a = f.map[p], b = f.map[p + t.length - 1] + 1;
        if (b > start && a < end) ranges.push([Math.max(a, start), Math.min(b, end)]);
        p = f.t.indexOf(t, p + t.length);
      }
    });
    ranges.sort(function (x, y) { return x[0] - y[0]; });
    var cur = start;
    ranges.forEach(function (r) {
      if (r[0] < cur) { if (r[1] > cur) { r[0] = cur; } else return; }
      if (r[0] > cur) frag.appendChild(document.createTextNode(text.slice(cur, r[0])));
      var m = document.createElement("mark");
      m.textContent = text.slice(r[0], r[1]);
      frag.appendChild(m);
      cur = r[1];
    });
    if (cur < end) frag.appendChild(document.createTextNode(text.slice(cur, end)));
    if (end < text.length) frag.appendChild(document.createTextNode("…"));
    return frag;
  }

  function render() {
    var q = input.value.trim();
    box.textContent = "";
    if (!q) { box.hidden = true; return; }
    prepare();
    var r = search(q);
    box.hidden = false;
    if (!r) {
      var hint = document.createElement("p");
      hint.className = "ss-empty";
      hint.textContent = "Gõ ít nhất 2 ký tự để tìm.";
      box.appendChild(hint);
      return;
    }
    if (!r.hits.length) {
      var none = document.createElement("p");
      none.className = "ss-empty";
      none.textContent = "Không tìm thấy kết quả cho “" + q + "”.";
      box.appendChild(none);
      return;
    }
    var count = document.createElement("p");
    count.className = "ss-count";
    count.textContent = r.total + " kết quả" + (r.total > r.hits.length ? " (hiển thị " + r.hits.length + " kết quả đầu)" : "");
    box.appendChild(count);
    r.hits.forEach(function (h) {
      var a = document.createElement("a");
      a.href = h.d.url;
      a.className = "ss-item";
      var top = document.createElement("span");
      top.className = "ss-page";
      top.textContent = h.d.page + (h.d.section ? " › " + h.d.section : "");
      var p = document.createElement("span");
      p.className = "ss-snip";
      p.appendChild(snippet(h.d.text, r.terms));
      a.appendChild(top);
      a.appendChild(p);
      box.appendChild(a);
    });
  }

  input.addEventListener("input", render);
  input.addEventListener("focus", render);
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var first = box.querySelector(".ss-item");
    if (first) window.location.href = first.getAttribute("href");
  });
  document.addEventListener("click", function (e) { if (!form.contains(e.target)) box.hidden = true; });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { box.hidden = true; input.blur(); }
    if (e.key === "/" && document.activeElement !== input && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
      e.preventDefault(); input.focus();
    }
  });
})();
