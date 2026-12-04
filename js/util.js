/* =========================================================
   VERTEXMONK — small shared helpers
   ========================================================= */
(() => {
  const VM = window.VM;

  VM.q = (sel, root = document) => root.querySelector(sel);
  VM.qa = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  VM.clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  VM.mq = {
    reduce: '(prefers-reduced-motion: reduce)',
    mobile: '(max-width: 899px)',
    finePointer: '(hover: hover) and (pointer: fine)'
  };
  VM.matches = (key) => window.matchMedia(VM.mq[key]).matches;

  /** <img> markup for a base path that has @1x / @2x webp variants */
  VM.img = (base, alt = '', sizes = '400px', extra = '') =>
    `<img src="${base}@1x.webp" srcset="${base}@1x.webp 1x, ${base}@2x.webp 2x" alt="${alt}" sizes="${sizes}" ${extra}>`;

  /** deterministic random (for torn edges) */
  VM.seeded = (seed) => () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  /** wrap every character in <span class="ch"> (keeps spaces) */
  VM.splitChars = (el) => {
    const text = el.textContent;
    el.textContent = '';
    return Array.from(text).map((c) => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c === ' ' ? ' ' : c;
      el.appendChild(s);
      return s;
    });
  };

  /** text scramble: random glyphs settle into `to` over `dur` seconds */
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#%&*<>';
  VM.scramble = (el, to, dur = 0.3) => {
    if (el._scr) el._scr.kill();
    const from = el.textContent;
    const len = Math.max(from.length, to.length);
    const o = { p: 0 };
    el._scr = gsap.to(o, {
      p: 1, duration: dur, ease: 'none',
      onUpdate() {
        let out = '';
        for (let i = 0; i < len; i++) {
          const settle = (i / len) * 0.7 + 0.3;
          if (o.p >= settle) out += to[i] || '';
          else out += Math.random() < 0.15 ? (from[i] || '') : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        el.textContent = out;
      },
      onComplete() { el.textContent = to; }
    });
    return el._scr;
  };

  /** bracket box: inject animated border lines + L corners */
  VM.decorateBBox = (el) => {
    if (el._bb) return el._bb;
    const make = (cls) => { const s = document.createElement('span'); s.className = cls; s.setAttribute('aria-hidden', 'true'); el.appendChild(s); return s; };
    const lines = ['t', 'r', 'b', 'l'].map((k) => make(`bbox__line bbox__line--${k}`));
    const corners = ['tl', 'tr', 'bl', 'br'].map((k) => make(`bbox__c bbox__c--${k}`));
    el._bb = { lines, corners };
    return el._bb;
  };

  /** torn paper edges: jagged SVG polygon in the colour of the section below */
  VM.buildTornEdges = () => {
    VM.qa('.torn').forEach((el, idx) => {
      const rnd = VM.seeded(97 + idx * 31);
      const W = 1440, H = 26, n = 120;
      let pts = `0,${H} `;
      for (let i = 0; i <= n; i++) {
        const x = (i / n) * W + (rnd() - 0.5) * 6;
        const big = rnd() < 0.12 ? rnd() * 12 : 0;
        const y = 9 + rnd() * 9 - big;
        pts += `${x.toFixed(1)},${y.toFixed(1)} `;
      }
      pts += `${W},${H}`;
      el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><polygon points="${pts}" fill="${el.dataset.color}"/></svg>`;
    });
  };

  /* ---------------------------------------------------------
     Scroll reveals (used by several sections)
     --------------------------------------------------------- */
  VM.reveal = {
    /** heading: lines slide up from a mask */
    lines(el) {
      return SplitText.create(el, {
        type: 'lines', mask: 'lines', autoSplit: true, linesClass: 'ln',
        onSplit(self) {
          return gsap.from(self.lines, {
            yPercent: 105, duration: 0.9, ease: 'power4.out', stagger: 0.08,
            scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' }
          });
        }
      });
    },
    /** quote: word by word */
    words(el) {
      return SplitText.create(el, {
        type: 'words', mask: 'words', autoSplit: true,
        onSplit(self) {
          return gsap.from(self.words, {
            yPercent: 110, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.045,
            scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' }
          });
        }
      });
    },
    /** bracket box: corners + border draw, then paragraph lines fade up */
    box(el) {
      const { lines, corners } = VM.decorateBBox(el);
      const p = el.querySelector('p');
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' }
      });
      tl.from(corners, { scale: 0, opacity: 0, duration: 0.35, ease: 'back.out(3)', stagger: 0.05 })
        .from(lines[0], { scaleX: 0, duration: 0.45, ease: 'power2.inOut' }, 0.1)
        .from(lines[1], { scaleY: 0, duration: 0.45, ease: 'power2.inOut' }, 0.2)
        .from(lines[2], { scaleX: 0, duration: 0.45, ease: 'power2.inOut' }, 0.3)
        .from(lines[3], { scaleY: 0, duration: 0.45, ease: 'power2.inOut' }, 0.4)
        .from(el, { backgroundColor: 'rgba(236,40,38,0)', boxShadow: 'inset 0 0 0 rgba(150,0,0,0), 0 0 0 rgba(120,0,0,0)', duration: 0.6 }, 0.35);
      if (p) {
        SplitText.create(p, {
          type: 'lines', autoSplit: true, linesClass: 'pl',
          onSplit(self) {
            justifyLines(self.lines);
            return gsap.from(self.lines, {
              opacity: 0, y: 10, duration: 0.5, ease: 'power2.out', stagger: 0.05, delay: 0.55,
              scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' }
            });
          }
        });
      }
      return tl;
    }
  };

  /** keep justified paragraphs justified after they are split into line blocks */
  function justifyLines(lines) {
    lines.forEach((l, i) => {
      l.style.textAlign = 'justify';
      l.style.textAlignLast = i < lines.length - 1 ? 'justify' : 'left';
    });
  }
  VM.justifyLines = justifyLines;
})();
