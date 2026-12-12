/* Shared behaviour for every KalaKunj page: mobile menu, dead-link fixes, small helpers. */
(function () {
  const WHATSAPP_NUMBER = '919800000000';
  const NAV = [
    { href: 'index.html', label: 'Home' },
    { href: 'collections.html', label: 'Collections' },
    { href: 'about.html', label: 'About Us' },
    { href: 'contact.html', label: 'Contact' },
  ];
  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const isActive = (href) => href === page || (page === '' && href === 'index.html') || (page === 'product.html' && href === 'collections.html');

  window.KK = window.KK || {};
  KK.whatsapp = (text) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  KK.toast = (msg) => {
    let t = document.getElementById('kk-toast');
    if (!t) { t = document.createElement('div'); t.id = 'kk-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(KK._toastTimer); KK._toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  };

  /* ---------- Mobile navigation drawer ---------- */
  const drawer = document.createElement('dialog');
  drawer.id = 'kk-drawer';
  drawer.setAttribute('aria-label', 'Site menu');
  drawer.innerHTML = `
    <div class="flex flex-col h-full">
      <div class="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-light-outline-variant">
        <img src="assets/img/logo.png" alt="KalaKunj" class="h-9 w-auto object-contain">
        <button type="button" data-kk-close aria-label="Close menu" class="inline-flex items-center justify-center w-10 h-10 border border-light-outline-variant">
          <span class="material-symbols-outlined" aria-hidden="true">close</span>
        </button>
      </div>
      <nav class="flex flex-col px-gutter-lg py-gutter-md" aria-label="Mobile">
        ${NAV.map((n) => `<a href="${n.href}" class="font-label text-label-lg uppercase tracking-widest py-gutter-md border-b border-light-outline-variant flex items-center justify-between ${isActive(n.href) ? 'text-light-primary' : 'text-light-on-surface'}">${n.label}<span class="material-symbols-outlined text-title-md text-antique-gold" aria-hidden="true">chevron_right</span></a>`).join('')}
        <a href="contact.html#appointment" class="font-label text-label-lg uppercase tracking-widest py-gutter-md flex items-center justify-between text-light-on-surface">Book an Appointment<span class="material-symbols-outlined text-title-md text-antique-gold" aria-hidden="true">event</span></a>
      </nav>
      <div class="mt-auto px-gutter-lg py-gutter-lg border-t border-light-outline-variant flex flex-col gap-gutter-sm">
        <a href="${KK.whatsapp('Namaste KalaKunj, I would like to speak with a stylist.')}" target="_blank" rel="noopener" class="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md bg-whatsapp-deep text-on-whatsapp-deep uppercase tracking-widest font-label text-label-md">Chat on WhatsApp</a>
        <p class="font-body text-body-sm text-light-on-surface-variant text-center">Private consultations · Mon–Sat, 11am–8pm</p>
      </div>
    </div>`;
  document.body.appendChild(drawer);
  drawer.querySelector('[data-kk-close]').addEventListener('click', () => drawer.close());
  drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => drawer.close()));

  // Replace any existing menu buttons (removes their old, broken handlers) and wire them to the drawer.
  let triggers = [...document.querySelectorAll('#open-mobile-nav, header button[aria-label="Open menu"], header button[aria-label="Open navigation menu"]')];
  triggers = triggers.map((b) => { const c = b.cloneNode(true); b.replaceWith(c); return c; });
  if (!triggers.length) {
    const host = document.querySelector('header > div > div:last-child') || document.querySelector('header > div');
    if (host) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Open menu');
      btn.className = 'lg:hidden inline-flex items-center justify-center w-10 h-10 border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container';
      btn.innerHTML = '<span class="material-symbols-outlined text-title-lg" aria-hidden="true">menu</span>';
      host.appendChild(btn);
      triggers.push(btn);
    }
  }
  triggers.forEach((b) => b.addEventListener('click', () => drawer.showModal()));
  document.getElementById('mobile-nav-drawer')?.remove();

  // Desktop nav: point to real pages and highlight the current one.
  document.querySelectorAll('header nav[aria-label="Primary"]').forEach((nav) => {
    nav.innerHTML = NAV.map((n) => `<a href="${n.href}" class="font-label text-label-lg uppercase tracking-widest ${isActive(n.href) ? 'text-light-primary border-b border-light-primary pb-1' : 'text-light-on-surface hover:text-light-primary transition-colors duration-state-change'}">${n.label}</a>`).join('');
  });

  /* ---------- Close any dialog by tapping its backdrop ---------- */
  document.querySelectorAll('dialog').forEach((d) => {
    d.addEventListener('click', (e) => {
      const r = d.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) d.close();
    });
  });

  /* ---------- Fix placeholder / dead links ---------- */
  document.querySelectorAll('a').forEach((a) => {
    const text = a.textContent.trim().toLowerCase();
    if (text === 'instagram') { a.href = 'https://www.instagram.com/'; a.target = '_blank'; a.rel = 'noopener'; }
    if (/appointment only/.test(text)) a.href = 'contact.html#appointment';
  });

  // "WhatsApp" buttons that only jumped to the thank-you page: open the chat too.
  document.querySelectorAll('a[href^="thank-you.html"]').forEach((a) => {
    if (!/whatsapp/i.test(a.textContent)) return;
    a.addEventListener('click', () => {
      const sku = new URL(a.href, location.href).searchParams.get('sku') || '';
      window.open(KK.whatsapp(`Namaste KalaKunj, I would like to enquire about ${sku}.`), '_blank', 'noopener');
    });
  });

  /* ---------- Product page: sticky WhatsApp bar on phones + correct tab title ---------- */
  const pdCta = document.getElementById('pd-wa-cta');
  if (pdCta) {
    const h1 = document.querySelector('h1');
    if (h1) document.title = `${h1.textContent.trim()} — KalaKunj`;
    const bar = document.createElement('div');
    bar.id = 'kk-sticky-cta';
    const price = document.querySelector('main p.text-light-primary')?.firstChild?.textContent?.trim() || '';
    bar.innerHTML = `
      <div class="flex flex-col justify-center pr-gutter-sm">
        <span class="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Price</span>
        <span class="font-title text-title-md text-light-primary tabular-nums">${price}</span>
      </div>
      <button type="button" class="flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-md bg-whatsapp-deep text-on-whatsapp-deep uppercase tracking-widest font-label text-label-md">Enquire on WhatsApp</button>`;
    bar.querySelector('button').addEventListener('click', () => pdCta.click());
    document.body.appendChild(bar);
    document.body.classList.add('kk-has-sticky');
  }

  /* ---------- Footer: add links to the new pages where missing ---------- */
  document.querySelectorAll('footer').forEach((f) => {
    f.querySelectorAll('a[href="#home"]').forEach((a) => (a.href = 'index.html'));
    f.querySelectorAll('a[href="#about"]').forEach((a) => (a.href = 'about.html'));
    f.querySelectorAll('a[href="#collections"]').forEach((a) => (a.href = 'collections.html'));
    if (page === 'index.html' || page === '') return;
    f.querySelectorAll('a[href="#catalogue"]').forEach((a) => (a.href = 'collections.html'));
  });
})();
