(function () {
  var form = document.getElementById("tournament-finder-form");
  if (!form) return;

  var keywordInput = document.getElementById("tournament-keyword");
  var typeSelect = document.getElementById("tournament-type");
  var yearSelect = document.getElementById("tournament-year");
  var status = document.getElementById("tournament-status");
  var emptyMessage = document.getElementById("tournament-empty");
  var cards = Array.prototype.slice.call(document.querySelectorAll("[data-tournament-card]"));

  function fold(value) {
    return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase();
  }

  function filterTournaments() {
    var terms = fold(keywordInput.value).trim().split(/\s+/).filter(Boolean);
    var type = typeSelect.value;
    var year = yearSelect.value;
    var matches = [];

    cards.forEach(function (card) {
      var searchableText = fold(card.textContent + " " + card.getAttribute("data-search"));
      var matchesTerms = terms.every(function (term) {
        return searchableText.indexOf(term) !== -1;
      });
      var matchesType = !type || card.getAttribute("data-type") === type;
      var matchesYear = !year || card.getAttribute("data-year") === year;
      var isMatch = matchesTerms && matchesType && matchesYear;

      card.hidden = !isMatch;
      if (isMatch) matches.push(card);
    });

    cards.forEach(function (card) {
      var details = card.querySelector(".tournament-more");
      details.open = matches.length === 1 && matches[0] === card;
    });

    if (!terms.length && !type && !year) {
      status.textContent = "Hiển thị tất cả " + cards.length + " giải.";
    } else if (matches.length === 0) {
      status.textContent = "Không tìm thấy giải phù hợp với tiêu chí đã chọn.";
    } else {
      status.textContent = "Tìm thấy " + matches.length + "/" + cards.length + " giải phù hợp."
        + (matches.length === 1 ? " Đã mở thông tin chi tiết của giải." : "");
    }

    emptyMessage.hidden = matches.length !== 0;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    filterTournaments();
  });

  form.addEventListener("reset", function () {
    window.setTimeout(filterTournaments, 0);
  });
})();
