// ============================================================
// screenshot.js – Microlink.io screenshot fetcher (no API key needed)
// ============================================================

/**
 * Fetches a screenshot URL for the given competitor website.
 * Uses Microlink free API – no key required, 50 req/day free tier.
 * @param {string} url – The competitor's website URL
 * @returns {Promise<string|null>} – Screenshot image URL or null on failure
 */
export async function fetchScreenshot(url) {
    try {
        // Use JSON endpoint directly (more reliable than embed=screenshot.url)
        const endpoint = `https://api.microlink.io/?url=${encodeURIComponent(url)}&screenshot=true&meta=false`;
        const res = await fetch(endpoint);
        if (!res.ok) throw new Error(`Microlink error: ${res.status}`);
        const json = await res.json();
        return json?.data?.screenshot?.url || null;
    } catch (err) {
        console.warn('Screenshot fetch failed:', err);
        return null;
    }
}
