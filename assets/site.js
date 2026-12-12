/* Statik sürüm: form mesajı WhatsApp'a yönlendirilir */
(function(){var f=window.fetch;window.fetch=function(u,o){var fm=document.getElementById('form');if(fm&&fm.dataset.statik){var t='Merhaba, web sitenizden yazıyorum.\nAd: '+fm.ad.value+'\nTelefon: '+fm.telefon.value+'\nKonu: '+fm.konu.value+(fm.mesaj.value?'\nMesaj: '+fm.mesaj.value:'');setTimeout(function(){location.href='https://wa.me/905066624244?text='+encodeURIComponent(t);},600);return Promise.resolve(new Response(JSON.stringify({ok:true,mesaj:'WhatsApp açılıyor, mesajınızı göndermeniz yeterli.'}),{headers:{'Content-Type':'application/json'}}));}return f.apply(this,arguments);};})();
/* Dekorkon — etkileşimler (kütüphane yok) */
(function () {
  'use strict';
  var d = document, w = window, kok = d.documentElement, body = d.body;
  var azHareket = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  kok.classList.add('js');

  /* ---------- yükleyici: oturumda yalnızca ilk açılışta ---------- */
  var yk = d.getElementById('yukleyici');
  var ilk = true;
  try { ilk = !sessionStorage.getItem('dk-yk'); sessionStorage.setItem('dk-yk', '1'); } catch (e) {}
  if (!ilk || azHareket) { body.classList.add('tekrar', 'yuklendi'); basla(); }
  else {
    var bitti = false;
    var kapat = function () { if (bitti) return; bitti = true; body.classList.add('yuklendi'); setTimeout(basla, 150); };
    setTimeout(function () { if (d.readyState === 'complete') kapat(); else w.addEventListener('load', kapat); }, 1500);
    setTimeout(kapat, 3500);   // en geç 3.5 sn
  }

  /* ---------- başlıkları satır satır böl ---------- */
  d.querySelectorAll('[data-bol]').forEach(function (el) {
    var html = el.innerHTML.trim();
    // <em> etiketlerini koruyarak kelimelere ayır
    var parcalar = html.split(/(<em>.*?<\/em>)/g), kelimeler = [];
    parcalar.forEach(function (p) {
      if (!p) return;
      if (p.indexOf('<em>') === 0) p.replace(/<\/?em>/g, '').split(/\s+/).forEach(function (k) { if (k) kelimeler.push('<em>' + k + '</em>'); });
      else p.split(/\s+/).forEach(function (k) { if (k) kelimeler.push(k); });
    });
    el.innerHTML = kelimeler.map(function (k) { return '<span class="sat-k">' + k + '</span>'; }).join(' ');
    // satırlara grupla
    var satirlar = [], ust = null;
    el.querySelectorAll('.sat-k').forEach(function (s) {
      var t = s.offsetTop;
      if (ust === null || Math.abs(t - ust) > 4) { satirlar.push([]); ust = t; }
      satirlar[satirlar.length - 1].push(s.innerHTML);
    });
    el.innerHTML = satirlar.map(function (s, i) { return '<span class="sat" style="--s:' + i + '"><span>' + s.join(' ') + '</span></span>'; }).join('');
  });

  function basla() {
    /* ---------- görününce canlandır ---------- */
    var gozcu = 'IntersectionObserver' in w ? new IntersectionObserver(function (girdiler) {
      girdiler.forEach(function (g) { if (g.isIntersecting) { g.target.classList.add('gorundu'); gozcu.unobserve(g.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;
    d.querySelectorAll('[data-r],[data-bol]').forEach(function (el) { gozcu ? gozcu.observe(el) : el.classList.add('gorundu'); });
  }

  /* ---------- üst menü: kaydırınca dolu, aşağı inerken gizle ---------- */
  var ust = d.getElementById('ust'), sonY = 0;
  function ustGuncelle() {
    var y = w.scrollY;
    ust.classList.toggle('dolu', y > 30);
    ust.classList.toggle('gizle', y > 500 && y > sonY + 4 && !body.classList.contains('menu-acik'));
    if (y < sonY - 4 || y < 500) ust.classList.remove('gizle');
    body.classList.toggle('wa-goster', y > 400);
    sonY = y;
  }

  /* ---------- mobil menü ---------- */
  var menuBtn = d.getElementById('menuBtn'), mm = d.getElementById('mobilMenu');
  function menu(ac) {
    body.classList.toggle('menu-acik', ac);
    menuBtn.setAttribute('aria-expanded', ac ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', ac ? 'Menüyü kapat' : 'Menüyü aç');
    if (ac) mm.hidden = false;
    body.style.overflow = ac ? 'hidden' : '';
  }
  menuBtn.addEventListener('click', function () { menu(!body.classList.contains('menu-acik')); });
  mm.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && body.classList.contains('menu-acik')) menu(false); });

  /* ---------- hizmetler: görünen maddeye göre görsel değişir ---------- */
  var hzler = d.querySelectorAll('.hz'), hzImg = d.querySelectorAll('.hz-cerceve img'), hzNo = d.getElementById('hzNo');
  function hzSec(n) {
    hzler.forEach(function (h) { h.classList.toggle('etkin', +h.dataset.hzi === n); });
    hzImg.forEach(function (im) { im.classList.toggle('aktif', +im.dataset.hz === n); });
    if (hzNo) hzNo.textContent = (n + 1 < 10 ? '0' : '') + (n + 1);
  }
  if (hzler.length) hzSec(0);

  /* ---------- kategoriler: dikey kaydırma → yatay hareket (geniş ekran) ---------- */
  var ktBol = d.querySelector('.kategoriler'), ktIz = d.getElementById('ktIz'), ktBar = d.getElementById('ktBar');
  var ktPencere = d.querySelector('.kt-pencere'), yatayMesafe = 0;
  function ktOlc() {
    if (!ktBol || !ktIz) return;
    var genis = w.innerWidth > 900 && !azHareket;
    kok.classList.toggle('yatay', genis);
    ktIz.style.transform = '';
    if (genis) {
      // kartları ekranı dolduracak ve yana kayacak genişlikte ayarla
      var n = ktIz.children.length, bosluk = 24, yan = parseFloat(getComputedStyle(ktIz).paddingLeft) || 40;
      var alan = w.innerWidth - yan * 2;
      var kw = Math.max(300, Math.min(480, (alan * 1.3 - bosluk * (n - 1)) / n));
      ktBol.style.setProperty('--kt-w', kw + 'px');
      yatayMesafe = Math.max(0, ktIz.scrollWidth - w.innerWidth);
      ktBol.style.setProperty('--kt-h', (w.innerHeight + yatayMesafe) + 'px');
    } else { ktBol.style.removeProperty('--kt-h'); yatayMesafe = 0; }
  }
  function ktGuncelle() {
    if (!ktBol || !ktIz) return;
    var p;
    if (kok.classList.contains('yatay')) {
      var r = ktBol.getBoundingClientRect();
      p = Math.min(1, Math.max(0, -r.top / Math.max(1, yatayMesafe)));
      ktIz.style.transform = 'translate3d(' + (-p * yatayMesafe) + 'px,0,0)';
    } else {
      var m = ktPencere.scrollWidth - ktPencere.clientWidth;
      p = m > 0 ? ktPencere.scrollLeft / m : 0;
    }
    if (ktBar) ktBar.style.transform = 'scaleX(' + p + ')';
  }
  if (ktPencere) ktPencere.addEventListener('scroll', ktGuncelle, { passive: true });

  /* ---------- süreç çizgisi ---------- */
  var srYol = d.getElementById('srYol'), srDolu = d.getElementById('srDolu'), srAdim = d.querySelectorAll('.sr-adim');
  function srGuncelle() {
    if (!srYol) return;
    var r = srYol.getBoundingClientRect(), h = w.innerHeight;
    var p = Math.min(1, Math.max(0, (h * 0.8 - r.top) / (r.height + h * 0.3)));
    if (srDolu) srDolu.style.setProperty('--p', p.toFixed(3));
    srAdim.forEach(function (a, i) { a.classList.toggle('dolu', p >= i / srAdim.length + 0.02); });
  }

  /* ---------- paralaks ---------- */
  var par = Array.prototype.slice.call(d.querySelectorAll('[data-par]'));
  function parGuncelle() {
    if (azHareket) return;
    var h = w.innerHeight;
    par.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > h + 100) return;
      var m = (r.top + r.height / 2 - h / 2) * parseFloat(el.dataset.par);
      el.style.transform = 'translate3d(0,' + m.toFixed(1) + 'px,0)';
    });
  }

  /* ---------- hizmet seçimi kaydırmayla ---------- */
  function hzGuncelle() {
    if (!hzler.length) return;
    var orta = w.innerHeight * 0.5, sec = 0;
    hzler.forEach(function (h) { if (h.getBoundingClientRect().top < orta) sec = +h.dataset.hzi; });
    hzSec(sec);
  }

  var bekliyor = false;
  function kare() { bekliyor = false; ustGuncelle(); ktGuncelle(); srGuncelle(); parGuncelle(); hzGuncelle(); }
  function iste() { if (!bekliyor) { bekliyor = true; requestAnimationFrame(kare); } }
  w.addEventListener('scroll', iste, { passive: true });
  w.addEventListener('resize', function () { ktOlc(); iste(); });
  w.addEventListener('load', function () { ktOlc(); iste(); });
  ktOlc(); kare();

  /* ---------- galeri filtresi ---------- */
  var filtre = d.querySelector('.galeri-on .filtre'), gTum = d.getElementById('gTum');
  if (filtre) filtre.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    filtre.querySelectorAll('button').forEach(function (x) { x.classList.toggle('aktif', x === b); x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
    var f = b.dataset.f, n = 0;
    var top = d.querySelectorAll('#duvar .tas[data-kat="' + f + '"]').length;
    var sinir = top >= 4 ? Math.min(12, Math.floor(top / 4) * 4) : top;   // satırlar dolu kalsın
    d.querySelectorAll('#duvar .tas').forEach(function (t) {
      var goster = f === 'hepsi' ? t.hasAttribute('data-on') : (t.dataset.kat === f && n < sinir);
      if (goster && f !== 'hepsi') n++;
      t.classList.toggle('gizli', !goster);
      t.classList.remove('cik');
      if (goster) { void t.offsetWidth; t.classList.add('cik'); }
    });
    if (gTum) {
      if (f === 'hepsi') { gTum.setAttribute('href', '#kategoriler'); gTum.firstChild.nodeValue = 'Tüm kategoriler '; }
      else { gTum.setAttribute('href', b.dataset.href); gTum.firstChild.nodeValue = b.textContent + ' — tümünü gör '; }
    }
  });

  /* ---------- ışık kutusu ---------- */
  var isik = d.getElementById('isik');
  if (isik) {
    var iImg = isik.querySelector('img'), iCap = isik.querySelector('figcaption'), iSay = isik.querySelector('.isik-sayac');
    var liste = [], sira = 0, onceki = null, dokunX = null;
    var goster = function (n) {
      sira = (n + liste.length) % liste.length;
      var b = liste[sira];
      iImg.style.opacity = 0;
      var yeni = new Image();
      yeni.onload = yeni.onerror = function () { iImg.src = b.dataset.isik; iImg.alt = b.dataset.bas || ''; iImg.style.opacity = 1; };
      yeni.src = b.dataset.isik;
      iCap.textContent = b.dataset.bas || '';
      iSay.textContent = (sira + 1) + ' / ' + liste.length;
    };
    var ac = function (btn) {
      liste = Array.prototype.slice.call(d.querySelectorAll('.tas:not(.gizli) .tas-btn')).filter(function (x) { return x.offsetParent !== null; });
      onceki = btn; isik.hidden = false; body.style.overflow = 'hidden';
      goster(liste.indexOf(btn));
      requestAnimationFrame(function () { isik.classList.add('acik'); });
      isik.querySelector('.isik-kapat').focus();
    };
    var kapatI = function () {
      isik.classList.remove('acik'); body.style.overflow = '';
      setTimeout(function () { isik.hidden = true; }, 350);
      if (onceki) onceki.focus();
    };
    d.addEventListener('click', function (e) { var b = e.target.closest('.tas-btn'); if (b) { e.preventDefault(); ac(b); } });
    isik.querySelector('.isik-kapat').addEventListener('click', kapatI);
    isik.querySelector('.isik-sol').addEventListener('click', function () { goster(sira - 1); });
    isik.querySelector('.isik-sag').addEventListener('click', function () { goster(sira + 1); });
    isik.addEventListener('click', function (e) { if (e.target === isik || e.target.tagName === 'FIGURE') kapatI(); });
    d.addEventListener('keydown', function (e) {
      if (isik.hidden) return;
      if (e.key === 'Escape') kapatI();
      if (e.key === 'ArrowLeft') goster(sira - 1);
      if (e.key === 'ArrowRight') goster(sira + 1);
    });
    isik.addEventListener('touchstart', function (e) { dokunX = e.touches[0].clientX; }, { passive: true });
    isik.addEventListener('touchend', function (e) {
      if (dokunX === null) return;
      var fark = e.changedTouches[0].clientX - dokunX; dokunX = null;
      if (Math.abs(fark) > 45) goster(sira + (fark < 0 ? 1 : -1));
    });
  }

  /* ---------- iletişim formu ---------- */
  var form = d.getElementById('form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var durum = form.querySelector('.form-durum'), btn = form.querySelector('button[type=submit]');
    var ad = form.ad.value.trim(), tel = form.telefon.value.trim();
    durum.className = 'form-durum';
    if (ad.length < 2) { durum.textContent = 'Lütfen adınızı yazın.'; durum.classList.add('hata'); form.ad.focus(); return; }
    if (!/^[\d\s+()\-]{10,25}$/.test(tel)) { durum.textContent = 'Lütfen geçerli bir telefon numarası yazın.'; durum.classList.add('hata'); form.telefon.focus(); return; }
    btn.disabled = true; durum.textContent = 'Gönderiliyor…';
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        durum.textContent = j.mesaj; durum.classList.add(j.ok ? 'ok' : 'hata');
        if (j.ok) form.reset();
      })
      .catch(function () { durum.textContent = 'Bağlantı hatası. Lütfen bizi telefonla arayın.'; durum.classList.add('hata'); })
      .then(function () { btn.disabled = false; });
  });
})();
