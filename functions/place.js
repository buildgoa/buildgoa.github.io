// GET /place -> {"s":"GA"}: the visitor's state in India, as Cloudflare guesses it from the internet connection.
// Only the two-letter state code goes back to the visitor's own browser. Nothing is saved or counted here. Used by js/home.js.
export function onRequestGet({ request }) {
  const c = request.cf || {}, s = c.country === 'IN' && /^[A-Z]{2}$/.test(c.regionCode || '') ? c.regionCode : '';
  return new Response(JSON.stringify({ s }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}
