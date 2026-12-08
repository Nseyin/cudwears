/* CUDWEARS navigation helpers
   - a small floating "‹ Back" button (no layout space) that returns to the page you just left
   - the phone / browser Back button walks back through pages (and closes open sheets) instead of leaving the site
   - each page remembers how far you had scrolled, so Back puts you where you were */
(function () {
  'use strict';
  var main = document.querySelector('.content-main');
  if (!main || typeof window.openTab !== 'function') return;

  var origOpen = window.openTab, booting = true, scrollAt = {};

  function activeId() { var a = document.querySelector('.tab-content.active'); return a ? a.id : null; }
  function nameOf(id) { return (typeof TAB_NAMES !== 'undefined' && TAB_NAMES[id]) || ''; }
  function overlayOpen() { return !!(window.CWX && window.CWX.overlayOpen && window.CWX.overlayOpen()); }
  function safe(fn) { try { fn(); } catch (e) {} }

  /* ---- the floating button (fixed, so it takes no room in the page) ---- */
  var bar = document.createElement('div'); bar.className = 'nav-backbar'; bar.hidden = true;
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'nav-back';
  btn.innerHTML = '<i class="bi bi-chevron-left" aria-hidden="true"></i><span class="nav-back-label">Back</span>';
  bar.appendChild(btn); document.body.appendChild(bar);

  function place() {   /* sit just above the bottom bar (or beside the side rail on desktop) */
    var f = document.querySelector('.footer-nav'), foot = 0, left = 8;
    if (f && getComputedStyle(f).display !== 'none') {
      var r = f.getBoundingClientRect();
      if (r.width > innerWidth * 0.5 && r.top > innerHeight * 0.4) foot = Math.max(0, innerHeight - r.top);
      else if (r.height > innerHeight * 0.4 && r.width < 220) left = Math.round(r.right) + 8;
    }
    bar.style.setProperty('--cw-foot', foot + 'px'); bar.style.left = left + 'px';
  }
  window.addEventListener('resize', place);

  function sync() {
    var s = history.state, prev = s && s.cwPrev;
    if (prev && document.getElementById(prev)) {
      var n = nameOf(prev);
      btn.setAttribute('aria-label', n ? 'Go back to ' + n : 'Go back');
      btn.title = n ? 'Back to ' + n : 'Back';
      place(); bar.hidden = false;
    } else { bar.hidden = true; }
  }
  btn.addEventListener('click', function () {
    if (history.state && history.state.cwPrev) history.back(); else window.openTab(null, 'tab1');
  });

  /* ---- MENU dropdown: our own small toggle, so it never depends on Bootstrap's script loading ---- */
  var menuBtn = document.querySelector('.mobile-widgets .dropdown-toggle'),
      menu = menuBtn && menuBtn.parentNode.querySelector('.dropdown-menu');
  var scrim = null;
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('show', open); menuBtn.classList.toggle('show', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (scrim) scrim.hidden = !open;
  }
  function closeMenu() { if (menu && menu.classList.contains('show')) setMenu(false); }
  if (menuBtn && menu) {
    menuBtn.removeAttribute('data-bs-toggle');
    /* While the menu is open, a transparent layer covers the header (the menu card stays above it), so a tap on
       MENU, or anywhere else in the header, closes the menu exactly like a tap outside it does. */
    var hdr = menuBtn.closest('.content-header');
    if (hdr) { scrim = document.createElement('div'); scrim.className = 'menu-scrim'; scrim.hidden = true; hdr.appendChild(scrim); }
    safe(function () { var i = window.bootstrap && bootstrap.Dropdown && bootstrap.Dropdown.getInstance(menuBtn); if (i) i.dispose(); });
    /* One capture-phase handler decides everything: tapping MENU toggles it (open <-> closed),
       tapping anywhere else outside the menu closes it. The time guard ignores a duplicated touch/click event. */
    var lastToggle = -1000;
    document.addEventListener('click', function (e) {
      var isOpen = menu.classList.contains('show');
      if (isOpen && !menu.contains(e.target)) {      /* open: any tap outside the menu card (incl. MENU itself) closes it */
        if (menuBtn.contains(e.target) || (scrim && scrim.contains(e.target))) {
          e.preventDefault(); e.stopPropagation();
          if (e.timeStamp - lastToggle < 250) return;
          lastToggle = e.timeStamp;
        }
        closeMenu();
      } else if (!isOpen && menuBtn.contains(e.target)) {
        e.preventDefault(); e.stopPropagation();
        if (e.timeStamp - lastToggle < 250) return;
        lastToggle = e.timeStamp; setMenu(true);
      }
    }, true);
    menu.addEventListener('click', function () { setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* ---- every page change adds one history entry ---- */
  window.openTab = function (ev, id, opts) {
    var from = activeId();
    if (from) scrollAt[from] = main.scrollTop;
    closeMenu();
    var r = origOpen.apply(this, arguments), to = activeId(), pop = opts && opts.pop;
    if (!booting && !pop && from && to && from !== to) {
      var s = history.state || {};
      safe(function () { history.pushState({ cwTab: to, cwIdx: (s.cwIdx || 0) + 1, cwPrev: from }, '', location.href); });
    }
    if (pop && scrollAt[to] != null) main.scrollTop = scrollAt[to];
    sync();
    return r;
  };

  /* ---- phone / browser Back and Forward ---- */
  window.addEventListener('popstate', function () {
    var s = history.state;
    if (overlayOpen()) { window.CWX.closeOverlays(); }
    if (/^#p=/.test(location.hash) && !overlayOpen()) safe(function () { history.replaceState(history.state, '', location.pathname + location.search); });
    if (s && s.cwTab && !s.cwOv && s.cwTab !== activeId()) window.openTab(null, s.cwTab, { pop: true });
    sync();
  });

  /* ---- start-up: the first entry is the page the visitor landed on ---- */
  function finishBoot() {
    booting = false;
    var to = activeId() || 'tab1', s = history.state;
    if (!(s && s.cwTab === to)) s = { cwTab: to, cwIdx: 0, cwPrev: null };
    else if (s.cwOv) { s = Object.assign({}, s); delete s.cwOv; }
    safe(function () { history.replaceState(s, '', location.href); });
    sync();
  }
  function isReload() {
    try {
      var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
      if (nav) return nav.type === 'reload';
      return !!(performance.navigation && performance.navigation.type === 1);
    } catch (e) { return false; }
  }
  document.addEventListener('DOMContentLoaded', function () {
    /* script.js has just opened Home. On a refresh, go back to the page this history entry was showing. */
    var s = history.state;
    if (isReload() && s && s.cwTab && s.cwTab !== 'tab1' && document.getElementById(s.cwTab)) origOpen(null, s.cwTab);
    setTimeout(finishBoot, 450);
  });
})();
