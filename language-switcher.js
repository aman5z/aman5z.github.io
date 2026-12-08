// Language switcher for aman5z.in (uses Google Translate)
(() => {
  const langs = { en: 'English', ar: 'العربية', hi: 'हिन्दी', ml: 'മലയാളം' };
  let lang = localStorage.getItem('portfolio-lang');
  if (!langs[lang]) lang = 'en';

  document.head.insertAdjacentHTML('beforeend', `<style>
  #lang { position: fixed; top: 20px; right: 164px; z-index: 9001; }
  #lang-btn { width: 38px; height: 38px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; background: var(--toggle-bg); border: 1px solid var(--toggle-border); color: var(--toggle-c); box-shadow: 0 4px 16px rgba(0,0,0,.25); }
  #lang-menu { position: absolute; top: 46px; right: 0; min-width: 140px; padding: 6px; border-radius: 10px; background: var(--toggle-bg); border: 1px solid var(--toggle-border); box-shadow: 0 8px 24px rgba(0,0,0,.25); }
  #lang-menu[hidden], #gt-holder { display: none; }
  #lang-menu button { display: block; width: 100%; text-align: start; padding: 7px 10px; border: 0; border-radius: 6px; background: none; color: var(--toggle-c); font: 14px sans-serif; cursor: pointer; }
  #lang-menu button:hover, #lang-menu button[aria-current="true"] { background: var(--surface2); }
  .goog-te-banner-frame, iframe.skiptranslate, #goog-gt-tt, .goog-te-balloon-frame { display: none !important; }
  body { top: 0 !important; }
  [dir="rtl"] .timeline-wrap { padding-left: 0; padding-right: 28px; border-left: 0; border-right: 2px solid var(--timeline-color); }
  [dir="rtl"] .timeline-item::before { left: auto; right: -35px; }
  [dir="rtl"] .expertise-card li, [dir="rtl"] .feature-list li { padding-left: 0; padding-right: 22px; }
  [dir="rtl"] .expertise-card li::before, [dir="rtl"] .feature-list li::before { left: auto; right: 0; }
  [dir="rtl"] .feature-list li::before { content: '←'; }
  @media (max-width: 480px) { #lang { top: 12px; right: 140px; } }
  @media print { #lang { display: none; } }
  </style>`);

  document.body.insertAdjacentHTML('afterbegin', `
  <div id="lang" class="notranslate" translate="no">
    <button type="button" id="lang-btn" aria-label="Choose language" aria-expanded="false">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>
    </button>
    <div id="lang-menu" hidden>${Object.entries(langs).map(([c, n]) =>
      `<button type="button" data-lang="${c}" aria-current="${c === lang}">${n}</button>`).join('')}</div>
  </div><div id="gt-holder"></div>`);

  const box = document.getElementById('lang');
  const btn = document.getElementById('lang-btn');
  const menu = document.getElementById('lang-menu');
  const open = state => { menu.hidden = !state; btn.setAttribute('aria-expanded', String(state)); };

  function setCookie(value) {
    const age = value ? '' : '; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    const host = location.hostname;
    ['', '; domain=' + host, '; domain=.' + host.replace(/^www\./, '')]
      .forEach(d => document.cookie = 'googtrans=' + value + '; path=/' + d + age);
  }

  btn.addEventListener('click', () => open(menu.hidden));
  document.addEventListener('click', e => { if (!box.contains(e.target)) open(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
  menu.addEventListener('click', e => {
    const code = e.target.dataset.lang;
    if (!code) return;
    localStorage.setItem('portfolio-lang', code);
    setCookie(code === 'en' ? '' : '/en/' + code);
    location.reload();
  });

  // Keep names and tech terms in English
  document.querySelectorAll('.hero h1, .hero-subtitle, .skill-tag, .tech, .part-name, .conn-table, .scenario-cmd, code')
    .forEach(el => { el.classList.add('notranslate'); el.setAttribute('translate', 'no'); });

  if (lang === 'en') { setCookie(''); return; }
  setCookie('/en/' + lang);
  if (lang === 'ar') document.documentElement.dir = 'rtl';
  window.initTranslate = () => new google.translate.TranslateElement(
    { pageLanguage: 'en', includedLanguages: Object.keys(langs).join(',') }, 'gt-holder');
  // Select the language in Google's hidden dropdown once it has loaded
  let tries = 0;
  const timer = setInterval(() => {
    const combo = document.querySelector('.goog-te-combo');
    if (combo && combo.options.length > 1) {
      clearInterval(timer);
      combo.value = lang;
      combo.dispatchEvent(new Event('change'));
    } else if (++tries > 40) {
      clearInterval(timer);
      console.warn('Language switcher: Google Translate did not load');
    }
  }, 250);

  const s = document.createElement('script');
  s.src = 'https://translate.google.com/translate_a/element.js?cb=initTranslate';
  document.body.appendChild(s);
})();
