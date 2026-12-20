/* Porte 20+ (age gate) : s'affiche avant le site, une fois par appareil. Nom du bar = data-bar sur la balise script. */
(function(){
  var KEY = 'age20ok';
  try { if (localStorage.getItem(KEY) === '1') return; } catch (e) {}
  var s = document.currentScript, bar = (s && s.dataset.bar) || 'this venue';
  var esc = function(t){ return String(t).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  var b = esc(bar);
  var css = '#ageGate{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.96);color:#fff;font:15px/1.55 system-ui,-apple-system,"Segoe UI","Noto Sans Thai",sans-serif;overflow-y:auto}'
    + '#ageGate .ag-box{max-width:560px;width:100%;border:1px solid rgba(255,255,255,.18);border-radius:22px;padding:26px 22px;background:#0b0b10;box-shadow:0 0 60px -10px rgba(255,255,255,.18);text-align:center}'
    + '#ageGate .ag-20{display:inline-grid;place-items:center;width:74px;height:74px;border-radius:50%;border:3px solid #fff;font:900 28px system-ui;margin-bottom:12px}'
    + '#ageGate h2{font:900 18px/1.3 system-ui,"Noto Sans Thai",sans-serif;letter-spacing:.04em;margin:0 0 4px}#ageGate h3{font:700 14px/1.4 "Noto Sans Thai",system-ui,sans-serif;color:#cfcfd8;margin:0 0 16px}'
    + '#ageGate p{font-size:13px;color:#c9c9d3;margin:0 0 12px;text-align:left}'
    + '#ageGate .ag-go{display:block;width:100%;margin:18px 0 10px;padding:15px 12px;border:0;border-radius:99px;background:#fff;color:#000;font:900 15px system-ui;letter-spacing:.03em;cursor:pointer}'
    + '#ageGate .ag-out{display:inline-block;color:#9a9aa8;font-size:14px;text-decoration:underline}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var g = document.createElement('div'); g.id = 'ageGate'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true');
  g.innerHTML = '<div class="ag-box"><span class="ag-20">20+</span>'
    + '<h2>20+ ADULTS ONLY · PRIVATE VENUE INFORMATION</h2>'
    + '<h3 lang="th">สำหรับผู้มีอายุ 20 ปีขึ้นไปเท่านั้น · ข้อมูลสถานที่ส่วนตัว</h3>'
    + '<p>This website is an independent private information page published solely by ' + b + ' (Walking Street, Pattaya, Thailand) for adults aged 20 and over. Information shown here is for general venue reference only and does not constitute online sale, delivery, or solicitation of alcoholic beverages. We strictly comply with the laws of the Kingdom of Thailand and do not promote, facilitate, or condone drugs or narcotics of any kind.</p>'
    + '<p lang="th">เว็บไซต์นี้เป็นหน้าข้อมูลส่วนตัวที่จัดทำและรับผิดชอบโดย ' + b + ' แต่เพียงผู้เดียว สำหรับผู้มีอายุ 20 ปีบริบูรณ์ขึ้นไปเท่านั้น ไม่มีการจำหน่ายหรือจัดส่งเครื่องดื่มแอลกอฮอล์ออนไลน์ ไม่สนับสนุนยาเสพติดทุกชนิด และปฏิบัติตามกฎหมายแห่งราชอาณาจักรไทยอย่างเคร่งครัด</p>'
    + '<button class="ag-go" type="button">I AM 20+ &amp; AGREE — ENTER SITE →</button>'
    + '<a class="ag-out" href="https://google.com" rel="noopener">Leave</a></div>';
  var ov = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
  var add = function(){ document.body.appendChild(g); g.querySelector('.ag-go').focus(); };
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
  g.querySelector('.ag-go').addEventListener('click', function(){ try { localStorage.setItem(KEY, '1'); } catch (e) {} g.remove(); document.documentElement.style.overflow = ov; });
})();
