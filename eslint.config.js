// Reglas de ESLint para el portfolio: las recomendadas, más las de la revisión de limpieza (igual que CotaLab).
import js from '@eslint/js';
import html from 'eslint-plugin-html';
import globals from 'globals';

export default [
  // Librerías de terceros ya minificadas: no se revisan.
  { ignores: ['node_modules/', 'casa-cabra/three.min.js', 'casa-cabra/OrbitControls.js'] },
  js.configs.recommended,
  {
    rules: {
      'no-console': 'error',
      'no-empty': ['error', { allowEmptyCatch: true }],
    },
  },
  {
    // main.js se carga como script clásico (con defer), no como módulo.
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'script',
      // gtag se define en main.js, por eso acá solo va dataLayer.
      globals: { ...globals.browser, dataLayer: 'readonly' },
    },
  },
  {
    // El JS que está dentro de los .html: el plugin lo revisa ahí.
    files: ['**/*.html'],
    plugins: { html },
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'script',
      globals: { ...globals.browser, gtag: 'readonly', dataLayer: 'readonly', THREE: 'readonly' },
    },
  },
  {
    // Demo de in-app message de Braze: brazeBridge lo inyecta Braze, y fuera de Braze
    // el ejemplo muestra en consola lo que haría (el console.log es a propósito).
    files: ['ejemplos/cyber-globo.html'],
    languageOptions: { globals: { brazeBridge: 'readonly' } },
    rules: { 'no-console': 'off' },
  },
  {
    files: ['eslint.config.js'],
    languageOptions: { sourceType: 'module', globals: globals.node },
  },
];
