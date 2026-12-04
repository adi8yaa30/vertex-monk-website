/* =========================================================
   VERTEXMONK — main: Lenis + GSAP setup, loader, nav, cursor
   ========================================================= */
(() => {
  const VM = window.VM;
  const { q, qa } = VM;
  const html = document.documentElement;

  if (!window.gsap || !window.ScrollTrigger) {
    // CDN failed: show the static page rather than a stuck loader.
    html.classList.remove('js');
    return;
  }
  gsap.registerPlugin(ScrollTrigger, Flip, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const reduce = VM.matches('reduce');
  html.classList.add('is-loading');

  /* ---------- one-time DOM building ---------- */
  VM.buildTornEdges();
  VM.hero.setup();
  VM.process.build();
  VM.portfolio.build();
  VM.map.build();
  VM.contact.build();
  qa('.bbox').forEach((b) => VM.decorateBBox(b));

  /* ---------- Lenis smooth scroll ---------- */
  if (!reduce && window.Lenis) {
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    VM.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }

  VM.scrollTo = (hash) => {
    const el = hash === '#home' ? 0 : q(hash);
    if (el === null) return;
    if (VM.lenis) VM.lenis.scrollTo(el, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else if (el === 0) window.scrollTo(0, 0);
    else el.scrollIntoView();
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-scroll]');
    if (!a) return;
    const hash = a.getAttribute('href');
    if (!hash || hash[0] !== '#') return;
    e.preventDefault();
    VM.scrollTo(hash);
    history.replaceState(null, '', hash);
  });

  /* ---------- section animations (responsive + reduced-motion aware) ---------- */
  const mm = gsap.matchMedia();
  mm.add({
    desktop: '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
    mobile: '(max-width: 899px) and (prefers-reduced-motion: no-preference)',
    reduce: '(prefers-reduced-motion: reduce)'
  }, (ctx) => {
    const c = ctx.conditions;
    const cleanups = ['hero', 'drop', 'process', 'portfolio', 'map', 'contact']
      .map((k) => VM[k].init(c))
      .filter((f) => typeof f === 'function');

    if (!c.reduce) {
      qa('[data-reveal="lines"]').forEach((el) => VM.reveal.lines(el));
      qa('[data-reveal="words"]').forEach((el) => VM.reveal.words(el));
      qa('[data-reveal="box"]').forEach((el) => VM.reveal.box(el));
    }

    // compact nav after the hero
    const nav = q('.topnav');
    gsap.set(nav, { x: 0, y: 0, xPercent: -50, yPercent: -160 });
    const d = c.reduce ? 0 : 1;
    ScrollTrigger.create({
      trigger: '.hero', start: 'bottom 70%',
      onEnter: () => gsap.to(nav, { yPercent: 0, duration: 0.6 * d, ease: 'power3.out' }),
      onLeaveBack: () => gsap.to(nav, { yPercent: -160, duration: 0.4 * d, ease: 'power2.in' })
    });
    return () => cleanups.forEach((f) => f());
  });

  /* ---------- custom cursor: red arrow, tip = hotspot ---------- */
  if (!reduce && VM.matches('finePointer')) {
    html.classList.add('has-cursor');
    const cur = q('.cursor');
    const arrow = q('.cursor__arrow', cur);
    const label = q('.cursor__label', cur);
    const qx = gsap.quickTo(cur, 'x', { duration: 0.06, ease: 'power2.out' });
    const qy = gsap.quickTo(cur, 'y', { duration: 0.06, ease: 'power2.out' });
    gsap.set(cur, { opacity: 0 });
    gsap.set(label, { scale: 0 });
    let hovering;
    window.addEventListener('mousemove', (e) => {
      qx(e.clientX); qy(e.clientY);
      gsap.to(cur, { opacity: 1, duration: 0.2, overwrite: 'auto' });
    }, { passive: true });
    document.addEventListener('mouseleave', () => gsap.to(cur, { opacity: 0, duration: 0.2 }));
    window.addEventListener('mousedown', () => gsap.fromTo(arrow, { x: 0 }, { x: 5, duration: 0.1, yoyo: true, repeat: 1, ease: 'power2.out' }));
    document.addEventListener('mouseover', (e) => {
      // a red arrow would vanish on the red sections: switch to white there
      const onRed = e.target.closest('.drop, .portfolio, .contact') && !e.target.closest('.form-card, .pf-row, .topnav, .pf-detail__close');
      cur.classList.toggle('is-on-red', !!onRed);
      const t = e.target.closest('[data-cursor], a, button, input, textarea, label');
      if (t === hovering) return;
      hovering = t;
      const txt = t ? t.dataset.cursor || '' : '';
      if (txt) label.textContent = txt;
      gsap.to(arrow, { scale: t ? 1.35 : 1, rotation: t ? -14 : 0, duration: 0.3, ease: 'back.out(2.5)', overwrite: 'auto' });
      gsap.to(label, { scale: txt ? 1 : 0, duration: txt ? 0.3 : 0.2, ease: txt ? 'back.out(2)' : 'power2.in', overwrite: 'auto' });
    });
  }

  /* ---------- loader: the character builds stage by stage → shutters → hero intro ---------- */
  const intro = VM.hero.intro();
  const loader = q('.loader');
  const count = q('.loader__count', loader);
  const bar = q('.loader__bar span', loader);
  const figImgs = qa('.loader__figure img', loader);
  const scan = q('.loader__scan', loader);
  const steps = qa('.loader__steps li', loader);

  const timeout = (ms) => new Promise((r) => setTimeout(r, ms));
  const heroImg = q('.hero__ninja img');
  const ready = Promise.race([
    Promise.all([
      document.fonts ? document.fonts.ready : Promise.resolve(),
      heroImg.decode ? heroImg.decode().catch(() => {}) : Promise.resolve()
    ]),
    timeout(4000)
  ]);

  const finish = () => {
    html.classList.remove('is-loading');
    if (VM.lenis) VM.lenis.start();
    ScrollTrigger.refresh();
  };

  if (reduce) {
    loader.remove();
    intro.progress(1);
    finish();
  } else {
    const o = { v: 0 };
    let lastStep = -1;
    const render = () => {
      const v = o.v;
      count.textContent = String(Math.round(v)).padStart(3, '0');
      bar.style.transform = `scaleX(${v / 100})`;
      // stages 02–04 wipe in top→bottom under a scan line, like the process section
      let scanT = -1, step = 0;
      for (let k = 1; k < figImgs.length; k++) {
        const t = VM.clamp((v - (k * 25 - 6)) / 20);
        figImgs[k].style.clipPath = `inset(0 0 ${(1 - t) * 100}% 0)`;
        if (t > 0 && t < 1) scanT = t;
        if (t >= 0.5) step = k;
      }
      scan.style.opacity = scanT >= 0 ? 1 : 0;
      if (scanT >= 0) scan.style.top = (scanT * 100) + '%';
      if (step !== lastStep) {
        lastStep = step;
        steps.forEach((li, k) => { li.classList.toggle('is-active', k === step); li.classList.toggle('is-done', k < step); });
      }
    };
    gsap.timeline()
      .from(figImgs[0], { autoAlpha: 0, y: 30, duration: 0.6, ease: 'power3.out' }, 0)
      .to(q('.loader__pedestal', loader), { scaleX: 1, duration: 0.7, ease: 'power3.out' }, 0.1)
      .from([q('.loader__top', loader), q('.loader__steps', loader), q('.loader__bottom', loader)], { autoAlpha: 0, y: 12, duration: 0.5, stagger: 0.08 }, 0.1);
    const climb = gsap.to(o, { v: 86, duration: 1.8, ease: 'power1.inOut', onUpdate: render });

    Promise.all([ready, climb.then()]).then(() => {
      const shutters = qa('.loader__shutters span', loader);
      gsap.timeline()
        .to(o, { v: 100, duration: 0.5, ease: 'power1.out', onUpdate: render })
        .to(shutters, { scaleY: 1, duration: 0.45, ease: 'power3.in', stagger: 0.05 }, '+=0.2')
        .set(q('.loader__panel', loader), { autoAlpha: 0 })
        .to(shutters, { scaleY: 0, transformOrigin: '50% 0%', duration: 0.6, ease: 'power3.out', stagger: 0.05 })
        .add(() => intro.play(), '<0.1')
        .add(() => { loader.remove(); finish(); });
    });
  }

  // re-measure once fonts and late images settle
  window.addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
