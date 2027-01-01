// B+A 효과 동작 — 라이브러리 없음
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- B. 대표 사례 아코디언 ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll(".fx-acc-item"));
  function openItem(target) {
    items.forEach(function (item) {
      var open = item === target;
      item.classList.toggle("is-open", open);
      var btn = item.querySelector(".fx-acc-btn");
      var panel = item.querySelector(".fx-acc-panel");
      var link = item.querySelector(".fx-acc-link");
      if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (panel) panel.setAttribute("aria-hidden", open ? "false" : "true");
      if (link) link.tabIndex = open ? 0 : -1;
    });
  }
  items.forEach(function (item) {
    var btn = item.querySelector(".fx-acc-btn");
    if (!btn) return;
    btn.addEventListener("click", function () { openItem(item); });
    btn.addEventListener("focus", function () { openItem(item); });
    item.addEventListener("mouseenter", function () {
      if (window.matchMedia("(hover: hover) and (min-width: 721px)").matches) openItem(item);
    });
  });
  if (items.length) openItem(items[0]);

  /* ---------- A. 검증 전 / 검증 후 비교 ---------- */
  var compare = document.querySelector(".fx-compare");
  if (!compare) return;
  var handle = compare.querySelector(".fx-handle");
  var toggles = Array.prototype.slice.call(document.querySelectorAll(".fx-toggles button"));
  var pos = 50;

  function setPos(next, pressed) {
    pos = Math.max(0, Math.min(100, next));
    compare.style.setProperty("--pos", pos + "%");
    compare.classList.toggle("is-narrow-before", pos < 30);
    compare.classList.toggle("is-narrow-after", pos > 70);
    if (handle) {
      handle.setAttribute("aria-valuenow", String(Math.round(pos)));
      handle.setAttribute("aria-valuetext", "검증 전 " + Math.round(pos) + "% 표시");
    }
    toggles.forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.pos === String(pressed) ? "true" : "false");
    });
  }

  toggles.forEach(function (b) {
    b.addEventListener("click", function () { setPos(Number(b.dataset.pos), Number(b.dataset.pos)); });
  });

  function posFromEvent(e) {
    var r = compare.getBoundingClientRect();
    return ((e.clientX - r.left) / r.width) * 100;
  }
  var dragging = false;
  compare.addEventListener("pointerdown", function (e) {
    dragging = true;
    compare.classList.add("is-dragging");
    compare.setPointerCapture(e.pointerId);
    setPos(posFromEvent(e), null);
    e.preventDefault();
  });
  compare.addEventListener("pointermove", function (e) {
    if (dragging) setPos(posFromEvent(e), null);
  });
  function endDrag() { dragging = false; compare.classList.remove("is-dragging"); }
  compare.addEventListener("pointerup", endDrag);
  compare.addEventListener("pointercancel", endDrag);

  if (handle) {
    handle.addEventListener("keydown", function (e) {
      var step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -10, PageUp: 10 }[e.key];
      if (step !== undefined) { setPos(pos + step, null); e.preventDefault(); }
      else if (e.key === "Home") { setPos(0, null); e.preventDefault(); }
      else if (e.key === "End") { setPos(100, null); e.preventDefault(); }
    });
  }

  // 움직임 줄이기: 검증 후가 대부분 보이는 상태로 정지 표시
  if (reduced.matches) setPos(15, 15); else setPos(50, null);
})();
