/* =========================================================
   PORTFOLIO · JavaScript principal
   1. Idioma (ES / EN)
   2. Menú (fila en desktop, hamburguesa en celular)
   3. Animaciones al hacer scroll
   4. Formulario de contacto
   5. Año automático en el footer
   0. Estadísticas y aviso de cookies (arriba de todo)
   ========================================================= */

/* ---------- 0. ESTADÍSTICAS (Google Analytics) ----------
   Se carga solo si la persona aceptó las cookies (ver AVISO DE COOKIES).
   Solo en la web publicada: los borradores y las pruebas locales no cuentan.
   Sin señales de Google ni personalización de anuncios. */
window.dataLayer = window.dataLayer || [];
function gtag() {
  dataLayer.push(arguments);
}

/* "Modo yo" (SCRUM-119): entrar con ?yo=1 marca este navegador y Analytics
   deja de cargarse acá, así mis visitas no cuentan. ?yo=0 saca la marca. */
let soyYo = false;
try {
  const yo = new URLSearchParams(location.search).get('yo');
  if (yo === '1') localStorage.setItem('modo-yo', '1');
  if (yo === '0') localStorage.removeItem('modo-yo');
  soyYo = localStorage.getItem('modo-yo') === '1';
} catch {
  /* modo privado: no se puede leer la marca */
}

const GA_ID = 'G-ST2WRX3TPW';
let midiendo = false;

function startAnalytics() {
  if (midiendo || soyYo || location.hostname !== 'camloureiro.github.io') return;
  midiendo = true;
  window['ga-disable-' + GA_ID] = false;
  if (document.getElementById('ga-script')) return; // ya se había cargado en esta página
  const ga = document.createElement('script');
  ga.id = 'ga-script';
  ga.async = true;
  ga.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.append(ga);
  gtag('js', new Date());
  gtag('set', { idioma_web: document.documentElement.lang }); // va con todos los eventos
  gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
}

function stopAnalytics() {
  midiendo = false;
  window['ga-disable-' + GA_ID] = true;
  // Borra las cookies de Analytics (las de CotaLab también: es el mismo sitio)
  document.cookie.split('; ').forEach((cookie) => {
    const name = cookie.split('=')[0];
    if (!name.startsWith('_ga')) return;
    ['', '; domain=' + location.hostname].forEach((domain) => {
      document.cookie = name + '=; max-age=0; path=/' + domain;
    });
  });
}

// Registra una acción, solo si la persona aceptó las cookies
function track(name, params) {
  if (midiendo) gtag('event', name, params);
}

/* Links a CotaLab (data-cotalab-link): UTMs solo en la web publicada,
   así las pruebas y borradores no se mezclan, y evento de clic para esta propiedad. */
document.querySelectorAll('[data-cotalab-link]').forEach((link) => {
  const ubicacion = location.pathname.startsWith('/po/') ? 'portfolio-po' : 'portfolio';
  if (location.hostname === 'camloureiro.github.io') {
    const url = new URL(link.href);
    url.searchParams.set('utm_source', ubicacion);
    url.searchParams.set('utm_medium', 'caso');
    url.searchParams.set('utm_campaign', 'cotalab');
    link.href = url.toString();
  }
  link.addEventListener('click', () => track('click_cotalab', { ubicacion }));
});

/* Otras acciones que se miden (SCRUM-170): clics a LinkedIn y a Hilván,
   y qué desplegables de Casos se abren (nombre en data-detalle). */
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href]');
  if (link) {
    const ubicacion = link.closest('.menu') ? 'menu' : link.closest('footer') ? 'footer' : 'contenido';
    if (link.hostname === 'www.linkedin.com') track('click_linkedin', { ubicacion });
    else if (link.pathname.startsWith('/hilvan/')) track('click_hilvan', { ubicacion });
  }
  const details = e.target.closest('summary')?.closest('[data-detalle]');
  // Al hacer clic todavía figura cerrado: solo se cuenta cuando se abre
  if (details && !details.open) track('abrir_detalle', { detalle: details.dataset.detalle });
});

const root = document.documentElement;

/* ---------- AVISO DE COOKIES (SCRUM-168) ----------
   Barra abajo con Aceptar / Rechazar. La elección queda guardada en este
   navegador y se comparte con CotaLab (mismo sitio); el botón "Cookies"
   del footer la vuelve a abrir.
   Va antes de IDIOMA para que setLanguage también traduzca su etiqueta. */
const cookieBtns = document.querySelectorAll('[data-cookies-open]');
let cookieChoice = null;
try {
  cookieChoice = localStorage.getItem('cookies');
} catch {
  /* modo privado: se pregunta en cada página */
}

const cookieBar = document.createElement('section');
cookieBar.className = 'cookie-bar';
cookieBar.hidden = true;
cookieBar.tabIndex = -1;
cookieBar.dataset.ariaEn = 'Cookie notice';
cookieBar.dataset.ariaEs = 'Aviso de cookies';
cookieBar.innerHTML = `
  <div class="wrap">
    <p>
      <span data-lang="en">I use Google Analytics cookies to see how this site is used. Is that OK with you?</span>
      <span data-lang="es">Uso cookies de Google Analytics para saber cómo se usa esta web. ¿Te parece bien?</span>
    </p>
    <div class="cookie-bar__actions">
      <button class="btn btn--solid" type="button" data-cookies="no">
        <span data-lang="en">Reject</span><span data-lang="es">Rechazar</span>
      </button>
      <button class="btn btn--solid" type="button" data-cookies="si">
        <span data-lang="en">Accept</span><span data-lang="es">Aceptar</span>
      </button>
    </div>
  </div>`;
// Después del link "Ir al contenido": así el teclado llega enseguida
document.querySelector('.skip-link').after(cookieBar);

// Deja lugar abajo para que la barra no tape el final de la página
function syncCookieSpace() {
  root.style.setProperty('--cookie-h', cookieBar.offsetHeight + 'px');
}
new ResizeObserver(syncCookieSpace).observe(cookieBar);

let openedFrom = null; // botón del footer que la abrió, para devolverle el foco
function toggleCookieBar(show) {
  cookieBar.hidden = !show;
  syncCookieSpace();
}

cookieBar.querySelectorAll('[data-cookies]').forEach((btn) => {
  btn.addEventListener('click', () => {
    cookieChoice = btn.dataset.cookies;
    try {
      localStorage.setItem('cookies', cookieChoice);
    } catch {
      /* modo privado: vale solo para esta página */
    }
    if (cookieChoice === 'si') startAnalytics();
    else stopAnalytics();
    toggleCookieBar(false);
    openedFrom?.focus({ preventScroll: true });
    openedFrom = null;
  });
});

cookieBtns.forEach((btn) => {
  btn.hidden = soyYo; // en "modo yo" no se mide, no hay nada que elegir
  btn.addEventListener('click', () => {
    openedFrom = btn;
    toggleCookieBar(true);
    cookieBar.focus({ preventScroll: true });
  });
});

if (cookieChoice === 'si') startAnalytics();
else if (cookieChoice !== 'no' && !soyYo) toggleCookieBar(true);

/* ---------- 1. IDIOMA ----------
   El idioma inicial ya se eligió en el <head> (script corto) para
   evitar un "parpadeo". Acá solo manejamos los botones ES / EN. */
function setLanguage(lang) {
  root.lang = lang;
  try {
    localStorage.setItem('lang', lang);
  } catch {
    /* modo privado: no pasa nada */
  }

  document.querySelectorAll('[data-set-lang]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === lang));
  });

  // Textos que viven en atributos (no se pueden duplicar como los demás)
  document.querySelectorAll('[data-aria-en]').forEach((el) => {
    el.setAttribute('aria-label', lang === 'es' ? el.dataset.ariaEs : el.dataset.ariaEn);
  });
  document.querySelectorAll('[data-alt-en]').forEach((el) => {
    el.setAttribute('alt', lang === 'es' ? el.dataset.altEs : el.dataset.altEn);
  });
  // Títulos de iframes (el <html> usa data-title-* para la pestaña, por eso se excluye)
  document.querySelectorAll('iframe[data-title-en]').forEach((el) => {
    el.setAttribute('title', lang === 'es' ? el.dataset.titleEs : el.dataset.titleEn);
  });

  // Título de la pestaña del navegador
  const title = lang === 'es' ? root.dataset.titleEs : root.dataset.titleEn;
  if (title) document.title = title;
}

document.querySelectorAll('[data-set-lang]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const lang = btn.dataset.setLang;
    if (lang !== root.lang && midiendo) {
      gtag('set', { idioma_web: lang });
      track('cambio_idioma', { idioma_web: lang });
    }
    setLanguage(lang);
  });
});
setLanguage(root.lang === 'es' ? 'es' : 'en');

/* ---------- 2. MENÚ ----------
   Desktop (64rem ≈ 1024px o más): los links están siempre a la vista en la barra.
   Celular y tablet: se abren a pantalla completa con la hamburguesa. */
const menuBtn = document.querySelector('.menu-btn');
const menu = document.getElementById('menu');
const desktop = window.matchMedia('(min-width: 64rem)');

function openMenu() {
  document.body.classList.add('menu-open');
  menuBtn.setAttribute('aria-expanded', 'true');
  menu.removeAttribute('inert');
  // Llevamos el foco al primer link, para quien navega con teclado
  setTimeout(() => menu.querySelector('a')?.focus(), 300);
}

function closeMenu({ returnFocus = true } = {}) {
  document.body.classList.remove('menu-open');
  menuBtn.setAttribute('aria-expanded', 'false');
  menu.setAttribute('inert', '');
  if (returnFocus) menuBtn.focus();
}

// En desktop el menú siempre se puede usar; en celular, solo cuando está abierto
function syncMenuMode() {
  if (desktop.matches) {
    document.body.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menu.removeAttribute('inert');
  } else if (!document.body.classList.contains('menu-open')) {
    menu.setAttribute('inert', ''); // cerrado: no se puede tabular adentro
  }
}

if (menuBtn && menu) {
  syncMenuMode();
  desktop.addEventListener('change', syncMenuMode); // por si cambia el ancho de la ventana

  menuBtn.addEventListener('click', () => {
    menuBtn.getAttribute('aria-expanded') === 'true' ? closeMenu() : openMenu();
  });

  // Cerrar con la tecla Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) closeMenu();
  });

  // Cerrar al elegir un link (útil para links a #anclas en la misma página)
  menu.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      if (!desktop.matches) closeMenu({ returnFocus: false });
    });
  });
}

/* ---------- 3. ANIMACIONES ----------
   IntersectionObserver avisa cuando un elemento entra en pantalla
   y le agregamos la clase .is-visible (el CSS hace el resto). */
const revealEls = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target); // se anima una sola vez
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
  );

  revealEls.forEach((el) => {
    // Lo que ya se ve al cargar la página aparece de inmediato
    if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-visible');
    else observer.observe(el);
  });
} else {
  revealEls.forEach((el) => el.classList.add('is-visible'));
}

/* ---------- 4. FORMULARIO ----------
   Usa Formspree (gratis). Cuando crees tu formulario en formspree.io,
   reemplazá TU_ID_DE_FORMSPREE en contacto.html por tu ID real. */
const form = document.getElementById('contact-form');

if (form) {
  const statusBox = document.getElementById('form-status');

  function showStatus(type) {
    statusBox.hidden = false;
    statusBox.querySelectorAll('[data-status]').forEach((el) => {
      el.hidden = el.dataset.status !== type;
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const endpoint = form.dataset.endpoint || '';

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    // Mientras no esté conectado a Formspree, mostramos un aviso
    if (endpoint.includes('TU_ID_DE_FORMSPREE')) {
      showStatus('not-connected');
      return;
    }

    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error('Error ' + res.status);
      form.reset();
      // Si se envió bien, llevamos a la página de agradecimiento
      window.location.href = 'gracias.html';
    } catch {
      showStatus('error');
    } finally {
      button.disabled = false;
    }
  });
}

/* ---------- 5. AÑO DEL FOOTER ---------- */
document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = new Date().getFullYear();
});

/* ---------- Casos: juego in-app en vivo (caso 01) ----------
   Los botones recargan el juego como cliente regular o VIP
   (el juego lee ?segmento= de la URL) o lo reinician. */
const gameFrame = document.getElementById('gameFrame');
if (gameFrame) {
  const gameButtons = document.querySelectorAll('[data-segment]');
  let segment = 'regular';
  gameButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.segment !== 'replay') segment = btn.dataset.segment;
      gameFrame.src = 'ejemplos/cyber-globo.html?segmento=' + segment + '&t=' + Date.now();
      gameButtons.forEach((b) => {
        if (b.dataset.segment !== 'replay') b.classList.toggle('is-active', b.dataset.segment === segment);
      });
    });
  });
}
