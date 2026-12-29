document.querySelectorAll('.film').forEach(function (f) {
  var r = f.querySelector('.reel'), b = f.querySelectorAll('.nav button'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  function step(d) { var s = r.children; r.scrollBy({ left: d * (s[1].offsetLeft - s[0].offsetLeft), behavior: calm.matches ? 'auto' : 'smooth' }); }
  function ends() { b[0].disabled = r.scrollLeft < 8; b[1].disabled = r.scrollLeft > r.scrollWidth - r.clientWidth - 8; }
  b[0].onclick = function () { step(-1); }; b[1].onclick = function () { step(1); };
  r.addEventListener('scroll', ends, { passive: true }); addEventListener('resize', ends); ends();
});
