(function () {
  'use strict';
  var C = window.WEDDING_CONFIG;
  var $ = function (id) { return document.getElementById(id); };
  var fmtDate = new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Asia/Jakarta' });
  var fmtDay = new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeZone: 'Asia/Jakarta' });

  // Escape dari Apps Script (&amp; dll.) dikembalikan; aman karena selalu lewat textContent
  function unesc(s) {
    return String(s == null ? '' : s).replace(/&(amp|lt|gt|quot|#39);/g, function (m, k) {
      return { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" }[k];
    });
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function safeUrl(u) { return /^https?:\/\//i.test(u) ? u : '#'; }

  var names = C.couple.groom.name + ' & ' + C.couple.bride.name;
  var first = C.events[0];

  // Meta
  document.title = C.title;
  function meta(sel, v) { var m = document.querySelector(sel); if (m) m.setAttribute('content', v); }
  meta('meta[name=description]', C.description);
  meta('meta[property="og:title"]', C.title);
  meta('meta[property="og:description"]', C.description);
  meta('meta[property="og:image"]', new URL(C.ogImage, location.href).href);

  // Cover & guest
  $('cover-names').textContent = names;
  var guest = new URLSearchParams(location.search).get('to');
  if (guest) {
    guest = guest.trim().slice(0, 60);
    $('guest-name').textContent = guest;
    if (C.useGuestList && C.scriptUrl) {
      fetch(C.scriptUrl + '?guest=' + encodeURIComponent(guest))
        .then(function (r) { return r.json(); })
        .then(function (d) { if (d.ok && d.name) $('guest-name').textContent = unesc(d.name); })
        .catch(function () {});
    }
  }

  // Music
  var bgm = $('bgm'), musicBtn = $('music-btn');
  function setPlaying(p) { musicBtn.classList.toggle('playing', p); }
  $('open-btn').addEventListener('click', function () {
    $('cover').classList.add('open');
    document.body.classList.remove('locked');
    $('main').hidden = false;
    if (C.music) {
      bgm.src = C.music;
      musicBtn.hidden = false;
      bgm.play().then(function () { setPlaying(true); }).catch(function () { setPlaying(false); });
    }
    window.scrollTo(0, 0);
  });
  musicBtn.addEventListener('click', function () {
    if (bgm.paused) { bgm.play().then(function () { setPlaying(true); }).catch(function () {}); }
    else { bgm.pause(); setPlaying(false); }
  });

  // Hero, quote, closing
  setImg($('hero-photo'), C.heroPhoto, 1600);
  $('hero-tagline').textContent = C.heroTagline;
  $('hero-names').textContent = names;
  $('hero-date').textContent = fmtDay.format(new Date(first.start));
  $('quote-text').textContent = '“' + C.quote.text + '”';
  $('quote-source').textContent = C.quote.source;
  $('closing-text').textContent = C.closing;
  $('closing-names').textContent = names;
  $('footer-text').textContent = C.footer;

  // Countdown
  var target = new Date(first.start).getTime();
  function tick() {
    var d = Math.max(0, target - Date.now()), s = Math.floor(d / 1000);
    $('cd-d').textContent = Math.floor(s / 86400);
    $('cd-h').textContent = Math.floor(s % 86400 / 3600);
    $('cd-m').textContent = Math.floor(s % 3600 / 60);
    $('cd-s').textContent = s % 60;
  }
  tick(); setInterval(tick, 1000);

  // Calendar
  function utc(iso) { return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  function icsText(s) { return String(s).replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n'); }
  var gcal = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(C.title) +
    '&dates=' + utc(first.start) + '/' + utc(first.end) +
    '&location=' + encodeURIComponent(first.venue + ', ' + first.address) +
    '&details=' + encodeURIComponent(C.description);
  $('cal-google').href = gcal;
  var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//wedding-invitation//ID', 'CALSCALE:GREGORIAN'];
  C.events.forEach(function (ev) {
    ics.push('BEGIN:VEVENT', 'UID:' + ev.id + '-' + utc(ev.start) + '@wedding-invitation',
      'DTSTAMP:' + utc(new Date().toISOString()), 'DTSTART:' + utc(ev.start), 'DTEND:' + utc(ev.end),
      'SUMMARY:' + icsText(ev.title + ' - ' + names), 'LOCATION:' + icsText(ev.venue + ', ' + ev.address), 'END:VEVENT');
  });
  ics.push('END:VCALENDAR');
  $('cal-ics').href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics.join('\r\n'));

  // Couple
  [['groom', C.couple.groom], ['bride', C.couple.bride]].forEach(function (p) {
    var box = $(p[0]), d = p[1], img = el('img');
    setImg(img, d.photo, 800); img.alt = d.name; img.loading = 'lazy';
    box.append(img, el('h3', null, d.full), el('p', null, d.parents));
  });

  // Events
  C.events.forEach(function (ev) {
    var c = el('div', 'card');
    var a = el('a', 'btn small-btn', 'Lihat Peta');
    a.href = safeUrl(ev.mapsUrl); a.target = '_blank'; a.rel = 'noopener';
    c.append(el('h3', null, ev.title), el('p', null, fmtDate.format(new Date(ev.start)) + ' WIB'),
      el('p', null, ev.venue), el('p', null, ev.address), a);
    $('event-list').appendChild(c);
  });

  // Gift
  $('gift-intro').textContent = C.gift.intro;
  function copy(text, btn) {
    var done = function () { var t = btn.textContent; btn.textContent = 'Tersalin!'; setTimeout(function () { btn.textContent = t; }, 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () {});
    } else {
      var ta = el('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {} ta.remove();
    }
  }
  C.gift.accounts.forEach(function (a) {
    var c = el('div', 'card'), b = el('button', 'btn small-btn copy-btn', 'Salin Nomor');
    b.type = 'button';
    b.addEventListener('click', function () { copy(a.number, b); });
    c.append(el('h3', null, a.bank), el('p', null, a.number), el('p', null, a.name), b);
    $('bank-list').appendChild(c);
  });
  var ad = C.gift.address, ab = el('button', 'btn small-btn copy-btn', 'Salin Alamat');
  ab.type = 'button';
  ab.addEventListener('click', function () { copy(ad.recipient + ', ' + ad.text, ab); });
  $('gift-address').append(el('h3', null, ad.label), el('p', null, ad.recipient), el('p', null, ad.text), ab);

  // Gallery + lightbox
  var PLACEHOLDER = 'assets/placeholder.svg';
  // "drive:FILE_ID" atau URL Drive/ID -> URL gambar langsung; selain itu dipakai apa adanya
  function imgUrl(src, w) {
    src = String(src || '');
    var m = /^drive:([\w-]{10,})$/.exec(src) ||
      /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{10,})/.exec(src);
    return m ? 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w' + w : src;
  }
  function setImg(img, src, w) {
    img.onerror = function () { img.onerror = null; img.src = PLACEHOLDER; };
    img.src = imgUrl(src, w);
  }
  var lb = $('lightbox'), lbImg = lb.querySelector('img'), idx = 0, gallery = C.gallery;
  function show(i) {
    idx = (i + gallery.length) % gallery.length;
    setImg(lbImg, gallery[idx].src, 1600); lbImg.alt = gallery[idx].alt;
  }
  function renderGallery() {
    var grid = $('gallery-grid'); grid.textContent = '';
    gallery.forEach(function (g, i) {
      var b = el('button'), img = el('img');
      b.type = 'button'; b.setAttribute('aria-label', 'Buka ' + g.alt);
      img.alt = g.alt; img.loading = 'lazy'; img.decoding = 'async';
      setImg(img, g.src, 600);
      b.appendChild(img);
      b.addEventListener('click', function () { show(i); lb.hidden = false; });
      grid.appendChild(b);
    });
  }
  renderGallery();
  if (C.driveFolderId && C.scriptUrl) {
    fetch(C.scriptUrl + '?gallery=1').then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d.ok || !d.files || !d.files.length) return;
        gallery = d.files.map(function (f, i) { return { src: 'drive:' + f.id, alt: unesc(f.name) || 'Foto ' + (i + 1) }; });
        renderGallery();
      }).catch(function () {});
  }
  lb.querySelector('.lb-close').addEventListener('click', function () { lb.hidden = true; });
  lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.hidden = true; });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') lb.hidden = true;
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });

  // Wishes
  var LOCAL_KEY = 'wedding-wishes-demo';
  var labels = { 'hadir': 'Hadir', 'tidak hadir': 'Tidak hadir', 'ragu': 'Belum pasti' };
  function renderWishes(list) {
    var box = $('wishes'); box.textContent = '';
    if (!list.length) { box.appendChild(el('p', 'center', 'Belum ada ucapan.')); return; }
    list.forEach(function (w) {
      var d = el('div', 'wish'), h = el('div');
      h.append(el('b', null, unesc(w.name)), el('span', 'tag', labels[unesc(w.attendance)] || ''));
      d.append(h);
      if (w.message) d.append(el('p', null, unesc(w.message)));
      box.appendChild(d);
    });
  }
  function loadWishes() {
    if (!C.scriptUrl) {
      try { renderWishes(JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]')); } catch (e) { renderWishes([]); }
      return;
    }
    fetch(C.scriptUrl).then(function (r) { return r.json(); })
      .then(function (d) { renderWishes(d.wishes || []); })
      .catch(function () { $('wishes').textContent = 'Gagal memuat ucapan.'; });
  }
  loadWishes();

  var form = $('rsvp-form'), status = $('rsvp-status'), btn = $('rsvp-submit');
  function setStatus(t, cls) { status.textContent = t; status.className = 'status ' + (cls || ''); }
  if (guest) form.elements.name.value = guest;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, name = f.name.value.trim();
    if (!name) { setStatus('Nama wajib diisi.', 'err'); return; }
    var payload = {
      name: name, attendance: f.attendance.value,
      guests: f.attendance.value === 'tidak hadir' ? 0 : parseInt(f.guests.value, 10) || 1,
      message: f.message.value.trim(), website: f.website.value
    };
    btn.disabled = true; setStatus('Mengirim…');
    var req;
    if (!C.scriptUrl) {
      var l = []; try { l = JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]'); } catch (x) {}
      l.unshift(payload); localStorage.setItem(LOCAL_KEY, JSON.stringify(l.slice(0, 50)));
      req = Promise.resolve({ ok: true });
    } else {
      // text/plain menghindari preflight CORS
      req = fetch(C.scriptUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json(); });
    }
    req.then(function (d) {
      if (!d.ok) throw new Error(d.error || 'gagal');
      setStatus('Terima kasih! Ucapan Anda terkirim.', 'ok');
      f.message.value = '';
      loadWishes();
    }).catch(function (err) {
      setStatus('Gagal mengirim: ' + err.message, 'err');
    }).then(function () { btn.disabled = false; });
  });
})();
