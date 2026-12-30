// Banx Games website only. Load Google Analytics after an explicit choice.
(() => {
  'use strict';
  const id = 'G-JLVML0P7ZN';
  const key = 'banx.website.analytics.v1';
  if (location.hostname !== 'banx985-gif.github.io' || document.getElementById('banx-cookies')) return;

  let loaded = false;
  function enable() {
    window['ga-disable-' + id] = false;
    if (loaded) {
      window.gtag('consent', 'update', {analytics_storage: 'granted'});
      return;
    }
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    // Keep campaign attribution without forwarding arbitrary query strings.
    const page = new URL(location.origin + location.pathname);
    const params = new URLSearchParams(location.search);
    for (const name of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
      const value = params.get(name);
      if (value && /^[a-z0-9 _.~-]{1,100}$/i.test(value)) page.searchParams.set(name, value);
    }
    gtag('js', new Date());
    gtag('config', id, {
      page_location: page.href,
      page_referrer: document.referrer.split(/[?#]/)[0],
      cookie_domain: 'none',
      cookie_prefix: 'banxsite',
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(tag);
  }

  function disable() {
    window['ga-disable-' + id] = true;
    if (loaded) window.gtag('consent', 'update', {analytics_storage: 'denied'});
    let cookies;
    try { cookies = document.cookie; } catch { return; }
    for (const pair of cookies.split(';')) {
      const name = pair.trim().split('=')[0];
      if (/^banxsite_ga(?:_[A-Z0-9]+)?$/i.test(name)) {
        document.cookie = name + '=; Path=/; Max-Age=0; SameSite=Lax; Secure';
      }
    }
  }

  const style = document.createElement('style');
  style.textContent = `
    #banx-cookies:not([hidden]){display:flex;flex-wrap:wrap;align-items:center;gap:10px 20px}
    #banx-cookies{position:sticky;bottom:0;z-index:100;margin:0 auto;
      max-width:60rem;max-height:45vh;overflow:auto;padding:12px 18px;
      padding-bottom:calc(12px + env(safe-area-inset-bottom,0px));
      color:#fff;background:#1b173b;border:1px solid #635496;
      border-radius:16px 16px 0 0;box-shadow:0 -6px 30px #05031f66;
      font:normal 0.94rem/1.4 DM,Arial,sans-serif}
    #banx-cookies p{flex:1 1 18rem;margin:0;color:inherit;font:inherit}
    #banx-cookies a,#banx-cookie-settings{color:#78f4fc;text-decoration:underline}
    #banx-cookies div{display:flex;flex-wrap:wrap;gap:10px}
    #banx-cookies button,#banx-cookie-settings{font:inherit;cursor:pointer;min-height:44px}
    #banx-cookies button{font-weight:700;padding:6px 16px;border-radius:12px;
      background:#312954;border:1px solid #9c91da;color:#fff}
    #banx-cookies button:is(:hover,:focus-visible){background:#4d427c}
    #banx-cookie-settings{background:none;border:none;padding:0;font-size:.94rem}
  `;
  document.head.append(style);
  const notice = document.createElement('div');
  notice.id = 'banx-cookies';
  notice.setAttribute('role', 'region');
  notice.setAttribute('aria-label', 'Website analytics');
  notice.innerHTML = `<p>Can we use Google Analytics cookies to see which pages people visit?
    <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses data</a></p>
    <div><button type="button" value="no">No thanks</button><button type="button" value="yes">Allow</button></div>`;
  const settings = document.createElement('button');
  settings.id = 'banx-cookie-settings';
  settings.type = 'button';
  settings.textContent = 'Cookie settings';
  settings.setAttribute('aria-controls', notice.id);
  const footer = document.querySelector('footer nav, footer .footLinks') || document.querySelector('footer');
  (footer || document.body).append(settings);
  document.body.append(notice);

  function readChoice() {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function show(open) {
    notice.hidden = !open;
    settings.setAttribute('aria-expanded', String(open));
  }
  function apply(choice) {
    show(choice !== 'yes' && choice !== 'no');
    if (choice === 'yes') {
      if (!loaded || window['ga-disable-' + id]) enable();
    }
    else if (loaded) disable();
  }
  settings.addEventListener('click', () => {
    show(true);
    notice.querySelector('button').focus();
  });
  notice.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => {
      try { localStorage.setItem(key, button.value); } catch { /* This page only. */ }
      apply(button.value);
    });
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(readChoice());
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) apply(readChoice());
  });
  apply(readChoice());
})();
