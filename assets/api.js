// Talks to the Google Apps Script backend (or the demo backend when no URL is set).
(function () {
  async function call(action, data) {
    const payload = Object.assign({ action: action }, data || {});
    const url = (window.WEDDING_CONFIG || {}).apiUrl;
    let res;
    if (!url) {
      if (!window.MockBackend) throw new Error('NOT_CONFIGURED');
      res = await window.MockBackend.handle(JSON.parse(JSON.stringify(payload)));
    } else {
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // avoids a CORS preflight
        body: JSON.stringify(payload)
      });
      if (!r.ok) throw new Error('NETWORK');
      res = await r.json();
    }
    if (!res.ok) throw new Error(res.error || 'UNKNOWN');
    return res;
  }
  window.WeddingAPI = { call: call };
})();
