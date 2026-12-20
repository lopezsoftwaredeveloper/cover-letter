(function () {
  var root = document.documentElement;
  var hero = document.querySelector(".hero__inner");
  root.classList.add("js");
  if (!hero) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    hero.classList.add("is-ready");
    return;
  }

  requestAnimationFrame(function () {
    hero.classList.add("is-ready");
  });
})();
