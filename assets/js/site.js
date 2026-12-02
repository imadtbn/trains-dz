// Shared navigation, sitemap discovery and cross-site weather link.
const currentScript = document.currentScript;
const root = new URL('../../', currentScript?.src || location.href);
const rootPath = new URL('index.html', root).pathname;
const sitemapUrl = new URL('sectors/sitemap.html', root).href;
const weatherUrl = 'https://imadtbn.github.io/weather-today/?city=gps-location';

const icon = (name) => {
  const paths = {
    sitemap: '<path d="M4 5h6v5H4zM14 5h6v5h-6zM9 15h6v5H9z"/><path d="M7 10v2.5h10V10M12 12.5V15"/>',
    weather: '<path d="M7 18h10a4 4 0 0 0 .4-8A5.5 5.5 0 0 0 7 8.5 4.8 4.8 0 0 0 7 18Z"/><path d="M8 3v2M16 3v2M3 9h2M19 9h2"/>'
  };
  return `<svg class="site-link-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
};

function addSitemapNavigation() {
  const header = document.querySelector('.site-head');
  const headRow = header?.querySelector('.head-row') || header;
  if (!header || !headRow) return;

  const isStaticPage = /\/(journeys|timetables)\//.test(location.pathname);
  if (!isStaticPage) {
    let existingNav = headRow.querySelector('#site-nav');
    if (!existingNav) {
      existingNav = document.createElement('nav');
      existingNav.id = 'site-nav';
      existingNav.setAttribute('aria-label', 'التنقل الرئيسي');
      const items = [
        ['الرئيسية', rootPath],
        ['خطط رحلتك', new URL('sectors/sntf-search.html', root).pathname],
        ['لوحة المحطة', new URL('sectors/sntf-station.html', root).pathname],
        ['الخريطة', new URL('sectors/sntf-map.html', root).pathname],
        ['الجداول والخدمات', new URL('sectors/sntf.html', root).pathname],
        ['خريطة الموقع', new URL('sectors/sitemap.html', root).pathname],
        ['تواصل معنا', new URL('contact.html', root).pathname],
        ['المفضلة', new URL('favorites.html', root).pathname]
      ];
      for (const [label, href] of items) {
        const link = document.createElement('a');
        link.href = href;
        link.textContent = label;
        existingNav.append(link);
      }
      headRow.append(existingNav);
    }
    if (!existingNav.querySelector('a[href*="sitemap.html"]')) {
      const link = document.createElement('a');
      link.href = sitemapUrl;
      link.innerHTML = '<span>خريطة الموقع</span>';
      existingNav.append(link);
    }
    let existingMenu = headRow.querySelector('.menu-toggle');
    if (!existingMenu) {
      existingMenu = document.createElement('button');
      existingMenu.type = 'button';
      existingMenu.className = 'menu-toggle';
      existingMenu.setAttribute('aria-label', 'فتح القائمة');
      existingMenu.setAttribute('aria-expanded', 'false');
      existingMenu.setAttribute('aria-controls', 'site-nav');
      existingMenu.textContent = '☰';
      headRow.insertBefore(existingMenu, existingNav);
    }
    existingMenu.addEventListener('click', () => {
      const open = existingMenu.getAttribute('aria-expanded') !== 'true';
      existingMenu.setAttribute('aria-expanded', String(open));
      existingNav.classList.toggle('open', open);
    });
    existingNav.addEventListener('click', (event) => {
      if (event.target.closest('a')) {
        existingNav.classList.remove('open');
        existingMenu.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && existingNav.classList.contains('open')) {
        existingNav.classList.remove('open');
        existingMenu.setAttribute('aria-expanded', 'false');
        existingMenu.focus();
      }
    });
    return;
  }

  header.classList.add('google-anno-skip');
  let brand = headRow.querySelector('.brand');
  if (brand) {
    brand.href = new URL('index.html', root).pathname;
    const image = brand.querySelector('img');
    if (image && !image.closest('.brand-mark')) {
      const mark = document.createElement('span');
      mark.className = 'brand-mark';
      mark.setAttribute('aria-hidden', 'true');
      image.parentNode.insertBefore(mark, image);
      mark.append(image);
    }
    image?.setAttribute('width', '43');
    image?.setAttribute('height', '43');
  }

  const links = [
    ['الرئيسية', 'index.html'],
    ['خطط رحلتك', 'sectors/sntf-search.html'],
    ['لوحة المحطة', 'sectors/sntf-station.html'],
    ['الخريطة', 'sectors/sntf-map.html'],
    ['الجداول والخدمات', 'sectors/sntf.html'],
    ['تواصل معنا', 'contact.html'],
    ['المفضلة', 'favorites.html'],
    ['خريطة الموقع', 'sectors/sitemap.html']
  ];
  let nav = headRow.querySelector('#site-nav');
  if (!nav) {
    nav = document.createElement('nav');
    nav.id = 'site-nav';
    headRow.append(nav);
  }
  nav.setAttribute('aria-label', 'التنقل الرئيسي');
  nav.replaceChildren();
  for (const [label, path] of links) {
    const a = document.createElement('a');
    a.href = new URL(path, root).pathname;
    a.textContent = label;
    if (new URL(a.href, location.href).pathname === location.pathname) {
      a.setAttribute('aria-current', 'page');
    }
    nav.append(a);
  }

  let menu = headRow.querySelector('.menu-toggle');
  if (!menu) {
    menu = document.createElement('button');
    menu.type = 'button';
    menu.className = 'menu-toggle';
    menu.setAttribute('aria-label', 'فتح القائمة');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-controls', 'site-nav');
    menu.textContent = '☰';
    headRow.insertBefore(menu, nav);
  }
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  });
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      nav.classList.remove('open');
      menu.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      nav.classList.remove('open');
      menu.setAttribute('aria-expanded', 'false');
      menu.focus();
    }
  });

  let install = headRow.querySelector('.install-button');
  if (!install) {
    install = document.createElement('button');
    install.type = 'button';
    install.className = 'install-button';
    install.hidden = true;
    install.textContent = 'تثبيت التطبيق ↓';
    headRow.append(install);
  }
}

function normalizeStaticPageShell() {
  const path = location.pathname;
  if (/\/(journeys|timetables)\//.test(path)) {
    document.body.classList.add('seo-static-page');
    document.body.classList.add(path.includes('/journeys/') ? 'seo-journey-page' : 'seo-timetable-page');
  }
}
function addWeatherFooterLink() {
  const footer = document.querySelector('footer.site-foot');
  if (!footer) return;

  if (document.body.classList.contains('seo-static-page')) {
    const grid = footer.querySelector('.footer-grid') || footer;
    const rootLink = (path) => new URL(path, root).pathname;
    grid.innerHTML = `
      <div class="footer-about">
        <strong>قطارات الجزائر <span dir="ltr">/ Trains DZ</span></strong>
        <p>دليل مستقل لمواقيت القطارات والمحطات. الأوقات مجدولة وليست تتبعًا مباشرًا.</p>
      </div>
      <div class="footer-links">
        <a href="https://www.sntf.dz/" target="_blank" rel="noopener noreferrer">موقع SNTF الرسمي ↗</a>
        <a href="https://imadtbn.github.io/dz_portal/">البوابة الجزائرية ↗</a>
        <a href="https://imadtbn.github.io/weather-today/?city=gps-location" target="_blank" rel="noopener noreferrer" class="footer-weather-link"><span>الطقس اليوم ↗</span></a>
        <a href="${rootLink('about.html')}">عن المنصة والبيانات</a>
        <a href="${rootLink('contact.html')}">التواصل والدعم</a>
        <a href="${rootLink('favorites.html')}">المفضلة</a>
      </div>`;
    return;
  }

  if (footer.querySelector('a[href*="weather-today"]')) return;
  let links = footer.querySelector('.footer-grid > div:last-child');
  if (!links) {
    const grid = footer.querySelector('.footer-grid') || footer;
    links = document.createElement('div');
    grid.append(links);
  }
  const link = document.createElement('a');
  link.href = weatherUrl;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.className = 'footer-weather-link';
  link.innerHTML = '<span>الطقس اليوم</span>';
  links.append(link);
}
// Apply the shared shell and page classes on every generated SEO landing page.
normalizeStaticPageShell();
addSitemapNavigation();
addWeatherFooterLink();

function onlineState() {
  const note = document.querySelector('.offline-note');
  if (note) note.hidden = navigator.onLine;
}
window.addEventListener('online', onlineState);
window.addEventListener('offline', onlineState);
onlineState();

let installPrompt;
const install = document.querySelector('.install-button');
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installPrompt = event;
  if (install) install.hidden = false;
});
install?.addEventListener('click', async () => {
  if (!installPrompt) return;
  await installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  install.hidden = true;
});
window.addEventListener('appinstalled', () => { if (install) install.hidden = true; });

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(new URL('service-worker.js', root)).catch(() => {});
  });
}

// Keep Algeria time visible independently of railway data loading.
const clockTime = document.getElementById('clock');
const clockDate = document.getElementById('date-label');
if (clockTime && clockDate) {
  const timeFormat = new Intl.DateTimeFormat('ar-DZ-u-nu-latn', {
    timeZone: 'Africa/Algiers', hour: '2-digit', minute: '2-digit',
    second: '2-digit', hourCycle: 'h23'
  });
  const dateFormat = new Intl.DateTimeFormat('ar-DZ', {
    timeZone: 'Africa/Algiers', dateStyle: 'full'
  });
  function updateAlgeriaClock() {
    const now = new Date();
    clockTime.textContent = timeFormat.format(now);
    clockDate.textContent = dateFormat.format(now);
  }
  updateAlgeriaClock();
  setInterval(updateAlgeriaClock, 1000);
}
