import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const WEATHER_URL = 'https://imadtbn.github.io/weather-today/?city=gps-location';
const VERSION = '20261201-global-nav-weather';
const icons = {
  sitemap: '<svg class="site-link-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h6v5H4zM14 5h6v5h-6zM9 15h6v5H9z"/><path d="M7 10v2.5h10V10M12 12.5V15"/></svg>',
  weather: '<svg class="site-link-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18h10a4 4 0 0 0 .4-8A5.5 5.5 0 0 0 7 8.5 4.8 4.8 0 0 0 7 18Z"/><path d="M8 3v2M16 3v2M3 9h2M19 9h2"/></svg>'
};

function relativePrefix(file) {
  const dir = path.dirname(path.relative(ROOT, file));
  return dir === '.' ? '' : dir.split(path.sep).map(() => '..').join('/') + '/';
}

function ensureNav(html, prefix) {
  const navMatch = html.match(/<nav\b[^>]*\bid=["']site-nav["'][^>]*>[\s\S]*?<\/nav>/i);
  const sitemapHref = prefix + 'sectors/sitemap.html';
  const menu = '<button class="menu-toggle" type="button" aria-label="فتح القائمة" aria-expanded="false" aria-controls="site-nav">☰</button>';
  if (navMatch) {
    let nav = navMatch[0];
    const existing = nav.match(/<a\b[^>]*href=["'][^"']*sitemap\.html[^"']*["'][^>]*>[\s\S]*?<\/a>/i);
    if (existing) {
      let link = existing[0];
      if (!/site-link-icon/.test(link)) {
        const label = link.replace(/<[^>]+>/g, '').trim() || 'خريطة الموقع';
        link = link.replace(/>[\s\S]*?<\/a>$/i, '>' + icons.sitemap + '<span>' + label + '</span></a>');
      }
      nav = nav.replace(existing[0], link);
    } else {
      nav = nav.replace(/<\/nav>$/i, '<a href="' + sitemapHref + '">' + icons.sitemap + '<span>خريطة الموقع</span></a></nav>');
    }
    let output = html.replace(navMatch[0], nav);
    const headerStart = output.search(/<header\b[^>]*class=["'][^"']*site-head/i);
    const headerEnd = headerStart >= 0 ? output.indexOf('</header>', headerStart) : -1;
    const header = headerEnd >= 0 ? output.slice(headerStart, headerEnd) : '';
    if (header && !/class=["'][^"']*menu-toggle/i.test(header)) {
      output = output.replace(nav, menu + nav);
    }
    return output;
  }

  const headerMatch = html.match(/<header\b[^>]*class=["'][^"']*site-head[^"']*["'][^>]*>[\s\S]*?<\/header>/i);
  if (!headerMatch) return html;
  const links = [
    ['الرئيسية', prefix + 'index.html'],
    ['خطط رحلتك', prefix + 'sectors/sntf-search.html'],
    ['لوحة المحطة', prefix + 'sectors/sntf-station.html'],
    ['الخريطة', prefix + 'sectors/sntf-map.html'],
    ['الجداول والخدمات', prefix + 'sectors/sntf.html'],
    ['خريطة الموقع', sitemapHref],
    ['تواصل معنا', prefix + 'contact.html'],
    ['المفضلة', prefix + 'favorites.html']
  ];
  const nav = '<nav id="site-nav" aria-label="التنقل الرئيسي">' +
    links.map(([label, href]) => '<a href="' + href + '">' +
      (label === 'خريطة الموقع' ? icons.sitemap : '') + '<span>' + label + '</span></a>').join('') +
    '</nav>';
  let header = headerMatch[0];
  const lastDivClose = header.lastIndexOf('</div>');
  if (lastDivClose >= 0) header = header.slice(0, lastDivClose) + menu + nav + header.slice(lastDivClose);
  else header = header.replace(/<\/header>$/i, menu + nav + '</header>');
  return html.replace(headerMatch[0], header);
}

function ensureWeatherFooter(html) {
  const footerStart = html.search(/<footer\b[^>]*class=["'][^"']*site-foot/i);
  if (footerStart < 0) return { html, found: false };
  const footerEnd = html.indexOf('</footer>', footerStart);
  if (footerEnd < 0) return { html, found: false };
  let footer = html.slice(footerStart, footerEnd + 9);
  const existing = footer.match(/<a\b[^>]*href=["'][^"']*weather-today[^"']*["'][^>]*>[\s\S]*?<\/a>/i);
  if (existing) {
    let link = existing[0];
    if (!/site-link-icon/.test(link)) {
      const label = link.replace(/<[^>]+>/g, '').trim() || 'الطقس اليوم';
      link = link.replace(/>[\s\S]*?<\/a>$/i, '>' + icons.weather + '<span>' + label + '</span></a>');
    }
    footer = footer.replace(existing[0], link);
    return { html: html.slice(0, footerStart) + footer + html.slice(footerEnd + 9), found: true };
  }

  const gridStart = footer.search(/<div\b[^>]*class=["'][^"']*footer-grid[^"']*["'][^>]*>/i);
  if (gridStart < 0) return { html, found: false };
  const outerClose = footer.lastIndexOf('</div>');
  const columnClose = footer.lastIndexOf('</div>', outerClose - 1);
  if (outerClose < 0 || columnClose < 0) return { html, found: false };
  const link = '<a class="footer-weather-link" href="' + WEATHER_URL +
    '" target="_blank" rel="noopener noreferrer">' + icons.weather + '<span>الطقس اليوم</span></a>';
  footer = footer.slice(0, columnClose) + link + footer.slice(columnClose);
  return { html: html.slice(0, footerStart) + footer + html.slice(footerEnd + 9), found: true };
}

function ensureSiteScript(html, prefix) {
  const src = prefix + 'assets/js/site.js?v=' + VERSION;
  if (/assets\/js\/site\.js(?:\?[^"']*)?["']/i.test(html)) {
    return html.replace(/(["'])[^"']*assets\/js\/site\.js(?:\?[^"']*)?\1/i, '"' + src + '"');
  }
  return html.replace(/<\/head>/i, '<script src="' + src + '" defer></script>\n</head>');
}

function walk(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html')) files.push(full);
  }
  return files;
}

let updated = 0;
let withoutHeader = 0;
let withoutFooter = 0;
for (const file of walk(ROOT)) {
  let html = fs.readFileSync(file, 'utf8');
  if (!/<body\b/i.test(html)) continue;
  const prefix = relativePrefix(file);
  const before = html;
  html = ensureNav(html, prefix);
  const footerResult = ensureWeatherFooter(html);
  html = footerResult.html;
  if (!footerResult.found) withoutFooter++;
  if (!/<nav\b[^>]*\bid=["']site-nav["']/i.test(html)) withoutHeader++;
  html = ensureSiteScript(html, prefix);
  if (html !== before) {
    fs.writeFileSync(file, html);
    updated++;
  }
}
console.log('Global navigation sync: ' + updated + ' HTML files updated; ' +
  withoutHeader + ' without a site header/nav; ' + withoutFooter + ' without a supported footer grid.');
