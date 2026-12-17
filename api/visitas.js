/* Contador público de visualizações: soma 1 a cada acesso e devolve o total.
   Guarda apenas um número no Redis (Upstash), nenhum dado do visitante. */

// visualizações da página inicial (/ e /index.html) no Vercel Analytics antes do contador
// (jun a 29/out/2026); pode ser atualizado pela variável VISITAS_BASE
const BASE = Number(process.env.VISITAS_BASE) || 1057;
const CHAVE = 'ociaam:visitas';

module.exports = async function (req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ erro: 'use POST' });
  }

  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return res.status(503).json({ erro: 'contador não configurado' });

  // só o site em produção soma; prévias (ex.: branch beta) apenas leem
  const comando = process.env.VERCEL_ENV === 'production' ? 'INCR' : 'GET';
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify([comando, CHAVE]),
      signal: AbortSignal.timeout(4000)
    });
    if (!r.ok) throw new Error(`Redis respondeu ${r.status}`);
    const { result } = await r.json();
    return res.status(200).json({ total: BASE + Number(result || 0) });
  } catch (e) {
    console.error('contador de visitas:', e.message);
    return res.status(502).json({ erro: 'contador indisponível' });
  }
};
