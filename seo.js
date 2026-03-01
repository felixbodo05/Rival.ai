// ============================================================
// seo.js – Microlink metadata fetcher for SEO analysis
// ============================================================

/**
 * Fetches rich metadata from a URL using Microlink API.
 * Returns title, description, OpenGraph data, and basic SEO signals.
 * @param {string} url
 * @returns {Promise<Object>}
 */
export async function fetchSeoMeta(url) {
    try {
        // Microlink returns: title, description, url, image, logo, publisher, lang, etc.
        const endpoint = `https://api.microlink.io/?url=${encodeURIComponent(url)}&meta=true`;
        const res = await fetch(endpoint);
        if (!res.ok) throw new Error(`Microlink error: ${res.status}`);
        const json = await res.json();
        const d = json?.data || {};

        return {
            title: d.title || null,
            description: d.description || null,
            lang: d.lang || null,
            publisher: d.publisher || null,
            author: d.author || null,
            url: d.url || url,
            image: d.image?.url || null,
            logo: d.logo?.url || null,
            // Derived SEO signals
            titleLength: (d.title || '').length,
            descLength: (d.description || '').length,
            hasOgImage: !!d.image?.url,
            fetchedAt: new Date().toISOString(),
        };
    } catch (err) {
        console.warn('SEO meta fetch failed:', err);
        return null;
    }
}

/**
 * Scores raw SEO signals into a simple 1-5 star rating.
 */
export function scoreSeo(meta) {
    if (!meta) return 0;
    let score = 0;
    if (meta.title && meta.titleLength > 10 && meta.titleLength <= 60) score++;
    if (meta.title && meta.titleLength > 0) score++;
    if (meta.description && meta.descLength >= 50 && meta.descLength <= 160) score++;
    if (meta.hasOgImage) score++;
    if (meta.lang) score++;
    return score; // 0–5
}
