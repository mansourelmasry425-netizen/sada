// Vercel serverless function: /api/yt
// Keeps your YouTube API key secret (it lives in Vercel's Environment Variables,
// never in the browser) and caches results so you use less of your daily quota.
//
//   /api/yt?ping=1                 -> { ok: true } if the key is set up
//   /api/yt?q=amr diab&max=10      -> search music videos   (costs 100 quota units)
//   /api/yt?chart=1&region=EG      -> most popular music videos in a country (costs 1 unit)

const decode = s => String(s || '')
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>');

// ISO 8601 duration (PT3M45S) -> seconds
const iso = d => {
  const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(d || '') || [];
  return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0);
};

module.exports = async (req, res) => {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return res.status(501).json({ error: 'no_key' });

  const { q, chart, ping } = req.query;
  if (ping) return res.status(200).json({ ok: true });

  const region = /^[A-Za-z]{2}$/.test(req.query.region || '') ? req.query.region.toUpperCase() : 'EG';
  const max = Math.min(Math.max(parseInt(req.query.max, 10) || 12, 1), 25);

  let url;
  if (chart) {
    url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&chart=mostPopular` +
      `&videoCategoryId=10&regionCode=${region}&maxResults=25&key=${key}`;
  } else if (q && String(q).trim()) {
    url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true` +
      `&videoCategoryId=10&maxResults=${max}&q=${encodeURIComponent(String(q).slice(0, 120))}&key=${key}`;
  } else {
    return res.status(400).json({ error: 'missing q' });
  }

  try {
    const r = await fetch(url);
    const j = await r.json();
    if (!r.ok) {
      // 403 from YouTube usually means the daily quota is used up
      return res.status(r.status === 403 ? 429 : 502).json({ error: j.error?.message || 'youtube_error' });
    }
    const items = (j.items || []).map(it => ({
      id: typeof it.id === 'string' ? it.id : it.id?.videoId,
      title: decode(it.snippet?.title),
      channel: decode(it.snippet?.channelTitle).replace(/ - Topic$/, ''),
      thumb: it.snippet?.thumbnails?.high?.url || it.snippet?.thumbnails?.medium?.url || '',
      dur: it.contentDetails ? iso(it.contentDetails.duration) : 0
    })).filter(x => x.id);

    // Let Vercel's CDN reuse the answer for a day: the same search costs quota only once
    res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
    return res.status(200).json({ items });
  } catch (e) {
    return res.status(502).json({ error: 'fetch_failed' });
  }
};
