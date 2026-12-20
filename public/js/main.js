{
const S = window.SITE, W = S.worlds, $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const app = $('#app');
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
const sstore = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lang = store.get('lang') || 'en';
if (!S.ui[lang]) lang = 'en';
const U = () => S.ui[lang];
const T = w => (w.txt[lang] || w.txt.en);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const vars = w => `--a:${w.c1};--b:${w.c2};--c:${w.c3};--bg:${w.bg};--wf:${w.font};--m1:${w.m1};--m2:${w.m2}`;
const ICO = {
 fb:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14 8V6.2c0-.9.6-1.2 1-1.2h2.6V1.1H14c-3.7 0-4.4 2.7-4.4 4.5V8H7v3.9h2.6V23H14V11.9h3.3l.5-3.9z"/></svg>',
 ig:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none"/></svg>',
 tt:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.6 2h-3.5v13.3a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V8.9a6.4 6.4 0 1 0 5.5 6.4V8.7a8.1 8.1 0 0 0 4.7 1.5V6.7A4.7 4.7 0 0 1 16.6 2z"/></svg>',
 x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.9 2H22l-7.2 8.2L23.3 22h-6.6l-5.2-6.8L5.5 22H2.4l7.7-8.8L2 2h6.8l4.7 6.2zm-1.1 18h1.7L7.3 3.9H5.5z"/></svg>',
 yt:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2C.5 9 .5 12 .5 12s0 3 .5 4.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.5-1.8.5-4.8.5-4.8s0-3-.5-4.8zM9.8 15.1V8.9l5.7 3.1z"/></svg>'
};
const SOCN = { fb:'Facebook', ig:'Instagram', tt:'TikTok', x:'X', yt:'YouTube' };
const socials = w => { const l = Object.keys(SOCN).filter(k => w.social && w.social[k]); return l.length ? `<div class="soc">${l.map(k => `<a href="${esc(w.social[k])}" target="_blank" rel="noopener" aria-label="${SOCN[k]}" data-sfx="click">${ICO[k]}</a>`).join('')}</div>` : ''; };
const S2 = x => (x && typeof x === 'object') ? x : { src: x || '', th: x || '' };
const logo = (big) => `<span class="logo${big ? ' big' : ''}"><b>${esc(S.brand.name)}</b> <em>${esc(S.brand.sub)}</em><small>${esc(S.brand.kana)}</small></span>`;

/* ---------- fenêtres (menu, photos, vidéos) : le bouton retour du téléphone les ferme ---------- */
history.scrollRestoration = 'manual';
let closeOv = null;
const openOv = close => { closeOv = close; history.pushState({ ov: 1 }, ''); };
const popOv = () => { if (!closeOv) return false; const c = closeOv; closeOv = null; c(); return true; };
const shutOv = () => { if (popOv()) history.back(); };
addEventListener('popstate', popOv);

/* ---------- placeholders / médias ---------- */
function media(src, w, label, kind) {
  if (src && typeof src === 'object') src = src.src;
  if (src && kind === 'video') return `<video src="${esc(src)}" muted playsinline loop autoplay></video>`;
  if (src) return `<img src="${esc(src)}" alt="" loading="lazy">`;
  return `<div class="ph" style="${vars(w)}"><span class="ph-k">${w.kanji}</span><span class="ph-l">${esc(label || '')}</span></div>`;
}

/* ---------- ACCUEIL ---------- */
function home() {
  document.body.dataset.view = 'home';
  document.documentElement.style.removeProperty('--a');
  const u = U();
  app.innerHTML = `
  <header class="bar">
    <a href="#" class="home-link">${logo()}</a>
    <nav class="bar-r">
      <span class="choose">${u.choose}</span>
      <a class="ico" href="#find-${W[0].slug}" aria-label="Map">⌖</a>
    </nav>
  </header>
  <main class="acc" id="acc">
    ${W.map((w, i) => `
    <div class="pan${i === 0 ? ' open' : ''}" role="button" tabindex="0" aria-expanded="${i === 0}" data-i="${i}" style="${vars(w)};--d:${i * 110}ms">
      <div class="pan-bg">${w.clip ? `<video muted playsinline loop preload="${i === 0 ? 'auto' : 'none'}" poster="${esc(w.egerie.img)}" src="${esc(w.clip)}"></video>` : media(w.egerie.img, w, '')}</div>
      <span class="pan-num">${w.num}</span>
      <span class="pan-kana">${w.kana}</span>
      <span class="pan-vname">${esc(w.name)}</span>
      ${w.logoWhite ? `<span class="pan-logo"><img src="${esc(w.logoWhite)}" alt=""></span>` : ''}
      <div class="pan-in">
        <span class="pan-sub">${esc(S.brand.place)}</span>
        <h2 class="pan-t">${esc(w.name)}</h2>
                <p class="pan-tag">${esc(T(w).tag)}</p>
        <a class="btn pan-go" href="#${w.slug}">${u.enter} →</a>
      </div>
    </div>`).join('')}
  </main>
  <div class="cur" id="cur">${u.enter}</div>`;
  const acc = $('#acc'), pans = $$('.pan', acc);
  const touch = matchMedia('(hover: none)').matches;
  pans.forEach(p => {
    p.addEventListener('mouseenter', () => { if (!touch) openPan(p); });
    p.addEventListener('click', e => {
      if (e.target.closest('.pan-go')) { Sound.sfx('enter'); return; }
      if (!p.classList.contains('open')) { openPan(p); Sound.sfx('hover'); }
    });
    p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (p.classList.contains('open')) location.hash = W[+p.dataset.i].slug; else openPan(p); } });
  });
  function openPan(p) {
    pans.forEach(x => { const on = x === p, v = $('video', x); x.classList.toggle('open', on); x.setAttribute('aria-expanded', on);
      if (v) { if (on) { v.preload = 'auto'; const pr = v.play(); if (pr) pr.catch(() => {}); } else v.pause(); } });
  }
  openPan(pans.find(x => x.classList.contains('open')) || pans[0]);
  const cur = $('#cur');
  if (!touch) {
    acc.addEventListener('mousemove', e => { cur.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; cur.classList.add('on'); });
    acc.addEventListener('mouseleave', () => cur.classList.remove('on'));
  }
  requestAnimationFrame(() => acc.classList.add('in'));
}

/* ---------- PAGE CLUB ---------- */
const TABS = ['photos', 'videos', 'promos', 'vip', 'events', 'find'];
const flyerGrid = (w, kind) => (w[kind] || []).length ? `<div class="grid fl">${w[kind].map((f, i) => `<button class="tile" data-lb="${kind}" data-i="${i}" aria-label="${esc(w.name)} · ${U().tabs[kind]} ${i + 1}">${media(f, w, '')}</button>`).join('')}</div>` : '';
function world(w, tab) {
  document.body.dataset.view = 'world';
  document.documentElement.style.setProperty('--a', w.c1);
  const u = U(), t = T(w);
  const others = W.filter(x => x !== w);
  app.innerHTML = `
  <div class="wpage" style="${vars(w)}">
  ${w.bgImg ? `<div class="wbg" aria-hidden="true" style="background-image:url('${esc(w.bgImg)}')"></div>` : ''}
  <header class="wbar">
    <button class="burger" id="burg" aria-label="Menu"><i></i><i></i><i></i></button>
    <a href="#" class="back">← ${u.all}</a>
    <a href="#" class="home-link small">${logo()}</a>
  </header>
  <section class="hero">
    <div class="hero-l">
      <div class="parts" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--t:${6 + (i % 5) * 2}s;--dl:${-i * .7}s"></i>`).join('')}</div>
      <span class="h-kana">${w.kana}</span>
      <h1 class="h-t">${[...w.name].map((c, i) => `<span style="--i:${i}">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('')}</h1>
      <p class="h-tag">${esc(t.tag)}</p>
      <p class="h-desc">${esc(t.desc)}</p>
      <div class="chips">
        <span class="chip">◷ ${u.hours} · ${w.hours}</span>
        ${w.hh ? `<span class="chip hl">${u.hh} · ${w.hh}</span>` : ''}
      </div>
      ${socials(w)}
    </div>
    <div class="hero-r">${w.egerie.video ? `<video src="${esc((innerWidth > 820 && w.egerie.videoPc) || w.egerie.video)}" poster="${esc(w.egerie.img)}" muted playsinline loop autoplay preload="auto"></video>` : media(w.egerie.img, w, '', 'img')}
      <span class="big-k" aria-hidden="true">${w.kanji}</span>
    </div>
    <span class="scroll-i">${u.scroll} ↓</span>
  </section>
  <nav class="tabs" role="tablist">${TABS.map(k => `<button role="tab" class="tab${k === 'vip' ? ' tvip wow' : ''}" data-tab="${k}" aria-selected="${k === tab}">${k === 'vip' ? '<span class="crown">♛</span> ' : ''}${u.tabs[k]}</button>`).join('')}<span class="uline"></span></nav>
  <section class="panels">
    <div class="pnl" data-p="photos"><div class="grid">${w.photos.map((p, i) => `<button class="tile" data-lb="photos" data-i="${i}" aria-label="${esc(w.name)} · ${u.tabs.photos} ${i + 1}">${media(S2(p).th, w, u.placeholderPhoto)}</button>`).join('')}</div></div>
    <div class="pnl" data-p="videos"><div class="grid v">${w.videos.map((p, i) => `<button class="tile" data-lb="videos" data-i="${i}" aria-label="${esc(w.name)} · ${u.tabs.videos} ${i + 1}">${S2(p).src ? `<img src="${esc(S2(p).th)}" alt="" loading="lazy">` : media('', w, u.placeholderVideo)}<span class="play">▶</span></button>`).join('')}</div></div>
    <div class="pnl" data-p="promos">${w.hh ? `<div class="hhcard"><span>${u.hh}</span><b>${esc(w.hh)}</b></div>` : ''}${flyerGrid(w, 'promos') || (w.hh ? '' : `<div class="box soon"><p>${u.soon}</p>${socials(w)}</div>`)}</div>
    <div class="pnl" data-p="events">${flyerGrid(w, 'events') || `<div class="box soon"><p>${u.soon}</p>${socials(w)}</div>`}</div>
    <div class="pnl" data-p="vip"><div class="vipzone">
      <div class="vz-rays" aria-hidden="true"></div>
      <h2 class="vz-t">VIP</h2>
      <p class="vz-l">${u.vipLead}</p>
      <div class="lnbox inl">${lineBox(w)}</div>
    </div></div>
    <div class="pnl" data-p="find"><div class="box find"><h3>${esc(w.name)} <small>${w.kana}</small></h3><p>${u.findTxt} · ${u.hours} ${w.hours}</p>
      <a class="mapcard" href="${esc(w.maps)}" target="_blank" rel="noopener"><span class="pin">⌖</span><span>${u.mapBtn}</span></a>
      ${socials(w)}</div></div>
  </section>
  <section class="switch"><h3>${u.switch}</h3><div class="sw">${others.map(o => `<a href="#${o.slug}" style="${vars(o)}">${esc(o.name)}<small>${o.kana}</small></a>`).join('')}</div></section>
  <footer class="foot">${logo()}${socials(w)}<p>${esc(S.brand.place)}</p></footer>
  <nav class="mbar" aria-label="Menu">${['photos','videos','vip','promos','events'].map(k => `<button class="mb${k === 'vip' ? ' mbvip' : ''}" data-mb="${k}"><span class="mb-i">${k === 'vip' && w.logoWhite ? `<img src="${esc(w.logoWhite)}" alt="${esc(w.name)}">` : {photos:'▣',videos:'▶',vip:'♛',promos:'%',events:'✦'}[k]}</span><span class="mb-t">${u.tabs[k]}</span></button>`).join('')}</nav>
  <div class="menu" id="menu" hidden>
    <button class="menu-x" aria-label="Close">✕</button>
    <div class="menu-logo">${esc(w.name)}<small>${w.kana}</small></div>
    <nav>${TABS.map(k => `<a href="#" data-go="${k}" class="${k === 'vip' ? 'mvip wow' : ''}">${u.tabs[k]}</a>`).join('')}</nav>
    <p class="menu-h">${u.switch}</p>
    <div class="sw">${others.map(o => `<a href="#${o.slug}" style="${vars(o)}">${esc(o.name)}</a>`).join('')}</div>
    ${socials(w)}
    <a href="#" class="back">← ${u.all}</a>
  </div>
  </div>`;
  const tabs = $$('.tab'), ul = $('.uline');
  function sel(k, scroll) {
    tabs.forEach(b => b.setAttribute('aria-selected', b.dataset.tab === k));
    $$('.mb').forEach(b => b.classList.toggle('on', b.dataset.mb === k));
    $$('.pnl').forEach(p => p.classList.toggle('on', p.dataset.p === k));
    const b = tabs.find(b => b.dataset.tab === k);
    ul.style.width = b.offsetWidth + 'px'; ul.style.transform = `translateX(${b.offsetLeft}px)`;
    b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
    if (scroll) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }
  tabs.forEach(b => b.addEventListener('click', () => { sel(b.dataset.tab); Sound.sfx(b.dataset.tab === 'vip' ? 'vip' : 'click'); }));
  sel(tab, tab !== 'photos');
  addEventListener('resize', () => { const b = tabs.find(b => b.getAttribute('aria-selected') === 'true'); if (b) { ul.style.width = b.offsetWidth + 'px'; ul.style.transform = `translateX(${b.offsetLeft}px)`; } }, { passive: true });
  $$('.mb').forEach(b => b.addEventListener('click', () => { Sound.sfx(b.dataset.mb === 'vip' ? 'vip' : 'click'); sel(b.dataset.mb, true); }));
  const menu = $('#menu');
  $('#burg').onclick = () => { menu.hidden = false; openOv(() => { menu.hidden = true; }); Sound.sfx('open'); };
  $$('a[href^="#"]:not([data-go])', menu).forEach(a => a.addEventListener('click', e => { e.preventDefault(); popOv(); location.replace(a.getAttribute('href')); }));
  $('.menu-x').onclick = () => { shutOv(); Sound.sfx('close'); };
  $$('[data-go]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); shutOv(); Sound.sfx('click'); sel(a.dataset.go, true); }));
  $$('.tile').forEach(b => b.addEventListener('click', () => openLB(w, b.dataset.lb, +b.dataset.i)));
  if (w.slug === 'aura' && window.AuraFx) AuraFx.mount(w, openOv, shutOv);
  window.scrollTo(0, 0);
}

/* ---------- LIGHTBOX ---------- */
const lb = $('#lb'); let lbS = null;
function openLB(w, kind, i) { lbS = { w, kind, i }; drawLB(); lb.hidden = false; Sound.hush(kind === 'videos'); openOv(() => { lb.hidden = true; $('.lb-c', lb).innerHTML = ''; Sound.hush(false); }); Sound.sfx('open'); }
function drawLB() { const { w, kind, i } = lbS, list = w[kind], u = U();
  $('.lb-c', lb).innerHTML = kind === 'videos' && S2(list[i]).src ? `<video src="${esc(S2(list[i]).src)}" poster="${esc(S2(list[i]).th)}" playsinline controls autoplay loop></video>` : media(S2(list[i]).src, w, `${kind === 'photos' ? u.placeholderPhoto : u.placeholderVideo} · ${i + 1}/${list.length}`, kind === 'videos' ? 'video' : 'img'); }
function stepLB(d) { if (!lbS) return; const n = lbS.w[lbS.kind].length; lbS.i = (lbS.i + d + n) % n; drawLB(); Sound.sfx('swipe'); }
$('.lb-x', lb).onclick = () => { shutOv(); Sound.sfx('close'); };
$('.lb-p', lb).onclick = () => stepLB(-1); $('.lb-n', lb).onclick = () => stepLB(1);
let tx = 0; lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) stepLB(d < 0 ? 1 : -1); });
addEventListener('keydown', e => {
  if (!lb.hidden) { if (e.key === 'ArrowRight') stepLB(1); if (e.key === 'ArrowLeft') stepLB(-1); }
  if (e.key === 'Escape') { $('#vip').hidden = true; shutOv(); }
});

/* ---------- VIP : fenêtre LINE du VIP manager ---------- */
function lineBox(w) { const u = U(), lg = w.logoWhite || w.logo;
  return `${lg ? `<img class="ln-logo" src="${esc(lg)}" alt="${esc(w.name)}">` : ''}<p class="ln-k">${w.line ? u.lineT : 'VIP'}</p><h3 class="ln-n">${esc(w.name)}</h3>` +
    (w.line ? `<div class="ln-qr"><img src="${esc(w.lineQr)}" alt="QR LINE ${esc(w.name)}"><p>${u.lineScan}</p></div><a class="ln-go" href="${esc(w.line)}" target="_blank" rel="noopener"><b>LINE</b> ${u.lineOpen}</a>`
      : `<p class="ln-soon">${u.lineSoon}</p>${socials(w)}`); }
const vip = $('#vip');
document.addEventListener('click', e => {
  const b = e.target.closest('[data-vip]'); if (!b) return;
  e.preventDefault(); Sound.sfx('vip');
  const cw = W.find(x => x.slug === (location.hash.match(/[a-z]+$/) || [])[0]) || W[0];
  vip.setAttribute('style', vars(cw)); $('.lnin', vip).innerHTML = lineBox(cw); vip.hidden = false;
});
$('.vip-x').onclick = () => { vip.hidden = true; Sound.sfx('close'); };
vip.addEventListener('click', e => { if (e.target === vip) { vip.hidden = true; Sound.sfx('close'); } });

/* ---------- INTRO (vidéo montage + noms des gogos) ---------- */
function intro() {
  const u = U(), I = S.intro, step = I.step || 2, total = step * W.length;
  const el = document.createElement('div'); el.id = 'intro'; el.className = 'intro';
  el.innerHTML = `
    <video class="i-vid" src="${esc(I.video)}" poster="${esc(I.poster)}" muted playsinline loop autoplay preload="auto"></video>
    <div class="i-shade"></div>
    <div class="i-s s1 on">
      ${logo(true)}
      <p class="i-five">${esc(S.brand.tagline)}</p>
      <p class="i-place">${esc(S.brand.place)}</p>
      <div class="i-enter"><i></i><button id="ienter">${u.enter}</button><i></i></div>
    </div>
    <div class="i-s s2">${W.map((w, i) => `<h2 class="i-name" data-i="${i}" style="${vars(w)}"><small>${w.num}</small><span>${esc(w.name)}</span></h2>`).join('')}</div>
    <div class="i-s s3"><div class="neon">${logo(true)}</div><p class="i-five">${u.five}</p></div>
    <button class="i-skip" id="iskip">${u.skip}</button>`;
  document.body.appendChild(el);
  const v = $('.i-vid', el), names = $$('.i-name', el);
  let tick, t2, t0 = 0, cur = -1;
  const done = () => { clearInterval(tick); clearTimeout(t2); sstore.set('intro', '1'); el.classList.add('out'); setTimeout(() => el.parentNode && el.parentNode.removeChild(el), 700); };
  const show = n => $$('.i-s', el).forEach((s, i) => s.classList.toggle('on', i === n));
  $('#ienter', el).onclick = () => {
    Sound.start(); Sound.sfx('enter'); syncSnd(); show(1);
    v.loop = false; try { v.currentTime = 0; } catch (e) {} const pr = v.play(); if (pr) pr.catch(() => {});
    t0 = performance.now();
    tick = setInterval(() => {
      const clock = (performance.now() - t0) / 1000, t = v.currentTime > 0 ? v.currentTime : Math.max(0, clock - 4); // le nom suit la vidéo ; horloge seulement si elle ne démarre pas
      const k = Math.min(W.length - 1, Math.floor(t / step));
      if (k !== cur) { cur = k; names.forEach((n, i) => n.classList.toggle('on', i === k)); el.style.setProperty('--a', W[k].c1); Sound.sfx('swipe'); }
      if (t >= total - .15 || v.ended || clock > total + 8) { clearInterval(tick); show(2); t2 = setTimeout(done, reduce ? 500 : 1800); }
    }, 80);
  };
  $('#iskip', el).onclick = done;
}

/* ---------- SON + LANGUE ---------- */
const snd = $('#snd');
function syncSnd() { snd.setAttribute('aria-pressed', Sound.isOn()); store.set('snd', Sound.isOn() ? '1' : '0'); }
snd.onclick = () => { Sound.toggle(); syncSnd(); };
(function eqLoop() {
  const lv = Sound.levels(28);
  $$('#snd .eq i').forEach((b, i) => { b.style.transform = `scaleY(${lv ? .2 + lv[i * 3] : .2})`; });
  $$('.i-eq i').forEach((b, i) => { b.style.transform = `scaleY(${lv ? .08 + lv[i % 28] : .08})`; });
  requestAnimationFrame(eqLoop);
})();
const langSel = $('#lang'); langSel.value = lang;
langSel.onchange = () => { shutOv(); lang = langSel.value; store.set('lang', lang); applyLang(); route(); };
function applyLang() { document.documentElement.lang = lang; $$('[data-t]').forEach(e => { const v = U()[e.dataset.t]; if (v) e.textContent = v; }); }

/* ---------- ROUTE (#pinup, #xs, #chick, #aura, #eden, #find-pinup…) ---------- */
function route() {
  const h = location.hash.slice(1);
  const m = h.match(/^(?:(find|vip|photos|videos|promos|events)-)?([a-z]+)$/);
  const w = m && W.find(x => x.slug === m[2]);
  if (w) world(w, m[1] || 'photos'); else home();
  Sound.track(w ? 'assets/audio/' + w.slug + '.mp3' : SITE.intro.music);
}
document.addEventListener('click', e => { const a = e.target.closest('.sw a,.back,.foot .soc a'); if (a) Sound.sfx('click'); });
addEventListener('hashchange', route);
applyLang(); route();
if (!sstore.get('intro')) intro();
}
