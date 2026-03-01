// ============================================================
// gemini.js – Gemini AI via Supabase Edge Function proxy
// (No API key needed on the frontend!)
// ============================================================

const PROXY_URL = 'https://oynggndkdmelkphdupkm.supabase.co/functions/v1/gemini-proxy';

/**
 * Calls the proxy with the given type and payload.
 */
async function callProxy(body) {
  const response = await fetch(PROXY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error || `Proxy error: ${response.status}`);
  }

  return response.json();
}

/**
 * Analyzes a competitor using the Gemini proxy.
 * @param {Object} competitor – The competitor object with name and url
 * @returns {Promise<Object>} – Parsed analysis object
 */
export async function analyzeCompetitor(competitor) {
  const lang = localStorage.getItem('konkurencia_lang') || 'hu';
  return callProxy({ type: 'analyze', competitor, lang });
}

/**
 * Runs an SEO analysis via the Gemini proxy, enriched with Microlink metadata.
 */
export async function analyzeSeo(competitor, meta = null) {
  const lang = localStorage.getItem('konkurencia_lang') || 'hu';
  const result = await callProxy({ type: 'seo', competitor, meta, lang });
  return { ...result, meta };
}
