/* Son : fichier mp3 si présent (SITE.intro.music), sinon petit groove synthé Web Audio. */
window.Sound = (() => {
  let ctx, master, an, on = false, timer, step = 0, next = 0, file = null, fileOk = false, fileNode;
  const bpm = 122, spb = 60 / bpm / 4;
  const bassNotes = [41, 41, 44, 41, 48, 41, 46, 44]; // F minor groove
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0;
    an = ctx.createAnalyser(); an.fftSize = 64;
    master.connect(an); an.connect(ctx.destination);
    const src = window.SITE && SITE.intro && SITE.intro.music;
    if (src) {
      file = new Audio(); file.loop = true; file.preload = 'none';
      file.oncanplay = () => { fileOk = true; };
      file.onerror = () => { fileOk = false; file = null; };
      file.src = src;
    }
  }
  function kick(t) { const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + .14);
    g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .32);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + .35); }
  let noise;
  function hat(t, v) { if (!noise) { noise = ctx.createBuffer(1, ctx.sampleRate * .2, ctx.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; f.type = 'highpass'; f.frequency.value = 7000;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .06);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + .08); }
  function bass(t, m) { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.value = mtof(m);
    f.type = 'lowpass'; f.Q.value = 8; f.frequency.setValueAtTime(1400, t); f.frequency.exponentialRampToValueAtTime(180, t + .18);
    g.gain.setValueAtTime(.28, t); g.gain.exponentialRampToValueAtTime(.001, t + .22);
    o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + .25); }
  function stab(t) { [65, 68, 72].forEach(m => { const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = mtof(m);
    g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.001, t + .5);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + .55); }); }
  function sched() {
    while (next < ctx.currentTime + .12) {
      const s = step % 16;
      if (s % 4 === 0) kick(next);
      if (s % 4 === 2) hat(next, .22); else if (s % 2) hat(next, .06);
      if (s % 2 === 0) bass(next, bassNotes[(step / 2) % 8]);
      if (s === 6 || s === 14) stab(next);
      next += spb; step++;
    }
  }
  function start() {
    init(); ctx.resume();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.linearRampToValueAtTime(.55, ctx.currentTime + .4);
    if (file && fileOk) {
      if (!fileNode) { fileNode = ctx.createMediaElementSource(file); fileNode.connect(master); }
      file.play().catch(() => {});
    } else if (!timer) { next = ctx.currentTime + .05; timer = setInterval(sched, 25); }
    on = true;
  }
  function stop() {
    if (!ctx) return; on = false;
    master.gain.linearRampToValueAtTime(0, ctx.currentTime + .3);
    setTimeout(() => { if (!on) { clearInterval(timer); timer = null; if (file) file.pause(); } }, 350);
  }
  function levels(n) { if (!an || !on) return null; const d = new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(d);
    const out = []; for (let i = 0; i < n; i++) out.push(d[Math.floor(i * d.length / n / 1.4)] / 255); return out; }
  function blip() { if (!ctx || !on) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(1200, t); o.frequency.exponentialRampToValueAtTime(600, t + .08);
    g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.001, t + .1);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + .12); }
  /* Effets sonores : Kenney Interface Sounds (CC0) dans assets/audio/sfx/. Joués seulement si le son est activé. */
  const SFX = {}, VOL = { click:.35, hover:.3, open:.4, close:.35, swipe:.3, vip:.5, enter:.5, glitch:.4 };
  function sfx(name) { if (!on) return; try {
      let a = SFX[name]; if (!a) { a = SFX[name] = new Audio('assets/audio/sfx/' + name + '.mp3'); a.preload = 'auto'; }
      const c = a.cloneNode(); c.volume = VOL[name] || .35; c.play().catch(() => {}); } catch (e) {} }
  /* Musique par page : track(src) change de morceau (intro ou gogo). */
  let want = null;
  function track(src) {
    if (!src || src === want) return; want = src; init();
    if (!file) { file = new Audio(); file.loop = true; file.preload = 'none'; file.onerror = () => { fileOk = false; }; }
    fileOk = true; file.src = src;
    if (on) { clearInterval(timer); timer = null;
      if (!fileNode) { fileNode = ctx.createMediaElementSource(file); fileNode.connect(master); }
      file.play().catch(() => {}); }
  }
  /* Coupe la musique pendant une vidéo qui a son propre son. */
  function hush(h) { if (!ctx || !on) return; const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(h ? 0 : .55, t + .3); }
  /* Téléphone verrouillé ou autre onglet : la musique s'arrête, puis reprend au retour. */
  document.addEventListener('visibilitychange', () => { if (!ctx || !on) return;
    if (document.hidden) { if (file) file.pause(); ctx.suspend(); } else { ctx.resume(); if (file && fileOk) file.play().catch(() => {}); } });
  return { hush, start, stop, sfx, track, toggle: () => (on ? stop() : start(), on), isOn: () => on, levels, blip };
})();
