/* Foto dell'iPhone: col mouse si trascinano, e le frecce ai lati scorrono di una foto. */
(() => {
  for (const box of document.querySelectorAll(".carousel")) {
    const strip = box.querySelector(".strip");
    const prev = box.querySelector(".prev"), next = box.querySelector(".next");
    const photo = () => (strip.querySelector("img")?.offsetWidth || 250) + 20;
    const ends = () => {
      prev.disabled = strip.scrollLeft < 4;
      next.disabled = strip.scrollLeft > strip.scrollWidth - strip.clientWidth - 4;
    };
    prev.addEventListener("click", () => strip.scrollBy({ left: -photo(), behavior: "smooth" }));
    next.addEventListener("click", () => strip.scrollBy({ left: photo(), behavior: "smooth" }));
    strip.addEventListener("scroll", ends, { passive: true });
    addEventListener("resize", ends);
    ends();

    // Trascinamento col mouse, con l'inerzia come col dito: lasciata andare, rallenta piano piano.
    let lastX = 0, lastT = 0, velocity = 0, dragging = false, glide = 0;
    strip.addEventListener("pointerdown", e => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      cancelAnimationFrame(glide);
      dragging = true; lastX = e.clientX; lastT = e.timeStamp; velocity = 0;
      strip.setPointerCapture(e.pointerId);
      strip.classList.add("dragging");
    });
    strip.addEventListener("pointermove", e => {
      if (!dragging) return;
      const dx = e.clientX - lastX, dt = Math.max(1, e.timeStamp - lastT);
      strip.scrollLeft -= dx;
      velocity = 0.8 * (dx / dt) + 0.2 * velocity;   // pixel al millisecondo, un po' smussata
      lastX = e.clientX; lastT = e.timeStamp;
    });
    const stop = e => {
      if (!dragging) return;
      dragging = false;
      strip.classList.remove("dragging");
      if (e.timeStamp - lastT > 80) velocity = 0;      // fermo prima di lasciare: niente lancio
      let v = velocity * 16, prev = performance.now();
      const step = now => {
        const k = (now - prev) / 16; prev = now;
        strip.scrollLeft -= v * k;
        v *= Math.pow(0.94, k);
        if (Math.abs(v) > 0.3) glide = requestAnimationFrame(step);
      };
      glide = requestAnimationFrame(step);
    };
    strip.addEventListener("pointerup", stop);
    strip.addEventListener("pointercancel", stop);
  }
})();

/* Animazioni del sito: le parti compaiono mentre scorri, la finestra del Mac si raddrizza.
   Senza JavaScript, o con "Riduci movimento", tutto resta fermo e visibile. */
(() => {
  const root = document.documentElement;
  if (!root.classList.contains("anim")) return;

  // Compaiono quando entrano nello schermo (una volta sola).
  const reveal = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); reveal.unobserve(e.target); }
  }, { rootMargin: "0px 0px -12% 0px" });
  document.querySelectorAll(".feature, .grows, .phones, .pricing, .promises, .doc > *").forEach(el => reveal.observe(el));

  // Seguono lo scorrimento: --p va da 0 (entra dal basso) a 1 (arrivata a metà schermo).
  const tracked = [...document.querySelectorAll(".showcase, .hero")];
  let ticking = false;
  const update = () => {
    ticking = false;
    const h = innerHeight;
    for (const el of tracked) {
      const r = el.getBoundingClientRect();
      const p = el.classList.contains("hero")
        ? Math.min(Math.max(-r.top / r.height, 0), 1)          // la luce dell'apertura sale mentre esci
        : Math.min(Math.max((h - r.top) / (h * 0.75), 0), 1);   // la finestra si raddrizza entrando
      el.style.setProperty("--p", p.toFixed(3));
    }
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update);
  update();
})();
