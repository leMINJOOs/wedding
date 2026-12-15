// Admin page: RSVP overview, website editor and guest emails.
(function () {
  'use strict';

  const API = window.WeddingAPI;
  const LANGS = [
    { code: 'en', name: 'English' },
    { code: 'ko', name: '한국어' },
    { code: 'zh', name: '中文' }
  ];
  const AUDIENCE_ITEM = { key: 'audience', label: 'Who can see this', type: 'select',
    options: [['all', 'Everyone'], ['reception', 'Reception guests only']] };

  // What can be edited in each part of the website.
  const SCHEMA = [
    { id: 'home', label: 'Home', alwaysOn: true, fields: [
      { path: 'couple.a', label: 'First name', type: 'text' },
      { path: 'couple.b', label: "Partner's first name", type: 'text' },
      { path: 'date', label: 'Wedding date and start time', type: 'datetime-local' },
      { path: 'location', label: 'Location', type: 'text', i18n: true },
      { path: 'hero.tagline', label: 'Welcome message', type: 'textarea', i18n: true },
      { path: 'images.hero', label: 'Main photo (top of the page and the password screen)', type: 'image' },
      { path: 'style.filter', label: 'Photo filter', type: 'select', hint: 'Applied to every photo so they match the colours of the site.',
        options: [['film', 'Warm film (matches the sand and navy)'], ['bw', 'Black and white'], ['none', 'No filter']] }
    ] },
    { id: 'story', label: 'Our story', fields: [
      { path: 'story.intro', label: 'Introduction', type: 'textarea', i18n: true },
      { path: 'images.story', label: 'Photo above the story', type: 'image' },
      { path: 'images.storyAlt', label: 'Photo below the story', type: 'image' }
    ], list: { path: 'story.moments', label: 'Moment', add: 'Add a moment', fields: [
      { key: 'date', label: 'When', type: 'text', hint: 'For example 2020, Summer 2021 or 12 Feb 2021' },
      { key: 'title', label: 'Title', type: 'text', i18n: true },
      { key: 'text', label: 'What happened', type: 'textarea', i18n: true }
    ], blank: { date: '', title: {}, text: {} } } },
    { id: 'schedule', label: 'Schedule', fields: [
      { path: 'schedule.note', label: 'Note under the schedule', type: 'textarea', i18n: true }
    ], list: { path: 'schedule.items', label: 'Event', add: 'Add an event', fields: [
      { key: 'time', label: 'Starts', type: 'text', hint: 'For example 11:00 am' },
      { key: 'end', label: 'Ends (optional)', type: 'text', hint: 'For example 12:00 pm' },
      { key: 'title', label: 'What', type: 'text', i18n: true },
      { key: 'place', label: 'Place name', type: 'text', i18n: true },
      { key: 'address', label: 'Street address (optional)', type: 'text', hint: 'Adds a Directions link' },
      { key: 'attire', label: 'Attire (optional)', type: 'text', i18n: true },
      { key: 'details', label: 'Details (optional)', type: 'textarea', i18n: true },
      { key: 'photo', label: 'Photo (optional)', type: 'image' },
      AUDIENCE_ITEM
    ], blank: { time: '', end: '', title: {}, place: {}, address: '', attire: {}, details: {}, photo: '', audience: 'all' } } },
    { id: 'party', label: 'Wedding party', list: { path: 'party.people', label: 'Person', add: 'Add a person', fields: [
      { key: 'name', label: 'Name', type: 'text' },
      { key: 'role', label: 'Role', type: 'text', i18n: true, hint: 'For example Bridesmaid or Best man' },
      { key: 'photo', label: 'Photo (optional)', type: 'image' }
    ], blank: { name: '', role: {}, photo: '' } } },
    { id: 'venues', label: 'Venues & travel', fields: [
      { path: 'venues.travel', label: 'Getting there (parking, trains)', type: 'textarea', i18n: true }
    ], list: { path: 'venues.items', label: 'Venue', add: 'Add a venue', fields: [
      { key: 'name', label: 'Venue name', type: 'text' },
      { key: 'address', label: 'Address', type: 'text' },
      { key: 'mapUrl', label: 'Google Maps link', type: 'url' },
      { key: 'note', label: 'Note', type: 'textarea', i18n: true },
      AUDIENCE_ITEM
    ], blank: { name: '', address: '', mapUrl: '', note: {}, audience: 'all' } } },
    { id: 'faq', label: 'Questions', list: { path: 'faq.items', label: 'Question', add: 'Add a question', fields: [
      { key: 'q', label: 'Question', type: 'text', i18n: true },
      { key: 'a', label: 'Answer', type: 'textarea', i18n: true }
    ], blank: { q: {}, a: {} } } },
    { id: 'gifts', label: 'Gifts', fields: [
      { path: 'gifts.text', label: 'Message about gifts', type: 'textarea', i18n: true },
      { path: 'gifts.link', label: 'Registry link (optional)', type: 'url' },
      { path: 'gifts.linkLabel', label: 'Button text', type: 'text', i18n: true }
    ] },
    { id: 'photos', label: 'Gallery', list: { path: 'photos.items', label: 'Photo', add: 'Add a photo', fields: [
      { key: 'url', label: 'Photo', type: 'image' },
      { key: 'caption', label: 'Caption (optional)', type: 'text', i18n: true }
    ], blank: { url: '', caption: {} } } },
    { id: 'rsvp', label: 'RSVP', fields: [
      { path: 'rsvp.formUrl', label: 'Google Form link', type: 'url', hint: 'The RSVP button opens this form. Leave it empty to use the built-in RSVP form instead, which saves to the RSVPs tab and emails guests a confirmation.' },
      { path: 'rsvp.deadline', label: 'Reply by', type: 'text', hint: 'Shown as written, for example 30 November 2027' },
      { path: 'rsvp.note', label: 'Instructions', type: 'textarea', i18n: true },
      { path: 'images.rsvp', label: 'Photo behind the RSVP card', type: 'image' },
      { path: 'rsvp.askSong', label: 'Ask guests for a song request', type: 'checkbox' }
    ] }
  ];

  const state = {
    password: sessionStorage.getItem('wd_admin') || null,
    data: null,        // last response from adminGet
    draft: null,       // content being edited
    dirty: false,
    section: 'home',
    lang: 'en',
    tab: 'rsvps'
  };

  /* ---------- Helpers ---------- */

  function h(tag, attrs, children) {
    const el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      const v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'value') el.value = v;
      else if (k === 'checked') el.checked = !!v;
      else if (k.indexOf('on') === 0) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    (children || []).forEach(function (c) {
      if (c == null || c === false) return;
      el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    });
    return el;
  }
  function getPath(obj, path) {
    return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
  }
  function setPath(obj, path, value) {
    const keys = path.split('.');
    let o = obj;
    keys.slice(0, -1).forEach(function (k) { if (o[k] == null || typeof o[k] !== 'object') o[k] = {}; o = o[k]; });
    o[keys[keys.length - 1]] = value;
  }
  let uid = 0;
  function nextId() { uid += 1; return 'f' + uid; }

  // Turns a Google Drive share link into a direct image link.
  function imageUrl(url) {
    url = String(url || '').trim();
    const m = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/);
    return m ? 'https://lh3.googleusercontent.com/d/' + m[1] : url;
  }

  // Resizes a photo in the browser to at most 2000px so uploads are quick.
  function shrink(file) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onerror = function () { reject(new Error('Could not read that file.')); };
      reader.onload = function () {
        const img = new Image();
        img.onerror = function () { reject(new Error('That file is not a photo this browser can open.')); };
        img.onload = function () {
          const scale = Math.min(1, 2000 / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function toast(msg, bad) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.toggle('bad', !!bad);
    el.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { el.hidden = true; }, 4200);
  }
  function friendly(ex) {
    if (ex.message === 'WRONG_PASSWORD') return 'That admin password is wrong.';
    if (ex.message === 'NOT_CONFIGURED') return 'Add your Apps Script web app URL to config.js first.';
    if (ex.message === 'NETWORK' || ex.name === 'TypeError') return "Can't reach Google right now. Check your connection.";
    return ex.message;
  }

  /* ---------- Sign in ---------- */

  function signIn(password) {
    return API.call('adminGet', { password: password }).then(function (res) {
      state.password = password;
      sessionStorage.setItem('wd_admin', password);
      load(res);
      document.getElementById('login').hidden = true;
      document.getElementById('app').hidden = false;
    });
  }

  function load(res) {
    state.data = res;
    state.draft = JSON.parse(JSON.stringify(res.content));
    setDirty(false);
    document.getElementById('sheet-link').href = res.sheetUrl || '#';
    renderAll();
  }

  function refresh() {
    return API.call('adminGet', { password: state.password }).then(load);
  }

  function renderAll() {
    renderRsvps();
    renderWebsite();
    renderEmails();
  }

  /* ---------- Tabs ---------- */

  function showTab(tab) {
    state.tab = tab;
    document.querySelectorAll('.admin-tabs button').forEach(function (b) {
      b.setAttribute('aria-selected', String(b.getAttribute('data-tab') === tab));
    });
    ['rsvps', 'website', 'emails'].forEach(function (id) {
      document.getElementById('panel-' + id).hidden = id !== tab;
    });
  }

  /* ---------- RSVPs ---------- */

  function renderRsvps() {
    const panel = document.getElementById('panel-rsvps');
    const d = state.data;
    const guests = d.guests || [];
    const replied = guests.filter(function (g) { return g.rsvp; });
    const ceremonyYes = (d.rsvps || []).filter(function (r) { return r.ceremony === 'Yes'; }).length;
    const receptionInvited = guests.filter(function (g) { return g.invite.indexOf('Reception') !== -1; }).length;
    const receptionYes = (d.rsvps || []).filter(function (r) { return r.reception === 'Yes'; }).length;

    function stat(label, value, of) {
      return h('div', { class: 'stat' }, [
        h('p', null, [label]),
        h('strong', null, [value + (of != null ? ' / ' + of : '')]),
        of ? h('div', { class: 'bar', 'aria-hidden': 'true' }, [(function () {
          const i = h('i'); i.style.width = Math.min(100, Math.round(value / of * 100)) + '%'; return i;
        })()]) : null
      ]);
    }

    panel.innerHTML = '';
    panel.appendChild(h('h2', null, ['RSVPs']));
    panel.appendChild(h('p', { class: 'lead' }, ['Live from your Google Sheet. Every guest needs a row on the Guests tab, because guests sign in with their name. If the RSVP button points to a Google Form, the answers go to that form\'s responses instead of this page.']));
    panel.appendChild(h('div', { class: 'actions', style: 'margin-bottom:20px' }, [
      h('button', { class: 'btn btn-ghost', type: 'button', onclick: function () {
        if (state.dirty && !confirm('Refreshing will discard your unsaved website changes. Continue?')) return;
        refresh().then(function () { toast('Refreshed.'); }).catch(function (ex) { toast(friendly(ex), true); });
      } }, ['Refresh']),
      h('button', { class: 'btn btn-ghost', type: 'button', onclick: function (e) {
        if (state.dirty && !confirm('Syncing will discard your unsaved website changes. Continue?')) return;
        const btn = e.currentTarget;
        btn.disabled = true; btn.textContent = 'Syncing…';
        API.call('adminSync', { password: state.password }).then(function (res) {
          return refresh().then(function () { alert(res.message || 'Guest list synced.'); });
        }).catch(function (ex) { toast(friendly(ex), true); })
          .finally(function () { btn.disabled = false; btn.textContent = 'Sync guests from planning sheet'; });
      } }, ['Sync guests from planning sheet'])
    ]));

    panel.appendChild(h('div', { class: 'stats' }, [
      stat('Replied', replied.length, guests.length),
      stat('Coming to the ceremony', ceremonyYes, guests.length),
      stat('Coming to the reception', receptionYes, receptionInvited),
      stat('Not replied yet', guests.length - replied.length)
    ]));

    const diet = (d.rsvps || []).filter(function (r) { return r.dietary; });
    const notes = (d.rsvps || []).filter(function (r, i, arr) {
      return (r.message || r.song) && arr.findIndex(function (x) { return x.household === r.household; }) === i;
    });
    panel.appendChild(h('div', { class: 'two-col' }, [
      h('div', { class: 'panel' }, [
        h('h3', null, ['Dietary needs']),
        diet.length ? h('ul', { class: 'notes' }, diet.map(function (r) {
          return h('li', null, [h('span', { class: 'who' }, [r.name]), ': ' + r.dietary]);
        })) : h('p', { class: 'empty' }, ['None yet.'])
      ]),
      h('div', { class: 'panel' }, [
        h('h3', null, ['Messages and song requests']),
        notes.length ? h('ul', { class: 'notes' }, notes.map(function (r) {
          return h('li', null, [
            h('span', { class: 'who' }, [r.household]),
            r.message ? h('div', null, [r.message]) : null,
            r.song ? h('div', { class: 'hint' }, ['Song: ' + r.song]) : null
          ]);
        })) : h('p', { class: 'empty' }, ['None yet.'])
      ])
    ]));

    // Guest table
    const search = h('input', { type: 'text', placeholder: 'Search guests', 'aria-label': 'Search guests' });
    const filter = h('select', { 'aria-label': 'Filter guests' }, [
      h('option', { value: 'all' }, ['Everyone']),
      h('option', { value: 'replied' }, ['Replied']),
      h('option', { value: 'waiting' }, ['Not replied yet']),
      h('option', { value: 'reception' }, ['Invited to reception'])
    ]);
    const tbody = h('tbody');
    function draw() {
      const q = search.value.toLowerCase();
      tbody.innerHTML = '';
      guests.filter(function (g) {
        if (q && (g.name + ' ' + g.household).toLowerCase().indexOf(q) === -1) return false;
        if (filter.value === 'replied') return !!g.rsvp;
        if (filter.value === 'waiting') return !g.rsvp;
        if (filter.value === 'reception') return g.invite.indexOf('Reception') !== -1;
        return true;
      }).forEach(function (g) {
        const cls = !g.rsvp ? '' : g.rsvp.indexOf('Not') === 0 ? 'no' : 'yes';
        tbody.appendChild(h('tr', null, [
          h('td', null, [g.name]),
          h('td', null, [g.household === g.name ? '' : g.household]),
          h('td', null, [g.invite]),
          h('td', null, [h('span', { class: 'pill ' + cls }, [g.rsvp || 'Waiting'])]),
          h('td', null, [g.email || ''])
        ]));
      });
      if (!tbody.childElementCount) tbody.appendChild(h('tr', null, [h('td', { colspan: '5', class: 'empty' }, ['No guests match.'])]));
    }
    search.addEventListener('input', draw);
    filter.addEventListener('change', draw);
    panel.appendChild(h('div', { class: 'panel' }, [
      h('h3', null, ['Guest list']),
      h('div', { class: 'table-tools' }, [search, filter]),
      h('div', { class: 'table-wrap' }, [h('table', null, [
        h('thead', null, [h('tr', null, ['Name', 'Group', 'Invited to', 'RSVP', 'Email'].map(function (x) { return h('th', { scope: 'col' }, [x]); }))]),
        tbody
      ])])
    ]));
    draw();
  }

  /* ---------- Website editor ---------- */

  function setDirty(v) {
    state.dirty = v;
    document.getElementById('savebar').hidden = !v;
  }

  function renderWebsite() {
    const panel = document.getElementById('panel-website');
    panel.innerHTML = '';
    panel.appendChild(h('h2', null, ['Website']));
    panel.appendChild(h('p', { class: 'lead' }, ['Turn a section on when it is ready. Hidden sections are not sent to guests at all. Write in English first, then switch language to add Korean and Chinese. Empty translations fall back to English.']));

    const list = h('ul', { class: 'section-list' });
    SCHEMA.forEach(function (s) {
      const sec = state.draft.sections[s.id];
      const visible = s.alwaysOn || (sec && sec.visible);
      const li = h('li', { class: s.id === state.section ? 'current' : '' }, [
        h('button', { class: 'pick', type: 'button', 'aria-current': s.id === state.section ? 'true' : null, onclick: function () {
          state.section = s.id; renderWebsite();
        } }, [s.label, h('span', { class: 'state' }, [s.alwaysOn ? 'Always shown' : visible ? 'Shown to guests' : 'Hidden'])]),
        s.alwaysOn ? null : h('label', { class: 'switch' }, [
          h('input', { type: 'checkbox', checked: visible, 'aria-label': 'Show ' + s.label + ' to guests', onchange: function (e) {
            if (!state.draft.sections[s.id]) state.draft.sections[s.id] = {};
            state.draft.sections[s.id].visible = e.target.checked;
            setDirty(true);
            renderWebsite();
          } }),
          h('span')
        ])
      ]);
      list.appendChild(li);
    });

    const s = SCHEMA.filter(function (x) { return x.id === state.section; })[0];
    const form = h('div', { class: 'panel' });
    const langTabs = h('div', { class: 'lang-tabs', role: 'group', 'aria-label': 'Editing language' }, LANGS.map(function (l) {
      return h('button', { type: 'button', 'aria-pressed': String(l.code === state.lang), onclick: function () {
        state.lang = l.code; renderWebsite();
      } }, [l.name]);
    }));
    form.appendChild(h('div', { class: 'edit-head' }, [h('h3', null, [s.label]), langTabs]));
    form.appendChild(h('p', { class: 'hint' }, [state.lang === 'en'
      ? 'Just edit the English. When you save, the Korean and Chinese versions are translated for you.'
      : 'This was translated from English. Fix anything here and save; it stays as you wrote it until you change the English again.']));
    if (!s.alwaysOn && !(state.draft.sections[s.id] || {}).visible) {
      form.appendChild(h('p', { class: 'hidden-note' }, ['This section is hidden. Guests will not see it until you switch it on and save.']));
    }

    (s.fields || []).forEach(function (f) {
      form.appendChild(fieldEditor(f, function () { return getPath(state.draft, f.path); }, function (v) { setPath(state.draft, f.path, v); }));
    });

    if (s.list) {
      let items = getPath(state.draft, s.list.path);
      if (!Array.isArray(items)) { items = []; setPath(state.draft, s.list.path, items); }
      items.forEach(function (item, i) {
        const box = h('div', { class: 'item' }, [
          h('div', { class: 'item-head' }, [
            h('strong', null, [s.list.label + ' ' + (i + 1)]),
            h('div', { class: 'item-tools' }, [
              h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Move up', disabled: i === 0, onclick: function () { move(items, i, -1); } }, ['↑']),
              h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Move down', disabled: i === items.length - 1, onclick: function () { move(items, i, 1); } }, ['↓']),
              h('button', { class: 'icon-btn danger', type: 'button', onclick: function () {
                if (!confirm('Remove ' + s.list.label.toLowerCase() + ' ' + (i + 1) + '?')) return;
                items.splice(i, 1); setDirty(true); renderWebsite();
              } }, ['Remove'])
            ])
          ])
        ]);
        s.list.fields.forEach(function (f) {
          box.appendChild(fieldEditor(f, function () { return item[f.key]; }, function (v) { item[f.key] = v; }));
        });
        form.appendChild(box);
      });
      form.appendChild(h('button', { class: 'btn btn-ghost', type: 'button', onclick: function () {
        items.push(JSON.parse(JSON.stringify(s.list.blank))); setDirty(true); renderWebsite();
      } }, [s.list.add]));
    }

    panel.appendChild(h('div', { class: 'editor' }, [list, form]));
  }

  function move(items, i, dir) {
    const j = i + dir;
    const tmp = items[i]; items[i] = items[j]; items[j] = tmp;
    setDirty(true); renderWebsite();
  }

  function fieldEditor(f, get, set) {
    const id = nextId();
    const label = h('label', { for: id }, [f.label]);
    const wrap = h('div', { class: 'field' });

    if (f.type === 'checkbox') {
      wrap.appendChild(h('label', { class: 'check', for: id }, [
        h('input', { id: id, type: 'checkbox', checked: !!get(), onchange: function (e) { set(e.target.checked); setDirty(true); } }),
        f.label
      ]));
      return wrap;
    }

    if (f.type === 'select') {
      const sel = h('select', { id: id, onchange: function (e) { set(e.target.value); setDirty(true); } },
        f.options.map(function (o) { return h('option', { value: o[0] }, [o[1]]); }));
      sel.value = get() || f.options[0][0];
      wrap.appendChild(label);
      if (f.hint) wrap.appendChild(h('span', { class: 'hint' }, [f.hint]));
      wrap.appendChild(sel);
      return wrap;
    }

    let value, english = '';
    if (f.i18n) {
      let obj = get();
      if (obj == null || typeof obj !== 'object') { obj = { en: obj || '' }; set(obj); }
      value = obj[state.lang] || '';
      english = obj.en || '';
    } else {
      value = get() || '';
    }

    const onInput = function (e) {
      let v = e.target.value;
      if (f.type === 'image') v = imageUrl(v);
      if (f.i18n) { const obj = get(); obj[state.lang] = v; }
      else set(v);
      setDirty(true);
      if (f.type === 'image') { preview.src = v; preview.hidden = !v; }
    };

    const input = f.type === 'textarea'
      ? h('textarea', { id: id, oninput: onInput, lang: state.lang === 'zh' ? 'zh-Hant-HK' : state.lang }, [])
      : h('input', { id: id, type: f.type === 'image' || f.type === 'url' ? 'url' : f.type, oninput: onInput,
          placeholder: f.type === 'image' ? 'Paste a Google Drive share link or image address' : null,
          lang: f.i18n ? (state.lang === 'zh' ? 'zh-Hant-HK' : state.lang) : null });
    input.value = value;

    wrap.appendChild(label);
    if (f.hint) wrap.appendChild(h('span', { class: 'hint' }, [f.hint]));
    if (f.type === 'image') wrap.appendChild(h('span', { class: 'hint' }, ['Upload a photo from your phone or computer, or paste a Google Drive share link.']));
    wrap.appendChild(input);
    if (f.type === 'image') {
      const fileInput = h('input', { type: 'file', accept: 'image/*', class: 'sr-only', id: id + '-file' });
      const upBtn = h('label', { class: 'btn btn-ghost upload-btn', for: id + '-file' }, ['Upload photo']);
      fileInput.addEventListener('change', function () {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        upBtn.textContent = 'Uploading…';
        shrink(file).then(function (dataUrl) {
          return API.call('adminUpload', { password: state.password, name: file.name, dataUrl: dataUrl });
        }).then(function (r) {
          input.value = r.url;
          input.dispatchEvent(new Event('input'));
          toast('Photo uploaded. Press Save changes to put it on the website.');
        }).catch(function (ex) { toast(friendly(ex), true); })
          .finally(function () { upBtn.textContent = 'Upload photo'; fileInput.value = ''; });
      });
      wrap.appendChild(h('div', { class: 'upload-row' }, [fileInput, upBtn]));
    }
    if (f.i18n && state.lang !== 'en' && english) wrap.appendChild(h('p', { class: 'english-hint' }, ['English: ' + english]));
    const preview = h('img', { class: 'thumb', alt: '', src: f.type === 'image' && value ? value : null, hidden: !(f.type === 'image' && value) });
    if (f.type === 'image') wrap.appendChild(preview);
    return wrap;
  }

  function save() {
    const btn = document.getElementById('save');
    btn.disabled = true; btn.textContent = 'Saving…';
    API.call('adminSave', { password: state.password, content: state.draft }).then(function (res) {
      if (res && res.content) state.draft = res.content;
      state.data.content = JSON.parse(JSON.stringify(state.draft));
      setDirty(false);
      renderWebsite();
      toast('Saved' + (res && res.translated ? ', with ' + res.translated + ' translation' + (res.translated === 1 ? '' : 's') + ' updated' : '') + '. Guests will see the changes when they reload the website.');
    }).catch(function (ex) { toast(friendly(ex), true); })
      .finally(function () { btn.disabled = false; btn.textContent = 'Save changes'; });
  }

  /* ---------- Emails ---------- */

  const AUDIENCES = [
    ['all', 'All guests with an email'],
    ['noreply', "Guests who haven't replied"],
    ['attending', 'Guests who are coming'],
    ['reception', 'Reception guests'],
    ['ceremony', 'Ceremony-only guests'],
    ['custom', 'Specific email addresses']
  ];
  const ATTACH_LIMIT = 15 * 1024 * 1024;

  function typedEmails(text) {
    const seen = {};
    return String(text || '').split(/[\s,;]+/).filter(function (x) {
      const ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x) && !seen[x.toLowerCase()];
      if (ok) seen[x.toLowerCase()] = true;
      return ok;
    });
  }

  function readFiles(files) {
    return Promise.all(Array.prototype.map.call(files, function (f) {
      return new Promise(function (resolve, reject) {
        const reader = new FileReader();
        reader.onerror = function () { reject(new Error('Could not read ' + f.name + '.')); };
        reader.onload = function () {
          resolve({ name: f.name, type: f.type || 'application/octet-stream', data: String(reader.result).split(',')[1] || '' });
        };
        reader.readAsDataURL(f);
      });
    }));
  }

  function sizeLabel(bytes) {
    return bytes > 1024 * 1024 ? (bytes / 1024 / 1024).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
  }

  function renderEmails() {
    const panel = document.getElementById('panel-emails');
    const d = state.data;
    panel.innerHTML = '';
    panel.appendChild(h('h2', null, ['Emails']));
    panel.appendChild(h('p', { class: 'lead' }, ['Emails go out from the address next to from_email on the Settings tab of your Google Sheet. Write {name} and it becomes each guest\'s first name. Guests who share an email address get one email.']));

    const aud = h('select', { id: 'em-aud' }, AUDIENCES.map(function (a) { return h('option', { value: a[0] }, [a[1]]); }));
    const subj = h('input', { id: 'em-subj', type: 'text', placeholder: 'Save the date: 12 February 2028' });
    const body = h('textarea', { id: 'em-body', rows: '10' });
    body.value = 'Hi {name},\n\nWe\'re getting married! Please save Saturday 12 February 2028.\n\nAll the details and the RSVP are on our website. The password is: \n\nWith love,\nLewis & Abby';
    const counts = {};
    AUDIENCES.forEach(function (a) { counts[a[0]] = countAudience(a[0]); });
    const countLine = h('p', { class: 'hint' }, [counts.all + ' email addresses']);
    const to = h('textarea', { id: 'em-to', rows: '3', placeholder: 'aunty@example.com, friend@example.com' });
    const toField = h('div', { class: 'field' }, [
      h('label', { for: 'em-to' }, ['Email addresses']), to,
      h('p', { class: 'hint' }, ['Separate them with commas or new lines. Guests on your list still get their own name for {name}; anyone else gets "there".'])
    ]);
    toField.hidden = true;
    function howMany() { return aud.value === 'custom' ? typedEmails(to.value).length : counts[aud.value]; }
    function updateCount() {
      toField.hidden = aud.value !== 'custom';
      countLine.textContent = howMany() + ' email address' + (howMany() === 1 ? '' : 'es');
    }
    aud.addEventListener('change', updateCount);
    to.addEventListener('input', updateCount);

    const files = h('input', { id: 'em-files', type: 'file', multiple: true });
    const fileList = h('p', { class: 'hint' }, ['Up to 15 MB in total, for example a PDF invitation or a map.']);
    files.addEventListener('change', function () {
      const list = Array.prototype.slice.call(files.files);
      const total = list.reduce(function (n, f) { return n + f.size; }, 0);
      if (total > ATTACH_LIMIT) {
        toast('Those files add up to ' + sizeLabel(total) + '. Keep attachments under 15 MB in total.', true);
        files.value = '';
        fileList.textContent = 'Up to 15 MB in total, for example a PDF invitation or a map.';
        return;
      }
      fileList.textContent = list.length ? list.map(function (f) { return f.name + ' (' + sizeLabel(f.size) + ')'; }).join(', ') : 'Up to 15 MB in total, for example a PDF invitation or a map.';
    });

    const sendBtn = h('button', { class: 'btn', type: 'button' }, ['Send email']);
    const testBtn = h('button', { class: 'btn btn-ghost', type: 'button' }, ['Send a test to me']);
    testBtn.addEventListener('click', function () {
      if (!subj.value.trim() || !body.value.trim()) { toast('Add a subject and a message first.', true); return; }
      testBtn.disabled = true;
      readFiles(files.files)
        .then(function (attachments) {
          return API.call('adminTestEmail', { password: state.password, subject: subj.value, body: body.value, attachments: attachments });
        })
        .then(function (r) { toast('Test sent to ' + r.to + '.'); })
        .catch(function (ex) { toast(friendly(ex), true); })
        .finally(function () { testBtn.disabled = false; });
    });
    sendBtn.addEventListener('click', function () {
      if (!subj.value.trim() || !body.value.trim()) { toast('Add a subject and a message first.', true); return; }
      const n = howMany();
      if (!n) { toast(aud.value === 'custom' ? 'Type at least one email address.' : 'No guests in that group have an email address yet.', true); return; }
      const attachNote = files.files.length ? ' with ' + files.files.length + ' attachment' + (files.files.length === 1 ? '' : 's') : '';
      if (!confirm('Send "' + subj.value.trim() + '"' + attachNote + ' to ' + n + ' email address' + (n === 1 ? '' : 'es') + '? This cannot be undone.')) return;
      sendBtn.disabled = true; sendBtn.textContent = 'Sending…';
      readFiles(files.files)
        .then(function (attachments) {
          return API.call('adminEmail', { password: state.password, audience: aud.value, to: to.value, subject: subj.value, body: body.value, attachments: attachments });
        })
        .then(function (r) {
          toast(r.remaining ? 'Sent ' + r.sent + '. Gmail\'s daily limit was reached, so press "Send the rest" tomorrow for the other ' + r.remaining + '.' : 'Sent to ' + r.sent + ' email addresses.');
          return refresh();
        })
        .catch(function (ex) { toast(friendly(ex), true); })
        .finally(function () { sendBtn.disabled = false; sendBtn.textContent = 'Send email'; });
    });

    const compose = h('div', { class: 'panel' }, [
      h('h3', null, ['New email']),
      h('div', { class: 'field' }, [h('label', { for: 'em-aud' }, ['Send to']), aud, countLine]),
      toField,
      h('div', { class: 'field' }, [h('label', { for: 'em-subj' }, ['Subject']), subj]),
      h('div', { class: 'field' }, [h('label', { for: 'em-body' }, ['Message']), body]),
      h('div', { class: 'field' }, [h('label', { for: 'em-files' }, ['Attachments (optional)']), files, fileList]),
      h('div', { class: 'actions' }, [sendBtn, testBtn]),
      h('p', { class: 'quota' }, ['Gmail lets this account send to about ' + d.quota + ' more people today. The limit resets every 24 hours.'])
    ]);

    const past = h('div', { class: 'panel' }, [h('h3', null, ['Sent emails'])]);
    if (!(d.emails || []).length) past.appendChild(h('p', { class: 'empty' }, ['Nothing sent yet.']));
    else past.appendChild(h('ul', { class: 'notes' }, d.emails.map(function (e) {
      const left = e.total - e.sent;
      return h('li', null, [
        h('div', { class: 'who' }, [e.subject]),
        h('div', { class: 'hint' }, [e.created + ', sent to ' + e.sent + ' of ' + e.total]),
        left > 0 ? h('button', { class: 'btn btn-ghost', type: 'button', style: 'margin-top:8px', onclick: function (ev) {
          ev.target.disabled = true;
          API.call('adminContinue', { password: state.password, id: e.id })
            .then(function (r) { toast('Sent ' + r.sent + ' more.' + (r.remaining ? ' ' + r.remaining + ' still to go tomorrow.' : '')); return refresh(); })
            .catch(function (ex) { toast(friendly(ex), true); ev.target.disabled = false; });
        } }, ['Send the rest (' + left + ')']) : null
      ]);
    })));

    panel.appendChild(h('div', { class: 'email-grid' }, [compose, past]));
  }

  function countAudience(a) {
    const seen = {};
    (state.data.guests || []).forEach(function (g) {
      if (!g.email || g.email.indexOf('@') === -1) return;
      const reception = g.invite.indexOf('Reception') !== -1;
      const ok = a === 'all' || (a === 'reception' && reception) || (a === 'ceremony' && !reception) ||
        (a === 'attending' && g.rsvp.indexOf('Attending') === 0) || (a === 'noreply' && !g.rsvp);
      if (ok) seen[g.email.toLowerCase()] = true;
    });
    return Object.keys(seen).length;
  }

  /* ---------- Start ---------- */

  document.getElementById('login-form').addEventListener('submit', function (e) {
    e.preventDefault();
    const input = document.getElementById('admin-password');
    const err = document.getElementById('login-error');
    const btn = e.target.querySelector('button');
    err.hidden = true; btn.disabled = true;
    signIn(input.value).catch(function (ex) { err.textContent = friendly(ex); err.hidden = false; })
      .finally(function () { btn.disabled = false; });
  });
  document.querySelectorAll('.admin-tabs button').forEach(function (b) {
    b.addEventListener('click', function () { showTab(b.getAttribute('data-tab')); });
  });
  document.getElementById('save').addEventListener('click', save);
  document.getElementById('discard').addEventListener('click', function () {
    state.draft = JSON.parse(JSON.stringify(state.data.content));
    setDirty(false); renderWebsite();
  });
  document.getElementById('admin-signout').addEventListener('click', function () {
    if (state.dirty && !confirm('You have unsaved changes. Sign out anyway?')) return;
    sessionStorage.removeItem('wd_admin');
    location.reload();
  });
  window.addEventListener('beforeunload', function (e) { if (state.dirty) { e.preventDefault(); e.returnValue = ''; } });

  if (state.password) {
    signIn(state.password).catch(function () { sessionStorage.removeItem('wd_admin'); });
  }
})();
