/* =========================================================
   PORTFOLIO · JavaScript principal
   1. Idioma (ES / EN)
   2. Menú (fila en desktop, hamburguesa en celular)
   3. Animaciones al hacer scroll
   4. Formulario de contacto
   5. Año automático en el footer
   0. Estadísticas (arriba de todo)
   ========================================================= */

/* ---------- 0. ESTADÍSTICAS (Google Analytics) ----------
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
  /* modo privado: se mide normal */
}

if (location.hostname === 'camloureiro.github.io' && !soyYo) {
  const ga = document.createElement('script');
  ga.async = true;
  ga.src = 'https://www.googletagmanager.com/gtag/js?id=G-ST2WRX3TPW';
  document.head.append(ga);
  gtag('js', new Date());
  gtag('config', 'G-ST2WRX3TPW', { allow_google_signals: false, allow_ad_personalization_signals: false });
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
  link.addEventListener('click', () => gtag('event', 'click_cotalab', { ubicacion }));
});

const root = document.documentElement;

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
  btn.addEventListener('click', () => setLanguage(btn.dataset.setLang));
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
