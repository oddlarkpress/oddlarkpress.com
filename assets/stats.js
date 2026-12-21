// Visit counter (GoatCounter): no cookies, nothing stored in the browser. Loaded only when GC_CODE is set in _build/build.sh.
// It sends as little as possible: the page, the outside site the visit came from, the screen width and the campaign tags of our own links.
(function () {
  var me = document.currentScript, code = me && me.dataset.code;
  if (!code || location.hostname.replace(/^www\./, '') !== 'oddlarkpress.com') return; // never counts local previews

  // Keep only the campaign tags; anything else after "?" (for example, whatever an email link carries) stays here
  function campaign() {
    var keep = ['utm_source', 'utm_campaign', 'campaign', 'ref', 'src', 'source'], out = [];
    new URLSearchParams(location.search).forEach(function (v, k) {
      if (keep.indexOf(k.toLowerCase()) > -1 && /^[\w .+-]{1,80}$/.test(v)) out.push(encodeURIComponent(k) + '=' + encodeURIComponent(v));
    });
    return out.length ? '?' + out.join('&') : '';
  }
  // Outside sites only, and without their "?..." part; moving around our own pages sends no address
  function cameFrom(r) {
    try { var u = new URL(r); return u.hostname.replace(/^www\./, '') === location.hostname.replace(/^www\./, '') ? '' : u.origin + u.pathname; } catch (e) { return ''; }
  }

  window.goatcounter = { no_onload: true };
  var s = document.createElement('script');
  s.async = true;
  s.setAttribute('data-goatcounter', 'https://' + code + '.goatcounter.com/count');
  s.crossOrigin = 'anonymous';
  // Fixed version with its fingerprint: the browser refuses it if the file ever changes (goatcounter.com/help/countjs-versions)
  s.integrity = 'sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ';
  s.src = 'https://gc.zgo.at/count.v5.js';
  s.onload = function () {
    var gc = window.goatcounter, all = gc.get_data;
    gc.get_data = function (vars) {
      var d = all(vars);
      if (!d.e) { d.p = location.pathname; d.r = cameFrom(document.referrer); } else d.r = ''; // the page alone, never what comes after "?"
      d.q = campaign(); d.s = screen.width;
      return d;
    };
    gc.bind_events(); // clicks on the links that carry data-goatcounter-click (the Amazon buttons)
    function count() { if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', count); gc.count(); } }
    document.addEventListener('visibilitychange', count); count();
  };
  document.head.appendChild(s);
})();
