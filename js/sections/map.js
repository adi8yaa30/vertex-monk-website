/* =========================================================
   Section 5 — Base of Operations
   Dots are drawn on a <canvas> from their original SVG positions
   (assets/map/dots.json, extracted from dots.svg) so they can ripple
   outward from Guwahati cheaply.
   ========================================================= */
(() => {
  const VM = window.VM;
  const { q, qa } = VM;
  const HQ = { x: 404, y: 224 };          // Guwahati in dots.svg coordinates

  VM.map = {
    build() {
      const root = this.root = q('.map');
      q('.intel__rows', root).innerHTML = VM.data.intel.map(([k, v]) =>
        `<div class="intel__row"><dt>${k}</dt><dd data-text="${v}">${v}</dd></div>`).join('');
      q('.chips', root).innerHTML = VM.data.stats.map((s) => `
        <li class="chip">
          <span class="chip__back" aria-hidden="true"></span>
          <span class="chip__front">
            <span class="chip__num" data-value="${s.value}" data-pad="${s.pad}" data-suffix="${s.suffix}">${String(s.value).padStart(s.pad, '0')}${s.suffix}</span>
            <span class="chip__lbl">${s.label}</span>
          </span>
        </li>`).join('');
      this.reveal = { r: 9999 };
      this.canvas = q('.map__dots', root);
      this.ctx = this.canvas.getContext('2d');
      this.dots = null;
      this.startClock();
    },

    loadDots() {
      if (!this._dotsP) {
        this._dotsP = fetch('assets/map/dots.json').then((r) => r.json()).then((d) => {
          const pts = d.pts;
          const arr = [];
          for (let i = 0; i < pts.length; i += 2) {
            const x = pts[i], y = pts[i + 1];
            arr.push({ x, y, d: Math.hypot(x - HQ.x, y - HQ.y) });
          }
          this.dots = { w: d.w, h: d.h, r: d.r, list: arr, max: Math.max(...arr.map((p) => p.d)) };
          this.sizeCanvas();
          this.draw();
        }).catch(() => {});
      }
      return this._dotsP;
    },

    sizeCanvas() {
      const c = this.canvas;
      const rect = c.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.max(1, Math.round(rect.width * dpr));
      c.height = Math.max(1, Math.round(rect.height * dpr));
      this.scale = (rect.width / (this.dots ? this.dots.w : 1365)) * dpr;
    },

    draw() {
      const D = this.dots;
      if (!D) return;
      const ctx = this.ctx, s = this.scale, R = this.reveal.r, band = 70;
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      ctx.fillStyle = 'rgba(225, 28, 28, 0.8)';
      const base = D.r * s;
      ctx.beginPath();
      for (const p of D.list) {
        if (p.d > R) continue;
        const k = Math.min(1, (R - p.d) / band);          // pop in at the ripple front
        const rr = base * (k < 1 ? 0.3 + 1.1 * k - 0.4 * k * k : 1);
        ctx.moveTo(p.x * s + rr, p.y * s);
        ctx.arc(p.x * s, p.y * s, rr, 0, Math.PI * 2);
      }
      ctx.fill();
    },

    startClock() {
      const el = q('.intel__time', this.root);
      let fmt;
      try { fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }); }
      catch (e) { return; }
      const tick = () => { el.textContent = fmt.format(new Date()); el.setAttribute('datetime', new Date().toISOString()); };
      tick();
      setInterval(tick, 1000);
    },

    init(c) {
      const root = this.root;
      const cleanups = [];
      const onResize = () => { this.sizeCanvas(); this.draw(); };
      window.addEventListener('resize', onResize);
      cleanups.push(() => window.removeEventListener('resize', onResize));

      // lazy-load the dot positions shortly before the section arrives
      const loader = ScrollTrigger.create({ trigger: root, start: 'top 250%', once: true, onEnter: () => this.loadDots() });
      cleanups.push(() => loader.kill());

      const masks = qa('.route-reveal', root);
      const paths = qa('.route-path', root);
      const runners = qa('.route-runner', root);
      const rings = qa('.marker-hq__ring', root);

      if (c.reduce) {
        this.reveal.r = 9999;
        this.loadDots();
        gsap.set(runners, { opacity: 0 });
        return () => cleanups.forEach((f) => f());
      }

      masks.forEach((m) => { const L = m.getTotalLength(); gsap.set(m, { strokeDasharray: L, strokeDashoffset: L }); });
      this.reveal.r = 0;

      // travelling dots along the arcs
      const runnerLoops = paths.map((path, i) => {
        const L = path.getTotalLength();
        const o = { t: 0 };
        return gsap.to(o, {
          t: 1, duration: 2.8 + i * 0.6, ease: 'none', repeat: -1, paused: true, delay: i * 0.4,
          onUpdate: () => {
            const pt = path.getPointAtLength(o.t * L);
            runners[i].setAttribute('cx', pt.x);
            runners[i].setAttribute('cy', pt.y);
          }
        });
      });

      const tl = gsap.timeline({
        scrollTrigger: { trigger: q('.map__world', root), start: 'top 78%', toggleActions: 'play none none reverse' },
        onReverseComplete: () => { runnerLoops.forEach((t) => t.pause(0)); gsap.set(runners, { opacity: 0 }); }
      });
      tl.to(this.reveal, {
        r: () => (this.dots ? this.dots.max + 80 : 1500), duration: 1.8, ease: 'power2.out',
        onUpdate: () => this.draw()
      }, 0)
        .from(q('.marker-hq__dot', root), { y: -40, opacity: 0, duration: 0.7, ease: 'bounce.out' }, 0.05)
        .from(qa('.marker-us', root), { scale: 0, transformOrigin: '50% 50%', duration: 0.4, ease: 'back.out(3)', stagger: 0.1 }, 0.9)
        .to(masks[0], { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, 0.6)
        .to(masks[1], { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, 1.0)
        .add(() => { runnerLoops.forEach((t) => t.play(0)); gsap.to(runners, { opacity: 1, duration: 0.3 }); }, 2.1);

      // pulsing HQ rings
      gsap.fromTo(rings, { attr: { r: 8 }, opacity: 0.9 }, { attr: { r: 30 }, opacity: 0, duration: 1.8, ease: 'power1.out', repeat: -1, stagger: 0.9 });

      // intel card slides in, rows type in
      const intel = q('.intel', root);
      const dds = qa('.intel__row dd', root);
      const itl = gsap.timeline({ scrollTrigger: { trigger: intel, start: 'top 82%', toggleActions: 'play none none reverse' } });
      itl.from(intel, { x: 120, autoAlpha: 0, duration: 0.8, ease: 'power3.out' })
        .from(qa('.intel__row dt', root), { autoAlpha: 0, x: -8, duration: 0.3, stagger: 0.08 }, 0.4);
      dds.forEach((dd, i) => {
        const full = dd.dataset.text;
        const o = { n: 0 };
        dd.textContent = '';
        itl.to(o, {
          n: full.length, duration: 0.03 * full.length + 0.1, ease: 'none',
          onUpdate: () => { dd.textContent = full.slice(0, Math.round(o.n)) + (o.n < full.length ? '▌' : ''); }
        }, 0.45 + i * 0.1);
      });

      // chips + counting numbers
      qa('.chip', root).forEach((chip, i) => {
        const num = q('.chip__num', chip);
        const v = +num.dataset.value, pad = +num.dataset.pad, suf = num.dataset.suffix;
        const o = { v: 0 };
        num.textContent = '00' + suf;
        gsap.timeline({ scrollTrigger: { trigger: chip, start: 'top 92%', toggleActions: 'play none none reverse' }, delay: i * 0.12 })
          .from(chip, { y: 40, autoAlpha: 0, duration: 0.6, ease: 'power3.out' })
          .to(o, { v, duration: 1.2, ease: 'power2.out', onUpdate: () => { num.textContent = String(Math.round(o.v)).padStart(pad, '0') + suf; } }, 0.15);
      });

      gsap.fromTo(q('.map__intro', root), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.8, scrollTrigger: { trigger: root, start: 'top 75%', toggleActions: 'play none none reverse' } });

      return () => {
        cleanups.forEach((f) => f());
        runnerLoops.forEach((t) => t.kill());
        dds.forEach((dd) => { dd.textContent = dd.dataset.text; });
        this.reveal.r = 9999; this.draw();
      };
    }
  };
})();
