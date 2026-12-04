/* =========================================================
   Section 1 — Hero
   ========================================================= */
(() => {
  const VM = window.VM;
  const { q, qa } = VM;

  VM.hero = {
    /** one-time DOM prep (runs before the loader leaves) */
    setup() {
      this.root = q('.hero');
      this.parts = qa('.hero__part', this.root);
      this.chars = this.parts.flatMap((p) => VM.splitChars(p));
      this.framePaths = qa('.hero__frame path', this.root);
      // pathLength="1" keeps the draw-on dash in path units at every viewport width
      // (a measured length breaks once the SVG is scaled up: the last edge stayed hidden)
      this.framePaths.forEach((p) => {
        p.setAttribute('pathLength', '1');
        p.style.strokeDasharray = '1 1';
        p.style.strokeDashoffset = 1;
      });
    },

    /** intro timeline, created paused so the start state applies under the loader */
    intro() {
      const r = this.root;
      const [main, ...ticks] = this.framePaths;
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
      tl.to(main, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' }, 0)
        .to(ticks, { strokeDashoffset: 0, duration: 0.25, stagger: 0.008, ease: 'none' }, 0.55)
        .fromTo([q('.hero__logo', r), q('.hero__nav', r)], { autoAlpha: 0, y: -12, x: 0, xPercent: -50 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08 }, 0.15)
        .fromTo(q('.hero__smear', r), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power3.inOut' }, 0.25)
        .fromTo(this.chars, { yPercent: 118 }, { yPercent: 0, duration: 0.95, ease: 'power4.out', stagger: 0.045 }, 0.55)
        .fromTo(q('.hero__ninja img', r), { y: 60, autoAlpha: 0, scale: 1.05, transformOrigin: '50% 30%' }, { y: 0, autoAlpha: 1, scale: 1, duration: 1.2 }, 0.7)
        .fromTo(qa('.hero__line', r), { yPercent: 110 }, { yPercent: 0, duration: 0.8, stagger: 0.1, ease: 'power4.out' }, 0.95)
        .fromTo(qa('.svc', r), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.07 }, 1.15)
        .fromTo([q('.hero__projects', r), q('.hero__about', r)], { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.1 }, 1.25);
      return tl;
    },

    /** section behaviour; returns a cleanup for gsap.matchMedia */
    init(c) {
      const r = this.root;
      const cleanups = [];
      const u = () => window.innerWidth / 1440;

      VM.decorateBBox(q('.hero__about', r));
      cleanups.push(this.slider(!c.reduce));
      if (c.reduce) return () => cleanups.forEach((f) => f && f());

      // idle breathing (±4px, 4s loop)
      gsap.fromTo(q('.hero__ninja-breathe', r), { y: 4 }, { y: -4, duration: 2, ease: 'sine.inOut', yoyo: true, repeat: -1 });

      if (c.desktop) {
        // mouse parallax: ninja / word / smear at different depths
        const set = [
          [q('.hero__ninja-par', r), 12],
          [q('.hero__word', r), 6],
          [q('.hero__smear img', r), 3]
        ].map(([el, amt]) => ({
          amt,
          x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3.out' }),
          y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3.out' })
        }));
        const onMove = (e) => {
          if (window.scrollY > window.innerHeight * 1.2) return;
          const nx = (e.clientX / window.innerWidth) * 2 - 1;
          const ny = (e.clientY / window.innerHeight) * 2 - 1;
          set.forEach((s) => { s.x(nx * s.amt); s.y(ny * s.amt); });
        };
        window.addEventListener('mousemove', onMove, { passive: true });
        cleanups.push(() => window.removeEventListener('mousemove', onMove));

        // scroll out: the word splits, smear swells, ninja lifts away (hand-over to the diver)
        gsap.timeline({
          scrollTrigger: { trigger: r, start: 'top top', end: 'bottom top', scrub: true }
        })
          .to(q('.hero__part--a', r), { xPercent: -42, ease: 'none' }, 0)
          .to(q('.hero__part--b', r), { xPercent: 62, ease: 'none' }, 0)
          .to(q('.hero__smear', r), { scale: 1.12, ease: 'none' }, 0)
          .to(q('.hero__ninja', r), { y: () => -260 * u(), ease: 'power1.in' }, 0)
          .to(q('.hero__ninja', r), { autoAlpha: 0, ease: 'power2.in', duration: 0.6 }, 0.4)
          .to([q('.hero__headline', r), q('.hero__services', r)], { y: () => -80 * u(), ease: 'none' }, 0);
      }

      return () => cleanups.forEach((f) => f && f());
    },

    /** "Our projects" slider — auto-advances every 4s, dash fills over the 4s */
    slider(auto) {
      const r = this.root;
      const slides = qa('.slider__slide', r);
      const dashes = qa('.dash', r);
      const fills = dashes.map((d) => d.querySelector('span'));
      let i = 0, fillTween = null;

      const go = (n, animate = true) => {
        const prev = slides[i];
        i = (n + slides.length) % slides.length;
        const next = slides[i];
        dashes.forEach((d, k) => { d.classList.toggle('is-active', k === i); d.setAttribute('aria-selected', k === i); });
        gsap.set(fills, { scaleX: 0 });
        if (prev !== next) {
          prev.classList.remove('is-active');
          next.classList.add('is-active');
          if (animate) {
            gsap.fromTo(next, { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: 0.9, ease: 'power3.out' });
            gsap.to(prev, { autoAlpha: 0, duration: 0.6 });
          } else {
            gsap.set(next, { autoAlpha: 1, scale: 1 });
            gsap.set(prev, { autoAlpha: 0 });
          }
        }
        if (fillTween) fillTween.kill();
        if (auto) {
          fillTween = gsap.fromTo(fills[i], { scaleX: 0 }, { scaleX: 1, duration: 4, ease: 'none', onComplete: () => go(i + 1) });
        } else {
          gsap.set(fills[i], { scaleX: 1 });
        }
      };
      const clicks = dashes.map((d, k) => { const f = () => go(k); d.addEventListener('click', f); return f; });
      go(0, false);

      // pause while the hero is off screen
      const st = auto ? ScrollTrigger.create({
        trigger: r, start: 'top bottom', end: 'bottom top',
        onToggle: (self) => fillTween && (self.isActive ? fillTween.resume() : fillTween.pause())
      }) : null;

      return () => {
        if (fillTween) fillTween.kill();
        if (st) st.kill();
        dashes.forEach((d, k) => d.removeEventListener('click', clicks[k]));
      };
    }
  };
})();
