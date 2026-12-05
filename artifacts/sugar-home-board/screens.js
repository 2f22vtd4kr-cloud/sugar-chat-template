(() => {
  const counters = Array.from(document.querySelectorAll("[data-count-to]"));
  if (!counters.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const DURATION_MS = 1950;

  const countUp = (el) => {
    const target = Number(el.dataset.countTo);
    const start = performance.now();
    el.textContent = "0";
    const tick = (now) => {
      const t = Math.min(1, (now - start) / DURATION_MS);
      el.textContent = Math.round(target * easeInOutCubic(t)).toLocaleString("en-US");
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      io.unobserve(entry.target);
      countUp(entry.target);
    });
  }, { threshold: 0.6 });

  counters.forEach((el) => io.observe(el));
})();
