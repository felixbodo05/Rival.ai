// ============================================================
// data.js – LocalStorage CRUD + Supabase Cloud Sync
// ============================================================

const KEYS = {
  PROJECTS: 'konkurencia_projects',
  COMPETITORS: 'konkurencia_competitors',
  API_KEY: 'konkurencia_gemini_key',
};

const FAV_KEY = 'konkurencia_favorites';

// --- Supabase access ---
function sb() {
  return window._supabase;
}

// --- Helpers ---
function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function load(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; }
  catch { return []; }
}

function save(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// --- Sync helpers ---
function syncToCloud(fn) {
  try {
    const client = sb();
    if (!client) return;
    const operation = fn(client);
    if (operation && operation.then) {
      operation.then(result => {
        if (result?.error) {
          console.warn('[Sync] Cloud write failed:', result.error.message);
          dispatchSyncEvent('error', result.error.message);
        }
      }).catch(err => {
        console.warn('[Sync] Cloud write failed:', err);
        dispatchSyncEvent('error', err.message);
      });
    }
  } catch (err) {
    console.warn('[Sync] Cloud write failed:', err);
  }
}

function dispatchSyncEvent(status, detail = '') {
  window.dispatchEvent(new CustomEvent('konkurencia-sync', {
    detail: { status, detail, timestamp: Date.now() }
  }));
}

// --- DB <-> JS mapping ---
function toDbProject(p) {
  return { id: p.id, name: p.name, description: p.description || '', created_at: p.createdAt };
}
function fromDbProject(row) {
  return { id: row.id, name: row.name, description: row.description || '', createdAt: row.created_at };
}

function toDbCompetitor(c) {
  return {
    id: c.id, project_id: c.projectId, name: c.name, url: c.url,
    screenshot: c.screenshot || null, analysis: c.analysis || null,
    seo_analysis: c.seoAnalysis || null, added_at: c.addedAt,
  };
}
function fromDbCompetitor(row) {
  return {
    id: row.id, projectId: row.project_id, name: row.name, url: row.url,
    screenshot: row.screenshot || null, analysis: row.analysis || null,
    seoAnalysis: row.seo_analysis || null, addedAt: row.added_at,
  };
}

function toDbFavorite(f) {
  return { id: f.id, name: f.name, url: f.url, note: f.note || '', added_at: f.addedAt };
}
function fromDbFavorite(row) {
  return { id: row.id, name: row.name, url: row.url, note: row.note || '', addedAt: row.added_at };
}

// --- Merge helper: union two arrays by id, cloud wins on conflict ---
function mergeById(local, cloud) {
  const map = new Map();
  local.forEach(item => map.set(item.id, item));
  cloud.forEach(item => map.set(item.id, item));
  return Array.from(map.values());
}

// --- Initial Sync (cloud → local) ---
export async function initSync() {
  const client = sb();
  if (!client) return;

  const { data: { session } } = await client.auth.getSession();
  if (!session) return;

  dispatchSyncEvent('syncing');

  try {
    const [projRes, compRes, favRes] = await Promise.all([
      client.from('projects').select('*'),
      client.from('competitors').select('*'),
      client.from('favorites').select('*'),
    ]);

    // If any query returned an error, keep local data and don't overwrite
    if (projRes.error || compRes.error || favRes.error) {
      console.warn('[Sync] Cloud fetch had errors:', projRes.error, compRes.error, favRes.error);
      dispatchSyncEvent('error', 'Cloud fetch failed');
      return;
    }

    const cloudProjects = (projRes.data || []).map(fromDbProject);
    const cloudCompetitors = (compRes.data || []).map(fromDbCompetitor);
    const cloudFavorites = (favRes.data || []).map(fromDbFavorite);

    const cloudHasData = cloudProjects.length > 0 || cloudCompetitors.length > 0 || cloudFavorites.length > 0;
    const localProjects = getProjects();
    const localCompetitors = getCompetitors();
    const localFavorites = getFavorites();
    const localHasData = localProjects.length > 0 || localCompetitors.length > 0 || localFavorites.length > 0;

    if (!cloudHasData && localHasData) {
      // First sync: push local data UP to cloud
      const uploads = [];
      if (localProjects.length) {
        uploads.push(client.from('projects').upsert(localProjects.map(toDbProject)));
      }
      if (localCompetitors.length) {
        uploads.push(client.from('competitors').upsert(localCompetitors.map(toDbCompetitor)));
      }
      if (localFavorites.length) {
        uploads.push(client.from('favorites').upsert(localFavorites.map(toDbFavorite)));
      }
      await Promise.all(uploads);
    } else if (cloudHasData) {
      // Merge: combine local + cloud data (cloud wins on ID conflict)
      const mergedProjects = mergeById(localProjects, cloudProjects);
      const mergedCompetitors = mergeById(localCompetitors, cloudCompetitors);
      const mergedFavorites = mergeById(localFavorites, cloudFavorites);

      save(KEYS.PROJECTS, mergedProjects);
      save(KEYS.COMPETITORS, mergedCompetitors);
      localStorage.setItem(FAV_KEY, JSON.stringify(mergedFavorites));

      // Push any local-only items to cloud
      const localOnlyProjects = localProjects.filter(lp => !cloudProjects.find(cp => cp.id === lp.id));
      const localOnlyCompetitors = localCompetitors.filter(lc => !cloudCompetitors.find(cc => cc.id === lc.id));
      const localOnlyFavorites = localFavorites.filter(lf => !cloudFavorites.find(cf => cf.id === lf.id));

      const uploads = [];
      if (localOnlyProjects.length) {
        uploads.push(client.from('projects').upsert(localOnlyProjects.map(toDbProject)));
      }
      if (localOnlyCompetitors.length) {
        uploads.push(client.from('competitors').upsert(localOnlyCompetitors.map(toDbCompetitor)));
      }
      if (localOnlyFavorites.length) {
        uploads.push(client.from('favorites').upsert(localOnlyFavorites.map(toDbFavorite)));
      }
      if (uploads.length) await Promise.all(uploads);
    }

    dispatchSyncEvent('synced');
  } catch (err) {
    console.error('[Sync] Initial sync failed:', err);
    dispatchSyncEvent('error', err.message);
  }
}

// --- Projects ---
export function getProjects() { return load(KEYS.PROJECTS); }

export function saveProject(name, description = '') {
  const projects = getProjects();
  const project = { id: uuid(), name, description, createdAt: new Date().toISOString() };
  projects.push(project);
  save(KEYS.PROJECTS, projects);

  syncToCloud(db => db.from('projects').insert(toDbProject(project)));

  return project;
}

export function updateProject(id, updates) {
  const projects = getProjects().map(p => p.id === id ? { ...p, ...updates } : p);
  save(KEYS.PROJECTS, projects);

  const dbUpdates = {};
  if (updates.name !== undefined) dbUpdates.name = updates.name;
  if (updates.description !== undefined) dbUpdates.description = updates.description;
  if (Object.keys(dbUpdates).length) {
    syncToCloud(db => db.from('projects').update(dbUpdates).eq('id', id));
  }
}

export async function deleteProject(id) {
  const client = sb();
  if (client) {
    const { error } = await client.from('projects').delete().eq('id', id);
    if (error) {
      console.error('[Sync] deleteProject cloud failed:', error);
      alert('Hiba történt a törlés során a szerveren: ' + error.message);
      return false; // Prevent local deletion
    }
  }
  save(KEYS.PROJECTS, getProjects().filter(p => p.id !== id));
  save(KEYS.COMPETITORS, getCompetitors().filter(c => c.projectId !== id));
  return true;
}

// --- Competitors ---
export function getCompetitors(projectId = null) {
  const all = load(KEYS.COMPETITORS);
  return projectId ? all.filter(c => c.projectId === projectId) : all;
}

export function saveCompetitor(projectId, name, url) {
  const competitors = getCompetitors();
  const competitor = {
    id: uuid(), projectId, name, url,
    screenshot: null, analysis: null,
    addedAt: new Date().toISOString(),
  };
  competitors.push(competitor);
  save(KEYS.COMPETITORS, competitors);

  syncToCloud(db => db.from('competitors').insert(toDbCompetitor(competitor)));

  return competitor;
}

export function updateCompetitor(id, updates) {
  const all = getCompetitors().map(c => c.id === id ? { ...c, ...updates } : c);
  save(KEYS.COMPETITORS, all);

  const dbUpdates = {};
  if (updates.name !== undefined) dbUpdates.name = updates.name;
  if (updates.url !== undefined) dbUpdates.url = updates.url;
  if (updates.screenshot !== undefined) dbUpdates.screenshot = updates.screenshot;
  if (updates.analysis !== undefined) dbUpdates.analysis = updates.analysis;
  if (updates.seoAnalysis !== undefined) dbUpdates.seo_analysis = updates.seoAnalysis;
  if (Object.keys(dbUpdates).length) {
    syncToCloud(db => db.from('competitors').update(dbUpdates).eq('id', id));
  }
}

export async function deleteCompetitor(id) {
  const client = sb();
  if (client) {
    const { error } = await client.from('competitors').delete().eq('id', id);
    if (error) {
      console.error('[Sync] deleteCompetitor cloud failed:', error);
      alert('Hiba történt a törlés során a szerveren: ' + error.message);
      return false; // Prevent local deletion
    }
  }
  save(KEYS.COMPETITORS, getCompetitors().filter(c => c.id !== id));
  return true;
}

// --- API Key (device-specific, no sync) ---
export function getApiKey() { return localStorage.getItem(KEYS.API_KEY) || ''; }
export function saveApiKey(key) { localStorage.setItem(KEYS.API_KEY, key); }

// --- Favorites ---
export function getFavorites() {
  try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; }
  catch { return []; }
}

export function saveFavorite(name, url, note = '') {
  const favs = getFavorites();
  if (favs.find(f => f.url === url)) return null;
  const fav = {
    id: uuid(),
    name, url, note,
    addedAt: new Date().toISOString(),
  };
  favs.push(fav);
  localStorage.setItem(FAV_KEY, JSON.stringify(favs));

  syncToCloud(db => db.from('favorites').insert(toDbFavorite(fav)));

  return fav;
}

export async function deleteFavorite(id) {
  const client = sb();
  if (client) {
    const { error } = await client.from('favorites').delete().eq('id', id);
    if (error) {
      console.error('[Sync] deleteFavorite cloud failed:', error);
      alert('Hiba történt a törlés során a szerveren: ' + error.message);
      return false; // Prevent local deletion
    }
  }
  const favs = getFavorites().filter(f => f.id !== id);
  localStorage.setItem(FAV_KEY, JSON.stringify(favs));
  return true;
}
