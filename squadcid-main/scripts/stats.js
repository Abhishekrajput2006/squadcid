/* Live numbers (members, committees, complaints, donations).
   Everything starts at 0. Your backend only needs to update data/stats.json
   (e.g. +1 member, +amount & +1 donor on a successful donation) and the
   website shows it automatically. */
(function () {
  var s = document.currentScript || document.querySelector('script[src$="scripts/stats.js"]');
  var base = s ? s.getAttribute('src').replace(/scripts\/stats\.js.*$/, '') : './';

  function inr(n) {
    n = Number(n) || 0;
    if (n >= 100000) return '₹' + (n / 100000).toFixed(2) + ' L';
    return '₹' + n.toLocaleString('en-IN');
  }
  function q(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }

  function apply(d) {
    ['members', 'committees', 'complaints', 'lives'].forEach(function (k) {
      var v = Number(d[k]) || 0;
      q('[data-stat="' + k + '"]', function (el) {
        el.setAttribute('data-target', v);
        el.textContent = v.toLocaleString('en-IN');
      });
    });
    var c = d.campaigns || {};
    Object.keys(c).forEach(function (slug) {
      var goal = Number(c[slug].goal) || 0, raised = Number(c[slug].raised) || 0, donors = Number(c[slug].donors) || 0;
      var pct = goal ? Math.min(100, Math.floor(raised * 100 / goal)) : 0;
      q('[data-camp-raised="' + slug + '"]', function (el) { el.textContent = inr(raised); });
      q('[data-camp-raised-text="' + slug + '"]', function (el) { el.textContent = inr(raised) + ' raised'; });
      q('[data-camp-donors="' + slug + '"]', function (el) { el.textContent = donors.toLocaleString('en-IN'); });
      q('[data-camp-pct="' + slug + '"]', function (el) { el.textContent = pct + '%'; });
      q('[data-camp-bar="' + slug + '"]', function (el) { el.style.width = pct + '%'; });
      q('[data-camp-togo="' + slug + '"]', function (el) { el.textContent = inr(Math.max(0, goal - raised)); });
    });
  }

  if (window.fetch) {
    fetch(base + 'data/stats.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d) apply(d); })
      .catch(function () { /* opened as a local file: zeros stay */ });
  }
})();
