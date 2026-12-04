/* =========================================================
   Section 6 — Contact + footer
   ========================================================= */
(() => {
  const VM = window.VM;
  const { q, qa } = VM;

  VM.contact = {
    build() {
      const root = this.root = q('.contact');
      this.chars = VM.splitChars(q('.contact__word > span', root));

      // red dot triangle pointing right (recreated from the design)
      const dots = q('.form-card__dots', root);
      let html = '';
      const cols = 6, gap = 12;
      for (let c = 0; c < cols; c++) {
        const n = cols - c;
        for (let k = 0; k < n; k++) {
          const x = 6 + c * gap * 0.9;
          const y = 62 + (k - (n - 1) / 2) * gap * 1.6;
          html += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.6"/>`;
        }
      }
      dots.innerHTML = html;

      qa('.contact__side', root).forEach((b) => {
        const { lines } = VM.decorateBBox(b);
        lines.forEach((l) => l.remove());
      });
      this.bindForm();
    },

    bindForm() {
      const root = this.root;
      const form = q('.brief', root);
      const btn = q('.transmit', form);
      const label = q('.transmit__label', btn);
      const fill = q('.transmit__fill', btn);
      const err = q('.brief__error', form);
      const done = q('.brief__done', root);
      let sending = false;

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (sending) return;
        const fields = qa('input, textarea', form);
        const empty = fields.filter((f) => !f.value.trim());
        if (empty.length) {
          err.hidden = false;
          empty[0].focus();
          gsap.fromTo(empty.map((f) => f.parentElement), { x: -6 }, { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.3)' });
          return;
        }
        err.hidden = true;
        sending = true;
        btn.disabled = true;
        label.textContent = 'TRANSMITTING…';

        // TODO: send the brief to a real form backend (e.g. Formspree:
        //   fetch('https://formspree.io/f/<id>', { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        // ) and only show the success state when that request succeeds.
        // Nothing is sent anywhere in this demo build.
        gsap.timeline()
          .fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: 'power2.inOut' })
          .to(form, { autoAlpha: 0, y: -16, duration: 0.4, ease: 'power2.in' })
          .add(() => { form.hidden = true; done.hidden = false; })
          .fromTo(done.children, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out' });
      });
    },

    init(c) {
      const root = this.root;
      const cleanups = [];
      if (c.reduce) return;
      const u = () => window.innerWidth / 1440;

      // CONTACT letters drop in from above with a small overshoot
      gsap.fromTo(this.chars, { yPercent: -130, rotation: (i) => (i % 2 ? 6 : -6), autoAlpha: 0 }, {
        yPercent: 0, rotation: 0, autoAlpha: 1, duration: 0.9, ease: 'back.out(1.8)', stagger: 0.07,
        scrollTrigger: { trigger: root, start: 'top 72%', toggleActions: 'play none none reverse' }
      });

      // ninja rises as the section enters (scrubbed)
      gsap.fromTo(q('.contact__ninja', root), { y: () => 120 * u() }, {
        y: 0, ease: 'none',
        scrollTrigger: { trigger: root, start: 'top bottom', end: 'top 15%', scrub: true, invalidateOnRefresh: true }
      });

      // form card follows him up, then fields one by one
      const card = q('.form-card', root);
      gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 85%', toggleActions: 'play none none reverse' } })
        .from(card, { y: 90, autoAlpha: 0, duration: 0.9, ease: 'power3.out' })
        .from(qa('.brief__title, .field, .transmit', card), { y: 18, autoAlpha: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out' }, 0.35)
        .from(qa('.form-card__dots circle', card), { scale: 0, transformOrigin: '50% 50%', duration: 0.3, stagger: 0.015, ease: 'back.out(3)' }, 0.4);

      gsap.from(qa('.contact__side', root), {
        autoAlpha: 0, y: 24, duration: 0.8, stagger: 0.15, ease: 'power3.out',
        scrollTrigger: { trigger: card, start: 'top 80%', toggleActions: 'play none none reverse' }
      });

      // five triangles pulse upward in sequence (bottom → top)
      const tris = qa('.form-card__tris path', root).reverse();
      gsap.timeline({ repeat: -1, repeatDelay: 0.6 })
        .to(tris, { y: -5, opacity: 1, duration: 0.25, ease: 'power2.out', stagger: 0.12 })
        .to(tris, { y: 0, duration: 0.4, ease: 'power2.inOut', stagger: 0.12 }, 0.25);

      // dot triangle drifts with the cursor
      if (c.desktop) {
        const dots = q('.form-card__dots', root);
        const qx = gsap.quickTo(dots, 'x', { duration: 1, ease: 'power3.out' });
        const qy = gsap.quickTo(dots, 'y', { duration: 1, ease: 'power3.out' });
        const onMove = (e) => {
          qx(((e.clientX / window.innerWidth) * 2 - 1) * 8);
          qy(((e.clientY / window.innerHeight) * 2 - 1) * 8);
        };
        window.addEventListener('mousemove', onMove, { passive: true });
        cleanups.push(() => window.removeEventListener('mousemove', onMove));
      }

      // footer logotype reveals bottom → top
      const logo = q('.footer__logo', root);
      gsap.fromTo(logo, { clipPath: 'inset(100% 0% 0% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.inOut',
        scrollTrigger: { trigger: logo, start: 'top 95%', toggleActions: 'play none none reverse' }
      });
      gsap.from(qa('.footer__links a, .footer__copy', root), {
        y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out',
        scrollTrigger: { trigger: q('.footer', root), start: 'top 90%', toggleActions: 'play none none reverse' }
      });

      return () => cleanups.forEach((f) => f());
    }
  };
})();
