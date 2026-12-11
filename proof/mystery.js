/* Mystery chest: the chest on the cliff flies to the centre, bursts open, a sealed pack rises,
   the pack is ripped open and the gold 1/1 spins out, then stays in the middle to be spun by hand. */
(() => {
  const $ = s => document.querySelector(s);
  const btn = $('#mbox'), dlg = $('#mbx');
  if (!btn || !dlg || !window.gsap) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chest = $('#mbxChest'), closedImg = $('.mbx__closed', dlg), openImg = $('.mbx__open', dlg);
  const pack = $('#mbxPack'), wrap = $('#mbxWrap'), wtop = $('.mbx__wtop', dlg), wbody = $('.mbx__wbody', dlg), lip = $('.mbx__lip', dlg), shade = $('.mbx__shade', dlg), beam = $('.mbx__beam', dlg);
  const card = $('#mbxCard'), rays = $('.mbx__rays', dlg), hint = $('#mbxHint'), ui = $('#mbxUi'), stage = $('.mbx__stage', dlg);
  const veil = $('.mbx__veil', dlg);

  /* ---------- tear line: an irregular foil tear just under the top crimp ---------- */
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const line = []; for (let i = 0; i <= 40; i++) line.push([i * 2.5, 17.4 + (rnd() - .5) * (i % 3 ? 1.6 : 3)]);
  const pts = a => a.map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(2)}%`).join(',');
  wtop.style.clipPath = `polygon(0 0,100% 0,${pts([...line].reverse())})`;
  wbody.style.clipPath = `polygon(${pts(line)},100% 100%,0 100%)`;
  lip.style.clipPath = `polygon(${pts(line)},${pts([...line].reverse().map(([x, y]) => [x, y + .55 + rnd() * .5]))})`;

  /* ---------- particles ---------- */
  const cv = $('#mbxFx'), cx = cv.getContext('2d');
  let parts = [], raf = 0, W = 0, H = 0;
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); };
  const star = (r) => { cx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * .38 : r; cx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } cx.closePath(); cx.fill(); };
  const tick = () => {
    cx.clearRect(0, 0, W, H);
    parts = parts.filter(p => (p.t += 1) < p.life);
    for (const p of parts) {
      p.vx *= p.drag; p.vy = p.vy * p.drag + p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      const k = 1 - p.t / p.life; cx.save(); cx.globalAlpha = Math.min(1, k * 1.6); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c;
      if (p.s === 'star') star(p.z * (.6 + k * .4));
      else if (p.s === 'shred') { cx.scale(1, Math.cos(p.t * .25)); cx.fillRect(-p.z, -p.z * .45, p.z * 2, p.z * .9); }
      else { cx.beginPath(); cx.arc(0, 0, p.z * k, 0, 7); cx.fill(); }
      cx.restore();
    }
    raf = parts.length ? requestAnimationFrame(tick) : 0;
  };
  const burst = (x, y, n, o = {}) => {
    if (reduce) return;
    const cols = o.cols || ['#ffd34d', '#fff3c4', '#ffb020', '#ff2d8a', '#ffffff'];
    for (let i = 0; i < n; i++) {
      const a = (o.dir ?? -Math.PI / 2) + (Math.random() - .5) * (o.spread ?? Math.PI * 2), sp = (o.speed || 9) * (.35 + Math.random() * .9);
      parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: o.g ?? .16, drag: o.drag ?? .965, t: 0, life: (o.life || 70) * (.6 + Math.random() * .7),
        z: (o.z || 5) * (.5 + Math.random()), r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: cols[i % cols.length], s: o.shape ? o.shape : (i % 3 ? 'star' : 'dot') });
    }
    if (!raf) raf = requestAnimationFrame(tick);
  };
  const centre = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; };

  /* ---------- card: drag to spin, tilt and shine ---------- */
  let ry = 0, rx = 0, vy = 0, drag = null, spinLive = false, inert = 0;
  const paint = () => {
    gsap.set(card, { rotationY: ry, rotationX: rx });
    const f = ((ry % 360) + 360) % 360;
    card.style.setProperty('--fx', (50 + Math.sin(f * Math.PI / 180) * 50) + '%');
    card.style.setProperty('--gx', (50 - Math.sin(f * Math.PI / 180) * 45) + '%');
  };
  const coast = () => { if (drag || !spinLive) return; vy *= .95; ry += vy; rx *= .9;
    if (Math.abs(vy) < .05) { const tgt = Math.round(ry / 360) * 360; gsap.to({ v: ry }, { v: tgt, duration: .9, ease: 'power3.out', onUpdate() { ry = this.targets()[0].v; paint(); } }); inert = 0; return; }
    paint(); inert = requestAnimationFrame(coast); };
  card.addEventListener('pointerdown', e => { if (!spinLive) return; cancelAnimationFrame(inert); gsap.killTweensOf(card); drag = { x: e.clientX, y: e.clientY, t: performance.now() }; card.setPointerCapture(e.pointerId); });
  card.addEventListener('pointermove', e => {
    if (!spinLive) return;
    if (!drag) { const r = card.getBoundingClientRect(); card.style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100) + '%'); return; }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
    vy = dx * .5; ry += dx * .5; rx = Math.max(-25, Math.min(25, rx - dy * .3)); paint();
  });
  const release = () => { if (!drag) return; drag = null; inert = requestAnimationFrame(coast); };
  card.addEventListener('pointerup', release); card.addEventListener('pointercancel', release);
  card.addEventListener('keydown', e => { if (!spinLive) return; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { vy = e.key === 'ArrowLeft' ? -14 : 14; cancelAnimationFrame(inert); inert = requestAnimationFrame(coast); } });

  /* ---------- sequence ---------- */
  let tl = null, phase = 'idle', lastFocus = null;
  const reset = () => {
    gsap.killTweensOf([chest, closedImg, openImg, pack, wtop, wbody, lip, shade, beam, card, rays, hint, ui, stage, veil]);
    gsap.set(chest, { clearProps: 'all' }); gsap.set(closedImg, { opacity: 1 }); gsap.set(openImg, { opacity: 0 });
    gsap.set(pack, { autoAlpha: 0, x: 0, y: 0, scale: 1, rotation: 0, pointerEvents: 'none' });
    gsap.set([wtop, wbody, lip, shade], { clearProps: 'transform,opacity' }); gsap.set(lip, { opacity: 0, '--p': '0%' }); gsap.set(wrap, { display: 'block' }); gsap.set(beam, { opacity: 0, scaleY: 0 });
    gsap.set(card, { autoAlpha: 0, y: 0, z: 0, rotation: 0, scale: .9, rotationY: 180, rotationX: 0 }); ry = 180; rx = 0; spinLive = false; card.tabIndex = -1;
    gsap.set(rays, { opacity: 0 }); gsap.set(hint, { opacity: 0 }); gsap.set(ui, { autoAlpha: 0, y: 20 }); gsap.set(stage, { x: 0, y: 0 });
    parts = [];
  };

  const open = () => {
    if (phase !== 'idle') return;
    phase = 'chest'; lastFocus = document.activeElement;
    window.HQ?.lenis?.stop(); document.documentElement.style.overflow = 'hidden';
    dlg.hidden = false; size(); reset();
    const [bx, by, br] = centre(btn.querySelector('img'));
    btn.style.visibility = 'hidden';
    $('#mbxClose').focus({ preventScroll: true });
    if (reduce) { // straight to the card
      gsap.set(chest, { autoAlpha: 0 }); gsap.set(pack, { autoAlpha: 1, pointerEvents: 'auto' }); gsap.set(wrap, { display: 'none' });
      gsap.set(card, { autoAlpha: 1, scale: 1, rotationY: 0 }); ry = 0; spinLive = true; card.tabIndex = 0;
      gsap.set(ui, { autoAlpha: 1, y: 0 }); gsap.set(rays, { opacity: .5 }); phase = 'card'; return;
    }
    const [sx, sy, sr] = centre(chest);
    tl = gsap.timeline();
    tl.fromTo(veil, { opacity: 0 }, { opacity: 1, duration: .45 }, 0)
      // fly from the cliff to the centre on a little arc
      .fromTo(chest, { x: bx - sx, y: by - sy, scale: br.width / sr.width, rotation: -8 },
        { x: 0, y: 0, scale: 1, rotation: 0, duration: 1, ease: 'power3.inOut' }, 0)
      // the chest strains: shakes harder and harder, glowing brighter
      // the chest strains: shakes harder and harder, light leaking out
      .to(chest, { keyframes: { rotation: [-2, 2, -3, 3, -4, 4, -5, 5, -6, 0] }, duration: .9, ease: 'none' }, 1.05)
      .to(closedImg, { filter: 'drop-shadow(0 0 70px rgba(255,220,120,1)) brightness(1.3)', duration: .9 }, 1.05)
      .add(() => { const [x, y] = centre(chest); burst(x, y, 14, { speed: 3, g: -.03, life: 60, z: 4 }); }, 1.4)
      // anticipation: it squashes down for a beat ...
      .to(chest, { scaleX: 1.08, scaleY: .88, y: () => sr.height * .05, duration: .16, ease: 'power2.in' }, 1.9)
      // ... then the lid bursts open
      .add(() => {
        flash(); const [x, y, r] = centre(chest);
        burst(x, y - r.height * .2, 80, { dir: -Math.PI / 2, spread: Math.PI * .9, speed: 15, z: 7, life: 90 });
        burst(x, y - r.height * .15, 36, { speed: 9, z: 5, cols: ['#ff2d8a', '#b065ff', '#3ddcff', '#ffd34d'], life: 70 });
      }, 2.06)
      .set(closedImg, { opacity: 0 }, 2.06).set(openImg, { opacity: 1 }, 2.06)
      .to(chest, { keyframes: { scaleX: [.94, 1.02, 1], scaleY: [1.12, .97, 1], y: [-sr.height * .04, 0, 0] }, duration: .55, ease: 'power2.out' }, 2.06)
      .to(stage, { keyframes: { x: [10, -8, 6, -3, 0], y: [-6, 5, -3, 0] }, duration: .45, ease: 'none' }, 2.06)
      .fromTo(beam, { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: .45, ease: 'power3.out' }, 2.06)
      .to(rays, { opacity: 1, duration: .8, ease: 'power2.out' }, 2.1)
      // the sealed pack rises out of the open chest (it starts behind the chest front) while the chest sinks away
      .fromTo(pack, { autoAlpha: 0, y: () => sr.height * .12, scale: .42, rotation: -4 },
        { autoAlpha: 1, y: () => -sr.height * .08, scale: .7, rotation: 2, duration: .7, ease: 'power2.out' }, 2.3)
      .to(chest, { y: () => innerHeight * .5, autoAlpha: 0, duration: .9, ease: 'power2.in' }, 2.75)
      .to(pack, { y: 0, scale: 1, rotation: 0, duration: 1.1, ease: 'power3.inOut' }, 2.9)
      .to(rays, { opacity: .55, duration: 1 }, 3.3)
      .add(() => { phase = 'pack'; gsap.set(pack, { pointerEvents: 'auto' }); wrap.focus({ preventScroll: true, focusVisible: false }); packIdle(); }, 4)
      .to(hint, { opacity: 1, duration: .4 }, 4);
  };
  let idleTw = null;
  const packIdle = () => { idleTw = gsap.to(pack, { y: -10, rotation: 1.5, duration: 1.6, yoyo: true, repeat: -1, ease: 'sine.inOut' }); };
  const flash = () => {
    const f = document.createElement('div');
    f.style.cssText = 'position:absolute;inset:0;z-index:5;pointer-events:none;background:radial-gradient(circle at 50% 45%,#fff,rgba(255,240,200,.85) 30%,rgba(255,200,80,.3) 60%,transparent 80%)';
    dlg.appendChild(f); gsap.fromTo(f, { opacity: 0 }, { opacity: 1, duration: .08, yoyo: true, repeat: 1, onComplete: () => gsap.to(f, { opacity: 0, duration: .5, onComplete: () => f.remove() }) });
  };

  const rip = () => {
    if (phase !== 'pack') return;
    phase = 'rip'; idleTw?.kill(); gsap.to(hint, { opacity: 0, duration: .2 }); wrap.blur();
    const r = wrap.getBoundingClientRect(), cw = card.offsetWidth, ty = r.top + r.height * .175;
    const foil = ['#ffffff', '#e9e4ff', '#b9a8ff', '#8fe8ff', '#ffc8f0', '#ffe9a8'];
    const t = gsap.timeline();
    // the card waits inside the pack, behind the foil, showing its back
    gsap.set(card, { autoAlpha: 1, z: -8, y: cw * .11, scale: .9 }); ry = 180; paint();
    t.to(pack, { rotation: 0, y: 0, duration: .2, ease: 'power2.out' }, 0)
      // grip: the foil pinches and the corner starts to lift
      .to(pack, { scaleX: .985, duration: .12, yoyo: true, repeat: 1 }, .05)
      .to(wtop, { rotation: -2.5, y: -2, duration: .18, ease: 'power1.out' }, .08)
      // tear runs from the notch on the right to the left edge; the strip peels up as it goes
      .to(wtop, { rotation: -15, rotationX: -28, y: -6, duration: .62, ease: 'power1.in' }, .26)
      .to(lip, { opacity: 1, duration: .05 }, .26)
      .to(lip, { '--p': '102%', duration: .62, ease: 'power1.in' }, .26)
      .to(pack, { keyframes: { x: [-2, 2, -2, 1, 0], rotation: [-.6, .6, -.4, 0] }, duration: .62, ease: 'none' }, .26);
    for (let i = 0; i < 9; i++) t.add(() => { const k = Math.pow(i / 8, 1.4);
      burst(r.right - r.width * (.04 + .92 * k), ty, 4, { shape: 'shred', cols: foil, speed: 3.2, z: 3.2, g: .2, life: 55, dir: -Math.PI / 2, spread: Math.PI }); }, .26 + i * .07);
    // the strip comes away, flips over and falls out of frame
    t.add(() => burst(r.left + r.width * .03, ty, 10, { shape: 'shred', cols: foil, speed: 5, z: 3.5, g: .22, life: 60 }), .88)
      .to(wtop, { x: -r.width * .45, y: -r.height * .26, rotation: -38, rotationX: -70, duration: .5, ease: 'power2.out' }, .88)
      .to(wtop, { x: -r.width * .75, y: innerHeight, rotation: -110, rotationX: -160, duration: 1.1, ease: 'power2.in' }, 1.38)
      // two pulls slide the card up and out of the pack; the pack gives a little each time
      .to(card, { y: -cw * .36, rotation: 1.5, duration: .55, ease: 'power2.out' }, 1.15)
      .to(pack, { y: 7, duration: .2, yoyo: true, repeat: 1, ease: 'power1.out' }, 1.15)
      .to(card, { y: -cw * .74, rotation: -1, duration: .62, ease: 'power2.inOut' }, 1.78)
      .to(pack, { y: 9, duration: .22, yoyo: true, repeat: 1, ease: 'power1.out' }, 1.78)
      // the empty pack drops away; the card glides to the middle and turns to show its face
      // the empty pack slides down off the card and falls away (the card stays behind it until it is clear)
      .to([wbody, lip, shade], { y: innerHeight * .95, rotation: 9, duration: .95, ease: 'power2.in' }, 2.42)
      .set(card, { z: 30 }, 3.3)
      .to(card, { y: 0, scale: 1, rotation: 0, duration: 1, ease: 'power3.inOut' }, 2.42)
      .to({ v: 180 }, { v: 720, duration: 2.2, ease: 'power2.inOut', onUpdate() { ry = this.targets()[0].v; paint(); } }, 2.6)
      .to(rays, { opacity: 1, duration: .8 }, 2.9)
      .add(() => { const [cx2, cy2] = centre(card); burst(cx2, cy2, 70, { speed: 13, z: 6, life: 95 }); }, 3.45)
      .set(wrap, { display: 'none' }, 3.5)
      .to(ui, { autoAlpha: 1, y: 0, duration: .6, ease: 'power3.out' }, 4.2)
      .add(() => { ry = 0; paint(); phase = 'card'; spinLive = true; card.tabIndex = 0; }, 4.8);
  };

  const close = () => {
    if (phase === 'idle') return;
    tl?.kill(); idleTw?.kill(); cancelAnimationFrame(inert); spinLive = false;
    gsap.to(dlg, { opacity: 0, duration: .35, onComplete: () => {
      dlg.hidden = true; gsap.set(dlg, { opacity: 1 }); parts = []; cx.clearRect(0, 0, W, H);
      document.documentElement.style.overflow = ''; window.HQ?.lenis?.start();
      btn.style.visibility = ''; gsap.fromTo(btn, { scale: .3, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .6, ease: 'back.out(2)', clearProps: 'transform' });
      phase = 'idle'; (lastFocus || btn).focus?.({ preventScroll: true });
    } });
  };

  btn.addEventListener('click', open);
  wrap.addEventListener('click', rip);
  $('#mbxClose').addEventListener('click', close);
  $('#mbxAgain').addEventListener('click', () => { phase = 'idle'; dlg.hidden = true; open(); });
  dlg.querySelector('[data-add]').addEventListener('click', () => setTimeout(close, 50));
  veil.addEventListener('click', () => { if (phase === 'card') close(); });
  addEventListener('keydown', e => { if (!dlg.hidden && e.key === 'Escape') close(); });
  addEventListener('resize', () => { if (!dlg.hidden) size(); });
})();
