/* =========================================================
   Section 2 — The Drop
   The diving ninja lives in a fixed layer (.diver) and is positioned
   from the section's scroll progress, so he stays near the centre of
   the screen while the red section scrolls past, then falls out the
   bottom into the process section.
   ========================================================= */
(() => {
  const VM = window.VM;
  const { q, qa, clamp } = VM;
  const easeOut = gsap.parseEase('power2.out');
  const easeIn = gsap.parseEase('power2.in');

  VM.drop = {
    init(c) {
      const section = q('.drop');
      const cleanups = [];
      if (c.reduce) return;

      /* ---------- birds: parallax, bob, flap ---------- */
      const u = () => window.innerWidth / 1440;
      qa('.drop__bird', section).forEach((bird, i) => {
        const st = { trigger: bird, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true };
        if (c.desktop) {
          gsap.fromTo(bird, { y: () => -110 * u() }, { y: () => 110 * u(), ease: 'none', scrollTrigger: st });
          if (i === 1) gsap.fromTo(bird, { x: () => -120 * u() }, { x: () => 150 * u(), ease: 'none', scrollTrigger: { ...st } });
          else gsap.fromTo(bird, { x: () => 30 * u() }, { x: () => -50 * u(), ease: 'none', scrollTrigger: { ...st } });
        }
        gsap.fromTo(q('.bob', bird), { y: -9 }, { y: 9, duration: 1.7 + i * 0.5, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        gsap.to(q('.flap', bird), { scaleY: 0.85, duration: 0.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      });

      if (!c.desktop) return;

      /* ---------- the falling ninja ---------- */
      const diver = q('.diver');
      const ninja = q('.diver__ninja', diver);
      const canvas = q('.diver__fx', diver);
      const ctx = canvas.getContext('2d');
      gsap.set(ninja, { yPercent: -50 });
      const setX = gsap.quickSetter(ninja, 'x', 'px');
      const setY = gsap.quickSetter(ninja, 'y', 'px');
      const setR = gsap.quickSetter(ninja, 'rotation', 'deg');
      const setS = gsap.quickSetter(ninja, 'scale');
      const setO = gsap.quickSetter(ninja, 'opacity');

      let progress = 0, intensity = 0, active = false;
      let W = 0, H = 0, dpr = 1;

      const place = () => {
        const V = window.innerHeight;
        const Hs = section.offsetHeight;
        const p = progress;
        const pA = V / (Hs + V);                 // section top reaches viewport top
        const pB = Math.max(pA, Hs / (Hs + V));  // section bottom reaches viewport bottom
        const p0 = pA * 0.28;                    // ninja starts entering
        let y, o = 1;
        if (p < p0) { y = -V; o = 0; }
        else if (p < pA) {
          const t = (p - p0) / (pA - p0);
          y = gsap.utils.interpolate(-0.9 * V, 0, easeOut(t));
          o = clamp(t * 3);
        } else if (p < pB) {
          y = 0.07 * V * ((p - pA) / (pB - pA));
        } else {
          const t = (p - pB) / (1 - pB);
          y = 0.07 * V + 1.05 * V * easeIn(t);
        }
        const k = window.innerWidth / 1440;
        setY(y);
        setX(30 * k * Math.sin(p * Math.PI * 3));
        setR(4 * Math.sin(p * Math.PI * 4 + 0.6));
        setS(0.92 + 0.22 * p);
        setO(o);
        // only show the diver (and his speed lines) over the red section, never over the hero
        const top = section.getBoundingClientRect().top;
        diver.style.clipPath = top > 0 ? `inset(${top}px 0 0 0)` : '';
        // speed-line intensity peaks while he's held in frame
        intensity = p < p0 ? 0 : p < pA ? clamp((p - p0) / (pA - p0)) : p < pB ? 1 : 1 - clamp((p - pB) / (1 - pB)) * 0.6;
      };

      /* speed lines + wind specks (canvas) */
      const rnd = (a, b) => a + Math.random() * (b - a);
      const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
      const streaks = [];
      const specks = [];
      const spawnStreak = (s, initial) => {
        const near = Math.random() < 0.6;
        s.x = near ? W / 2 + gauss() * W * 0.16 : rnd(0, W);
        s.len = near ? rnd(80, 260) : rnd(40, 150);
        s.y = initial ? rnd(0, H) : H + rnd(0, H * 0.4);
        s.speed = rnd(900, 1900);
        s.a = near ? rnd(0.18, 0.3) : rnd(0.1, 0.2);
        s.w = Math.random() < 0.2 ? 2 : 1;
        return s;
      };
      const spawnSpeck = (s, initial) => {
        s.x = W / 2 + gauss() * W * 0.22;
        s.y = initial ? rnd(0, H) : H + rnd(10, 120);
        s.vy = rnd(500, 1100);
        s.vx = rnd(-40, 40);
        s.size = rnd(2, 6);
        s.rot = rnd(0, Math.PI);
        s.vr = rnd(-6, 6);
        s.col = Math.random() < 0.55 ? 'rgba(110, 10, 10, 0.75)' : 'rgba(10, 10, 10, 0.7)';
        return s;
      };
      const resize = () => {
        dpr = Math.min(2, window.devicePixelRatio || 1);
        W = window.innerWidth; H = window.innerHeight;
        canvas.width = W * dpr; canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        streaks.length = 0; specks.length = 0;
        for (let i = 0; i < 70; i++) streaks.push(spawnStreak({}, true));
        for (let i = 0; i < 22; i++) specks.push(spawnSpeck({}, true));
      };
      resize();

      const tick = (time, dtMs) => {
        const dt = Math.min(0.05, dtMs / 1000);
        const vel = Math.abs((VM.lenis && VM.lenis.velocity) || 0);
        const boost = 1 + Math.min(3, vel / 12);
        ctx.clearRect(0, 0, W, H);
        if (intensity <= 0.01) return;
        ctx.fillStyle = '#fff';
        streaks.forEach((s) => {
          s.y -= s.speed * boost * dt;
          if (s.y + s.len < 0) spawnStreak(s, false);
          ctx.globalAlpha = s.a * intensity;
          ctx.fillRect(s.x, s.y, s.w, s.len);
        });
        specks.forEach((s) => {
          s.y -= s.vy * boost * dt;
          s.x += s.vx * dt;
          s.rot += s.vr * dt;
          if (s.y < -20) spawnSpeck(s, false);
          ctx.globalAlpha = intensity;
          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.rotate(s.rot);
          ctx.fillStyle = s.col;
          ctx.fillRect(-s.size / 2, -s.size / 4, s.size, s.size / 2);
          ctx.restore();
        });
        ctx.globalAlpha = 1;
      };

      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => { progress = self.progress; place(); },
        onRefresh: (self) => { progress = self.progress; resize(); place(); },
        onToggle: (self) => {
          active = self.isActive;
          diver.style.visibility = active ? 'visible' : 'hidden';
          if (active) gsap.ticker.add(tick); else { gsap.ticker.remove(tick); ctx.clearRect(0, 0, W, H); }
        }
      });
      place();

      cleanups.push(() => {
        st.kill();
        gsap.ticker.remove(tick);
        diver.style.visibility = 'hidden';
        diver.style.clipPath = '';
      });
      return () => cleanups.forEach((f) => f());
    }
  };
})();
