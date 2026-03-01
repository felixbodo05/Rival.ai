// ============================================================
// app.js – Main App Controller (SPA Router + View Renderer)
// ============================================================

import {
  getProjects, saveProject, deleteProject,
  getCompetitors, saveCompetitor, deleteCompetitor,
  updateCompetitor,
  getFavorites, saveFavorite, deleteFavorite,
  initSync
} from './data.js';
import { fetchScreenshot } from './screenshot.js';
import { analyzeCompetitor, analyzeSeo } from './gemini.js';
import { fetchSeoMeta } from './seo.js';

// ─── Icons (SVG) ─────────────────────────────────────────────
const ICONS = {
  check: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
  copy: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`,
  bot: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>`,
  refresh: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
  chart: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><rect width="4" height="7" x="7" y="10" rx="1"/><rect width="4" height="12" x="15" y="5" rx="1"/></svg>`,
  chevronDown: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>`,
  chevronUp: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>`,
  fileText: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`,
  rocket: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>`,
  globe: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  star: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  layout: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="3" x2="21" y1="9" y2="9"/><line x1="9" x2="9" y1="21" y2="9"/></svg>`,
  target: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
  dollar: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
  zap: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  sparkles: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/></svg>`,
  award: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>`,
  alert: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>`,
  key: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/></svg>`,
  tool: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
  helpOption: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>`,
  mapPin: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
  xCircle: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" x2="9" y1="9" y2="15"/><line x1="9" x2="15" y1="9" y2="15"/></svg>`,
  pdf: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M12 18v-6"/><path d="m9 15 3 3 3-3"/></svg>`,
  search: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg>`
};

// ─── Dictionary (i18n) ───────────────────────────────────────
const DICT = {
  hu: {
    dashboard: "Dashboard",
    favorites: "Kedvencek",
    settings: "Beállítások",
    searchPlaceholder: "Keresés projektek, konkurensek, kedvencek közt…",
    search: "Keresés...",
    newProject: "Új Projekt",
    noProjects: "Még nincs egyetlen projekted sem.",
    createFirstProject: "Kattints az 'Új Projekt' gombra az első létrehozásához!",
    noCompetitors: "Még nincsenek felvéve versenytársak.",
    addFirstCompetitor: "Kattints az 'Új Konkurens' gombra az induláshoz!",
    projectName: "Projekt neve:",
    projectDesc: "Projekt leírása (opcionális):",
    cancel: "Mégse",
    save: "Mentés",
    delete: "Törlés",
    edit: "Szerkesztés",
    competitorName: "Konkurens neve:",
    competitorUrl: "Weboldal címe (URL):",
    analyze: "Elemzés",
    analyzeAgain: "Újra",
    seoAnalyze: "SEO",
    seoAgain: "SEO újra",
    summary: "Összegzés",
    prompt: "Prompt",
    exportPdf: "Export",
    settingsTitle: "Beállítások",
    languageGroup: "Nyelv & Lokalizáció",
    languageLabel: "Alkalmazás és Elemzés nyelve",
    themeGroup: "Megjelenés",
    themeLabel: "Sötét mód (Dark Mode)",
    apiGroup: "Gyorsbillentyűk",
    apiKeyHint: "Nyomd meg a ⌘K vagy Ctrl+K kombinációt a globális kereső megnyitásához.",
    logout: "Kijelentkezés",
    proPlan: "Pro Csomag",
    accountTitle: "Fiók Adatai",
    accountDesc: "Kezeld a személyes profilodat és az előfizetésed állapotát.",
    emailAddress: "Email Cím",
    subscriptionStatus: "Előfizetés Állapota",
    manageSubscription: "Előfizetés Kezelése"
  },
  en: {
    dashboard: "Dashboard",
    favorites: "Favorites",
    settings: "Settings",
    searchPlaceholder: "Search projects, competitors, favorites…",
    search: "Search...",
    newProject: "New Project",
    noProjects: "You haven't created any projects yet.",
    createFirstProject: "Click 'New Project' to create your first one!",
    noCompetitors: "No competitors added yet.",
    addFirstCompetitor: "Click 'New Competitor' to get started!",
    projectName: "Project Name:",
    projectDesc: "Project Description (optional):",
    cancel: "Cancel",
    save: "Save",
    delete: "Delete",
    edit: "Edit",
    competitorName: "Competitor Name:",
    competitorUrl: "Website URL:",
    analyze: "Analyze",
    analyzeAgain: "Rerun",
    seoAnalyze: "SEO",
    seoAgain: "SEO again",
    summary: "Summary",
    prompt: "Prompt",
    exportPdf: "Export",
    settingsTitle: "Settings",
    languageGroup: "Language & Localization",
    languageLabel: "App & Analysis Language",
    themeGroup: "Appearance",
    themeLabel: "Dark Mode",
    apiGroup: "Shortcuts",
    apiKeyHint: "Press ⌘K or Ctrl+K to open global search.",
    logout: "Log out",
    proPlan: "Pro Plan",
    accountTitle: "Account Details",
    accountDesc: "Manage your personal profile and subscription status.",
    emailAddress: "Email Address",
    subscriptionStatus: "Subscription Status",
    manageSubscription: "Manage Subscription"
  },
  de: {
    dashboard: "Dashboard",
    favorites: "Favoriten",
    settings: "Einstellungen",
    searchPlaceholder: "Suche nach Projekten, Konkurrenten…",
    search: "Suchen...",
    newProject: "Neues Projekt",
    noProjects: "Sie haben noch keine Projekte erstellt.",
    createFirstProject: "Klicken Sie auf 'Neues Projekt', um das erste zu erstellen!",
    noCompetitors: "Noch keine Konkurrenten hinzugefügt.",
    addFirstCompetitor: "Klicken Sie auf 'Neuer Konkurrent', um zu beginnen!",
    projectName: "Projektname:",
    projectDesc: "Projektbeschreibung (optional):",
    cancel: "Abbrechen",
    save: "Speichern",
    delete: "Löschen",
    edit: "Bearbeiten",
    competitorName: "Konkurrenten-Name:",
    competitorUrl: "Website-URL:",
    analyze: "Analysieren",
    analyzeAgain: "Erneut",
    seoAnalyze: "SEO",
    seoAgain: "SEO erneut",
    summary: "Zusammenfassung",
    prompt: "Prompt",
    exportPdf: "Exportieren",
    settingsTitle: "Einstellungen",
    languageGroup: "Sprache & Lokalisierung",
    languageLabel: "App- & Analysesprache",
    themeGroup: "Erscheinungsbild",
    themeLabel: "Dunkelmodus (Dark Mode)",
    apiGroup: "Tastenkombinationen",
    apiKeyHint: "Drücken Sie ⌘K oder Strg+K, um die Suche zu öffnen.",
    logout: "Abmelden",
    proPlan: "Pro-Tarif",
    accountTitle: "Kontodetails",
    accountDesc: "Verwalten Sie Ihr persönliches Profil und Ihren Abonnementstatus.",
    emailAddress: "E-Mail-Adresse",
    subscriptionStatus: "Abonnementstatus",
    manageSubscription: "Abonnement verwalten"
  },
  es: {
    dashboard: "Panel",
    favorites: "Favoritos",
    settings: "Configuración",
    searchPlaceholder: "Buscar proyectos, competidores, favoritos…",
    search: "Buscar...",
    newProject: "Nuevo Proyecto",
    noProjects: "Aún no has creado ningún proyecto.",
    createFirstProject: "¡Haz clic en 'Nuevo Proyecto' para comenzar!",
    noCompetitors: "Aún no hay competidores.",
    addFirstCompetitor: "¡Haz clic en 'Nuevo Competidor' para comenzar!",
    projectName: "Nombre del Proyecto:",
    projectDesc: "Descripción del Proyecto (opcional):",
    cancel: "Cancelar",
    save: "Guardar",
    delete: "Eliminar",
    edit: "Editar",
    competitorName: "Nombre del Competidor:",
    competitorUrl: "Sitio web (URL):",
    analyze: "Analizar",
    analyzeAgain: "De nuevo",
    seoAnalyze: "SEO",
    seoAgain: "SEO de nuevo",
    summary: "Resumen",
    prompt: "Prompt",
    exportPdf: "Exportar",
    settingsTitle: "Configuraciones",
    languageGroup: "Idioma y Localización",
    languageLabel: "Idioma de App y Análisis",
    themeGroup: "Apariencia",
    themeLabel: "Modo Oscuro (Dark Mode)",
    apiGroup: "Atajos",
    apiKeyHint: "Presiona ⌘K o Ctrl+K para abrir la búsqueda global.",
    logout: "Cerrar sesión",
    proPlan: "Plan Pro",
    accountTitle: "Detalles de la Cuenta",
    accountDesc: "Administra tu perfil personal y el estado de tu suscripción.",
    emailAddress: "Dirección de Correo",
    subscriptionStatus: "Estado de Suscripción",
    manageSubscription: "Administrar Suscripción"
  }
};

// ─── State ───────────────────────────────────────────────────
let currentView = 'dashboard';
let currentProjectId = null;
let currentLang = localStorage.getItem('konkurencia_lang') || 'hu';

// Translation Helper function
function t(key) {
  if (DICT[currentLang] && DICT[currentLang][key]) {
    return DICT[currentLang][key];
  }
  return DICT['hu'][key] || key;
}

// Global update static UI
window.applyTranslations = function () {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (el.tagName === 'INPUT' && el.hasAttribute('placeholder')) {
      el.placeholder = t(key);
    } else {
      el.textContent = t(key);
    }
  });
};

// ─── DOM refs ────────────────────────────────────────────────
const appRoot = document.getElementById('app-root');
const breadcrumb = document.getElementById('breadcrumb');
const toastEl = document.getElementById('copy-toast');

// ─── Toast ───────────────────────────────────────────────────
function showToast(msg = `${ICONS.check} Vágólapra másolva!`, duration = 2500) {
  toastEl.innerHTML = msg;
  toastEl.classList.add('show');
  setTimeout(() => toastEl.classList.remove('show'), duration);
}

// 8. Copy with visual feedback
function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    showToast();
    // flash copy buttons
    document.querySelectorAll('.btn-outline').forEach(b => {
      if (b.textContent.includes('Másolás')) flashCopied(b);
    });
  });
}
window.copyToClipboard = copyToClipboard;

// ─── Router ──────────────────────────────────────────────────
function navigate(view, projectId = null, fromEl = null) {
  // Bounce the nav item that was clicked
  if (fromEl) {
    fromEl.classList.add('nav-clicked');
    fromEl.addEventListener('animationend', () => fromEl.classList.remove('nav-clicked'), { once: true });
  }
  currentView = view;
  currentProjectId = projectId;
  render();
}

function render() {
  applyTranslations(); // Trigger static UI translations
  // Update sidebar active state
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  if (currentView === 'dashboard' || currentView === 'project') {
    document.getElementById('nav-dashboard')?.classList.add('active');
  } else if (currentView === 'favorites') {
    document.getElementById('nav-favorites')?.classList.add('active');
  } else if (currentView === 'settings') {
    document.getElementById('nav-settings')?.classList.add('active');
  }

  // PAGE TRANSITION: exit → swap → enter
  appRoot.classList.add('page-exiting');
  const EXIT_MS = 120;
  setTimeout(() => {
    appRoot.classList.remove('page-exiting');
    switch (currentView) {
      case 'dashboard': renderDashboard(); break;
      case 'project': renderProject(); break;
      case 'favorites': renderFavorites(); break;
      case 'settings': renderSettings(); break;
      case 'account': renderAccount(); break;
    }
    // Force reflow then apply enter animation
    void appRoot.offsetWidth;
    appRoot.classList.add('page-entering');
    appRoot.addEventListener('animationend', () => appRoot.classList.remove('page-entering'), { once: true });
    updateBreadcrumb();
    popStatNumbers();
  }, EXIT_MS);
}

// Pop stat numbers after render – count up from 0
function popStatNumbers() {
  document.querySelectorAll('.stat-value').forEach((el, i) => {
    const target = parseInt(el.textContent, 10);
    if (isNaN(target)) return;
    const duration = 600;
    const delay = i * 80;
    const startTime = performance.now() + delay;
    el.textContent = '0';
    const easeOut = t => 1 - Math.pow(1 - t, 3);
    function tick(now) {
      const elapsed = Math.max(0, now - startTime);
      const progress = Math.min(elapsed / duration, 1);
      el.textContent = Math.round(easeOut(progress) * target);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

// Global button ripple (delegated)
document.addEventListener('click', e => {
  const btn = e.target.closest('.btn');
  if (!btn || btn.disabled) return;
  const r = document.createElement('span');
  r.className = 'ripple';
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  r.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - rect.left - size / 2}px;top:${e.clientY - rect.top - size / 2}px`;
  btn.appendChild(r);
  r.addEventListener('animationend', () => r.remove());
});

// 8. Copy-tick: flash copied buttons green
function flashCopied(btn) {
  if (!btn) return;
  const orig = btn.innerHTML;
  btn.innerHTML = `${ICONS.check} Másolva!`;
  btn.classList.add('btn-copied');
  setTimeout(() => {
    btn.innerHTML = orig;
    btn.classList.remove('btn-copied');
  }, 1600);
}

function updateBreadcrumb() {
  if (currentView === 'dashboard') {
    breadcrumb.innerHTML = `<span class="crumb active">Dashboard</span>`;
  } else if (currentView === 'project') {
    const p = getProjects().find(p => p.id === currentProjectId);
    breadcrumb.innerHTML = `
      <span class="crumb" onclick="app.navigate('dashboard')">Projektek</span>
      <span class="sep">›</span>
      <span class="crumb active">${escHtml(p?.name || '—')}</span>`;
  } else if (currentView === 'favorites') {
    breadcrumb.innerHTML = `
      <span class="crumb" onclick="app.navigate('dashboard')">Dashboard</span>
      <span class="sep">›</span>
      <span class="crumb active">${ICONS.star} Kedvencek</span>`;
  } else if (currentView === 'settings') {
    breadcrumb.innerHTML = `
      <span class="crumb" onclick="app.navigate('dashboard')">Dashboard</span>
      <span class="sep">›</span>
      <span class="crumb active">Beállítások</span>`;
  }
}

// ─── Dashboard View ──────────────────────────────────────────
function renderDashboard() {
  const projects = getProjects();
  const total = projects.length;
  const allComps = getCompetitors();
  const analyzed = allComps.filter(c => c.analysis).length;

  appRoot.innerHTML = `

    <div class="page-header">
      <div>
        <h1>Dashboard</h1>
        <p class="page-subtitle">Hozz létre projekteket és elemezd a konkurenseket AI-jal.</p>
      </div>
      <div class="page-header-actions">
        <button class="btn btn-primary" onclick="openNewProjectModal()">+ Új projekt</button>
      </div>
    </div>

    <div class="stats-row">
      <div class="stat-card">
        <div class="stat-icon-dot">📊</div>
        <span class="stat-label">Összes projekt</span>
        <span class="stat-value">${total}</span>
        <span class="stat-sub">${total === 0 ? 'Hozz létre egyet ↗' : 'aktív projekt'}</span>
      </div>
      <div class="stat-card">
        <div class="stat-icon-dot" style="background:var(--accent-dim);color:var(--accent);">🔍</div>
        <span class="stat-label">Konkurensek</span>
        <span class="stat-value">${allComps.length}</span>
        <span class="stat-sub">összes hozzáadva</span>
      </div>
      <div class="stat-card">
        <div class="stat-icon-dot" style="background:var(--success-dim);color:var(--success);">✅</div>
        <span class="stat-label">Elemzett</span>
        <span class="stat-value">${analyzed}</span>
        <span class="stat-sub">AI elemzés kész</span>
      </div>
      <div class="stat-card">
        <div class="stat-icon-dot" style="background:var(--warning-dim);color:var(--warning);">⏳</div>
        <span class="stat-label">Várakozó</span>
        <span class="stat-value">${allComps.length - analyzed}</span>
        <span class="stat-sub">elemzésre vár</span>
      </div>
    </div>

    <div class="projects-grid">
      ${projects.map((p, i) => {
    const comps = getCompetitors(p.id);
    const analyzed = comps.filter(c => c.analysis).length;
    const icons = ['📊', '🎯', '🔬', '📈', '🏆', '🔎'];
    const colors = ['var(--accent-dim)', 'var(--purple-dim)', 'var(--cyan-dim,rgba(8,145,178,.1))', 'var(--success-dim)', 'var(--warning-dim)', 'var(--danger-dim)'];
    const cols = ['var(--accent)', 'var(--purple)', 'var(--cyan)', 'var(--success)', 'var(--warning)', 'var(--danger)'];
    const idx = i % icons.length;
    return `
          <div class="project-card" onclick="app.navigate('project','${p.id}')">
            <div class="project-icon-dot" style="background:${colors[idx]};color:${cols[idx]};">${icons[idx]}</div>
            <div class="project-card-name">${escHtml(p.name)}</div>
            <div class="project-card-desc">${escHtml(p.description || 'Nincs leírás')}</div>
            <div class="project-card-meta">
              <span class="project-card-badge">${comps.length} konkurens</span>
              <span>${analyzed > 0 ? `${analyzed}/${comps.length} elemzett` : 'Nincs elemzés'}</span>
            </div>
          </div>`;
  }).join('')}
      <div class="project-card new-project-card" onclick="openNewProjectModal()">
        <div class="plus-circle">+</div>
        <span style="font-size:0.875rem;font-weight:600;">${t('newProject')}</span>
      </div>
    </div>
  `;
}

// ─── Project Detail View ─────────────────────────────────────
function renderProject() {
  const project = getProjects().find(p => p.id === currentProjectId);
  if (!project) { navigate('dashboard'); return; }
  const competitors = getCompetitors(currentProjectId);

  appRoot.innerHTML = `
    <div class="page-header">
      <div style="display:flex;align-items:center;gap:14px;">
        <button class="btn btn-outline btn-icon" onclick="app.navigate('dashboard')" title="Vissza">←</button>
        <div>
          <h1>${escHtml(project.name)}</h1>
          <p class="page-subtitle">${escHtml(project.description || 'Konkurens elemző projekt')}</p>
        </div>
      </div>
      <div class="page-header-actions">
        ${competitors.length > 0 ? `
          <button class="btn btn-outline" onclick="analyzeAll()">🤖 Mind elemzése</button>` : ''}
        <button class="btn btn-primary" onclick="openAddCompetitorModal()">+ Konkurens</button>
        <button class="btn btn-ghost btn-icon" onclick="confirmDeleteProject('${project.id}')" title="Törlés">🗑️</button>
      </div>
    </div>

    ${competitors.length === 0 ? `
      <div class="empty-state">
        <div class="empty-icon-anim" style="font-size:48px;display:block;margin-bottom:16px;">🔍</div>
        <h3>Még nincs konkurens</h3>
        <p>Add hozzá az első konkurens weboldalt az elemzéshez.</p>
        <button class="btn btn-primary" onclick="openAddCompetitorModal()">+ Konkurens hozzáadása</button>
      </div>
    ` : `
      <div class="competitors-list" id="competitors-list">
        ${competitors.map(c => renderCompetitorCard(c)).join('')}
      </div>
    `}
  `;
}

function renderCompetitorCard(c) {
  const hasAnalysis = !!c.analysis;
  const hasSeo = !!c.seoAnalysis;
  const hasPrompt = hasAnalysis && !!c.analysis.antigravityPrompt;

  const thumb = c.screenshot
    ? `<img class="competitor-screenshot" style="opacity:0" src="${c.screenshot}" alt="${escHtml(c.name)}"
          onload="this.style.opacity='';this.classList.add('screenshot-revealed')"
          onerror="this.parentElement.innerHTML='<div class=screenshot-placeholder>🌐</div>'">`
    : `<div class="screenshot-placeholder">🌐</div>`;

  const badge = hasAnalysis
    ? `<span class="status-badge analyzed"><span class="dot"></span>Elemzett</span>`
    : `<span class="status-badge pending"><span class="dot"></span>Elemzetlen</span>`;

  return `
    <div class="competitor-card" id="card-${c.id}">

      <!-- ── Info Strip ─────────────────────────────────────── -->
      <div class="cc-info-strip">
        <div class="cc-thumb">${thumb}</div>
        <div class="cc-meta">
          <div class="cc-name">${escHtml(c.name)}</div>
          <a class="cc-url" href="${escHtml(c.url)}" target="_blank" rel="noopener">${escHtml(c.url)}</a>
          <div class="cc-date">Hozzáadva: ${formatDate(c.addedAt)}</div>
        </div>
        <div class="cc-badge-col">${badge}</div>
      </div>

      <!-- ── Action Bar ─────────────────────────────────────── -->
      <div class="cc-action-bar">

        <!-- LEFT: Primary actions -->
        <div class="cc-actions-left">
          <button class="cc-btn cc-btn-analyze${!hasAnalysis ? ' cc-btn-pulse' : ''}"
            id="analyze-btn-${c.id}" onclick="analyze('${c.id}')"
            title="${hasAnalysis ? 'Elemzés újrafuttatása' : 'AI elemzés indítása'}">
            <span class="cc-btn-icon">${hasAnalysis ? ICONS.refresh : ICONS.bot}</span>
            <span>${hasAnalysis ? 'Újra' : 'Elemzés'}</span>
          </button>
          <button class="cc-btn cc-btn-seo"
            id="seo-btn-${c.id}" onclick="analyzeSeoCompetitor('${c.id}')"
            title="${hasSeo ? 'SEO újrafuttatása' : 'SEO elemzés indítása'}">
            <span class="cc-btn-icon">${hasSeo ? ICONS.refresh : ICONS.chart}</span>
            <span>${hasSeo ? 'SEO újra' : 'SEO'}</span>
          </button>
        </div>

        <!-- RIGHT: Results & extras -->
        <div class="cc-actions-right">
          ${hasAnalysis ? `
            <button class="cc-btn cc-btn-result" id="toggle-analysis-${c.id}" onclick="toggleAnalysis('${c.id}')">
              <span class="cc-btn-icon">${ICONS.chevronDown}</span><span>Elemzés</span>
            </button>` : ''}
          ${hasSeo ? `
            <button class="cc-btn cc-btn-result" id="toggle-seo-${c.id}" onclick="toggleSeo('${c.id}')">
              <span class="cc-btn-icon">${ICONS.chart}</span><span>SEO riport</span>
            </button>` : ''}
          ${hasAnalysis ? `
            <button class="cc-btn cc-btn-extra" onclick="openSummaryModal('${c.id}')" title="Összegzés">
              <span class="cc-btn-icon">${ICONS.fileText}</span><span>Összegzés</span>
            </button>` : ''}
          ${hasPrompt ? `
            <button class="cc-btn cc-btn-extra" onclick="openPromptModal('${c.id}')" title="Antigravity Prompt">
              <span class="cc-btn-icon">${ICONS.rocket}</span><span>Prompt</span>
            </button>` : ''}
          ${hasAnalysis || hasSeo ? `
            <button class="cc-btn cc-btn-extra" onclick="exportToPdf('${c.id}')" title="Exportálás PDF-be (Pro)">
              <span class="cc-btn-icon" style="color:var(--brand);">${ICONS.pdf}</span><span>Export</span>
            </button>` : ''}
          <div class="cc-divider"></div>
          <button class="cc-btn cc-btn-delete" onclick="confirmDeleteCompetitor('${c.id}')" title="Törlés">
            <span class="cc-btn-icon">${ICONS.trash}</span>
          </button>
        </div>
      </div>

      <!-- ── Panels ─────────────────────────────────────────── -->
      ${hasAnalysis ? renderAnalysisPanel(c) : ''}
      ${hasSeo ? renderSeoPanel(c) : ''}
    </div>`;
}


function renderAnalysisPanel(c) {
  const a = c.analysis;

  const section = (icon, dotClass, label, content) => `
    <div class="analysis-section">
      <div class="analysis-section-title">
        <span class="icon-dot ${dotClass}">${icon}</span> ${label}
      </div>
      ${content}
    </div>`;

  const text = str => `<p class="analysis-text">${escHtml(str || '—')}</p>`;
  const list = arr => `<ul class="analysis-list">${(arr || []).map(i => `<li>${escHtml(i)}</li>`).join('')}</ul>`;

  return `
    <div class="analysis-panel visible" id="analysis-${c.id}">
      <div class="analysis-grid">
        ${section(ICONS.layout, 'accent', 'Vezetői Összefoglaló', text(a.executiveSummary))}
        ${section(ICONS.alert, 'red', 'Kockázati Tényezők (Red Flags)', list(a.redFlags))}
        ${section(ICONS.tool, 'cyan', 'Javasolt Technológia', text(a.techApproach))}
        ${section(ICONS.award, 'yellow', 'Kiegészítő Szolgáltatások (Upsell)', list(a.upsell))}
        ${section(ICONS.target, 'purple', 'Projektmenedzsment Stratégia', text(a.pmStrategy))}
      </div>

      <p style="color:var(--text-muted);font-size:0.73rem;margin-top:12px;">Elemezve: ${formatDate(a.analyzedAt)}</p>
    </div>`;
}




// ─── SEO Panel Renderer ──────────────────────────────────────
function renderSeoPanel(c) {
  const s = c.seoAnalysis;
  if (!s) return '';

  const stars = (n) => '★'.repeat(Math.max(0, Math.min(5, n || 0))) + '☆'.repeat(5 - Math.max(0, Math.min(5, n || 0)));
  const scoreClass = (score) => ({ ok: 'seo-ok', short: 'seo-warn', long: 'seo-warn', missing: 'seo-bad' })[score] || 'seo-warn';
  const scoreLabel = (score) => ({ ok: '✅ Jó', short: '⚠️ Túl rövid', long: '⚠️ Túl hosszú', missing: '❌ Hiányzik' })[score] || score;
  const listItems = (arr) => (arr || []).map(x => `<li>${escHtml(x)}</li>`).join('');
  const renderIssues = (arr, cls, badge) => (arr || []).map(issue => `
    <div class="seo-issue ${cls} collapsed">
      <div class="seo-issue-header" onclick="this.parentElement.classList.toggle('collapsed')">
        <span class="seo-issue-badge ${badge}">${badge.includes('critical') ? 'KRITIKUS' : badge.includes('important') ? 'FONTOS' : 'AJÁNLOTT'}</span>
        <span class="seo-issue-title">${escHtml(issue.problem || '')}</span>
        <span class="seo-issue-expand-hint">
          <span class="seo-solution-chip">${ICONS.check} Megoldás</span>
          <span class="seo-expand-chevron">${ICONS.chevronDown}</span>
        </span>
      </div>
      <div class="seo-issue-body">
        <div class="seo-issue-detail">
          <div class="seo-issue-detail-icon">${ICONS.helpOption}</div>
          <div><strong>Miért probléma:</strong> ${escHtml(issue.whyImportant || '')}</div>
        </div>
        ${issue.location ? `
        <div class="seo-issue-detail">
          <div class="seo-issue-detail-icon">${ICONS.mapPin}</div>
          <div><strong>Hol van a hiba:</strong> ${escHtml(issue.location)}</div>
        </div>` : ''}
        <div class="seo-issue-detail">
          <div class="seo-issue-detail-icon">${ICONS.tool}</div>
          <div><strong>Hogyan javítsd:</strong> ${escHtml(issue.solution || '')}</div>
        </div>
        ${issue.codeExample ? `
        <div class="seo-issue-code">
          <div class="seo-issue-code-label">${ICONS.fileText} Kód példa:</div>
          <pre class="seo-issue-pre">${escHtml(issue.codeExample)}</pre>
        </div>` : ''}
      </div>
    </div>`).join('');


  // Detect new rich format vs old format
  const isNewFormat = s.summary || s.critical || s.important || s.recommended || s.top3;

  return `
    <div class="seo-panel" id="seo-${c.id}">
      <div class="seo-header">
        <div class="seo-title">${ICONS.chart} SEO Elemzés</div>
        <div class="seo-stars" title="Összpontszám: ${s.overallScore}/5">
          <span class="seo-stars-val">${stars(s.overallScore)}</span>
          <span class="seo-stars-num">${s.overallScore}/5</span>
        </div>
        ${s.analyzedAt ? `<span class="seo-date">${formatDate(s.analyzedAt)}</span>` : ''}
      </div>

      <div class="seo-meta-row">
        <div class="seo-meta-item">
          <div class="seo-meta-label">Title tag</div>
          <div class="seo-meta-value ${scoreClass(s.titleScore)}">${scoreLabel(s.titleScore)}</div>
          <div class="seo-meta-text">"${escHtml(s.titleTag || '—')}"</div>
        </div>
        <div class="seo-meta-item">
          <div class="seo-meta-label">Meta description</div>
          <div class="seo-meta-value ${scoreClass(s.metaDescScore)}">${scoreLabel(s.metaDescScore)}</div>
          <div class="seo-meta-text">"${escHtml(s.metaDesc || '—')}"</div>
        </div>
        <div class="seo-meta-item">
          <div class="seo-meta-label">OG kép</div>
          <div class="seo-meta-value ${s.ogImage ? 'seo-ok' : 'seo-bad'}">${s.ogImage ? `${ICONS.check} Van` : `${ICONS.xCircle} Hiányzik`}</div>
        </div>
        <div class="seo-meta-item">
          <div class="seo-meta-label">Nyelv (lang)</div>
          <div class="seo-meta-value ${s.langDeclared ? 'seo-ok' : 'seo-bad'}">${s.langDeclared ? `${ICONS.check} Be van állítva` : `${ICONS.xCircle} Hiányzik`}</div>
        </div>
      </div>

      ${isNewFormat ? `
        ${s.summary ? `<div class="seo-summary-box">${ICONS.fileText} ${escHtml(s.summary)}</div>` : ''}

        ${s.strengths?.length ? `
        <div class="seo-section-block">
          <div class="seo-section-title">${ICONS.sparkles} Mi működik jól?</div>
          <ul class="seo-strength-list">${listItems(s.strengths)}</ul>
        </div>` : ''}

        ${(s.critical?.length || s.important?.length || s.recommended?.length) ? `
        <div class="seo-section-block">
          <div class="seo-section-title">${ICONS.tool} Javítandók – fontossági sorrendben</div>
          ${renderIssues(s.critical, 'seo-issue-critical', 'seo-badge-critical')}
          ${renderIssues(s.important, 'seo-issue-important', 'seo-badge-important')}
          ${renderIssues(s.recommended, 'seo-issue-recommended', 'seo-badge-recommended')}
        </div>` : ''}

        ${s.top3?.length ? `
        <div class="seo-top3-box">
          <div class="seo-section-title">${ICONS.award} Top 3 prioritás – kezdj ezzel!</div>
          <ol class="seo-top3-list">${s.top3.map(t => `<li>${escHtml(t)}</li>`).join('')}</ol>
        </div>` : ''}

        ${s.estimatedImpact ? `
        <div class="seo-impact-box">
          <div class="seo-section-title">📊 Becsült hatás</div>
          <p>${escHtml(s.estimatedImpact)}</p>
        </div>` : ''}

      ` : `
        <div class="seo-grid">
          <div class="seo-section seo-strengths"><div class="seo-section-title">💪 Erősségek</div><ul>${listItems(s.strengths)}</ul></div>
          <div class="seo-section seo-weaknesses"><div class="seo-section-title">⚠️ Gyengeségek</div><ul>${listItems(s.weaknesses)}</ul></div>
          ${s.keywordOpportunities?.length ? `<div class="seo-section"><div class="seo-section-title">🔑 Kulcsszó lehetőségek</div><ul>${listItems(s.keywordOpportunities)}</ul></div>` : ''}
          ${s.quickFixes?.length ? `<div class="seo-section"><div class="seo-section-title">⚡ Gyors javítások</div><ul>${listItems(s.quickFixes)}</ul></div>` : ''}
        </div>
        ${s.overallVerdict ? `<div class="seo-verdict">${escHtml(s.overallVerdict)}</div>` : ''}
      `}
    </div>`;
}



window.analyzeSeoCompetitor = async function (id) {
  const competitors = getCompetitors();
  const c = competitors.find(x => x.id === id);
  if (!c) return;

  const btn = document.getElementById(`seo-btn-${id}`);
  const card = document.getElementById(`card-${id}`);
  // remove any previous error
  card?.querySelector('.card-inline-error')?.remove();

  if (btn) { btn.disabled = true; btn.textContent = '⏳ Elemzés…'; }

  try {
    if (btn) btn.innerHTML = `<span class="cc-btn-icon">${ICONS.refresh}</span><span>Meta lekérés…</span>`;
    const meta = await fetchSeoMeta(c.url);

    if (btn) btn.innerHTML = `<span class="cc-btn-icon">${ICONS.bot}</span><span>AI elemzés…</span>`;
    const seoResult = await analyzeSeo(c, meta);

    updateCompetitor(id, { seoAnalysis: seoResult });
    if (currentView === 'project') renderProject();
  } catch (err) {
    console.error('SEO analysis error:', err);
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = `<span class="cc-btn-icon">${ICONS.chart}</span><span>SEO</span>`;
    }
    // Show inline error in the card
    if (card) {
      const isQuota = err.message?.includes('429') || err.message?.toLowerCase().includes('quota');
      const errDiv = document.createElement('div');
      errDiv.className = 'card-inline-error';
      errDiv.innerHTML = `
        <span class="card-inline-error-icon">${isQuota ? ICONS.alert : ICONS.xCircle}</span>
        <span><strong>SEO elemzés sikertelen</strong> – ${isQuota ? 'API limit érve, várj egy kicsit' : escHtml(err.message)}</span>
        <button class="btn btn-outline btn-sm" onclick="analyzeSeoCompetitor('${id}')">Ismét</button>
      `;
      card.appendChild(errDiv);
      setTimeout(() => errDiv.remove(), 8000);
    }
  }
};

// ─── Favorites View ──────────────────────────────────────────
function renderFavorites() {
  const favs = getFavorites();
  appRoot.innerHTML = `
    <div class="page-header">
      <div>
        <h1>${ICONS.star} ${t('favorites')}</h1>
        <p class="page-subtitle">Mentsd el a kedvenc weboldalaidat gyors eléréshez.</p>
      </div>
      <div class="page-header-actions">
        <button class="btn btn-primary" onclick="openAddFavoriteModal()">+ Hozzáadás</button>
      </div>
    </div>

    ${favs.length === 0 ? `
      <div class="empty-state">
        <div class="empty-icon-anim" style="display:block;margin-bottom:16px;">${ICONS.star}</div>
        <h3>Még nincsenek kedvencek</h3>
        <p>Add hozzá a kedvenc weboldalaidat egy kattintással.</p>
        <button class="btn btn-primary" onclick="openAddFavoriteModal()">+ Kedvenc hozzáadása</button>
      </div>
    ` : `
      <div class="fav-grid">
        ${favs.map(f => `
          <div class="fav-card">
            <div class="fav-card-header">
              <div class="fav-favicon">
                <img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(f.url)}&sz=32"
                     alt="" width="20" height="20"
                     onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
                <span class="fav-favicon-fallback" style="display:none">🌐</span>
              </div>
              <div class="fav-info">
                <div class="fav-name">${escHtml(f.name)}</div>
                <a class="fav-url" href="${escHtml(f.url)}" target="_blank" rel="noopener">${escHtml(f.url)}</a>
              </div>
              <button class="btn btn-ghost btn-icon" onclick="confirmDeleteFavorite('${f.id}')" title="Törlés">🗑️</button>
            </div>
            ${f.note ? `<p class="fav-note">${escHtml(f.note)}</p>` : ''}
            <div class="fav-card-footer">
              <span class="fav-date">Hozzáadva: ${formatDate(f.addedAt)}</span>
              <a class="btn btn-outline btn-sm" href="${escHtml(f.url)}" target="_blank" rel="noopener">Megnyitás →</a>
            </div>
          </div>
        `).join('')}
      </div>
    `}
  `;
}

// ─── Settings View ───────────────────────────────────────────
function renderSettings() {
  appRoot.innerHTML = `
    <div class="page-header">
      <div>
        <h1>${t('settingsTitle')}</h1>
        <p class="page-subtitle">Kommunikáció és Működés konfigurációja.</p>
      </div>
    </div>

    <div class="settings-card">
      <h3>${t('languageGroup')}</h3>
      <p class="desc">${t('languageLabel')}</p>
      <select id="lang-select" class="form-input" style="max-width:300px; margin-top:8px;" onchange="setLanguage(this.value)">
        <option value="hu" ${currentLang === 'hu' ? 'selected' : ''}>🇭🇺 Magyar</option>
        <option value="en" ${currentLang === 'en' ? 'selected' : ''}>🇬🇧 English</option>
        <option value="de" ${currentLang === 'de' ? 'selected' : ''}>🇩🇪 Deutsch</option>
        <option value="es" ${currentLang === 'es' ? 'selected' : ''}>🇪🇸 Español</option>
      </select>
    </div>

    <div class="settings-card">
      <h3>🤖 Gemini AI</h3>
      <p class="desc">Az AI elemzés be van építve – nem szükséges API kulcs.</p>
      <div class="api-key-status set">✅ Aktív – beépített szerver oldali kulcs</div>
    </div>

    <div class="settings-card">
      <h3>📸 Screenshot API</h3>
      <p class="desc">Microlink.io – ingyenes, nincs szükség API kulcsra. Free tier: 50 kérés/nap.</p>
      <div class="api-key-status set">✅ Aktív – kulcs nem szükséges</div>
    </div>
  `;
}

// ─── Account View ────────────────────────────────────────────
async function renderAccount() {
  appRoot.innerHTML = `
    <div class="page-header">
      <div>
        <h1>${t('accountTitle')}</h1>
        <p class="page-subtitle">${t('accountDesc')}</p>
      </div>
    </div>

    <div class="settings-card" style="display:flex; align-items:center; gap:16px;">
      <div class="user-widget-avatar" style="width:64px; height:64px; font-size:24px;" id="account-avatar-large">?</div>
      <div>
        <h3 style="margin-bottom:4px;">${t('emailAddress')}</h3>
        <p class="desc" style="font-size:16px; color:var(--text-primary); font-weight:600;" id="account-email-large">Betöltés...</p>
      </div>
    </div>

    <div class="settings-card">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div>
          <h3 style="margin-bottom:4px;">${t('subscriptionStatus')}</h3>
          <p class="desc">${t('proPlan')} – Aktív</p>
        </div>
        <button class="btn btn-primary" onclick="alert('Hamarosan érkezik a Stripe portál!')">
          <span class="btn-icon">💳</span> ${t('manageSubscription')}
        </button>
      </div>
    </div>
  `;

  if (window._supabase) {
    const { data } = await window._supabase.auth.getSession();
    if (data?.session?.user?.email) {
      const email = data.session.user.email;
      document.getElementById('account-email-large').textContent = email;
      document.getElementById('account-avatar-large').textContent = email.charAt(0).toUpperCase();
    }
  }
}

window.setLanguage = function (lang) {
  currentLang = lang;
  localStorage.setItem('konkurencia_lang', lang);
  render();
};

// ─── Global Actions ──────────────────────────────────────────

window.toggleAnalysis = function (cId) {
  const panel = document.getElementById(`analysis-${cId}`);
  const btn = document.getElementById(`toggle-analysis-${cId}`);
  if (!panel) return;
  const opening = !panel.classList.contains('visible');
  panel.classList.toggle('visible');
  if (btn) {
    btn.querySelector('.cc-btn-icon').innerHTML = opening ? ICONS.chevronUp : ICONS.chevronDown;
    btn.querySelector('span:last-child').textContent = opening ? 'Bezárás' : 'Elemzés';
    btn.classList.toggle('cc-btn-result-active', opening);
  }
};

window.toggleSeo = function (cId) {
  const panel = document.getElementById(`seo-${cId}`);
  const btn = document.getElementById(`toggle-seo-${cId}`);
  if (!panel) return;
  const opening = !panel.classList.contains('visible');
  panel.classList.toggle('visible');
  if (btn) {
    btn.querySelector('.cc-btn-icon').innerHTML = opening ? ICONS.chevronUp : ICONS.chart;
    btn.querySelector('span:last-child').textContent = opening ? 'Bezárás' : 'SEO riport';
    btn.classList.toggle('cc-btn-result-active', opening);
  }
};

window.confirmDeleteProject = async function (id) {
  if (confirm('Törlöd ezt a projektet és az összes konkurensét?')) {
    const ok = await deleteProject(id);
    if (!ok) return;
    navigate('dashboard');
  }
};

window.confirmDeleteCompetitor = async function (id) {
  if (confirm('Törlöd ezt a konkurenst?')) {
    const card = document.getElementById(`card-${id}`);

    // 1. Delete data immediately (applies to cloud and local array)
    const ok = await deleteCompetitor(id);
    if (!ok) return;

    // 2. Visually remove from UI
    if (card) {
      card.classList.add('card-deleting');
      card.addEventListener('animationend', () => renderProject(), { once: true });
    } else {
      renderProject();
    }
  }
};

// ─── Summary & Prompt Modals ─────────────────────────────────
window.openSummaryModal = function (cId) {
  const c = getCompetitors().find(x => x.id === cId);
  if (!c || !c.analysis) return;
  const a = c.analysis;

  const sections = [
    { icon: '📝', label: 'Executive Summary', text: a.executiveSummary },
    { icon: '🛠', label: 'Tech Approach', text: a.techApproach },
    { icon: '📋', label: 'PM Strategy', text: a.pmStrategy },
  ].filter(s => s.text);

  const lists = [
    { icon: '⚠️', label: 'Red Flags', items: a.redFlags },
    { icon: '💰', label: 'Upsell Options', items: a.upsell },
  ].filter(s => s.items?.length);

  openModal(`
    <div class="modal" style="max-width:600px;">
      <div class="modal-title">📝 ${t('summary')} – ${escHtml(c.name)}</div>
      <div class="modal-subtitle">${escHtml(c.url)}</div>
      <div style="display:flex;flex-direction:column;gap:14px;max-height:60vh;overflow-y:auto;padding-right:8px;">
        ${sections.map(s => `
          <div style="background:rgba(244,245,247,0.8);border-radius:10px;padding:14px 16px;">
            <div style="font-size:0.75rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-secondary);margin-bottom:6px;">${s.icon} ${s.label}</div>
            <p style="font-size:0.875rem;line-height:1.65;color:var(--text-primary);margin:0;">${escHtml(s.text)}</p>
          </div>
        `).join('')}
        ${lists.map(s => `
          <div style="background:rgba(244,245,247,0.8);border-radius:10px;padding:14px 16px;">
            <div style="font-size:0.75rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-secondary);margin-bottom:6px;">${s.icon} ${s.label}</div>
            <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:4px;">
              ${s.items.map(i => `<li style="font-size:0.85rem;color:var(--text-primary);line-height:1.5;">${escHtml(i)}</li>`).join('')}
            </ul>
          </div>
        `).join('')}
      </div>
      <div class="modal-actions" style="margin-top:18px;">
        <button class="btn btn-outline" onclick="closeModal()">Bezárás</button>
      </div>
    </div>`);
};

window.openPromptModal = function (cId) {
  const c = getCompetitors().find(x => x.id === cId);
  if (!c || !c.analysis?.antigravityPrompt) return;

  openModal(`
    <div class="modal" style="max-width:580px;">
      <div class="modal-title">🚀 Antigravity Prompt</div>
      <div class="modal-subtitle">${escHtml(c.name)} – ${escHtml(c.url)}</div>
      <div style="background:rgba(244,245,247,0.8);border-left:3px solid var(--purple);border-radius:10px;padding:18px 20px;max-height:50vh;overflow-y:auto;">
        <p style="font-size:0.875rem;line-height:1.8;color:var(--text-primary);white-space:pre-wrap;margin:0;">${escHtml(c.analysis.antigravityPrompt)}</p>
      </div>
      <div class="modal-actions" style="margin-top:18px;">
        <button class="btn btn-outline" onclick="closeModal()">Bezárás</button>
        <button class="btn btn-primary" onclick="copyToClipboard(${JSON.stringify(c.analysis.antigravityPrompt)});showToast('Prompt másolva!')">📋 Másolás</button>
      </div>
    </div>`);
};

// ─── Analyze ─────────────────────────────────────────────────
window.analyze = async function (cId) {
  const c = getCompetitors(currentProjectId).find(x => x.id === cId);
  if (!c) return;

  const btn = document.getElementById(`analyze-btn-${cId}`);
  const card = document.getElementById(`card-${cId}`);

  if (btn) { btn.disabled = true; btn.innerHTML = `<span class="spinner"></span> Elemzés...`; }
  const badge = card?.querySelector('.status-badge');
  if (badge) badge.outerHTML = `<span class="status-badge analyzing"><span class="dot"></span>Elemzés…</span>`;

  try {
    const analysis = await analyzeCompetitor(c);
    updateCompetitor(cId, { analysis });
    if (currentView === 'project') renderProject();
  } catch (err) {
    if (btn) { btn.disabled = false; btn.innerHTML = '<span class="cc-btn-icon">🤖</span><span>Elemzés</span>'; }
    const card = document.getElementById(`card-${cId}`);
    card?.querySelector('.card-inline-error')?.remove();
    if (card) {
      const isQuota = err.message?.includes('429') || err.message?.toLowerCase().includes('quota');
      const errDiv = document.createElement('div');
      errDiv.className = 'card-inline-error';
      errDiv.innerHTML = `
        <span class="card-inline-error-icon">${isQuota ? '⏱️' : '❌'}</span>
        <span><strong>Elemzés sikertelen</strong> – ${isQuota ? 'API limit érve, várj pár másodpercet' : escHtml(err.message)}</span>
        <button class="btn btn-outline btn-sm" onclick="analyze('${cId}')">Ismét</button>
      `;
      card.appendChild(errDiv);
      setTimeout(() => errDiv.remove(), 8000);
    }
  }
};

window.analyzeAll = async function () {
  const pending = getCompetitors(currentProjectId).filter(c => !c.analysis);
  if (!pending.length) { showToast('Minden konkurens már elemzett!'); return; }
  for (const c of pending) { await window.analyze(c.id); }
};

// ─── Modals ──────────────────────────────────────────────────
function openModal(html) {
  let overlay = document.getElementById('modal-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'modal-overlay';
    document.body.appendChild(overlay);
  }
  overlay.innerHTML = html;
  requestAnimationFrame(() => overlay.classList.add('open'));
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
}

function closeModal() {
  const o = document.getElementById('modal-overlay');
  if (o) { o.classList.remove('open'); setTimeout(() => o.remove(), 220); }
}
window.closeModal = closeModal;

window.openNewProjectModal = function () {
  openModal(`
    <div class="modal">
      <div class="modal-title">📊 Új projekt</div>
      <div class="modal-subtitle">Hozz létre egy új projektet a konkurens elemzéshez.</div>
      <div class="form-group">
        <label class="form-label">Projekt neve *</label>
        <input class="form-input" id="proj-name" type="text" placeholder="pl. Kutyakiképző piac" autofocus>
      </div>
      <div class="form-group">
        <label class="form-label">Leírás (opcionális)</label>
        <textarea class="form-textarea" id="proj-desc" placeholder="Mire való ez az elemzés?"></textarea>
      </div>
      <div class="modal-actions">
        <button class="btn btn-outline" onclick="closeModal()">Mégse</button>
        <button class="btn btn-primary" onclick="createProject()">Létrehozás</button>
      </div>
    </div>`);
};

window.createProject = function () {
  const name = document.getElementById('proj-name')?.value?.trim();
  const desc = document.getElementById('proj-desc')?.value?.trim();
  if (!name) { alert('Add meg a projekt nevét!'); return; }
  const p = saveProject(name, desc);
  closeModal();
  navigate('project', p.id);
};

window.openAddCompetitorModal = function () {
  openModal(`
    <div class="modal">
      <div class="modal-title">🔍 Konkurens hozzáadása</div>
      <div class="modal-subtitle">Add meg a konkurens nevét és URL-jét.</div>
      <div class="form-group">
        <label class="form-label">Konkurens neve *</label>
        <input class="form-input" id="comp-name" type="text" placeholder="pl. Kutyaiskolam.hu" autofocus>
      </div>
      <div class="form-group">
        <label class="form-label">Weboldal URL *</label>
        <input class="form-input" id="comp-url" type="url" placeholder="https://...">
        <p class="form-hint">Screenshot automatikusan készül hozzáadás után.</p>
      </div>
      <div class="modal-actions">
        <button class="btn btn-outline" onclick="closeModal()">Mégse</button>
        <button class="btn btn-primary" id="add-comp-btn" onclick="addCompetitor()">Hozzáadás</button>
      </div>
    </div>`);
};

window.addCompetitor = async function () {
  const name = document.getElementById('comp-name')?.value?.trim();
  let url = document.getElementById('comp-url')?.value?.trim();
  if (!name || !url) { alert('Töltsd ki a kötelező mezőket!'); return; }
  if (!url.startsWith('http')) url = 'https://' + url;

  const btn = document.getElementById('add-comp-btn');
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span> Hozzáadás...`;

  const c = saveCompetitor(currentProjectId, name, url);
  closeModal();
  renderProject();

  // Fetch screenshot async
  fetchScreenshot(url).then(screenshotUrl => {
    if (screenshotUrl) updateCompetitor(c.id, { screenshot: screenshotUrl });
    if (currentView === 'project') renderProject();
  });
};

window.openAddFavoriteModal = function () {
  openModal(`
    <div class="modal">
      <div class="modal-title">${ICONS.star} Kedvenc hozzáadása</div>
      <div class="modal-subtitle">Add meg a kedvenc weboldalad nevét és URL-jét.</div>
      <div class="form-group">
        <label class="form-label">Név *</label>
        <input class="form-input" id="fav-name" type="text" placeholder="pl. Dribbble" autofocus>
      </div>
      <div class="form-group">
        <label class="form-label">URL *</label>
        <input class="form-input" id="fav-url" type="url" placeholder="https://...">
      </div>
      <div class="form-group">
        <label class="form-label">Megjegyzés (opcionális)</label>
        <input class="form-input" id="fav-note" type="text" placeholder="Miért tetszik?">
      </div>
      <div class="modal-actions">
        <button class="btn btn-outline" onclick="closeModal()">Mégse</button>
        <button class="btn btn-primary" onclick="addFavorite()">Hozzáadás</button>
      </div>
    </div>`);
};

window.addFavorite = function () {
  const name = document.getElementById('fav-name')?.value?.trim();
  let url = document.getElementById('fav-url')?.value?.trim();
  const note = document.getElementById('fav-note')?.value?.trim();
  if (!name || !url) { alert('Töltsd ki a kötelező mezőket!'); return; }
  if (!url.startsWith('http')) url = 'https://' + url;
  const result = saveFavorite(name, url, note);
  if (!result) { showToast('Ez az URL már a kedvencek között van!'); }
  closeModal();
  // 6. Star burst on the sidebar Kedvencek icon
  const navStar = document.querySelector('#nav-favorites .nav-icon');
  if (navStar) {
    navStar.classList.add('star-burst');
    navStar.addEventListener('animationend', () => navStar.classList.remove('star-burst'), { once: true });
  }
  renderFavorites();
};

window.confirmDeleteFavorite = async function (id) {
  if (!confirm('Törlöd ezt a kedvencet?')) return;
  // 5. Slide-out before removal
  const cards = document.querySelectorAll('.fav-card');
  let target = null;
  cards.forEach(c => { if (c.querySelector(`[onclick*="'${id}'"]`)) target = c; });

  // 1. Delete data immediately
  await deleteFavorite(id);

  // 2. Animate out
  if (target) {
    target.classList.add('card-deleting');
    target.addEventListener('animationend', () => renderFavorites(), { once: true });
  } else {
    renderFavorites();
  }
};

// ─── Utils ───────────────────────────────────────────────────
function escHtml(str) {
  return String(str || '').replace(/[&<>"']/g, m =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
}

function formatDate(iso) {
  if (!iso) return '—';
  const locales = { hu: 'hu-HU', en: 'en-US', de: 'de-DE', es: 'es-ES' };
  return new Date(iso).toLocaleDateString(locales[currentLang] || 'hu-HU', { year: 'numeric', month: 'short', day: 'numeric' });
}

// ─── Global Search ───────────────────────────────────────────
(function initSearch() {
  const input = document.getElementById('global-search');
  const dropdown = document.getElementById('search-dropdown');
  if (!input || !dropdown) return;

  let focusedIndex = -1;
  let currentResults = [];

  // Highlight: wraps matched characters with <mark>
  function highlight(text, query) {
    if (!query) return escHtml(text);
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return escHtml(text).replace(new RegExp(`(${escaped})`, 'gi'), '<mark>$1</mark>');
  }

  function search(query) {
    query = query.trim().toLowerCase();
    if (!query) return [];

    const results = [];
    const projects = getProjects();
    const allComps = getCompetitors();
    const favs = getFavorites();

    // Projects
    projects.forEach(p => {
      if (p.name.toLowerCase().includes(query) || (p.description || '').toLowerCase().includes(query)) {
        results.push({ type: 'project', id: p.id, label: p.name, sub: p.description || 'Projekt', icon: '📊', iconBg: 'var(--accent-dim)', iconColor: 'var(--accent)' });
      }
    });

    // Competitors (all projects)
    allComps.forEach(c => {
      if (c.name.toLowerCase().includes(query) || c.url.toLowerCase().includes(query)) {
        const proj = projects.find(p => p.id === c.projectId);
        results.push({ type: 'competitor', id: c.id, projectId: c.projectId, label: c.name, sub: c.url + (proj ? ` · ${proj.name}` : ''), icon: ICONS.search, iconBg: 'rgba(8,145,178,0.1)', iconColor: 'var(--cyan)' });
      }
    });

    // Favorites
    favs.forEach(f => {
      if (f.name.toLowerCase().includes(query) || f.url.toLowerCase().includes(query) || (f.note || '').toLowerCase().includes(query)) {
        results.push({ type: 'favorite', id: f.id, label: f.name, sub: f.url, icon: ICONS.star, iconBg: 'var(--warning-dim)', iconColor: 'var(--warning)' });
      }
    });

    return results;
  }

  function renderDropdown(query) {
    const results = search(query);
    currentResults = results;
    focusedIndex = -1;

    if (!query.trim()) {
      dropdown.classList.remove('open');
      return;
    }

    dropdown.classList.add('open');

    if (results.length === 0) {
      dropdown.innerHTML = `
        <div class="search-empty">
          <span class="search-empty-icon">${ICONS.search}</span>
          Nincs találat: "<strong>${escHtml(query)}</strong>"
        </div>`;
      return;
    }

    // Group results
    const groups = { project: [], competitor: [], favorite: [] };
    results.forEach(r => groups[r.type].push(r));

    const labels = { project: `${ICONS.chart} Projektek`, competitor: `${ICONS.target} Konkurensek`, favorite: `${ICONS.star} Kedvencek` };
    let html = '';
    let idx = 0;

    ['project', 'competitor', 'favorite'].forEach(type => {
      if (!groups[type].length) return;
      html += `<div class="search-section-label">${labels[type]}</div>`;
      groups[type].forEach(r => {
        const action = type === 'project' ? 'Megnyitás' : type === 'competitor' ? 'Projektre ugrás' : 'Megnyitás';
        html += `
          <div class="search-result" data-idx="${idx}" onclick="searchNavigate(${idx})">
            <div class="search-result-icon" style="background:${r.iconBg};color:${r.iconColor}">${r.icon}</div>
            <div class="search-result-info">
              <div class="search-result-name">${highlight(r.label, query)}</div>
              <div class="search-result-sub">${escHtml(r.sub)}</div>
            </div>
            <span class="search-result-action">${action} →</span>
          </div>`;
        idx++;
      });
    });

    dropdown.innerHTML = html;
  }

  window.searchNavigate = function (idx) {
    const r = currentResults[idx];
    if (!r) return;
    closeSearch();
    if (r.type === 'project') { navigate('project', r.id); }
    if (r.type === 'competitor') { navigate('project', r.projectId); }
    if (r.type === 'favorite') { navigate('favorites'); }
  };

  function moveFocus(dir) {
    const items = dropdown.querySelectorAll('.search-result');
    if (!items.length) return;
    items[focusedIndex]?.classList.remove('focused');
    focusedIndex = (focusedIndex + dir + items.length) % items.length;
    items[focusedIndex]?.classList.add('focused');
    items[focusedIndex]?.scrollIntoView({ block: 'nearest' });
  }

  function closeSearch() {
    input.value = '';
    dropdown.classList.remove('open');
    focusedIndex = -1;
    currentResults = [];
    input.blur();
  }

  // Events
  let debounceTimer;
  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => renderDropdown(input.value), 80);
  });

  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); moveFocus(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveFocus(-1); }
    else if (e.key === 'Enter') {
      if (focusedIndex >= 0) { searchNavigate(focusedIndex); }
      else if (currentResults.length === 1) { searchNavigate(0); }
    }
    else if (e.key === 'Escape') { closeSearch(); }
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (!e.target.closest('#search-wrapper')) {
      dropdown.classList.remove('open');
    }
  });

  // Cmd+K / Ctrl+K shortcut
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      input.focus();
      input.select();
    }
  });
})();

// ─── Expose to global ────────────────────────────────────────
window.app = { navigate };




// ─── Sync Status Listener ────────────────────────────────────
window.addEventListener('konkurencia-sync', (e) => {
  const el = document.getElementById('sync-status');
  const icon = document.getElementById('sync-icon');
  const text = document.getElementById('sync-text');
  if (!el || !icon || !text) return;

  el.style.display = 'flex';
  el.className = 'sync-status ' + e.detail.status;

  switch (e.detail.status) {
    case 'syncing':
      icon.textContent = '🔄';
      icon.className = 'sync-icon spinning';
      text.textContent = 'Szinkronizálás...';
      break;
    case 'synced':
      icon.textContent = '✅';
      icon.className = 'sync-icon';
      text.textContent = 'Szinkronizálva';
      setTimeout(() => { el.style.display = 'none'; }, 3000);
      render();
      break;
    case 'error':
      icon.textContent = '⚠️';
      icon.className = 'sync-icon';
      text.textContent = 'Szinkr. hiba';
      setTimeout(() => { el.style.display = 'none'; }, 5000);
      break;
  }
});
// ─── PDF Export (Pro Feature) ────────────────────────────────
window.exportToPdf = async function (id) {
  const comp = getCompetitors().find(x => x.id === id);
  if (!comp) return;

  const hasAnalysis = !!comp.analysis;
  const hasSeo = !!comp.seoAnalysis;
  if (!hasAnalysis && !hasSeo) {
    alert("Nincs mit exportálni. Kérlek futtass le egy elemzést először.");
    return;
  }

  // Create a clean, un-styled hidden container for the PDF
  const container = document.createElement('div');
  container.style.position = 'absolute';
  container.style.left = '0';
  container.style.top = '0';
  container.style.zIndex = '-9999'; // Hide it under the app
  container.style.width = '800px';
  container.style.padding = '40px';
  container.style.backgroundColor = '#ffffff';
  container.style.color = '#111827';
  container.style.fontFamily = 'Inter, sans-serif';

  let html = `
    <div style="border-bottom: 2px solid #e5e7eb; padding-bottom: 20px; margin-bottom: 30px;">
      <h1 style="margin: 0 0 10px 0; font-size: 28px; color: #111827;">${escHtml(comp.name)} - Ügynökségi Elemzés</h1>
      <p style="margin: 0; color: #6b7280; font-size: 14px;">URL: <a href="${escHtml(comp.url)}" style="color: #0891b2; text-decoration: none;">${escHtml(comp.url)}</a></p>
      <p style="margin: 5px 0 0 0; color: #6b7280; font-size: 14px;">Készítve: ${new Date().toLocaleDateString('hu-HU')}</p>
    </div>
  `;

  if (hasAnalysis) {
    const a = comp.analysis;
    html += `
      <h2 style="color: #0891b2; font-size: 20px; margin-top: 30px; border-bottom: 1px solid #e5e7eb; padding-bottom: 10px;">Projekt Készenléti Elemzés</h2>
      
      <div style="margin-bottom: 20px;">
        <h3 style="font-size: 16px; margin-bottom: 8px;">Vezetői Összefoglaló</h3>
        <p style="margin: 0; line-height: 1.5;">${escHtml(a.executiveSummary || '—')}</p>
      </div>

      <div style="margin-bottom: 20px;">
        <h3 style="font-size: 16px; color: #dc2626; margin-bottom: 8px;">Kockázati Tényezők (Red Flags)</h3>
        <ul style="margin: 0; padding-left: 20px; line-height: 1.5;">
          ${(a.redFlags || []).map(i => `<li>${escHtml(i)}</li>`).join('')}
        </ul>
      </div>

      <div style="margin-bottom: 20px;">
        <h3 style="font-size: 16px; margin-bottom: 8px;">Javasolt Technológia</h3>
        <p style="margin: 0; line-height: 1.5;">${escHtml(a.techApproach || '—')}</p>
      </div>

      <div style="margin-bottom: 20px;">
        <h3 style="font-size: 16px; color: #d97706; margin-bottom: 8px;">Kiegészítő Szolgáltatások (Upsell)</h3>
        <ul style="margin: 0; padding-left: 20px; line-height: 1.5;">
          ${(a.upsell || []).map(i => `<li>${escHtml(i)}</li>`).join('')}
        </ul>
      </div>

      <div style="margin-bottom: 20px;">
        <h3 style="font-size: 16px; color: #7c3aed; margin-bottom: 8px;">Projektmenedzsment Stratégia</h3>
        <p style="margin: 0; line-height: 1.5;">${escHtml(a.pmStrategy || '—')}</p>
      </div>
    `;
  }

  if (hasSeo) {
    const s = comp.seoAnalysis;
    html += `
      <div style="page-break-before: always;"></div>
      <h2 style="color: #0891b2; font-size: 20px; margin-top: 30px; border-bottom: 1px solid #e5e7eb; padding-bottom: 10px;">SEO Riport</h2>
      
      <div style="margin-bottom: 20px;">
        <h3 style="font-size: 16px; margin-bottom: 8px;">Áttekintés (Pontszám: ${s.overallScore || '?'}/5)</h3>
        <p style="margin: 0; line-height: 1.5;">${escHtml(s.summary || '—')}</p>
      </div>

      <div style="margin-bottom: 20px;">
        <h3 style="font-size: 16px; color: #16a34a; margin-bottom: 8px;">Erősségek</h3>
        <ul style="margin: 0; padding-left: 20px; line-height: 1.5;">
          ${(s.strengths || []).map(i => `<li>${escHtml(i)}</li>`).join('')}
        </ul>
      </div>

      <div style="margin-bottom: 20px;">
        <h3 style="font-size: 16px; color: #dc2626; margin-bottom: 8px;">Kritikus Hibák</h3>
        <ul style="margin: 0; padding-left: 20px; line-height: 1.5;">
          ${(s.critical || []).map(issue => `<li><strong>${escHtml(issue.problem || '')}</strong>: ${escHtml(issue.solution || '')}</li>`).join('')}
        </ul>
      </div>

      <div style="margin-bottom: 20px;">
        <h3 style="font-size: 16px; color: #0891b2; margin-bottom: 8px;">Top 3 Prioritás</h3>
        <ul style="margin: 0; padding-left: 20px; line-height: 1.5;">
          ${(s.top3 || []).map(i => `<li>${escHtml(i)}</li>`).join('')}
        </ul>
      </div>
      
      <div style="margin-bottom: 20px;">
        <h3 style="font-size: 16px; margin-bottom: 8px;">Várható Hatás</h3>
        <p style="margin: 0; line-height: 1.5;">${escHtml(s.estimatedImpact || '—')}</p>
      </div>
    `;
  }

  container.innerHTML = html;
  document.body.appendChild(container);

  showToast(`${ICONS.refresh} PDF Generálása...`);

  const opt = {
    margin: 0.5,
    filename: `${comp.name.replace(/\s+/g, '_')}_Elemzes.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
  };

  try {
    // Wait for the browser to naturally render the DOM node out to its off-screen position 
    await new Promise(r => setTimeout(r, 100));

    // html2pdf().save() returns a promise, we MUST await it properly
    await html2pdf().set(opt).from(container).save();
    showToast(`${ICONS.check} PDF Sikeresen letöltve!`);
  } catch (err) {
    console.error("PDF generation failed:", err);
    alert("Hiba történt a PDF generálása közben.");
  } finally {
    // Only remove container AFTER generation is fully complete
    if (document.body.contains(container)) {
      document.body.removeChild(container);
    }
  }
};

// ─── Init ────────────────────────────────────────────────────
render();
initSync();
