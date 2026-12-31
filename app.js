/* 목차 검색 — 절 이름(장 제목 포함)으로 걸러 봅니다. */
(function () {
  var q = document.getElementById('q');
  var clear = document.getElementById('qclear');
  var list = document.getElementById('toc-list');
  var count = document.getElementById('count');
  var empty = document.getElementById('empty');
  if (!q || !list) return;

  var groups = Array.prototype.slice.call(list.querySelectorAll('.group'));
  var allRows = Array.prototype.slice.call(list.querySelectorAll('.row'));
  var TOTAL = allRows.length;

  function norm(s) {
    return (s || '').toLowerCase().replace(/[\s‘’'"“”·,.\-()]+/g, '');
  }

  // 각 행의 검색용 문자열을 미리 만들어 둔다
  groups.forEach(function (g) {
    var chap = g.querySelector('.chap, .part');
    var secs = Array.prototype.slice.call(g.querySelectorAll('.sec'));
    g._chap = chap;
    g._secs = secs;
    if (chap) chap._text = norm(chap.textContent);
    secs.forEach(function (s) { s._text = norm(s.textContent); });
  });

  function setCount(n, query) {
    if (!count) return;
    count.textContent = query ? '찾은 항목 ' + n + '개' : '장·절 ' + TOTAL + '개';
  }

  function apply() {
    var raw = q.value.trim();
    var needle = norm(raw);
    if (clear) clear.hidden = raw.length === 0;

    if (!needle) {
      groups.forEach(function (g) {
        g.classList.remove('hide');
        if (g._chap) g._chap.classList.remove('hide');
        g._secs.forEach(function (s) { s.classList.remove('hide'); });
      });
      if (empty) empty.hidden = true;
      setCount(TOTAL, '');
      return;
    }

    var visible = 0;
    groups.forEach(function (g) {
      var chapHit = g._chap ? g._chap._text.indexOf(needle) !== -1 : false;
      if (g._secs.length === 0) {
        // 프롤로그·에필로그
        if (g._chap) g._chap.classList.toggle('hide', !chapHit);
        g.classList.toggle('hide', !chapHit);
        if (chapHit) visible += 1;
        return;
      }
      var anySec = false;
      g._secs.forEach(function (s) {
        var hit = chapHit || s._text.indexOf(needle) !== -1;
        s.classList.toggle('hide', !hit);
        if (hit) { anySec = true; visible += 1; }
      });
      if (g._chap) g._chap.classList.remove('hide');
      g.classList.toggle('hide', !anySec);
      if (anySec) visible += 1; // 장 제목 줄
    });

    if (empty) empty.hidden = visible !== 0;
    setCount(visible, raw);
  }

  q.addEventListener('input', apply);
  if (clear) {
    clear.addEventListener('click', function () {
      q.value = '';
      apply();
      q.focus();
    });
  }
  // Esc 로 지우기
  q.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && q.value) {
      q.value = '';
      apply();
    }
  });
  apply();
})();
