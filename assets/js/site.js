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

  let nav = document.querySelector('#site-nav');
  if (!nav) {
    nav = document.createElement('nav');
    nav.id = 'site-nav';
    nav.setAttribute('aria-label', 'التنقل الرئيسي');
    const links = [
      ['الرئيسية', rootPath],
      ['خطط رحلتك', new URL('sectors/sntf-search.html', root).pathname],
      ['لوحة المحطة', new URL('sectors/sntf-station.html', root).pathname],
      ['الخريطة', new URL('sectors/sntf-map.html', root).pathname],
      ['الجداول والخدمات', new URL('sectors/sntf.html', root).pathname],
      ['خريطة الموقع', new URL('sectors/sitemap.html', root).pathname],
      ['تواصل معنا', new URL('contact.html', root).pathname],
      ['المفضلة', new URL('favorites.html', root).pathname]
    ];
    for (const [label, href] of links) {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = label;
      nav.append(a);
    }
    headRow.append(nav);
  }

  if (!nav.querySelector('a[href*="sitemap.html"]')) {
    const link = document.createElement('a');
    link.href = sitemapUrl;
    link.dataset.globalSitemapLink = 'true';
    link.innerHTML = icon('sitemap') + '<span>خريطة الموقع</span>';
    nav.append(link);
  } else {
    const link = nav.querySelector('a[href*="sitemap.html"]');
    if (link && !link.querySelector('.site-link-icon')) {
      const label = link.textContent.trim() || 'خريطة الموقع';
      link.innerHTML = icon('sitemap') + `<span>${label}</span>`;
    }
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

  for (const a of nav.querySelectorAll('a')) {
    try {
      const url = new URL(a.href, location.href);
      if (url.pathname === location.pathname && !url.hash) a.setAttribute('aria-current', 'page');
    } catch {}
  }
}

function addWeatherFooterLink() {
  const footer = document.querySelector('footer.site-foot');
  if (!footer || footer.querySelector('a[href*="weather-today"]')) return;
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
  link.innerHTML = icon('weather') + '<span>الطقس اليوم</span>';
  links.append(link);
}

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
