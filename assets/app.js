// Guest-facing website: password gate, sections, languages and RSVP.
(function () {
  'use strict';

  const I18N = window.WEDDING_I18N;
  const API = window.WeddingAPI;
  const LANG_TAGS = { en: 'en', ko: 'ko', zh: 'zh-Hant-HK' };
  const LOCALES = { en: 'en-AU', ko: 'ko-KR', zh: 'zh-HK' };

  // Line drawing: a tent under the stars.
  const DRAWING =
    '<svg class="drawing" viewBox="0 0 160 112" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path class="glow" d="M80 52 L71 92 L90 92 Z"/>' +
    '<path d="M38 92 L80 28 L122 92"/><path d="M80 28 L70 92"/><path d="M80 28 L91 92"/>' +
    '<path d="M80 50 C77 64 74 78 71 92"/><path d="M80 28 L84 22"/><path d="M80 28 L76 22"/>' +
    '<path d="M6 93 C40 90 120 90 154 93"/><path d="M30 99 C60 97 100 97 130 99" opacity=".5"/>' +
    '<path d="M22 92 L22 86"/><path d="M14 86 L22 60 L30 86 Z"/><path d="M17 76 L27 76" opacity=".6"/>' +
    '<path d="M140 92 L140 87"/><path d="M134 87 L140 68 L146 87 Z"/>' +
    '<path class="accent" d="M128 92 l3-6 l3 6 M127 92 h8"/>' +
    '<path class="accent" d="M131 82 c-1.5-2 0-4 0-5 c1.5 1.5 2 3 0 5"/>' +
    '<path d="M128 16 a9 9 0 1 0 9 12 a7 7 0 1 1 -9 -12 Z"/>' +
    '<path class="accent" d="M36 18 l1.2 3.3 l3.3 1.2 l-3.3 1.2 l-1.2 3.3 l-1.2 -3.3 l-3.3 -1.2 l3.3 -1.2 Z"/>' +
    '<path class="accent" d="M104 10 l.8 2.2 l2.2 .8 l-2.2 .8 l-.8 2.2 l-.8 -2.2 l-2.2 -.8 l2.2 -.8 Z"/>' +
    '<path class="accent" d="M58 30 l.7 1.8 l1.8 .7 l-1.8 .7 l-.7 1.8 l-.7 -1.8 l-1.8 -.7 l1.8 -.7 Z"/>' +
    '<circle cx="112" cy="40" r=".9" fill="currentColor"/><circle cx="20" cy="38" r=".9" fill="currentColor"/><circle cx="70" cy="12" r=".9" fill="currentColor"/>' +
    '</svg>';

  const ICON = {
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    attire: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6a2 2 0 1 1 2 2c-1 0-2 .7-2 2v1L3 18h18l-9-7"/></svg>'
  };

  const store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} }
  };

  const state = {
    lang: store.get('wd_lang') || guessLang(),
    password: store.get('wd_pw'),
    guestName: store.get('wd_guest'),
    meta: null,
    content: null,
    household: null,
    rsvpDone: null
  };

  function guessLang() {
    const l = (navigator.language || 'en').toLowerCase();
    if (l.indexOf('ko') === 0) return 'ko';
    if (l.indexOf('zh') === 0) return 'zh';
    return 'en';
  }

  /* ---------- Helpers ---------- */

  function t(key) {
    const pack = I18N[state.lang] || I18N.en;
    const val = pack[key] != null ? pack[key] : I18N.en[key];
    if (typeof val === 'function') return val.apply(null, Array.prototype.slice.call(arguments, 1));
    return val;
  }
  function tx(obj) {
    if (obj == null) return '';
    if (typeof obj === 'string') return obj;
    return obj[state.lang] || obj.en || '';
  }
  function h(tag, attrs, children) {
    const el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      const v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v; // only used with our own fixed markup
      else if (k.indexOf('on') === 0) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    (children || []).forEach(function (c) {
      if (c == null || c === false) return;
      el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return el;
  }
  function photo(src, alt, cls) {
    if (!src) return null;
    return h('div', { class: 'frame ' + (cls || '') }, [h('img', { src: src, alt: alt || '', loading: 'lazy', decoding: 'async' })]);
  }
  function parseDate(s) {
    const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/);
    return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : null;
  }
  function longDate(s) {
    const d = parseDate(s);
    return d ? new Intl.DateTimeFormat(LOCALES[state.lang], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d) : '';
  }
  function dotDate(s) {
    const d = parseDate(s);
    if (!d) return '';
    const p = function (n) { return String(n).padStart(2, '0'); };
    return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear();
  }
  function daysUntil(s) {
    const d = parseDate(s);
    if (!d) return null;
    const now = new Date();
    return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
  }
  function names(c) { return c && c.couple ? c.couple.a + ' & ' + c.couple.b : ''; }
  function drawings() { document.querySelectorAll('.drawing-slot').forEach(function (s) { s.innerHTML = DRAWING; }); }

  /* ---------- Calendar file for an event ---------- */

  function toIcsTime(dateStr, time) {
    const d = parseDate(dateStr);
    const m = String(time || '').trim().toLowerCase().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/);
    if (!d || !m) return null;
    let hh = +m[1];
    if (m[3] === 'pm' && hh < 12) hh += 12;
    if (m[3] === 'am' && hh === 12) hh = 0;
    const p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + 'T' + p(hh) + p(+(m[2] || 0)) + '00';
  }
  function calendarLink(c, it, label) {
    const start = toIcsTime(c.date, it.time);
    if (!start) return null;
    const end = toIcsTime(c.date, it.end) || start;
    const esc = function (s) { return String(s || '').replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n'); };
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//wedding//EN', 'BEGIN:VEVENT',
      'UID:' + start + '-' + Math.random().toString(36).slice(2) + '@wedding',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
      'DTSTART;TZID=Australia/Sydney:' + start, 'DTEND;TZID=Australia/Sydney:' + end,
      'SUMMARY:' + esc(names(c) + ': ' + tx(it.title)),
      'LOCATION:' + esc(it.address || tx(it.place)), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    return h('a', { class: 'btn btn-ghost', href: url, download: 'wedding-' + start.slice(9, 13) + '.ics' }, [label || t('addCalendar')]);
  }

  /* ---------- Language ---------- */

  function renderLangButtons() {
    document.querySelectorAll('.langs').forEach(function (group) {
      group.innerHTML = '';
      Object.keys(I18N).forEach(function (code) {
        group.appendChild(h('button', {
          type: 'button', lang: LANG_TAGS[code], 'aria-pressed': String(code === state.lang),
          onclick: function () { setLang(code); }
        }, [I18N[code].langName]));
      });
    });
  }
  function setLang(code) {
    state.lang = code;
    store.set('wd_lang', code);
    applyStaticText();
    if (document.getElementById('gate-form').hidden) document.getElementById('gate-date').textContent = t('comingSoon');
    if (state.content) renderSite(); else renderGateMeta();
  }
  function applyStaticText() {
    document.documentElement.lang = LANG_TAGS[state.lang];
    document.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = t(el.getAttribute('data-t')); });
    renderLangButtons();
  }

  /* ---------- Gate ---------- */

  function showGate() {
    document.getElementById('site').hidden = true;
    document.getElementById('gate').hidden = false;
    renderGateMeta();
    if (!state.meta) API.call('meta').then(function (r) { state.meta = r.meta; renderGateMeta(); }).catch(function () {});
    document.getElementById('gate-password').focus();
  }
  function renderGateMeta() {
    if (!state.meta) return;
    document.getElementById('gate-names').textContent = names(state.meta);
    document.getElementById('gate-date').textContent = longDate(state.meta.date);
    if (state.meta.cover) document.getElementById('gate-photo').src = state.meta.cover;
    if (state.meta.filter) document.body.setAttribute('data-filter', state.meta.filter);
    document.title = names(state.meta);
  }
  function onGateSubmit(e) {
    e.preventDefault();
    const input = document.getElementById('gate-password');
    const nameInput = document.getElementById('gate-name');
    const err = document.getElementById('gate-error');
    const btn = e.target.querySelector('button');
    if (!nameInput.value.trim()) { nameInput.focus(); return; }
    err.hidden = true; btn.disabled = true;
    login(input.value, nameInput.value.trim()).catch(function (ex) {
      err.textContent = ex.message === 'WRONG_PASSWORD' ? t('gateWrong') : ex.message === 'NOT_FOUND' ? t('nameNotFound') : t('gateOffline');
      err.hidden = false;
      (ex.message === 'NOT_FOUND' ? nameInput : input).select();
    }).finally(function () { btn.disabled = false; });
  }
  // Every guest signs in with the password and their own name, so the page shows
  // only what they're invited to (reception details only for reception guests).
  function login(password, name) {
    return API.call('login', { password: password, name: name }).then(function (r) {
      state.password = password; state.guestName = name;
      store.set('wd_pw', password); store.set('wd_guest', name);
      state.content = r.content;
      state.household = r.household;
      openSite();
    });
  }
  function signOut() {
    store.set('wd_pw', null); store.set('wd_guest', null);
    state.password = null; state.guestName = null; state.content = null; state.household = null; state.rsvpDone = null;
    document.getElementById('gate-password').value = '';
    document.getElementById('gate-name').value = '';
    showGate();
  }

  /* ---------- Site ---------- */

  function openSite() {
    document.getElementById('gate').hidden = true;
    document.getElementById('site').hidden = false;
    renderSite();
    window.scrollTo(0, 0);
  }

  const SECTIONS = [
    { id: 'story', nav: 'navStory', render: renderStory },
    { id: 'schedule', nav: 'navSchedule', render: renderSchedule },
    { id: 'party', nav: 'navParty', render: renderParty },
    { id: 'venues', nav: 'navVenues', render: renderVenues },
    { id: 'faq', nav: 'navFaq', render: renderFaq },
    { id: 'gifts', nav: 'navGifts', render: renderGifts },
    { id: 'photos', nav: 'navPhotos', render: renderPhotos },
    { id: 'rsvp', nav: 'navRsvp', render: renderRsvp }
  ];

  function renderSite() {
    const c = state.content;
    const img = c.images || {};
    applyStaticText();
    drawings();
    document.body.setAttribute('data-filter', (c.style && c.style.filter) || 'film');
    document.title = names(c);
    document.getElementById('mast-names').textContent = names(c);
    document.getElementById('mast-date').textContent = longDate(c.date);
    document.getElementById('mast-place').textContent = tx(c.location);
    const days = daysUntil(c.date);
    document.getElementById('countdown').textContent =
      days == null ? '' : days > 0 ? t('daysToGo', days) : days === 0 ? t('today') : t('married');
    const me = state.household && state.household.members.filter(function (m) { return m.me; })[0];
    document.getElementById('greeting').textContent = t('hello', me ? me.name : (state.guestName || ''));
    document.getElementById('monogram').textContent = c.couple.a.charAt(0) + ' & ' + c.couple.b.charAt(0);
    document.getElementById('foot-names').textContent = names(c);
    document.getElementById('foot-date').textContent = dotDate(c.date);
    document.getElementById('bar-rsvp').hidden = !c.rsvp;
    document.getElementById('sheet-rsvp').hidden = !c.rsvp;

    const main = document.getElementById('main');
    main.innerHTML = '';
    main.appendChild(photo(img.hero, names(c), 'hero-photo'));
    if (tx(c.hero && c.hero.tagline)) {
      main.appendChild(h('div', { class: 'welcome' }, [h('p', null, [tx(c.hero.tagline)]),
        c.rsvp ? h('a', { class: 'btn', href: '#rsvp' }, [t('rsvpButton')]) : null]));
    }

    const nav = document.getElementById('nav');
    const sheetNav = document.getElementById('sheet-nav');
    nav.innerHTML = ''; sheetNav.innerHTML = '';
    SECTIONS.forEach(function (s) {
      if (!c[s.id]) return; // hidden sections never reach the browser
      const el = s.render(c[s.id], c);
      if (!el) return;
      main.appendChild(el);
      nav.appendChild(h('li', null, [h('a', { href: '#' + s.id, 'data-section': s.id }, [t(s.nav)])]));
      sheetNav.appendChild(h('li', null, [h('a', { href: '#' + s.id, onclick: closeSheet }, [t(s.nav)])]));
    });
    watchScroll();
  }

  function sectionShell(id, titleKey, intro) {
    return h('section', { class: 'section', id: id, 'aria-labelledby': id + '-title' }, [
      h('div', { class: 'section-head' }, [
        h('h2', { class: 'section-title', id: id + '-title' }, [t(titleKey)]),
        intro ? h('p', { class: 'section-intro' }, [intro]) : null
      ])
    ]);
  }

  function renderStory(story, c) {
    const img = c.images || {};
    const sec = sectionShell('story', 'storyTitle', tx(story.intro));
    if (img.story) sec.appendChild(photo(img.story, '', 'band'));
    const list = h('ol', { class: 'timeline' });
    (story.moments || []).forEach(function (m) {
      list.appendChild(h('li', { class: 'moment' }, [
        h('div', { class: 'moment-date' }, [m.date || '']),
        h('div', null, [h('h3', null, [tx(m.title)]), tx(m.text) ? h('p', null, [tx(m.text)]) : null])
      ]));
    });
    sec.appendChild(list);
    if (img.storyAlt) sec.appendChild(photo(img.storyAlt, '', 'story-close'));
    return sec;
  }

  function renderSchedule(s, c) {
    const sec = sectionShell('schedule', 'scheduleTitle');
    sec.appendChild(h('p', { class: 'day-label' }, [longDate(c.date)]));
    // One calendar button for the ceremony part of the day, one for the reception.
    const items = s.items || [];
    const cer = items.filter(function (it) { return it.audience !== 'reception'; });
    const rec = items.filter(function (it) { return it.audience === 'reception'; });
    const span = function (list, title) {
      if (!list.length) return null;
      const main = list.filter(function (it) { return /ceremony|reception|예식|피로연|儀式|晚宴/i.test(tx(it.title)); })[0] || list[0];
      return { time: list[0].time, end: list[list.length - 1].end || list[list.length - 1].time, title: { en: title }, address: main.address, place: main.place };
    };
    sec.appendChild(h('div', { class: 'cal-links' }, [
      cer.length ? calendarLink(c, span(cer, 'Wedding ceremony'), t('calCeremony')) : null,
      rec.length ? calendarLink(c, span(rec, 'Wedding reception'), t('calReception')) : null
    ]));
    const list = h('ol', { class: 'events' });
    (s.items || []).forEach(function (it) {
      const when = (it.time || '') + (it.end ? ' – ' + it.end : '');
      const mapUrl = it.mapUrl || (it.address ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(it.address) : '');
      const links = mapUrl ? h('div', { class: 'event-links' }, [
        h('a', { class: 'text-link', href: mapUrl, target: '_blank', rel: 'noopener' }, [t('directions')])
      ]) : null;
      const text = h('div', null, [
        h('p', { class: 'event-time' }, [when]),
        h('h3', null, [tx(it.title), it.audience === 'reception' ? h('span', { class: 'tag' }, [t('receptionOnly')]) : null]),
        tx(it.place) || it.address ? h('p', { class: 'meta' }, [h('span', { html: ICON.pin }), (it.address ? it.address : tx(it.place))]) : null,
        tx(it.attire) ? h('p', { class: 'meta' }, [h('span', { html: ICON.attire }), t('attire') + ': ' + tx(it.attire)]) : null,
        tx(it.details) ? h('p', { class: 'event-details' }, [tx(it.details)]) : null,
        links
      ]);
      list.appendChild(h('li', { class: 'event' + (it.photo ? ' has-photo' : '') }, [
        h('span', { class: 'event-dot', 'aria-hidden': 'true' }),
        h('div', { class: 'event-main' }, [text, photo(it.photo, '')])
      ]));
    });
    sec.appendChild(list);
    if (tx(s.note)) sec.appendChild(h('p', { class: 'note' }, [tx(s.note)]));
    return sec;
  }

  function renderParty(p) {
    const sec = sectionShell('party', 'partyTitle');
    const grid = h('div', { class: 'party' });
    (p.people || []).forEach(function (person) {
      grid.appendChild(h('div', { class: 'person' }, [
        person.photo ? photo(person.photo, person.name) : h('div', { class: 'frame', 'aria-hidden': 'true' }, [(person.name || '?').trim().charAt(0)]),
        h('h3', null, [person.name]),
        h('p', null, [tx(person.role)])
      ]));
    });
    sec.appendChild(grid);
    return sec;
  }

  function renderVenues(v) {
    const sec = sectionShell('venues', 'venuesTitle');
    const grid = h('div', { class: 'venues' });
    (v.items || []).forEach(function (it) {
      grid.appendChild(h('article', { class: 'venue' }, [
        h('h3', null, [it.name, it.audience === 'reception' ? h('span', { class: 'tag' }, [t('receptionOnly')]) : null]),
        h('address', null, [it.address || '']),
        tx(it.note) ? h('p', null, [tx(it.note)]) : null,
        it.mapUrl ? h('a', { class: 'text-link', href: it.mapUrl, target: '_blank', rel: 'noopener' }, [t('directions')]) : null
      ]));
    });
    sec.appendChild(grid);
    if (tx(v.travel)) sec.appendChild(h('div', { class: 'travel' }, [h('h3', null, [t('travelTitle')]), h('p', null, [tx(v.travel)])]));
    return sec;
  }

  function renderFaq(f) {
    const sec = sectionShell('faq', 'faqTitle');
    const list = h('div', { class: 'faq' });
    (f.items || []).forEach(function (it) {
      if (tx(it.q)) list.appendChild(h('details', null, [h('summary', null, [tx(it.q)]), h('p', null, [tx(it.a)])]));
    });
    sec.appendChild(list);
    return sec;
  }

  function renderGifts(g) {
    const sec = sectionShell('gifts', 'giftsTitle');
    sec.appendChild(h('div', { class: 'gifts' }, [
      h('p', null, [tx(g.text)]),
      g.link ? h('a', { class: 'btn', href: g.link, target: '_blank', rel: 'noopener' }, [tx(g.linkLabel) || g.link]) : null
    ]));
    return sec;
  }

  function renderPhotos(p) {
    const items = (p.items || []).filter(function (it) { return it.url; });
    if (!items.length) return null;
    const sec = sectionShell('photos', 'galleryTitle');
    const grid = h('div', { class: 'gallery' });
    items.forEach(function (it) {
      grid.appendChild(h('figure', null, [photo(it.url, tx(it.caption)), tx(it.caption) ? h('figcaption', null, [tx(it.caption)]) : null]));
    });
    sec.appendChild(grid);
    return sec;
  }

  /* ---------- RSVP ---------- */

  function renderRsvp(r, c) {
    const img = c.images || {};
    const card = h('div', { class: 'rsvp-card', 'aria-live': 'polite' });
    const sec = h('section', { class: 'section', id: 'rsvp', 'aria-labelledby': 'rsvp-title' }, [
      h('div', { class: 'rsvp-band' }, [photo(img.rsvp, ''), card])
    ]);
    card.appendChild(h('h2', { id: 'rsvp-title' }, [t('rsvpTitle')]));
    card.appendChild(h('p', { class: 'lead' }, [(r.deadline ? t('rsvpBy', r.deadline) + ' ' : '') + tx(r.note)]));
    const body = h('div');
    card.appendChild(body);
    if (r.formUrl) {
      body.appendChild(h('a', { class: 'btn btn-wide', href: formLink(r), target: '_blank', rel: 'noopener' }, [t('rsvpOpenForm')]));
    } else if (state.rsvpDone) drawThanks(body);
    else if (state.household) drawHousehold(body, r);
    else drawFind(body);
    return sec;
  }

  // Opens the Google Form with this guest's name, email and group filled in.
  function formLink(r) {
    const p = r.formPrefill;
    const hh = state.household;
    if (!p || !hh) return r.formUrl;
    const me = hh.members.filter(function (m) { return m.me; })[0] || hh.members[0];
    const q = ['usp=pp_url'];
    function add(key, value) { if (key && value) q.push(key + '=' + encodeURIComponent(value)); }
    add(p.name, me && me.name);
    add(p.email, hh.email);
    add(p.group, hh.members.filter(function (m) { return !m.me; }).map(function (m) { return m.name; }).join('\n'));
    if (me && !me.reception) add(p.reception, p.notInvited);
    return r.formUrl + (r.formUrl.indexOf('?') === -1 ? '?' : '&') + q.join('&');
  }

  function drawFind(box) {
    box.innerHTML = '';
    const input = h('input', { id: 'find-name', type: 'text', autocomplete: 'name', placeholder: t('findPlaceholder') });
    const err = h('p', { class: 'error', role: 'alert', hidden: true });
    const btn = h('button', { class: 'btn', type: 'submit' }, [t('findButton')]);
    box.appendChild(h('form', { novalidate: true, onsubmit: function (e) {
      e.preventDefault();
      const name = input.value.trim();
      if (!name) { input.focus(); return; }
      err.hidden = true; btn.disabled = true;
      API.call('lookup', { password: state.password, name: name }).then(function (res) {
        if (!res.found) { err.textContent = t('notFound'); err.hidden = false; return; }
        state.household = res.household; state.guestName = name; store.set('wd_guest', name);
        state.content = res.content;
        renderSite();
        const target = document.getElementById('rsvp');
        if (target) target.scrollIntoView();
      }).catch(function (ex) {
        if (ex.message === 'WRONG_PASSWORD') { signOut(); return; }
        err.textContent = t('error'); err.hidden = false;
      }).finally(function () { btn.disabled = false; });
    } }, [
      h('div', { class: 'field' }, [h('label', { for: 'find-name' }, [t('findLabel')]), h('div', { class: 'find-row' }, [input, btn])]),
      err
    ]));
  }

  function toggle(name, yes, no, legend) {
    return h('div', { class: 'choice', role: 'radiogroup', 'aria-label': legend }, [
      h('span', { class: 'label', 'aria-hidden': 'true' }, [legend]),
      h('div', { class: 'toggle' }, [
        h('input', { type: 'radio', name: name, id: name + '-y', value: 'yes' }), h('label', { for: name + '-y' }, [yes]),
        h('input', { type: 'radio', name: name, id: name + '-n', value: 'no' }), h('label', { for: name + '-n' }, [no])
      ])
    ]);
  }

  function drawHousehold(box, r) {
    box.innerHTML = '';
    const hh = state.household;
    const form = h('form', { novalidate: true });
    form.appendChild(h('div', { class: 'household-head' }, [h('span', null, [t('replyingFor')])]));
    if (hh.members.some(function (m) { return m.rsvp; })) form.appendChild(h('p', { class: 'hint' }, [t('previously')]));
    hh.members.forEach(function (m, i) {
      form.appendChild(h('div', { class: 'guest' }, [
        h('h3', null, [m.name]),
        toggle('m' + i + '-ceremony', t('yes'), t('no'), t('ceremony')),
        m.reception ? toggle('m' + i + '-reception', t('yes'), t('no'), t('reception')) : null,
        h('div', { class: 'field' }, [
          h('label', { for: 'm' + i + '-diet' }, [t('dietary'), ' ', h('span', { class: 'hint' }, [t('messageOptional')])]),
          h('input', { id: 'm' + i + '-diet', type: 'text', placeholder: t('dietaryPlaceholder') })
        ])
      ]));
    });
    const email = h('input', { id: 'rsvp-email', type: 'email', autocomplete: 'email', placeholder: t('emailPlaceholder') });
    email.value = hh.email || '';
    form.appendChild(h('div', { class: 'field' }, [h('label', { for: 'rsvp-email' }, [t('email')]), email]));
    const song = r.askSong ? h('input', { id: 'rsvp-song', type: 'text' }) : null;
    if (song) form.appendChild(h('div', { class: 'field' }, [h('label', { for: 'rsvp-song' }, [t('song'), ' ', h('span', { class: 'hint' }, [t('messageOptional')])]), song]));
    const message = h('textarea', { id: 'rsvp-message' });
    form.appendChild(h('div', { class: 'field' }, [h('label', { for: 'rsvp-message' }, [t('message'), ' ', h('span', { class: 'hint' }, [t('messageOptional')])]), message]));
    const err = h('p', { class: 'error', role: 'alert', hidden: true });
    const btn = h('button', { class: 'btn', type: 'submit' }, [t('sendRsvp')]);
    form.appendChild(btn); form.appendChild(err);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      err.hidden = true;
      const read = function (n) { const el = form.querySelector('input[name="' + n + '"]:checked'); return el ? el.value === 'yes' : null; };
      let missing = false;
      const members = hh.members.map(function (m, i) {
        const ceremony = read('m' + i + '-ceremony');
        const reception = m.reception ? read('m' + i + '-reception') : false;
        if (ceremony === null || reception === null) missing = true;
        return { name: m.name, ceremony: ceremony === true, reception: reception === true, dietary: form.querySelector('#m' + i + '-diet').value.trim() };
      });
      if (missing) { err.textContent = t('answerAll'); err.hidden = false; return; }
      btn.disabled = true; btn.textContent = t('sending');
      API.call('rsvp', {
        password: state.password, name: state.guestName, lang: state.lang, members: members,
        email: email.value.trim(), song: song ? song.value.trim() : '', message: message.value.trim()
      }).then(function (res) {
        state.rsvpDone = { emailed: res.emailed, email: email.value.trim() };
        hh.members.forEach(function (m) { m.rsvp = 'done'; });
        hh.email = email.value.trim();
        drawThanks(box);
      }).catch(function (ex) {
        if (ex.message === 'WRONG_PASSWORD') { signOut(); return; }
        err.textContent = t('error'); err.hidden = false;
      }).finally(function () { btn.disabled = false; btn.textContent = t('sendRsvp'); });
    });
    box.appendChild(form);
  }

  function drawThanks(box) {
    box.innerHTML = '';
    box.appendChild(h('div', { class: 'thanks' }, [
      h('div', { html: DRAWING }),
      h('h3', null, [t('thanksTitle')]),
      h('p', null, [t('thanksBody') + (state.rsvpDone.emailed ? ' ' + t('thanksEmailed', state.rsvpDone.email) : '')]),
      h('button', { class: 'btn btn-ghost', type: 'button', onclick: function () {
        state.rsvpDone = null; drawHousehold(box, state.content.rsvp);
      } }, [t('changeReply')])
    ]));
  }

  /* ---------- Menu sheet (phones) and scroll ---------- */

  function openSheet() {
    const sheet = document.getElementById('sheet');
    sheet.hidden = false;
    document.getElementById('menu-btn').setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    const first = sheet.querySelector('a, button');
    if (first) first.focus();
  }
  function closeSheet() {
    document.getElementById('sheet').hidden = true;
    document.getElementById('menu-btn').setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  function watchScroll() {
    const bar = document.getElementById('navbar');
    const links = Array.prototype.slice.call(document.querySelectorAll('#nav a'));
    window.__wdScroll = function () {
      bar.classList.toggle('stuck', bar.getBoundingClientRect().top <= 0 && window.scrollY > 10);
      let current = null;
      links.forEach(function (a) {
        const sec = document.getElementById(a.getAttribute('data-section'));
        if (sec && sec.getBoundingClientRect().top < 140) current = a;
      });
      links.forEach(function (a) { a.classList.toggle('active', a === current); });
    };
    window.__wdScroll();
  }
  window.addEventListener('scroll', function () { if (window.__wdScroll) window.__wdScroll(); }, { passive: true });

  /* ---------- Start ---------- */

  document.getElementById('gate-form').addEventListener('submit', onGateSubmit);
  document.getElementById('sign-out').addEventListener('click', signOut);
  document.getElementById('not-you').addEventListener('click', signOut);
  document.getElementById('menu-btn').addEventListener('click', openSheet);
  document.getElementById('sheet-close').addEventListener('click', closeSheet);
  document.getElementById('sheet-rsvp').addEventListener('click', closeSheet);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !document.getElementById('sheet').hidden) closeSheet(); });
  applyStaticText();
  drawings();

  // Until the Google Sheet is connected (config.js has no URL), show only a "coming soon" card.
  if (!(window.WEDDING_CONFIG || {}).apiUrl && !window.MockBackend) {
    document.getElementById('site').hidden = true;
    document.getElementById('gate').hidden = false;
    document.getElementById('gate-form').hidden = true;
    document.querySelector('.gate-lead').hidden = true;
    document.getElementById('gate-names').hidden = true;
    document.getElementById('gate-date').textContent = t('comingSoon');
  } else if (state.password && state.guestName) {
    login(state.password, state.guestName).catch(function () { store.set('wd_pw', null); showGate(); });
  } else {
    showGate();
  }
})();
