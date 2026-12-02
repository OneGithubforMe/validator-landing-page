function deletionMailto() {
  const email = SITE_CONFIG.privacyEmail;
  const subject = encodeURIComponent(SITE_CONFIG.deletionEmailSubject);
  const body = encodeURIComponent(SITE_CONFIG.deletionEmailBody);
  return `mailto:${email}?subject=${subject}&body=${body}`;
}

function applySiteConfig() {
  document.querySelectorAll('[data-link="play-store"]').forEach((link) => {
    link.href = SITE_CONFIG.playStoreUrl;
  });

  document.querySelectorAll('[data-config="copyright-year"]').forEach((el) => {
    el.textContent = SITE_CONFIG.copyrightYear;
  });

  document.querySelectorAll('[data-config="cta-text"]').forEach((el) => {
    el.textContent = SITE_CONFIG.ctaText;
  });

  document.querySelectorAll('[data-config="privacy-email"]').forEach((el) => {
    el.textContent = SITE_CONFIG.privacyEmail;
    if (el.tagName === 'A') {
      el.href = `mailto:${SITE_CONFIG.privacyEmail}`;
    }
  });

  document.querySelectorAll('[data-link="deletion-email"]').forEach((link) => {
    link.href = deletionMailto();
  });
}

try {
  applySiteConfig();
} catch (_error) {
  // Leave the HTML hrefs and visible copy in place if config is missing.
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// Hero phone: show a new day's visualization every few seconds, like the app.
(function heroDays() {
  const phone = document.querySelector('.phone');
  if (!phone) return;
  const walls = phone.querySelectorAll('.phone-wallpaper');
  const dots = document.querySelectorAll('.phone-dots span');
  const dayEl = phone.querySelector('[data-hero-day]');
  const dateEl = phone.querySelector('[data-hero-date]');
  const sceneEl = phone.querySelector('[data-hero-scene]');
  const caption = phone.querySelector('.phone-caption');
  const clock = phone.querySelector('.phone-clock');
  const timeEl = phone.querySelector('.phone-time');
  const days = [
    { day: 'Day 1', offset: 0, date: 'Friday, March 6', scene: 'Opening day' },
    { day: 'Day 2', offset: 1, date: 'Saturday, March 7', scene: 'Behind the counter' },
    { day: 'Day 7', offset: 6, date: 'Thursday, March 12', scene: 'A full café' },
  ];
  if (walls.length !== days.length || !dayEl || !dateEl || !caption || !clock) return;

  let index = 0;

  // Show the visitor's own time and dates (Day 1 = today), always in English
  // like the rest of the page, but in their date order (US, India, UK…) and
  // their 12/24-hour habit. If formatting fails, the fixed dates above and the
  // 7:30 in the HTML stay.
  function pickLocale() {
    const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
    const en = langs.find((l) => /^en\b/i.test(l || ''));
    if (en) return en;
    // Not English: use English with their country's date order (hi-IN → en-IN).
    try {
      const region = new Intl.Locale(langs[0]).maximize().region;
      if (region && Intl.DateTimeFormat.supportedLocalesOf('en-' + region).length) return 'en-' + region;
    } catch (e) { /* fall through */ }
    return 'en-US';
  }
  function visitorHourCycle() {
    try {
      const o = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions();
      if (o.hourCycle) return o.hourCycle;
      if (typeof o.hour12 === 'boolean') return o.hour12 ? 'h12' : 'h23';
    } catch (e) { /* fall through */ }
    return undefined;
  }
  const locale = pickLocale();
  const hourCycle = visitorHourCycle();
  let shownDay = '';

  function localDate(offset) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toLocaleDateString(locale, { weekday: 'long', month: 'long', day: 'numeric', numberingSystem: 'latn' });
  }
  function updateDates() {
    const today = new Date().toDateString();
    if (today === shownDay) return;
    days.forEach((d) => { d.date = localDate(d.offset) || d.date; });
    dateEl.textContent = days[index].date;
    shownDay = today;
  }
  function updateTime() {
    if (!timeEl) return;
    const opts = { hour: 'numeric', minute: '2-digit', numberingSystem: 'latn' };
    if (hourCycle) opts.hourCycle = hourCycle;
    const parts = new Intl.DateTimeFormat(locale, opts).formatToParts(new Date());
    const text = parts.filter((p) => p.type !== 'dayPeriod').map((p) => p.value).join('').trim();
    if (text) timeEl.textContent = text;
  }
  function tick() {
    try {
      updateDates();
      updateTime();
    } catch (e) { /* keep what is shown */ }
    // Run again just after the next minute starts, so the clock never lags.
    setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
  }
  tick();
  clock.classList.add('is-ready');

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function show(next) {
    walls[index].classList.remove('is-active');
    if (dots[index]) dots[index].classList.remove('is-active');
    caption.classList.add('is-changing');
    clock.classList.add('is-changing');
    index = next;
    walls[index].classList.add('is-active');
    if (dots[index]) dots[index].classList.add('is-active');
    setTimeout(() => {
      dayEl.textContent = days[index].day;
      dateEl.textContent = days[index].date;
      if (sceneEl) sceneEl.textContent = days[index].scene;
      caption.classList.remove('is-changing');
      clock.classList.remove('is-changing');
    }, 400);
  }

  setInterval(() => {
    if (document.hidden) return;
    show((index + 1) % days.length);
  }, 4500);
})();
