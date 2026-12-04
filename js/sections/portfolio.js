/* =========================================================
   Section 4 — Portfolio
   One floating preview card glides to the hovered row; its image,
   heading and small texts are masked vertical stacks that slide in the
   direction you moved. Click expands into a detail view (Flip).

   NOTE: real Call of Duty artwork is Activision's IP and must not go live
   without permission. All rows use the supplied placeholder image (data.js).
   ========================================================= */
(() => {
  const VM = window.VM;
  const { q, qa } = VM;
  const ROW_PATH = 'M0.5 0.5H1273L1365.5 25V96.5H91L0.5 78Z';

  VM.portfolio = {
    build() {
      const P = VM.data.portfolio;
      const root = this.root = q('.portfolio');
      q('.pf__list', root).innerHTML = P.map((r, i) => `
        <li class="pf-row${i === 0 ? ' is-active' : ''}" data-i="${i}">
          <button class="pf-row__btn" type="button" data-cursor="OPEN" aria-label="${r.title}, ${r.year}. Open details">
            <svg class="pf-row__bg" viewBox="0 0 1366 97" preserveAspectRatio="none" aria-hidden="true"><path d="${ROW_PATH}"/></svg>
            <span class="pf-row__title">${r.title}<span class="pf-row__strike" aria-hidden="true"></span></span>
            <svg class="pf-row__arrow" aria-hidden="true"><use href="#i-arrow"/></svg>
            <span class="pf-row__year">${r.year}</span>
            <span class="pf-row__media" aria-hidden="true"><img src="${r.img}@1x.webp" alt="" loading="lazy"></span>
          </button>
        </li>`).join('');

      const img = (r) => `<img src="${r.img}@1x.webp" srcset="${r.img}@1x.webp 1x, ${r.img}@2x.webp 2x" alt="" loading="lazy">`;
      q('.pf-card__stack', root).innerHTML = P.map(img).join('');
      q('.pf-card__heading-stack', root).innerHTML = P.map((r) => `<span>${r.studio}</span>`).join('');
      q('.pf-card__small-stack', root).innerHTML = P.map(() => `<span>CALL OF DUTY</span>`).join('');
      q('.pf-card__status-stack', root).innerHTML = P.map((r) => `<span>${r.status}</span>`).join('');

      this.rows = qa('.pf-row', root);
      gsap.set(q('.pf-row__strike', this.rows[0]), { scaleX: 1 });
    },

    init(c) {
      const root = this.root;
      const rows = this.rows;
      const list = q('.pf__list', root);
      const cleanups = [];
      const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); cleanups.push(() => el.removeEventListener(ev, fn, opt)); };

      /* rows enter on scroll: staggered slide-up, cut shape unmasks from the left */
      if (!c.reduce) {
        gsap.fromTo(rows, { y: 50, autoAlpha: 0, clipPath: 'inset(0% 100% 0% 0%)' }, {
          y: 0, autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power3.out', stagger: 0.06,
          scrollTrigger: { trigger: list, start: 'top 82%', toggleActions: 'play none none reverse' }
        });
        gsap.fromTo(qa('.tri-row svg', root), { y: 14, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, stagger: 0.06, duration: 0.5, ease: 'back.out(2)',
          scrollTrigger: { trigger: q('.tri-row', root), start: 'top 95%', toggleActions: 'play none none reverse' }
        });
        gsap.fromTo(q('.portfolio__intro', root), { autoAlpha: 0, y: 16 }, {
          autoAlpha: 1, y: 0, duration: 0.8, scrollTrigger: { trigger: root, start: 'top 75%', toggleActions: 'play none none reverse' }
        });
      }

      /* ---------- mobile: tap to expand the image inside the row ---------- */
      if (c.mobile) {
        rows.forEach((row) => {
          const btn = q('.pf-row__btn', row);
          const media = q('.pf-row__media', row);
          on(btn, 'click', () => {
            const open = !row.classList.contains('is-open');
            row.classList.toggle('is-open', open);
            btn.setAttribute('aria-expanded', open);
            gsap.fromTo(media, { height: open ? 0 : media.offsetHeight }, { height: open ? 'auto' : 0, duration: 0.5, ease: 'power3.inOut' });
            this.setActive(open ? +row.dataset.i : this.active);
          });
        });
        return () => cleanups.forEach((f) => f());
      }

      /* ---------- desktop: floating preview card ---------- */
      const card = q('.pf-card', root);
      const win = q('.pf-card__win', root);
      const stacks = {
        img: q('.pf-card__stack', root),
        heading: q('.pf-card__heading-stack', root),
        small: q('.pf-card__small-stack', root),
        status: q('.pf-card__status-stack', root)
      };
      const detail = q('.pf-detail', root);
      const detailImg = q('.pf-detail__img', root);
      let shown = false;
      this.active = 0;
      this.open = false;

      const u = () => window.innerWidth / 1440;
      const cardY = (i) => {
        const row = rows[i];
        const maxY = list.offsetHeight - card.offsetHeight + 40 * u();
        return gsap.utils.clamp(-110 * u(), maxY, row.offsetTop - 108 * u());
      };
      const slideStacks = (i, instant) => {
        const d = instant ? 0 : 1;
        const h = (el) => (el.children[0] ? el.children[0].offsetHeight : 0);
        gsap.to(stacks.img, { y: -i * win.offsetHeight, duration: 0.6 * d, ease: 'power3.out', overwrite: true });
        gsap.to(stacks.heading, { y: -i * h(stacks.heading), duration: 0.55 * d, delay: 0.04 * d, ease: 'power3.out', overwrite: true });
        gsap.to(stacks.small, { y: -i * h(stacks.small), duration: 0.5 * d, delay: 0.08 * d, ease: 'power3.out', overwrite: true });
        gsap.to(stacks.status, { y: -i * h(stacks.status), duration: 0.5 * d, delay: 0.1 * d, ease: 'power3.out', overwrite: true });
      };
      const moveCard = (i) => {
        if (!shown) {
          gsap.set(card, { y: cardY(i) });
          slideStacks(i, true);
        } else {
          gsap.to(card, { y: cardY(i), duration: 0.55, ease: 'power3.out', overwrite: 'auto' });
          slideStacks(i, false);
        }
      };
      const showCard = () => {
        if (shown || this.open) return;
        moveCard(this.active);
        shown = true;
        gsap.fromTo(card, { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'power3.out', overwrite: 'auto' });
      };
      const hideCard = () => {
        if (!shown || this.open) return;
        shown = false;
        gsap.to(card, { autoAlpha: 0, scale: 0.94, duration: 0.35, ease: 'power2.in', overwrite: 'auto' });
      };

      rows.forEach((row, i) => {
        const btn = q('.pf-row__btn', row);
        const enter = () => {
          if (this.open) return;
          this.setActive(i);
          if (!shown) { this.active = i; showCard(); } else moveCard(i);
        };
        on(row, 'mouseenter', enter);
        on(btn, 'focus', enter);
        on(btn, 'click', (ev) => { ev.stopPropagation(); this.setActive(i); this.openDetail(i); });
      });
      on(list, 'mouseleave', hideCard);
      on(list, 'focusout', (e) => { if (!list.contains(e.relatedTarget)) hideCard(); });

      /* ---------- click → detail view ---------- */
      this.openDetail = (i) => {
        if (this.open) return;
        this.open = true;
        const r = VM.data.portfolio[i];
        q('img', detailImg).src = `${r.img}-large.webp`;
        q('img', detailImg).alt = `${r.title} — placeholder artwork`;
        q('.pf-detail__title', detail).textContent = r.title;
        q('[data-d="studio"]', detail).textContent = r.studio;
        q('[data-d="year"]', detail).textContent = r.year;
        q('[data-d="status"]', detail).textContent = r.status;
        q('[data-d="blurb"]', detail).textContent = VM.data.portfolioBlurb;

        if (!shown) { moveCard(i); gsap.set(card, { autoAlpha: 1, scale: 1 }); shown = true; }
        const state = Flip.getState(win);
        detail.hidden = false;
        gsap.set(card, { autoAlpha: 0 });
        Flip.from(state, { targets: detailImg, duration: 0.85, ease: 'power3.inOut', absolute: true, scale: false });
        gsap.to(rows, { x: -60, autoAlpha: 0, duration: 0.45, ease: 'power2.in', stagger: 0.03, overwrite: 'auto' });
        gsap.fromTo(q('.pf-detail__text', detail).children, { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.06, delay: 0.4, ease: 'power3.out' });
        setTimeout(() => q('.pf-detail__close', detail).focus({ preventScroll: true }), 450);
      };
      this.closeDetail = () => {
        if (!this.open) return;
        const state = Flip.getState(detailImg);
        gsap.to(q('.pf-detail__text', detail).children, { autoAlpha: 0, y: 20, duration: 0.25, stagger: 0.02 });
        gsap.set(card, { autoAlpha: 1, scale: 1 });
        const flip = Flip.from(state, {
          targets: win, duration: 0.75, ease: 'power3.inOut', absolute: true, scale: false,
          onComplete: () => {
            this.open = false;
            if (!list.matches(':hover')) { shown = true; hideCard(); }
          }
        });
        detail.hidden = true;
        gsap.to(rows, { x: 0, autoAlpha: 1, duration: 0.55, ease: 'power3.out', stagger: 0.03, delay: 0.2, overwrite: 'auto' });
        q('.pf-row__btn', rows[this.active]).focus({ preventScroll: true });
        return flip;
      };
      on(q('.pf-detail__close', detail), 'click', (e) => { e.stopPropagation(); this.closeDetail(); });
      on(document, 'keydown', (e) => { if (e.key === 'Escape') this.closeDetail(); });
      on(document, 'click', (e) => { if (this.open && !q('.pf-detail__img', root).contains(e.target) && !q('.pf-detail__text', root).contains(e.target)) this.closeDetail(); });

      return () => {
        cleanups.forEach((f) => f());
        if (this.open) { detail.hidden = true; this.open = false; gsap.set(rows, { x: 0, autoAlpha: 1 }); }
        gsap.set(card, { autoAlpha: 0 });
      };
    },

    /** white row + strike line drawing left→right; previous row eases back */
    setActive(i) {
      if (i === this.active && this.rows[i].classList.contains('is-active')) return;
      const prev = this.rows[this.active];
      const next = this.rows[i];
      if (prev && prev !== next) {
        prev.classList.remove('is-active');
        gsap.to(q('.pf-row__strike', prev), { scaleX: 0, transformOrigin: 'right center', duration: 0.3, ease: 'power2.in', overwrite: true });
        gsap.to(q('.pf-row__arrow', prev), { x: 0, duration: 0.3, overwrite: true });
      }
      next.classList.add('is-active');
      gsap.fromTo(q('.pf-row__strike', next), { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, duration: 0.45, ease: 'power3.out', overwrite: true });
      gsap.to(q('.pf-row__arrow', next), { x: 10, duration: 0.4, ease: 'power3.out', overwrite: true });
      this.active = i;
    }
  };
  VM.portfolio.active = 0;
})();
