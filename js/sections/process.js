/* =========================================================
   Section 3 — Process
   Vertical in → pinned horizontal run through four stages → vertical out.
   Stage data lives in data.js (VM.data.stages).
   ========================================================= */
(() => {
  const VM = window.VM;
  const { q, qa, clamp } = VM;

  const N = () => VM.data.stages.length;
  const stageAt = (k) => k / (N() - 1);                    // progress where stage k is fully shown

  VM.process = {
    build() {
      const S = VM.data.stages;
      const root = this.root = q('.process');

      // build log (bar + list)
      const ol = q('.log', root);
      const wrap = document.createElement('div');
      wrap.className = 'log';
      wrap.innerHTML = '<span class="log__bar" aria-hidden="true"></span>';
      ol.className = 'log__list';
      ol.innerHTML = S.map((s, i) => `
        <li class="log__item${i === 0 ? ' is-active' : ''}">
          <span>${s.num}</span><span aria-hidden="true">//</span><span>${s.word}</span>
          <svg class="log__tick" aria-hidden="true"><use href="#i-tick"/></svg>
        </li>`).join('');
      ol.replaceWith(wrap);
      wrap.appendChild(ol);

      q('.process__track', root).innerHTML = S.map((s) => `<div class="process__word"><span>${s.word}</span></div>`).join('');
      q('.process__chars', root).innerHTML = S.map((s, i) =>
        `<div class="process__char">${VM.img(s.img, i === 0 ? 'The character at stage ' + s.num + ', ' + s.label : '', '(max-width: 899px) 60vw, 22vw', i === 0 ? '' : 'loading="lazy"')}</div>`).join('');
      q('.strip__track', root).innerHTML = S.map((s, i) => `
        <div class="strip-card${i === 0 ? ' is-active' : ' is-locked'}">
          <div class="strip-card__thumb"><img src="${s.img}-thumb.webp" alt="" loading="lazy"><svg class="strip-card__lock"><use href="#i-lock"/></svg></div>
          <div class="strip-card__label"><span>${s.num}</span><span>${s.label}</span></div>
        </div>`).join('');

      // vertical fallback (mobile / reduced motion)
      q('.process__stack', root).innerHTML = `<div class="pstack">${S.map((s) => `
        <article class="pstack__item">
          <span class="pstack__num">${s.num} / ${String(S.length).padStart(2, '0')} — BUILD LOG</span>
          <h3 class="pstack__word">${s.word}</h3>
          <div class="pstack__img">${VM.img(s.img, 'The character at stage ' + s.num + ', ' + s.label, '260px', 'loading="lazy"')}</div>
          <p class="pstack__desc">${s.desc}</p>
          <div class="stats">
            <div class="stats__head"><span class="stats__title">${s.word}</span><span class="stats__code">${s.code}</span></div>
            <dl class="stats__rows">
              <div class="stats__row"><dt>TOOL</dt><dd>${s.tool}</dd></div>
              <div class="stats__row"><dt>OUTPUT</dt><dd>${s.output}</dd></div>
              <div class="stats__row"><dt>EST. TIME</dt><dd>${s.time}</dd></div>
            </dl>
            <div class="stats__bars">
              ${[['FORM', s.form, ''], ['DETAIL', s.detail, ''], ['GAME-READY', s.ready, ' bar--red']].map(([l, v, m]) => `
              <div class="bar${m}"><div class="bar__lbl"><span>${l}</span><span>${v}%</span></div><div class="bar__track"><span class="bar__fill" style="--w:${v / 100}"></span></div></div>`).join('')}
            </div>
          </div>
        </article>`).join('')}</div>`;

      this.el = {
        tag: q('.process__tag-text', root),
        counter: q('.process__counter-cur', root),
        bar: q('.log__bar', root),
        items: qa('.log__item', root),
        desc: q('.process__desc', root),
        track: q('.process__track', root),
        chars: qa('.process__char', root),
        scan: q('.process__scan', root),
        stripTrack: q('.strip__track', root),
        cards: qa('.strip-card', root),
        progress: q('.process__progress span', root),
        grid: q('.process__grid', root),
        statsTitle: q('.stats .stats__title', root),
        statsCode: q('.stats .stats__code', root),
        dd: Object.fromEntries(qa('.stats [data-k]', root).map((e) => [e.dataset.k, e])),
        fills: Object.fromEntries(qa('.stats [data-bar]', root).map((e) => [e.dataset.bar, e])),
        dot: q('.stats__dot', root)
      };
      this.current = -1;
      this.setStage(0, true);
    },

    /** snapped (non-scrubbed) per-stage updates */
    setStage(i, instant = false) {
      if (i === this.current) return;
      const prevI = this.current;
      this.current = i;
      const s = VM.data.stages[i];
      const e = this.el;
      const d = instant ? 0 : 1;
      const last = i === N() - 1;

      // top-left tag + counter
      if (instant) e.tag.textContent = s.word;
      else {
        const dir = i > prevI ? 1 : -1;
        gsap.timeline()
          .to(e.tag, { yPercent: -110 * dir, duration: 0.18, ease: 'power2.in' })
          .add(() => { e.tag.textContent = s.word; })
          .fromTo(e.tag, { yPercent: 110 * dir }, { yPercent: 0, duration: 0.3, ease: 'power3.out' });
      }
      e.counter.textContent = s.num;

      // build log
      e.items.forEach((it, k) => {
        it.classList.toggle('is-active', k === i);
        it.classList.toggle('is-done', k < i);
      });
      gsap.to(e.bar, { y: e.items[i].offsetTop, duration: 0.5 * d, ease: 'power3.inOut' });
      gsap.to(qa('.log__tick', q('.log', this.root)), { scale: (k) => (k < i ? 1 : 0), duration: 0.35 * d, ease: 'back.out(2)' });
      if (instant) e.desc.textContent = s.desc;
      else gsap.timeline().to(e.desc, { autoAlpha: 0, y: -6, duration: 0.15 }).add(() => { e.desc.textContent = s.desc; }).to(e.desc, { autoAlpha: 1, y: 0, duration: 0.3 });

      // stats card
      if (instant) { e.statsTitle.textContent = s.word; e.statsCode.textContent = s.code; }
      else { VM.scramble(e.statsTitle, s.word, 0.3); VM.scramble(e.statsCode, s.code, 0.3); }
      ['tool', 'output', 'time'].forEach((k) => {
        if (instant) e.dd[k].textContent = s[k];
        else VM.scramble(e.dd[k], s[k], 0.28);
      });
      [['form', s.form], ['detail', s.detail], ['ready', s.ready]].forEach(([k, v]) => {
        gsap.to(e.fills[k], { scaleX: v / 100, duration: 0.7 * d, ease: 'power3.out' });
        const lbl = e.dd[k];
        const o = { v: parseInt(lbl.textContent, 10) || 0 };
        gsap.to(o, { v, duration: 0.6 * d, ease: 'power2.out', onUpdate: () => { lbl.textContent = Math.round(o.v) + '%'; } });
      });
      e.dd.status.textContent = last ? 'COMPLETE - STAGE ' + s.num : 'IN PROGRESS - STAGE ' + s.num;
      e.dot.classList.toggle('is-live', !last && i > 0);
      e.dot.classList.toggle('is-done', last);

      // strip cards
      e.cards.forEach((c, k) => {
        c.classList.toggle('is-active', k === i);
        c.classList.toggle('is-done', k < i);
        c.classList.toggle('is-locked', k > i);
      });
    },

    /** scrubbed render for progress p ∈ [0,1] */
    render(p) {
      const e = this.el;
      const n = N();
      const vw = window.innerWidth;
      const u = Math.min(vw / 1440, window.innerHeight / 1028);
      const f = clamp(p) * (n - 1);   // continuous stage position 0..3

      // giant words move a full viewport per stage (faster than the strip)
      gsap.set(e.track, { x: -f * vw });
      // grid drifts a little for depth
      e.grid.style.backgroundPositionX = `calc(50% + ${(14 - f * 120) * u}px)`;

      // bottom strip keeps the active card centred; neighbours shrink
      const pitch = (133 + 36) * u;
      gsap.set(e.stripTrack, { x: -f * pitch });
      e.cards.forEach((c, k) => {
        const dist = Math.min(1, Math.abs(k - f));
        gsap.set(c, { scale: 1 - 0.24 * dist, opacity: 1 - 0.35 * dist });
      });

      // character: each new stage wipes in top→bottom behind a red scan line
      let scanT = -1;
      for (let k = 1; k < n; k++) {
        const local = (f - (k - 1));                     // 0..1 across the segment
        const t = clamp((local - 0.25) / 0.5);
        e.chars[k].style.clipPath = `inset(0 0 ${(1 - t) * 100}% 0)`;
        e.chars[k - 1].style.opacity = 1 - clamp((t - 0.9) / 0.1);
        if (t > 0 && t < 1) scanT = t;
      }
      e.chars[n - 1].style.opacity = 1;
      if (scanT >= 0) gsap.set(e.scan, { opacity: 1, top: (scanT * 100) + '%' });
      else gsap.set(e.scan, { opacity: 0 });

      // progress line
      gsap.set(e.progress, { scaleX: p });

      // snapped content
      const idx = Math.round(f);
      this.setStage(idx);
    },

    init(c) {
      if (c.reduce || c.mobile) return;
      const root = this.root;
      const state = { p: 0 };

      gsap.to(q('.pedestal__ring', root), { strokeDashoffset: -150, duration: 8, ease: 'none', repeat: -1 });

      const snaps = VM.data.stages.map((_, k) => stageAt(k));
      const tween = gsap.to(state, {
        p: 1,
        ease: 'none',
        onUpdate: () => this.render(state.p),
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: () => '+=' + window.innerHeight * 4,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          // ScrollTrigger's own snap fights Lenis, so Lenis does the snapping (below) when present
          snap: VM.lenis ? false : { snapTo: snaps, duration: { min: 0.2, max: 0.6 }, delay: 0.1, ease: 'power2.inOut' }
        }
      });

      // settle on the nearest stage once scrolling stops
      let snapTimer = null;
      const st = tween.scrollTrigger;
      const doSnap = () => {
        if (!st.isActive || !VM.lenis) return;
        const p = st.progress;
        const target = snaps.reduce((a, b) => (Math.abs(b - p) < Math.abs(a - p) ? b : a));
        if (Math.abs(target - p) < 0.003) return;
        VM.lenis.scrollTo(st.start + target * (st.end - st.start), { duration: 0.7, easing: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2) });
      };
      const onLenis = () => { clearTimeout(snapTimer); snapTimer = setTimeout(doSnap, 160); };
      if (VM.lenis) VM.lenis.on('scroll', onLenis);

      // the compact nav would cover the console tab while pinned
      const navHide = ScrollTrigger.create({
        trigger: root, start: 'top 60', end: () => '+=' + (window.innerHeight * 4 + 20),
        onToggle: (self) => gsap.to('.topnav', { autoAlpha: self.isActive ? 0 : 1, duration: 0.3 })
      });
      this.render(0);
      const onResize = () => this.render(state.p);
      window.addEventListener('resize', onResize);
      return () => {
        clearTimeout(snapTimer);
        if (VM.lenis) VM.lenis.off('scroll', onLenis);
        navHide.kill();
        gsap.set('.topnav', { autoAlpha: 1 });
        window.removeEventListener('resize', onResize);
        tween.scrollTrigger && tween.scrollTrigger.kill();
        tween.kill();
      };
    }
  };
})();
