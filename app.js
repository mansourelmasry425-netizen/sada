/* Sada — a music streaming web app.
   Music sources (both free, no API key needed):
   - iTunes Search API: mainstream + Arabic songs, 30-second official previews
   - Audius API: full-length songs from independent artists
*/
{
const APP_NAME = 'SadaSchoolProject';   // Audius asks every app to send a name
const STORE_COUNTRY = 'eg';             // iTunes store to search (eg = Egypt)
const AUDIUS_HOSTS = ['https://api.audius.co', 'https://discoveryprovider.audius.co'];

/* ---------- tiny helpers ---------- */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const uid = () => Math.random().toString(36).slice(2, 10);
const load = (k, d) => { try { const v = localStorage.getItem('sada.' + k); return v ? JSON.parse(v) : d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem('sada.' + k, JSON.stringify(v)); } catch {} };

/* ---------- icons ---------- */
const P = {
  home: 'M12 3 2 11h3v9h5v-6h4v6h5v-9h3z',
  search: 'M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 14 15.5l.3.3v.8l5 5 1.5-1.5zm-6 0A4.5 4.5 0 1 1 14 9.5 4.5 4.5 0 0 1 9.5 14z',
  lib: 'M4 4h2v16H4zm4 0h2v16H8zm5 .5 2-.6 5 15.3-1.9.6z',
  play: 'M8 5v14l11-7z',
  pause: 'M6 5h4v14H6zm8 0h4v14h-4z',
  next: 'M6 6v12l8.5-6zM16 6h2v12h-2z',
  prev: 'M6 6h2v12H6zm3.5 6 8.5 6V6z',
  heart: 'M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 5.3 3.1 1.7-1.9 3.2-3.1 5.3-3.1 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z',
  heartO: 'M16.5 3c-1.7 0-3.4.8-4.5 2.1C10.9 3.8 9.2 3 7.5 3A5.5 5.5 0 0 0 2 8.5c0 3.8 3.4 6.9 8.6 11.5L12 21.4l1.4-1.3C18.6 15.4 22 12.3 22 8.5A5.5 5.5 0 0 0 16.5 3zm-4.4 15.6-.1.1-.1-.1C7.1 14.2 4 11.4 4 8.5 4 6.5 5.5 5 7.5 5c1.5 0 3 1 3.6 2.4h1.9C13.5 6 15 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.9-3.1 5.7-7.9 10.1z',
  plus: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z',
  shuffle: 'M10.6 9.2 5.4 4 4 5.4l5.2 5.2zM14.5 4l2 2L4 18.6 5.4 20 17.9 7.5l2 2V4zm.3 9.4-1.4 1.4 3.1 3.1-2 2H20v-5.5l-2 2z',
  repeat: 'M7 7h10v3l4-4-4-4v3H5v6h2zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2z',
  chev: 'M10 6 8.6 7.4 13.2 12l-4.6 4.6L10 18l6-6z',
  trash: 'M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6zM19 4h-3.5l-1-1h-5l-1 1H5v2h14z',
  music: 'M12 3v10.6A4 4 0 1 0 14 17V7h4V3z',
  edit: 'M3 17.2V21h3.8L17.8 10l-3.8-3.8zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8 3.8 3.8z',
  users: 'M16 11a3 3 0 1 0-3-3 3 3 0 0 0 3 3zm-8 0a3 3 0 1 0-3-3 3 3 0 0 0 3 3zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5C15 14.2 10.3 13 8 13zm8 0c-.3 0-.6 0-1 .1a4.2 4.2 0 0 1 2 3.4V19h6v-2.5c0-2.3-4.7-3.5-7-3.5z',
  download: 'M5 20h14v-2H5zM19 9h-4V3H9v6H5l7 7z',
  logout: 'M10 17l1.4-1.4L8.8 13H20v-2H8.8l2.6-2.6L10 7l-5 5zM4 5h7V3H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7v-2H4z'
};
const PH = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="#29231f"/><path d="M12 6v7.3A2.8 2.8 0 1 0 13.4 16V9h2.8V6z" fill="#6b5f56"/></svg>');
const artOf = x => x?.art || PH;
const ico = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;

/* ---------- language ---------- */
const T = {
  en: { home:'Home', search:'Search', library:'Library', playlists:'Playlists', liked:'Liked songs', recent:'Recently played',
    hello:['Good morning','Good afternoon','Good evening'], heroSub:'Arabic hits, global stars and full songs from independent artists. Tap anything to play.',
    featured:'Featured today', playNow:'Play now', arabic:'Arabic hits', world:'Around the world', trending:'Trending full songs',
    trendingSub:'Full-length tracks from independent artists', moods:'Moods & genres', searchPh:'Songs, artists…',
    previews:'Popular songs (previews)', full:'Full songs (indie)', noResults:'No results. Try another name.',
    newPl:'New playlist', create:'Create', cancel:'Cancel', name:'Name', addToPlaylist:'Add to playlist', added:'Added to',
    likedT:'Added to Liked songs', unliked:'Removed from Liked songs', empty:'Nothing here yet.', play:'Play', shuffle:'Shuffle',
    songs:'songs', del:'Delete playlist', rename:'Rename', delQ:'Delete this playlist?', removed:'Removed', preview:'30s preview', fullB:'Full song',
    listenOn:'Open source ↗', ytSec:'Full songs (YouTube)', ytBtn:'Search YouTube for full songs', ytTop:'Top music videos in Egypt', ytToggle:'Play famous songs in full (YouTube)', ytToggleSub:'Uses YouTube\u2019s player. With this off you get 30-second previews.', ytOff:'YouTube isn\u2019t set up yet, so famous songs play 30-second previews. See README.md.', ytQuota:'YouTube\u2019s daily limit is used up. Playing previews.', ytBadge:'Full · YouTube', finding:'Finding the full song…', ytFail:'YouTube can\u2019t play this one. Playing the preview.', settings:'Settings', loadErr:'Couldn’t load this section. Check your connection.', playErr:'Can’t play this song, skipping.',
    browse:'Browse all', remove:'Remove', clearRecent:'Clear', alreadyIn:'Already in', note:'Song previews from the iTunes Search API · Full songs from Audius and YouTube. Built as a school project.' },
  ar: { home:'الرئيسية', search:'بحث', library:'مكتبتي', playlists:'قوائم التشغيل', liked:'الأغاني المفضلة', recent:'سمعتها مؤخرًا',
    hello:['صباح الخير','مساء الخير','مساء الخير'], heroSub:'أشهر الأغاني العربية والعالمية، وأغاني كاملة من فنانين مستقلين. اضغط على أي أغنية لتشغيلها.',
    featured:'مختارات اليوم', playNow:'شغّل الآن', arabic:'أغاني عربية', world:'من حول العالم', trending:'أغاني كاملة رائجة',
    trendingSub:'أغاني كاملة من فنانين مستقلين', moods:'أجواء وأنواع', searchPh:'أغاني، فنانين…',
    previews:'أغاني مشهورة (مقتطفات)', full:'أغاني كاملة (مستقلة)', noResults:'لا توجد نتائج. جرّب اسمًا آخر.',
    newPl:'قائمة جديدة', create:'إنشاء', cancel:'إلغاء', name:'الاسم', addToPlaylist:'أضف إلى قائمة', added:'تمت الإضافة إلى',
    likedT:'أُضيفت إلى المفضلة', unliked:'أُزيلت من المفضلة', empty:'لا يوجد شيء هنا بعد.', play:'تشغيل', shuffle:'عشوائي',
    songs:'أغنية', del:'حذف القائمة', rename:'إعادة تسمية', delQ:'حذف هذه القائمة؟', removed:'تمت الإزالة', preview:'مقتطف ٣٠ ثانية', fullB:'أغنية كاملة',
    listenOn:'افتح المصدر ↗', ytSec:'أغاني كاملة (يوتيوب)', ytBtn:'ابحث في يوتيوب عن الأغنية كاملة', ytTop:'أشهر الأغاني المصورة في مصر', ytToggle:'شغّل الأغاني المشهورة كاملة (يوتيوب)', ytToggleSub:'يستخدم مشغّل يوتيوب. بدونه تسمع مقتطف ٣٠ ثانية.', ytOff:'يوتيوب غير مفعّل بعد، لذلك تعمل الأغاني المشهورة كمقتطفات. راجع README.md.', ytQuota:'انتهى الحد اليومي ليوتيوب. نشغّل المقتطفات.', ytBadge:'كاملة · يوتيوب', finding:'نبحث عن الأغنية كاملة…', ytFail:'يوتيوب لا يسمح بتشغيل هذه. نشغّل المقتطف.', settings:'الإعدادات', loadErr:'تعذّر تحميل هذا القسم. تحقق من الاتصال.', playErr:'تعذّر تشغيل الأغنية، ننتقل للتالية.',
    browse:'تصفّح الكل', remove:'إزالة', clearRecent:'مسح', alreadyIn:'موجودة بالفعل في', note:'المقتطفات من iTunes Search API · الأغاني الكاملة من Audius ويوتيوب. مشروع مدرسي.' }
};
Object.assign(T.en, {
  friends:'Friends', login:'Log in', signup:'Create account', loginT:'Welcome back', loginSub:'Log in to hear your music and see your friends.',
  signupT:'Join Sada', signupSub:'Make an account so your playlists are saved and your friends can find you.',
  email:'Email', password:'Password', displayName:'Your name', username:'Username', userRule:'3–20 letters, numbers, _ or . (no spaces)',
  passRule:'At least 6 characters', noAccount:'New here?', haveAccount:'Already have an account?', save:'Save',
  badLogin:'Wrong email or password.', notConfirmed:'Confirm your email first (check your inbox), then log in.', userTaken:'That username is taken. Try another.',
  emailUsed:'This email already has an account. Log in instead.', netErr:'Something went wrong. Check your internet and try again.',
  checkT:'Check your email', checkSub:'We sent you a link. Open it to confirm your account, then come back and log in.',
  setupT:'Almost ready', setupSub:'Accounts aren\u2019t connected yet. Add your Supabase URL and key to config.js (see README.md), then reload.',
  pickUserT:'Pick a username', pickUserSub:'Friends use this to find you.', saveErr:'Couldn\u2019t save. Check your internet.',
  yourUser:'Your username:', copy:'Copy', copied:'Copied', addFriend:'Add a friend', sendReq:'Send request', requests:'Friend requests',
  accept:'Accept', decline:'Decline', sent:'Sent requests', noFriends:'No friends yet. Ask your friends for their username and add them above.',
  nowFriends:'You\u2019re now friends!', reqSent:'Friend request sent', reqPending:'Request already sent', alreadyFriends:'You\u2019re already friends',
  noUser:'No one has that username.', thatsYou:'That\u2019s you!', notFriendYet:'You\u2019re not friends yet. Send a request to see their playlists.',
  noShared:'No shared playlists yet.', by:'by', saveCopy:'Save a copy', justNow:'just now', minAgo:'min ago', hrAgo:'h ago',
  account:'Account', signOut:'Log out', shareFriends:'Friends can see this playlist',
  importT:'Import a playlist', importSub:'Bring your playlists from Anghami or Spotify', importLink:'Import from Anghami or Spotify',
  imp1T:'Export it from Anghami or Spotify', imp1:'Open TuneMyMusic, choose Anghami or Spotify as the source, paste your playlist link, then pick “Export to file” as the destination. For Spotify you can also use Exportify, which saves a CSV file.',
  imp2T:'Upload the file or paste the songs', imp2:'Upload the CSV or TXT file. Or paste a list with one song per line, like “Artist - Song”.',
  imp3T:'Name it and import', chooseFile:'Choose file', pastePh:'Amr Diab - Tamally Maak\nWegz - El Bakht\n…', importBtn:'Import',
  importedPl:'Imported playlist', matching:'Finding songs', imported:'Imported', nothingToImport:'No songs found. Check the file or list.',
  linksOnly:'Song links can\u2019t be read. Export the playlist to a file instead (step 1).', fileBig:'That file is too big.'
});
Object.assign(T.ar, {
  friends:'الأصدقاء', login:'تسجيل الدخول', signup:'إنشاء حساب', loginT:'أهلًا بعودتك', loginSub:'سجّل الدخول لتسمع موسيقاك وترى أصدقاءك.',
  signupT:'انضم إلى صدى', signupSub:'أنشئ حسابًا لتُحفظ قوائمك ويجدك أصدقاؤك.',
  email:'البريد الإلكتروني', password:'كلمة المرور', displayName:'اسمك', username:'اسم المستخدم', userRule:'من ٣ إلى ٢٠ حرفًا إنجليزيًا أو أرقامًا أو _ أو . (بدون مسافات)',
  passRule:'٦ أحرف على الأقل', noAccount:'جديد هنا؟', haveAccount:'لديك حساب؟', save:'حفظ',
  badLogin:'البريد أو كلمة المرور غير صحيحة.', notConfirmed:'أكّد بريدك أولًا (راجع صندوق الوارد)، ثم سجّل الدخول.', userTaken:'اسم المستخدم مأخوذ. جرّب غيره.',
  emailUsed:'هذا البريد لديه حساب بالفعل. سجّل الدخول.', netErr:'حدث خطأ. تحقق من الإنترنت وحاول مرة أخرى.',
  checkT:'راجع بريدك', checkSub:'أرسلنا لك رابطًا. افتحه لتأكيد حسابك، ثم عد وسجّل الدخول.',
  setupT:'تقريبًا جاهز', setupSub:'الحسابات غير متصلة بعد. أضف رابط Supabase والمفتاح في config.js (راجع README.md)، ثم أعد التحميل.',
  pickUserT:'اختر اسم مستخدم', pickUserSub:'يستخدمه أصدقاؤك للعثور عليك.', saveErr:'تعذّر الحفظ. تحقق من الإنترنت.',
  yourUser:'اسم المستخدم:', copy:'نسخ', copied:'تم النسخ', addFriend:'أضف صديقًا', sendReq:'أرسل طلب صداقة', requests:'طلبات الصداقة',
  accept:'قبول', decline:'رفض', sent:'طلبات مرسلة', noFriends:'لا يوجد أصدقاء بعد. اسأل أصدقاءك عن أسماء المستخدم وأضفهم بالأعلى.',
  nowFriends:'أصبحتما صديقين!', reqSent:'تم إرسال الطلب', reqPending:'الطلب مرسل بالفعل', alreadyFriends:'أنتما صديقان بالفعل',
  noUser:'لا يوجد أحد بهذا الاسم.', thatsYou:'هذا أنت!', notFriendYet:'لستما صديقين بعد. أرسل طلبًا لترى قوائمه.',
  noShared:'لا توجد قوائم مشتركة بعد.', by:'من', saveCopy:'احفظ نسخة', justNow:'الآن', minAgo:'دقيقة', hrAgo:'ساعة',
  account:'الحساب', signOut:'تسجيل الخروج', shareFriends:'يمكن لأصدقائك رؤية هذه القائمة',
  importT:'استيراد قائمة', importSub:'انقل قوائمك من أنغامي أو سبوتيفاي', importLink:'استيراد من أنغامي أو سبوتيفاي',
  imp1T:'صدّرها من أنغامي أو سبوتيفاي', imp1:'افتح TuneMyMusic، واختر أنغامي أو سبوتيفاي كمصدر، والصق رابط القائمة، ثم اختر “Export to file” كوجهة. لسبوتيفاي يمكنك أيضًا استخدام Exportify لحفظ ملف CSV.',
  imp2T:'ارفع الملف أو الصق الأغاني', imp2:'ارفع ملف CSV أو TXT. أو الصق قائمة بأغنية في كل سطر، مثل “الفنان - الأغنية”.',
  imp3T:'سمّها واستوردها', chooseFile:'اختر ملفًا', pastePh:'Amr Diab - Tamally Maak\nWegz - El Bakht\n…', importBtn:'استيراد',
  importedPl:'قائمة مستوردة', matching:'نبحث عن الأغاني', imported:'تم استيراد', nothingToImport:'لم نجد أغاني. تحقق من الملف أو القائمة.',
  linksOnly:'لا يمكن قراءة روابط الأغاني. صدّر القائمة إلى ملف بدلًا من ذلك (الخطوة ١).', fileBig:'الملف كبير جدًا.'
});
let lang = load('lang', 'en');
const t = k => T[lang][k] ?? T.en[k] ?? k;

/* ---------- state ---------- */
const S = {
  likes: load('likes', []),          // array of track objects
  playlists: load('playlists', []),  // [{id,name,tracks:[]}]
  recent: load('recent', []),
  queue: [], idx: -1, shuffle: load('shuffle', false), repeat: load('repeat', 'off'), // off | all | one
  lists: {},                          // id -> track array, for views
  audiusHost: null,
  mode: 'audio',                      // 'audio' (iTunes/Audius) or 'yt' (YouTube player)
  autoFull: load('autoFull', true),   // play famous songs in full via YouTube
  ytMap: load('ytMap', {})            // iTunes track id -> YouTube video id (saves quota)
};
const isLiked = id => S.likes.some(x => x.id === id);
const persist = () => { save('likes', S.likes); save('playlists', S.playlists); save('recent', S.recent); };

/* ---------- data sources ---------- */
function jsonp(url) {
  return new Promise((res, rej) => {
    const cb = '__sada' + uid();
    const s = document.createElement('script');
    const done = () => { clearTimeout(timer); delete window[cb]; s.remove(); };
    const timer = setTimeout(() => { done(); rej(new Error('timeout')); }, 12000);
    window[cb] = d => { done(); res(d); };
    s.onerror = () => { done(); rej(new Error('network')); };
    s.src = url + (url.includes('?') ? '&' : '?') + 'callback=' + cb;
    document.head.appendChild(s);
  });
}

const cache = new Map();
async function itunes(term, limit = 20, country = STORE_COUNTRY) {
  const key = `it|${term}|${limit}|${country}`;
  if (cache.has(key)) return cache.get(key);
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&entity=song&limit=${limit}&country=${country}`;
  const d = await jsonp(url);
  let out = (d.results || []).filter(r => r.previewUrl && r.kind === 'song').map(r => ({
    id: 'it' + r.trackId, title: r.trackName, artist: r.artistName,
    art: (r.artworkUrl100 || '').replace('100x100bb', '500x500bb'),
    src: r.previewUrl, dur: 30, source: 'itunes', link: r.trackViewUrl || ''
  }));
  if (!out.length && country !== 'us') out = await itunes(term, limit, 'us');
  cache.set(key, out);
  return out;
}

async function audius(path) {
  const hosts = S.audiusHost ? [S.audiusHost, ...AUDIUS_HOSTS.filter(h => h !== S.audiusHost)] : AUDIUS_HOSTS;
  for (const h of hosts) {
    try {
      const r = await fetch(`${h}/v1${path}${path.includes('?') ? '&' : '?'}app_name=${APP_NAME}`);
      if (!r.ok) continue;
      const j = await r.json();
      S.audiusHost = h;
      return j.data;
    } catch { /* try next host */ }
  }
  throw new Error('Audius unavailable');
}
const fromAudius = list => (Array.isArray(list) ? list : (list?.tracks || []))
  .filter(x => x && x.id && x.is_streamable !== false && !x.is_stream_gated)
  .map(x => ({
    id: 'au' + x.id, title: x.title, artist: x.user?.name || '',
    art: x.artwork?.['480x480'] || x.artwork?.['150x150'] || '',
    src: `${S.audiusHost}/v1/tracks/${x.id}/stream?app_name=${APP_NAME}`,
    dur: x.duration || 0, source: 'audius', link: x.permalink ? 'https://audius.co' + x.permalink : 'https://audius.co'
  }));
const audiusTrending = async (genre = '') => fromAudius(await audius(`/tracks/trending?limit=24${genre ? '&genre=' + encodeURIComponent(genre) : ''}`));
const audiusSearch = async q => fromAudius(await audius(`/tracks/search?query=${encodeURIComponent(q)}&limit=24`));

/* YouTube (through our own /api/yt function, so the key stays secret) */
const YTS = { avail: false, quota: false, ready: false, player: null, state: -1, waiters: null };
async function ytApi(params) {
  const r = await fetch('/api/yt?' + new URLSearchParams(params));
  if (r.status === 429) { if (!YTS.quota) toast(t('ytQuota')); YTS.quota = true; throw new Error('quota'); }
  if (!r.ok) throw new Error('yt ' + r.status);
  return (await r.json()).items || [];
}
const fromYT = items => items.map(v => ({
  id: 'yt' + v.id, ytId: v.id, title: v.title, artist: v.channel, art: v.thumb,
  src: '', dur: v.dur || 0, source: 'youtube', link: 'https://www.youtube.com/watch?v=' + v.id
}));
const ytSearch = async q => fromYT(await ytApi({ q, max: 15 }));
const ytTop = async () => fromYT(await ytApi({ chart: 1, region: STORE_COUNTRY }));
async function checkYT() {
  try {
    const r = await fetch('/api/yt?ping=1');
    YTS.avail = r.ok && (await r.json()).ok === true;
  } catch { YTS.avail = false; }
}
// Find the full version of an iTunes song on YouTube
async function resolveYT(tr) {
  if (S.ytMap[tr.id]) return S.ytMap[tr.id];
  if (YTS.quota) return null;
  const items = await ytApi({ q: `${tr.artist} ${tr.title}`, max: 3 });
  const vid = items[0]?.id || null;
  if (vid) { S.ytMap[tr.id] = vid; save('ytMap', S.ytMap); }
  return vid;
}

// Mix a few artist searches into one list (interleaved so artists alternate)
async function mix(terms, each = 4) {
  const lists = await Promise.allSettled(terms.map(x => itunes(x, each + 4)));
  const ok = lists.filter(r => r.status === 'fulfilled').map(r => r.value.slice(0, each));
  if (!ok.length) throw new Error('none');
  const out = [], seen = new Set();
  for (let i = 0; i < each; i++) for (const l of ok) if (l[i] && !seen.has(l[i].id)) { seen.add(l[i].id); out.push(l[i]); }
  return out;
}

const ARABIC = ['Amr Diab', 'Wegz', 'Tamer Hosny', 'Nancy Ajram', 'Elissa', 'Cairokee', 'Mohamed Ramadan', 'Sherine'];
const WORLD = ['Dua Lipa', 'The Weeknd', 'Billie Eilish', 'Bad Bunny', 'Taylor Swift', 'Drake'];
const GENRES = [
  { k: 'mahraganat', en: 'Mahraganat', ar: 'مهرجانات', q: 'mahraganat', c: '#e0482f' },
  { k: 'arabpop', en: 'Arabic pop', ar: 'بوب عربي', q: 'arabic pop', c: '#c2366b' },
  { k: 'rap', en: 'Arabic rap', ar: 'راب عربي', q: 'arabic rap', c: '#2c6e8f' },
  { k: 'khaleeji', en: 'Khaleeji', ar: 'خليجي', q: 'khaleeji', c: '#a0702a' },
  { k: 'tarab', en: 'Tarab classics', ar: 'طرب', q: 'Umm Kulthum', c: '#6a4c93' },
  { k: 'chill', en: 'Chill & lo-fi', ar: 'هادئ', q: 'lofi', c: '#2a8a6e', audius: 'Lo-Fi' },
  { k: 'electronic', en: 'Electronic', ar: 'إلكتروني', q: 'electronic', c: '#3b4fb8', audius: 'Electronic' },
  { k: 'rock', en: 'Rock', ar: 'روك', q: 'rock', c: '#7d3b2e', audius: 'Rock' }
];

/* ---------- rendering pieces ---------- */
const main = $('#main');
function cardsHTML(listId, tracks) {
  if (!tracks.length) return `<p class="empty">${t('empty')}</p>`;
  return `<div class="row">${tracks.map((x, i) => `
    <div class="card" data-list="${listId}" data-i="${i}">
      <button class="card-hit" data-act="play" aria-label="${esc(x.title)}" style="all:unset;display:block;cursor:pointer">
        <img src="${esc(artOf(x))}" alt="" loading="lazy">
        <b>${esc(x.title)}</b><span>${esc(x.artist)}</span>
      </button>
      <span class="fab" aria-hidden="true">${ico('play')}</span>
    </div>`).join('')}</div>`;
}
function listHTML(listId, tracks, opts = {}) {
  if (!tracks.length) return `<p class="empty">${t('empty')}</p>`;
  const cur = S.queue[S.idx]?.id;
  return `<div class="list">${tracks.map((x, i) => `
    <div class="tr ${x.id === cur ? 'playing' : ''}" data-list="${listId}" data-i="${i}">
      <span class="n">${i + 1}</span>
      <img src="${esc(artOf(x))}" alt="" loading="lazy">
      <div class="meta" data-act="play" role="button" tabindex="0"><b>${esc(x.title)}</b><span>${esc(x.artist)}${x.source === 'audius' ? ' · ' + t('fullB') : x.source === 'youtube' ? ' · YouTube' : ''}</span></div>
      <button class="icon-btn like ${isLiked(x.id) ? 'on' : ''}" data-act="like" aria-label="Like">${ico(isLiked(x.id) ? 'heart' : 'heartO')}</button>
      ${opts.removable ? `<button class="icon-btn" data-act="remove" aria-label="${t('remove')}">${ico('trash')}</button>` : `<button class="icon-btn" data-act="add" aria-label="${t('addToPlaylist')}">${ico('plus')}</button>`}
      <span class="t">${x.dur ? fmt(x.dur) : ''}</span>
    </div>`).join('')}</div>`;
}
const skel = () => `<div class="row">${'<div class="skel"></div>'.repeat(6)}</div>`;

// Load a section asynchronously into its container
async function fill(sel, listId, fn, kind = 'cards', opts) {
  const el = main.querySelector(sel);
  if (!el) return;
  try {
    const tracks = await fn();
    S.lists[listId] = tracks;
    if (main.contains(el)) el.innerHTML = kind === 'cards' ? cardsHTML(listId, tracks) : listHTML(listId, tracks, opts);
    return tracks;
  } catch (e) {
    console.warn(listId, e);
    if (main.contains(el)) el.innerHTML = `<p class="empty">${t('loadErr')}</p>`;
  }
}

/* ---------- views ---------- */
const views = {
  home() {
    const h = new Date().getHours();
    const hello = t('hello')[h < 12 ? 0 : h < 18 ? 1 : 2];
    main.innerHTML = `
      <section class="hero" id="hero">
        <div>
          <div class="label">${t('featured')}</div>
          <h1>${hello}</h1>
          <p>${t('heroSub')}</p>
          <div class="hero-actions">
            <button class="btn" id="heroPlay">${ico('play')} ${t('playNow')}</button>
            <a class="btn ghost" href="#search">${ico('search')} ${t('browse')}</a>
          </div>
        </div>
        <img class="hero-art" id="heroArt" alt="">
      </section>
      ${S.recent.length ? `<section class="sec"><h2>${t('recent')}</h2><div id="recentRow"></div></section>` : ''}
      <section class="sec"><h2>${t('moods')}</h2><div class="chips">${GENRES.map(g => `<button class="chip" data-genre="${g.k}">${esc(g[lang])}</button>`).join('')}</div></section>
      <section class="sec"><h2>${t('arabic')}</h2><div id="arRow">${skel()}</div></section>
      <section class="sec"><h2>${t('trending')}</h2><p class="sub">${t('trendingSub')}</p><div id="auRow">${skel()}</div></section>
      ${YTS.avail ? `<section class="sec"><h2>${t('ytTop')}</h2><div id="ytRow">${skel()}</div></section>` : ''}
      <section class="sec"><h2>${t('world')}</h2><div id="wRow">${skel()}</div></section>
      <p class="note">${t('note')}</p>`;
    if (S.recent.length) { S.lists.recent = S.recent; $('#recentRow').innerHTML = cardsHTML('recent', S.recent.slice(0, 12)); }
    fill('#arRow', 'arabic', () => mix(ARABIC, 3)).then(list => {
      if (!list?.length) return;
      const f = list[new Date().getDate() % list.length];
      const art = $('#heroArt');
      if (art) { art.src = f.art; art.alt = f.title; }
      const hp = $('#heroPlay');
      if (hp) hp.onclick = () => playList(list, list.indexOf(f));
    });
    fill('#auRow', 'trending', () => audiusTrending());
    fill('#wRow', 'world', () => mix(WORLD, 3));
    if (YTS.avail) fill('#ytRow', 'ytTop', ytTop);
  },

  search(q = '') {
    main.innerHTML = `
      <div class="search-top">
        <form class="search-box" id="sForm" role="search">${ico('search')}<input id="sInput" type="search" placeholder="${t('searchPh')}" value="${esc(q)}" autocomplete="off" enterkeyhint="search"></form>
      </div>
      <div id="sBody"></div>`;
    const input = $('#sInput');
    let timer;
    const run = (submit) => { const v = input.value.trim(); v ? doSearch(v, submit) : browse(); };
    input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 350); });
    $('#sForm').addEventListener('submit', e => { e.preventDefault(); clearTimeout(timer); run(true); input.blur(); });
    run(!!q);
    if (!q && matchMedia('(min-width:821px)').matches) input.focus();
  },

  library() {
    main.innerHTML = `
      <div class="phead" style="--c:#3a2622"><div><div class="label">Sada</div><h1>${t('library')}</h1></div></div>
      <div class="actions"><button class="btn" id="libNew">${ico('plus')} ${t('newPl')}</button><a class="btn ghost" href="#import">${ico('download')} ${t('importLink')}</a></div>
      <section class="sec" style="padding-top:0">
        <div class="list" id="libList">
          <a class="pl-pick" href="#liked" style="text-decoration:none"><span class="mini" style="background:var(--accent);color:#14110f">${ico('heart')}</span><span>${t('liked')}<br><small style="color:var(--mute)">${S.likes.length} ${t('songs')}</small></span></a>
          ${S.playlists.map(p => `<a class="pl-pick" href="#pl-${esc(p.id)}" style="text-decoration:none">${plMini(p)}<span>${esc(p.name)}<br><small style="color:var(--mute)">${p.tracks.length} ${t('songs')}</small></span></a>`).join('')}
        </div>
      </section>
      ${ME.profile ? `<section class="sec"><h2>${t('account')}</h2>
        <div class="person">${avatar(ME.profile)}<span><b>${esc(ME.profile.display_name || ME.profile.username)}</b><small>@${esc(ME.profile.username)}</small></span>
        <span class="p-acts"><button class="btn ghost" id="signOut">${ico('logout')} ${t('signOut')}</button></span></div></section>` : ''}
      <section class="sec"><h2>${t('settings')}</h2>
        ${YTS.avail ? `<label class="switch"><input type="checkbox" id="autoFull" ${S.autoFull ? 'checked' : ''}><span><b>${t('ytToggle')}</b><small>${t('ytToggleSub')}</small></span></label>` : `<p class="empty">${t('ytOff')}</p>`}
      </section>
      ${S.recent.length ? `<section class="sec"><h2>${t('recent')} <button class="text-btn" id="clrRecent" style="font-size:14px">${t('clearRecent')}</button></h2><div id="libRecent"></div></section>` : ''}`;
    $('#libNew').onclick = () => newPlaylistModal();
    const so = $('#signOut'); if (so) so.onclick = signOut;
    const af = $('#autoFull');
    if (af) af.onchange = () => { S.autoFull = af.checked; save('autoFull', S.autoFull); };
    if (S.recent.length) {
      S.lists.recent = S.recent;
      $('#libRecent').innerHTML = listHTML('recent', S.recent);
      $('#clrRecent').onclick = () => { S.recent = []; persist(); route(); };
    }
  },

  liked() {
    S.lists.liked = S.likes;
    main.innerHTML = `
      <div class="phead" style="--c:#7a2b25"><div class="cover" style="background:var(--accent);color:#14110f">${ico('heart')}</div>
        <div><div class="label">${t('playlists')}</div><h1>${t('liked')}</h1><div class="info">${S.likes.length} ${t('songs')}</div></div></div>
      ${actionsHTML(S.likes.length)}
      <section class="sec" style="padding-top:0">${listHTML('liked', S.likes)}</section>`;
    bindActions(S.likes);
  },

  playlist(id) {
    const p = S.playlists.find(x => x.id === id);
    if (!p) { location.hash = '#library'; return; }
    S.lists['pl-' + id] = p.tracks;
    main.innerHTML = `
      <div class="phead" style="--c:#2a4a46"><div class="cover">${p.tracks[0]?.art ? `<img src="${esc(p.tracks[0].art)}" alt="">` : ico('music')}</div>
        <div><div class="label">${t('playlists')}</div><h1>${esc(p.name)}</h1><div class="info">${p.tracks.length} ${t('songs')}</div></div></div>
      ${actionsHTML(p.tracks.length, true)}
      <section class="sec" style="padding-top:0">${listHTML('pl-' + id, p.tracks, { removable: true })}</section>`;
    bindActions(p.tracks);
    if (sb) {
      const sec = document.createElement('label');
      sec.className = 'switch'; sec.style.margin = '0 clamp(16px,4vw,40px) 8px';
      sec.innerHTML = `<input type="checkbox" ${p.is_public !== false ? 'checked' : ''}><span><b>${t('shareFriends')}</b></span>`;
      main.querySelector('.actions').after(sec);
      sec.querySelector('input').onchange = e => { p.is_public = e.target.checked; persist(); cloud.plSave(p, ['is_public'])?.catch(() => {}); };
    }
    $('#plRename').onclick = () => renameModal(p);
    $('#plDelete').onclick = () => confirmModal(t('delQ'), () => {
      S.playlists = S.playlists.filter(x => x.id !== id); persist(); renderSide(); location.hash = '#library';
      cloud.plDelete(id)?.catch(() => {});
    });
  }
};

const plMini = p => p.tracks[0]?.art
  ? `<img class="mini" src="${esc(p.tracks[0].art)}" alt="" style="object-fit:cover">`
  : `<span class="mini">${ico('music')}</span>`;

function actionsHTML(n, editable) {
  return `<div class="actions">
    <button class="play-btn big" id="aPlay" aria-label="${t('play')}" ${n ? '' : 'disabled'} style="background:var(--accent)">${ico('play')}</button>
    <button class="icon-btn big ${S.shuffle ? 'on' : ''}" id="aShuffle" aria-label="${t('shuffle')}" ${n ? '' : 'disabled'}>${ico('shuffle')}</button>
    ${editable ? `<button class="text-btn" id="plRename">${ico('edit')}&nbsp;${t('rename')}</button><button class="text-btn" id="plDelete">${ico('trash')}&nbsp;${t('del')}</button>` : ''}
  </div>`;
}
function bindActions(tracks) {
  const p = $('#aPlay'), s = $('#aShuffle');
  if (p) p.onclick = () => playList(tracks, S.shuffle ? Math.floor(Math.random() * tracks.length) : 0);
  if (s) s.onclick = () => { setShuffle(!S.shuffle); s.classList.toggle('on', S.shuffle); };
}

/* search helpers */
function browse() {
  $('#sBody').innerHTML = `<section class="sec"><h2>${t('moods')}</h2><div class="genre-grid">${GENRES.map(g =>
    `<button class="genre" data-genre="${g.k}" style="background:${g.c}">${esc(g[lang])}</button>`).join('')}</div></section>`;
}
let searchToken = 0;
async function doSearch(q, withYT) {
  const my = ++searchToken;
  $('#sBody').innerHTML = `
    ${YTS.avail ? `<section class="sec"><h2>${t('ytSec')}</h2><div id="srYt"><button class="btn ghost" id="ytGo">${ico('search')} ${t('ytBtn')}</button></div></section>` : ''}
    <section class="sec"><h2>${t('previews')}</h2><div id="srIt">${skel()}</div></section>
    <section class="sec"><h2>${t('full')}</h2><div id="srAu">${skel()}</div></section>`;
  const guard = fn => async () => { const r = await fn(); if (my !== searchToken) throw new Error('stale'); return r; };
  fill('#srIt', 'sIt', guard(() => itunes(q, 25)), 'list').then(r => { if (r && !r.length) $('#srIt').innerHTML = `<p class="empty">${t('noResults')}</p>`; });
  fill('#srAu', 'sAu', guard(() => audiusSearch(q)), 'list').then(r => { if (r && !r.length) $('#srAu').innerHTML = `<p class="empty">${t('noResults')}</p>`; });
  if (!YTS.avail) return;
  // YouTube search uses a lot of quota, so it only runs on Enter or when the button is pressed
  const goYT = () => {
    $('#srYt').innerHTML = skel();
    fill('#srYt', 'sYt', guard(() => ytSearch(q)), 'list').then(r => { if (r && !r.length) $('#srYt').innerHTML = `<p class="empty">${t('noResults')}</p>`; });
  };
  if (withYT) goYT(); else $('#ytGo').onclick = goYT;
}
async function openGenre(k) {
  const g = GENRES.find(x => x.k === k);
  if (!g) return;
  const id = 'g-' + k;
  main.innerHTML = `
    <div class="phead" style="--c:${g.c}"><div class="cover" style="background:${g.c};color:#fff">${ico('music')}</div>
      <div><div class="label">${t('moods')}</div><h1>${esc(g[lang])}</h1></div></div>
    ${actionsHTML(1)}
    <section class="sec" style="padding-top:0"><div id="gList">${skel()}</div></section>`;
  const tracks = await fill('#gList', id, async () => {
    const [a, b] = await Promise.allSettled([itunes(g.q, 25), g.audius ? audiusTrending(g.audius) : Promise.resolve([])]);
    const list = [...(a.value || []), ...(b.value || []).slice(0, 12)];
    if (!list.length) throw new Error('empty');
    return list;
  }, 'list');
  if (tracks) bindActions(tracks);
}

/* ---------- sidebar + tabs ---------- */
function renderSide() {
  const items = [['home', 'home', t('home')], ['search', 'search', t('search')], ['friends', 'users', t('friends')], ['library', 'lib', t('library')]];
  const n = incomingCount();
  const cur = (location.hash || '#home').slice(1).split('?')[0];
  const on = k => (cur === k || (k === 'library' && (cur === 'liked' || cur === 'import' || cur.startsWith('pl-'))) || (k === 'friends' && (cur.startsWith('u-') || cur.startsWith('fp-')))) ? 'on' : '';
  const dot = k => k === 'friends' && n ? `<em class="dot">${n}</em>` : '';
  $('#sideNav').innerHTML = items.map(([k, i, l]) => `<a href="#${k}" class="${on(k)}">${ico(i)}<span>${l}</span>${dot(k)}</a>`).join('')
    + `<a href="#liked" class="${cur === 'liked' ? 'on' : ''}">${ico('heart')}<span>${t('liked')}</span></a>`;
  $('#tabs').innerHTML = items.map(([k, i, l]) => `<a href="#${k}" class="${on(k)}">${ico(i)}<span>${l}</span>${dot(k)}</a>`).join('');
  $('#sidePlaylists').innerHTML = S.playlists.map(p => `<a href="#pl-${esc(p.id)}" class="${cur === 'pl-' + p.id ? 'on' : ''}">${esc(p.name)}</a>`).join('');
  $('#sideNewPl').innerHTML = ico('plus');
  document.querySelectorAll('[data-t]').forEach(el => el.textContent = t(el.dataset.t));
  $('#langBtn').textContent = lang === 'en' ? 'العربية' : 'English';
}

/* ---------- router ---------- */
function route() {
  const h = decodeURIComponent((location.hash || '#home').slice(1));
  if (h.startsWith('pl-')) views.playlist(h.slice(3));
  else if (h.startsWith('search')) views.search(h.split('?q=')[1] || '');
  else if (h.startsWith('genre-')) openGenre(h.slice(6));
  else if (h.startsWith('u-')) views.user(h.slice(2));
  else if (h.startsWith('fp-')) views.fplaylist(h.slice(3));
  else if (views[h] && !['playlist', 'user', 'fplaylist'].includes(h)) views[h]();
  else views.home();
  renderSide();
  main.scrollTop = 0;
}
window.addEventListener('hashchange', route);

/* ---------- player ---------- */
/* Two engines: a normal <audio> element (iTunes previews, Audius full songs)
   and YouTube's official embedded player (full famous songs). `eng` hides the difference. */
const audio = $('#audio');
audio.volume = load('vol', 0.9);
$('#pVol').value = audio.volume * 100;

const ytBox = $('#ytBox');
function loadYT() {
  return new Promise(res => {
    if (YTS.ready) return res();
    if (YTS.waiters) return YTS.waiters.push(res);
    YTS.waiters = [res];
    window.onYouTubeIframeAPIReady = () => {
      YTS.player = new window.YT.Player('ytFrame', {
        width: '100%', height: '100%',
        playerVars: { playsinline: 1, rel: 0, controls: 1, fs: 0 },
        events: {
          onReady: () => { YTS.ready = true; YTS.player.setVolume(Math.round(audio.volume * 100)); YTS.waiters.forEach(f => f()); },
          onStateChange: e => {
            YTS.state = e.data;
            if (S.mode !== 'yt') return;
            if (e.data === 0) next(true);       // ended
            paintPlay(); paintTime();
          },
          onError: () => {
            if (S.mode !== 'yt') return;
            const tr = S.queue[S.idx];
            if (tr?.source === 'itunes') { delete S.ytMap[tr.id]; save('ytMap', S.ytMap); toast(t('ytFail')); playAudio(tr); }
            else { toast(t('playErr')); setTimeout(() => next(), 800); }
          }
        }
      });
    };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(s);
  });
}

const eng = {
  paused: () => S.mode === 'yt' ? !(YTS.state === 1 || YTS.state === 3) : audio.paused,
  play: () => S.mode === 'yt' ? YTS.player?.playVideo() : audio.play().catch(() => {}),
  pause: () => S.mode === 'yt' ? YTS.player?.pauseVideo() : audio.pause(),
  time: () => S.mode === 'yt' ? (YTS.player?.getCurrentTime?.() || 0) : audio.currentTime,
  dur: () => S.mode === 'yt' ? (YTS.player?.getDuration?.() || 0) : audio.duration,
  seek: x => S.mode === 'yt' ? YTS.player?.seekTo(x, true) : (audio.currentTime = x)
};

function showYT(on) {
  ytBox.hidden = !on;
  document.body.classList.toggle('yt-on', on);
}
function stopAudio() { audio.pause(); audio.removeAttribute('src'); audio.load(); }
function playAudio(tr) {
  if (S.mode === 'yt') { YTS.player?.stopVideo?.(); showYT(false); }
  S.mode = 'audio';
  audio.src = tr.src;
  audio.play().catch(() => {});
  updateNow();
}
async function playYT(vid) {
  stopAudio();
  S.mode = 'yt';
  S.ytCur = vid;
  YTS.state = -1;
  showYT(true);
  updateNow(); paintPlay();
  await loadYT();
  if (S.ytCur !== vid || S.mode !== 'yt') return;
  YTS.player.loadVideoById(vid);
}

function playList(tracks, i = 0) {
  if (!tracks?.length) return;
  S.queue = tracks.slice();
  S.idx = Math.max(0, Math.min(i, tracks.length - 1));
  start();
}
let playToken = 0;
async function start() {
  const tr = S.queue[S.idx];
  if (!tr) return;
  const my = ++playToken;
  S.recent = [tr, ...S.recent.filter(x => x.id !== tr.id)].slice(0, 30);
  persist();
  markPlaying();
  cloud.listening({ id: tr.id, title: tr.title, artist: tr.artist, art: tr.art, src: tr.src, dur: tr.dur, source: tr.source, link: tr.link, ytId: tr.ytId });

  if (tr.source === 'youtube') return playYT(tr.ytId);

  // Imported song we only know by name: find it when it's played
  if (tr.source === 'lazy' && !tr.src) {
    eng.pause();
    updateNow(t('finding'));
    let vid = null;
    if (YTS.avail && S.autoFull && !YTS.quota) vid = await resolveYT(tr).catch(() => null);
    if (my !== playToken) return;
    if (vid) return playYT(vid);
    const m = (await itunes(`${tr.artist} ${tr.title}`.trim(), 1).catch(() => []))[0];
    if (my !== playToken) return;
    if (m) { tr.src = m.src; tr.art = tr.art || m.art; return playAudio(tr); }
    toast(t('playErr')); return setTimeout(() => next(), 800);
  }

  // Famous song from iTunes: try to find the full version on YouTube first
  if (tr.source === 'itunes' && YTS.avail && S.autoFull && !YTS.quota) {
    let vid = S.ytMap[tr.id];
    if (!vid) {
      eng.pause();
      updateNow(t('finding'));
      vid = await resolveYT(tr).catch(() => null);
      if (my !== playToken) return;        // user picked another song meanwhile
    }
    if (vid) return playYT(vid);
  }
  playAudio(tr);
}
function next(auto = false) {
  if (!S.queue.length) return;
  if (auto && S.repeat === 'one') { eng.seek(0); eng.play(); return; }
  if (S.shuffle && S.queue.length > 1) {
    let n; do n = Math.floor(Math.random() * S.queue.length); while (n === S.idx);
    S.idx = n;
  } else if (S.idx < S.queue.length - 1) S.idx++;
  else if (S.repeat === 'all' || !auto) S.idx = 0;
  else { eng.pause(); return; }
  start();
}
function prev() {
  if (eng.time() > 3) { eng.seek(0); return; }
  S.idx = S.idx > 0 ? S.idx - 1 : S.queue.length - 1;
  start();
}
function toggle() {
  if (S.idx < 0) { const l = S.lists.arabic || S.lists.trending; if (l) playList(l); return; }
  eng.paused() ? eng.play() : eng.pause();
}
function setShuffle(v) { S.shuffle = v; save('shuffle', v); paintModes(); }
function cycleRepeat() { S.repeat = { off: 'all', all: 'one', one: 'off' }[S.repeat]; save('repeat', S.repeat); paintModes(); }
function paintModes() {
  for (const id of ['#pShuffle', '#sShuffle']) { const b = $(id); b.innerHTML = ico('shuffle'); b.classList.toggle('on', S.shuffle); }
  for (const id of ['#pRepeat', '#sRepeat']) {
    const b = $(id); b.classList.toggle('on', S.repeat !== 'off');
    b.innerHTML = ico('repeat') + (S.repeat === 'one' ? '<small style="position:absolute;font-size:10px;font-weight:800;margin-top:-2px">1</small>' : '');
    b.style.position = 'relative';
  }
}

function toggleLike(tr) {
  if (!tr) return;
  if (isLiked(tr.id)) { S.likes = S.likes.filter(x => x.id !== tr.id); toast(t('unliked')); cloud.likeDel(tr.id)?.catch(() => {}); }
  else { S.likes = [tr, ...S.likes]; toast(t('likedT')); cloud.likeAdd(tr)?.catch(() => {}); }
  persist();
  updateNow();
  main.querySelectorAll('.tr').forEach(row => {
    const x = S.lists[row.dataset.list]?.[+row.dataset.i];
    const b = row.querySelector('[data-act=like]');
    if (x && b) { b.classList.toggle('on', isLiked(x.id)); b.innerHTML = ico(isLiked(x.id) ? 'heart' : 'heartO'); }
  });
  if (location.hash === '#liked') route();
}

function updateNow(status) {
  const tr = S.queue[S.idx];
  if (!tr) return;
  $('#player').hidden = false;
  $('#pArt').src = $('#sArt').src = artOf(tr);
  $('#pTitle').textContent = $('#sTitle').textContent = tr.title;
  $('#pArtist').textContent = $('#sArtist').textContent = status || tr.artist;
  const liked = isLiked(tr.id);
  for (const id of ['#pLike', '#sLike']) { const b = $(id); b.classList.toggle('on', liked); b.innerHTML = ico(liked ? 'heart' : 'heartO'); }
  const full = S.mode === 'yt' || tr.source === 'audius';
  const label = S.mode === 'yt' ? t('ytBadge') : tr.source === 'audius' ? t('fullB') : t('preview');
  for (const id of ['#pBadge', '#sBadge']) { const b = $(id); b.textContent = label; b.classList.toggle('full', full); }
  const link = $('#sLink');
  link.href = S.mode === 'yt' && S.ytCur ? 'https://www.youtube.com/watch?v=' + S.ytCur : (tr.link || '#');
  link.textContent = t('listenOn');
  $('#sheet').classList.toggle('yt', S.mode === 'yt');
  document.title = `${tr.title} · ${tr.artist} — Sada`;
  if ('mediaSession' in navigator) {
    try { navigator.mediaSession.metadata = new MediaMetadata({ title: tr.title, artist: tr.artist, album: 'Sada', artwork: tr.art ? [{ src: tr.art, sizes: '500x500' }] : [] }); } catch {}
  }
}
function paintPlay() {
  const paused = eng.paused();
  const ic = ico(paused ? 'play' : 'pause');
  $('#pPlay').innerHTML = $('#sPlay').innerHTML = ic;
  $('#pPlay').setAttribute('aria-label', paused ? 'Play' : 'Pause');
}
function markPlaying() {
  const cur = S.queue[S.idx]?.id;
  main.querySelectorAll('.tr').forEach(row => {
    const x = S.lists[row.dataset.list]?.[+row.dataset.i];
    row.classList.toggle('playing', !!x && x.id === cur);
  });
}
function paintTime() {
  const d = eng.dur() || S.queue[S.idx]?.dur || 0, c = eng.time() || 0;
  const p = d ? Math.min(100, (c / d) * 100) : 0;
  for (const [cur, dur, seek] of [['#pCur', '#pDur', '#pSeek'], ['#sCur', '#sDur', '#sSeek']]) {
    $(cur).textContent = fmt(c); $(dur).textContent = fmt(d);
    const s = $(seek);
    if (!s.matches(':active')) { s.value = p * 10; s.style.setProperty('--p', p + '%'); }
  }
  $('#pMini').style.width = p + '%';
}
setInterval(() => { if (S.mode === 'yt') paintTime(); }, 500);

audio.addEventListener('play', paintPlay);
audio.addEventListener('pause', paintPlay);
audio.addEventListener('timeupdate', paintTime);
audio.addEventListener('loadedmetadata', paintTime);
audio.addEventListener('ended', () => { if (S.mode === 'audio') next(true); });
let errCount = 0;
audio.addEventListener('error', () => {
  if (S.mode !== 'audio' || !audio.getAttribute('src') || !S.queue.length) return;
  toast(t('playErr'));
  if (++errCount < 5) setTimeout(() => next(), 800); else errCount = 0;
});
audio.addEventListener('playing', () => { errCount = 0; });

for (const id of ['#pSeek', '#sSeek']) {
  const s = $(id);
  s.addEventListener('input', () => {
    s.style.setProperty('--p', s.value / 10 + '%');
    const d = eng.dur(); if (d) eng.seek((s.value / 1000) * d);
  });
}
const vol = $('#pVol');
const paintVol = () => vol.style.setProperty('--p', vol.value + '%');
vol.addEventListener('input', () => {
  audio.volume = vol.value / 100; save('vol', audio.volume); paintVol();
  YTS.player?.setVolume?.(+vol.value);
});
paintVol();

$('#pPlay').onclick = $('#sPlay').onclick = toggle;
$('#pNext').onclick = $('#sNext').onclick = () => next();
$('#pPrev').onclick = $('#sPrev').onclick = prev;
$('#pShuffle').onclick = $('#sShuffle').onclick = () => setShuffle(!S.shuffle);
$('#pRepeat').onclick = $('#sRepeat').onclick = cycleRepeat;
$('#pLike').onclick = e => { e.stopPropagation(); toggleLike(S.queue[S.idx]); };
$('#sLike').onclick = () => toggleLike(S.queue[S.idx]);
$('#sAdd').onclick = () => addModal(S.queue[S.idx]);

// Full-screen player on phones
const sheet = $('#sheet');
const openSheet = () => { if (matchMedia('(max-width:820px)').matches) { sheet.hidden = false; document.body.classList.add('sheet-open'); } };
const closeSheet = () => { sheet.hidden = true; document.body.classList.remove('sheet-open'); };
$('#pTrack').addEventListener('click', openSheet);
$('#pTrack').addEventListener('keydown', e => { if (e.key === 'Enter') openSheet(); });
$('#sheetClose').innerHTML = ico('chev');
$('#sheetClose').onclick = closeSheet;
$('#ytExpand').innerHTML = ico('chev');
$('#ytExpand').onclick = () => matchMedia('(max-width:820px)').matches ? openSheet() : ytBox.classList.toggle('big');

if ('mediaSession' in navigator) {
  const ms = navigator.mediaSession;
  try {
    ms.setActionHandler('play', () => eng.play());
    ms.setActionHandler('pause', () => eng.pause());
    ms.setActionHandler('nexttrack', () => next());
    ms.setActionHandler('previoustrack', prev);
  } catch {}
}

document.addEventListener('keydown', e => {
  if (e.target.matches('input, textarea')) return;
  if (e.code === 'Space') { e.preventDefault(); toggle(); }
  if (e.key === 'Escape') { closeSheet(); closeModal(); }
});

/* ---------- clicks inside views (event delegation) ---------- */
main.addEventListener('click', e => {
  const g = e.target.closest('[data-genre]');
  if (g) { location.hash = '#genre-' + g.dataset.genre; return; }
  const holder = e.target.closest('[data-list]');
  if (!holder) return;
  const list = S.lists[holder.dataset.list] || [];
  const i = +holder.dataset.i;
  const act = e.target.closest('[data-act]')?.dataset.act || (holder.classList.contains('card') ? 'play' : null);
  if (act === 'play') playList(list, i);
  else if (act === 'like') toggleLike(list[i]);
  else if (act === 'add') addModal(list[i]);
  else if (act === 'remove') {
    const id = holder.dataset.list.slice(3);
    const p = S.playlists.find(x => x.id === id);
    if (p) { p.tracks.splice(i, 1); persist(); toast(t('removed')); route(); cloud.plSave(p, ['tracks'])?.catch(() => {}); }
  }
});
main.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches('[data-act=play]')) e.target.click();
});

/* ---------- modals ---------- */
const modal = $('#modal'), box = $('#modalBox');
function openModal(html) { box.innerHTML = html; modal.hidden = false; box.querySelector('input,button')?.focus(); }
function closeModal() { modal.hidden = true; box.innerHTML = ''; }
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

function newPlaylistModal(thenAdd) {
  openModal(`<h3>${t('newPl')}</h3>
    <form id="npForm"><input type="text" id="npName" placeholder="${t('name')}" maxlength="60" required value="${t('newPl')} ${S.playlists.length + 1}">
    <div class="modal-actions"><button type="button" class="btn ghost" id="npCancel">${t('cancel')}</button><button class="btn">${t('create')}</button></div></form>`);
  $('#npName').select();
  $('#npCancel').onclick = closeModal;
  $('#npForm').onsubmit = e => {
    e.preventDefault();
    const name = $('#npName').value.trim(); if (!name) return;
    const p = { id: newId(), name, tracks: thenAdd ? [thenAdd] : [], is_public: true };
    S.playlists.push(p); persist(); renderSide(); closeModal();
    cloud.plCreate(p)?.catch(() => {});
    if (thenAdd) toast(`${t('added')} ${name}`);
    else location.hash = '#pl-' + p.id;
  };
}
function addModal(tr) {
  if (!tr) return;
  openModal(`<h3>${t('addToPlaylist')}</h3>
    <button class="pl-pick" data-new><span class="mini">${ico('plus')}</span>${t('newPl')}</button>
    ${S.playlists.map(p => `<button class="pl-pick" data-pl="${esc(p.id)}">${plMini(p)}<span>${esc(p.name)}</span></button>`).join('')}`);
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-new')) { box.onclick = null; newPlaylistModal(tr); return; }
    const p = S.playlists.find(x => x.id === b.dataset.pl); if (!p) return;
    box.onclick = null; closeModal();
    if (p.tracks.some(x => x.id === tr.id)) { toast(`${t('alreadyIn')} ${p.name}`); return; }
    p.tracks.push(tr); persist(); toast(`${t('added')} ${p.name}`);
    cloud.plSave(p, ['tracks'])?.catch(() => {});
    if (location.hash === '#pl-' + p.id) route();
  };
}
function renameModal(p) {
  openModal(`<h3>${t('rename')}</h3><form id="rnForm"><input type="text" id="rnName" maxlength="60" required value="${esc(p.name)}">
    <div class="modal-actions"><button type="button" class="btn ghost" id="rnCancel">${t('cancel')}</button><button class="btn">OK</button></div></form>`);
  $('#rnCancel').onclick = closeModal;
  $('#rnForm').onsubmit = e => { e.preventDefault(); const v = $('#rnName').value.trim(); if (v) { p.name = v; persist(); closeModal(); route(); renderSide(); cloud.plSave(p, ['name'])?.catch(() => {}); } };
}
function confirmModal(msg, yes) {
  openModal(`<h3>${esc(msg)}</h3><div class="modal-actions"><button class="btn ghost" id="cfNo">${t('cancel')}</button><button class="btn" id="cfYes">OK</button></div>`);
  $('#cfNo').onclick = closeModal;
  $('#cfYes').onclick = () => { closeModal(); yes(); };
}
$('#sideNewPl').onclick = () => newPlaylistModal();

/* ---------- toast ---------- */
let toastTimer;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

/* ---------- language switch ---------- */
function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
}
$('#langBtn').onclick = () => { lang = lang === 'en' ? 'ar' : 'en'; save('lang', lang); applyLang(); route(); updateNow(); };

/* ---------- accounts (Supabase) ---------- */
const CFG = window.SADA_CONFIG || {};
const sb = (CFG.supabaseUrl && CFG.supabaseKey && window.supabase)
  ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey) : null;
const ME = { id: null, profile: null };
const F = { list: [], listening: {}, loaded: false };   // friendships cache

// Only keep safe, known fields from a track (data can come from other users)
const okUrl = u => typeof u === 'string' && /^https:\/\//.test(u) ? u : '';
function cleanTrack(x) {
  if (!x || typeof x !== 'object') return null;
  const s = v => String(v ?? '').slice(0, 200);
  const tr = {
    id: s(x.id), title: s(x.title), artist: s(x.artist), art: okUrl(x.art), src: okUrl(x.src),
    dur: Math.max(0, +x.dur || 0), source: ['itunes', 'audius', 'youtube', 'lazy'].includes(x.source) ? x.source : 'lazy',
    link: okUrl(x.link)
  };
  if (x.ytId && /^[\w-]{6,20}$/.test(x.ytId)) tr.ytId = x.ytId;
  if (tr.source === 'youtube' && !tr.ytId) tr.source = 'lazy';
  return tr.id && tr.title ? tr : null;
}
const cleanList = a => (Array.isArray(a) ? a : []).map(cleanTrack).filter(Boolean);
const rowToPl = r => ({ id: r.id, name: r.name, tracks: cleanList(r.tracks), is_public: r.is_public, owner: r.owner });

async function q(promise) {           // run a Supabase call, toast on failure
  const { data, error } = await promise;
  if (error) { console.warn(error); toast(t('saveErr')); throw error; }
  return data;
}
const cloud = {
  likeAdd: tr => sb && q(sb.from('likes').upsert({ user_id: ME.id, track_id: tr.id, track: tr })),
  likeDel: id => sb && q(sb.from('likes').delete().eq('user_id', ME.id).eq('track_id', id)),
  plCreate: p => sb && q(sb.from('playlists').insert({ id: p.id, owner: ME.id, name: p.name, tracks: p.tracks, is_public: p.is_public !== false })),
  plSave: (p, fields = ['name', 'tracks', 'is_public']) => {
    if (!sb) return;
    const patch = { updated_at: new Date().toISOString() };
    for (const f of fields) patch[f] = p[f];
    return q(sb.from('playlists').update(patch).eq('id', p.id));
  },
  plDelete: id => sb && q(sb.from('playlists').delete().eq('id', id)),
  listening: tr => sb && ME.id && sb.from('listening').upsert({ user_id: ME.id, track: tr, updated_at: new Date().toISOString() }).then(() => {})
};
const newId = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => (Math.random() * 16 | 0).toString(16)));

async function loadMyData() {
  const [likes, pls] = await Promise.all([
    q(sb.from('likes').select('track').eq('user_id', ME.id).order('created_at', { ascending: false })),
    q(sb.from('playlists').select('*').eq('owner', ME.id).order('created_at'))
  ]);
  S.likes = cleanList(likes.map(r => r.track));
  S.playlists = pls.map(rowToPl);
  // First login on this device: upload likes/playlists made before accounts existed
  const mk = 'migrated.' + ME.id;
  if (!load(mk, false)) {
    const oldLikes = cleanList(load('likes', [])).filter(x => !S.likes.some(y => y.id === x.id));
    const oldPls = load('playlists', []).filter(p => p && !/^[0-9a-f-]{36}$/.test(p.id) && p.name);
    try {
      if (oldLikes.length) { await q(sb.from('likes').upsert(oldLikes.map(tr => ({ user_id: ME.id, track_id: tr.id, track: tr })))); S.likes = [...oldLikes, ...S.likes]; }
      for (const p of oldPls) { const np = { id: newId(), name: String(p.name).slice(0, 60), tracks: cleanList(p.tracks), is_public: true }; await cloud.plCreate(np); S.playlists.push(np); }
      save(mk, true);
    } catch {}
  }
  persist();
}

async function loadFriends() {
  if (!sb || !ME.id) return;
  const rows = await q(sb.from('friendships').select(
    'id,status,requester,addressee,req:profiles!friendships_requester_fkey(id,username,display_name),add:profiles!friendships_addressee_fkey(id,username,display_name)'));
  F.list = rows.map(r => {
    const other = r.requester === ME.id ? r.add : r.req;
    return { id: r.id, status: r.status, incoming: r.addressee === ME.id, user: other };
  }).filter(r => r.user);
  const ids = F.list.filter(r => r.status === 'accepted').map(r => r.user.id);
  F.listening = {};
  if (ids.length) {
    const ls = await q(sb.from('listening').select('user_id,track,updated_at').in('user_id', ids));
    for (const l of ls) F.listening[l.user_id] = l;
  }
  F.loaded = true;
  renderSide();
}
const incomingCount = () => F.list.filter(r => r.status === 'pending' && r.incoming).length;
const avatar = u => `<span class="ava" style="--h:${[...(u.username || '?')].reduce((a, c) => a + c.charCodeAt(0), 0) % 360}">${esc((u.display_name || u.username || '?').trim().charAt(0).toUpperCase())}</span>`;
const ago = d => { const m = Math.round((Date.now() - new Date(d)) / 60000); return m < 1 ? t('justNow') : m < 60 ? `${m} ${t('minAgo')}` : m < 1440 ? `${Math.round(m / 60)} ${t('hrAgo')}` : ''; };

/* ---------- sign-up / log-in screen ---------- */
const gate = $('#gate');
function showGate(mode, msg = '') {
  gate.hidden = false;
  document.body.classList.add('gated');
  const err = msg ? `<p class="g-err" role="alert">${esc(msg)}</p>` : '';
  const langLink = `<button class="text-btn g-lang" id="gLang">${lang === 'en' ? 'العربية' : 'English'}</button>`;
  const head = `<div class="g-logo"><img src="icon.svg" alt="" width="44" height="44"><b>Sada</b></div>`;
  let body = '';
  if (mode === 'loading') body = `<p class="g-sub">…</p>`;
  else if (mode === 'setup') body = `<h1>${t('setupT')}</h1><p class="g-sub">${t('setupSub')}</p>`;
  else if (mode === 'check') body = `<h1>${t('checkT')}</h1><p class="g-sub">${t('checkSub')}</p><button class="btn" id="gToLogin">${t('login')}</button>`;
  else if (mode === 'login') body = `
    <h1>${t('loginT')}</h1><p class="g-sub">${t('loginSub')}</p>${err}
    <form id="gForm" class="g-form">
      <label>${t('email')}<input type="email" id="gEmail" autocomplete="email" required></label>
      <label>${t('password')}<input type="password" id="gPass" autocomplete="current-password" required minlength="6"></label>
      <button class="btn">${t('login')}</button>
    </form>
    <p class="g-switch">${t('noAccount')} <button class="text-btn" id="gSwitch">${t('signup')}</button></p>`;
  else if (mode === 'signup') body = `
    <h1>${t('signupT')}</h1><p class="g-sub">${t('signupSub')}</p>${err}
    <form id="gForm" class="g-form">
      <label>${t('displayName')}<input type="text" id="gName" maxlength="40" required autocomplete="nickname"></label>
      <label>${t('username')}<input type="text" id="gUser" maxlength="20" required autocapitalize="none" autocomplete="username" pattern="[a-zA-Z0-9_.]{3,20}" placeholder="layla_22"><small>${t('userRule')}</small></label>
      <label>${t('email')}<input type="email" id="gEmail" autocomplete="email" required></label>
      <label>${t('password')}<input type="password" id="gPass" autocomplete="new-password" required minlength="6"><small>${t('passRule')}</small></label>
      <button class="btn">${t('signup')}</button>
    </form>
    <p class="g-switch">${t('haveAccount')} <button class="text-btn" id="gSwitch">${t('login')}</button></p>`;
  else if (mode === 'username') body = `
    <h1>${t('pickUserT')}</h1><p class="g-sub">${t('pickUserSub')}</p>${err}
    <form id="gForm" class="g-form">
      <label>${t('displayName')}<input type="text" id="gName" maxlength="40" required></label>
      <label>${t('username')}<input type="text" id="gUser" maxlength="20" required autocapitalize="none" pattern="[a-zA-Z0-9_.]{3,20}"><small>${t('userRule')}</small></label>
      <button class="btn">${t('save')}</button>
    </form>`;
  gate.innerHTML = `<div class="g-box">${head}${body}</div>${langLink}`;
  $('#gLang').onclick = () => { lang = lang === 'en' ? 'ar' : 'en'; save('lang', lang); applyLang(); showGate(mode); };
  const sw = $('#gSwitch'); if (sw) sw.onclick = () => showGate(mode === 'login' ? 'signup' : 'login');
  const tl = $('#gToLogin'); if (tl) tl.onclick = () => showGate('login');
  const form = $('#gForm');
  if (form) {
    form.querySelector('input')?.focus();
    form.onsubmit = e => { e.preventDefault(); submitGate(mode, form); };
  }
}
function hideGate() { gate.hidden = true; gate.innerHTML = ''; document.body.classList.remove('gated'); }
const busy = (form, on) => { const b = form.querySelector('.btn'); if (b) { b.disabled = on; b.style.opacity = on ? .6 : 1; } };

async function submitGate(mode, form) {
  const v = id => (form.querySelector(id)?.value || '').trim();
  busy(form, true);
  try {
    if (mode === 'login') {
      const { data, error } = await sb.auth.signInWithPassword({ email: v('#gEmail'), password: form.querySelector('#gPass').value });
      if (error) return showGate('login', /confirm/i.test(error.message) ? t('notConfirmed') : t('badLogin'));
      return boot(data.session);
    }
    const username = v('#gUser').toLowerCase();
    const display = v('#gName');
    if (!/^[a-z0-9_.]{3,20}$/.test(username)) return showGate(mode, t('userRule'));
    const { data: free } = await sb.rpc('username_available', { u: username });
    if (free === false) return showGate(mode, t('userTaken'));
    if (mode === 'signup') {
      const { data, error } = await sb.auth.signUp({
        email: v('#gEmail'), password: form.querySelector('#gPass').value,
        options: { data: { username, display_name: display }, emailRedirectTo: location.origin }
      });
      if (error) return showGate('signup', /registered|exists/i.test(error.message) ? t('emailUsed') : error.message);
      if (!data.session) return showGate('check');
      return boot(data.session);
    }
    if (mode === 'username') {
      const { error } = await sb.from('profiles').insert({ id: ME.id, username, display_name: display });
      if (error) return showGate('username', /duplicate|unique/i.test(error.message) ? t('userTaken') : error.message);
      return boot((await sb.auth.getSession()).data.session);
    }
  } catch (e) { showGate(mode, t('netErr')); }
  finally { if (form.isConnected) busy(form, false); }
}

let booted = false;
async function boot(session) {
  if (!session) return showGate('login');
  ME.id = session.user.id;
  const { data: prof } = await sb.from('profiles').select('*').eq('id', ME.id).maybeSingle();
  if (!prof) return showGate('username');
  ME.profile = prof;
  try { await loadMyData(); } catch {}
  hideGate();
  if (!booted) { booted = true; checkYT().then(() => { if (YTS.avail) route(); }); }
  route();
  loadFriends().catch(() => {});
}
async function signOut() {
  await sb?.auth.signOut();
  audio.pause(); YTS.player?.stopVideo?.(); showYT(false);
  S.likes = []; S.playlists = []; S.recent = []; S.queue = []; S.idx = -1;
  ME.id = null; ME.profile = null; F.list = []; F.listening = {};
  persist();
  $('#player').hidden = true;
  location.hash = '#home';
  showGate('login');
}

/* ---------- friends views ---------- */
views.friends = function () {
  const me = ME.profile || {};
  main.innerHTML = `
    <div class="phead" style="--c:#2c4a6e"><div><div class="label">Sada</div><h1>${t('friends')}</h1>
      <div class="info">${t('yourUser')} <b>@${esc(me.username)}</b> <button class="text-btn" id="copyUser" style="min-height:0;padding:0 6px">${t('copy')}</button></div></div></div>
    <section class="sec">
      <h2>${t('addFriend')}</h2>
      <form class="add-friend" id="afForm"><span>@</span><input type="text" id="afUser" placeholder="${t('username')}" autocapitalize="none" autocomplete="off" maxlength="20" required><button class="btn">${t('sendReq')}</button></form>
    </section>
    <div id="fBody">${F.loaded ? '' : skel()}</div>`;
  $('#copyUser').onclick = () => navigator.clipboard?.writeText('@' + me.username).then(() => toast(t('copied')), () => {});
  $('#afForm').onsubmit = async e => { e.preventDefault(); await addFriend($('#afUser').value); };
  paintFriends();
  loadFriends().then(paintFriends).catch(() => {});
};
function paintFriends() {
  const el = $('#fBody');
  if (!el || !F.loaded) return;
  const inc = F.list.filter(r => r.status === 'pending' && r.incoming);
  const out = F.list.filter(r => r.status === 'pending' && !r.incoming);
  const acc = F.list.filter(r => r.status === 'accepted');
  const person = (r, actions, extra = '') => `
    <div class="person" data-fid="${r.id}">
      <a class="p-link" href="#u-${esc(r.user.username)}">${avatar(r.user)}<span><b>${esc(r.user.display_name || r.user.username)}</b><small>@${esc(r.user.username)}</small>${extra}</span></a>
      <span class="p-acts">${actions}</span>
    </div>`;
  const listen = r => {
    const l = F.listening[r.user.id];
    if (!l?.track || Date.now() - new Date(l.updated_at) > 3 * 3600e3) return '';
    const tr = cleanTrack(l.track); if (!tr) return '';
    return `<small class="np">${ico('music')} ${esc(tr.title)} · ${esc(tr.artist)} <i>${ago(l.updated_at)}</i></small>`;
  };
  el.innerHTML = `
    ${inc.length ? `<section class="sec"><h2>${t('requests')} (${inc.length})</h2>${inc.map(r => person(r,
      `<button class="btn" data-f="accept">${t('accept')}</button><button class="btn ghost" data-f="remove">${t('decline')}</button>`)).join('')}</section>` : ''}
    <section class="sec"><h2>${t('friends')} (${acc.length})</h2>
      ${acc.length ? acc.map(r => person(r, `<button class="icon-btn" data-f="play" aria-label="${t('play')}">${ico('play')}</button>`, listen(r))).join('') : `<p class="empty">${t('noFriends')}</p>`}
    </section>
    ${out.length ? `<section class="sec"><h2>${t('sent')}</h2>${out.map(r => person(r, `<button class="btn ghost" data-f="remove">${t('cancel')}</button>`)).join('')}</section>` : ''}`;
  el.onclick = async e => {
    const b = e.target.closest('[data-f]'); if (!b) return;
    const row = F.list.find(r => r.id === +b.closest('[data-fid]').dataset.fid); if (!row) return;
    if (b.dataset.f === 'play') {
      const tr = cleanTrack(F.listening[row.user.id]?.track);
      if (tr) playList([tr]); else location.hash = '#u-' + row.user.username;
      return;
    }
    b.disabled = true;
    try {
      if (b.dataset.f === 'accept') { await q(sb.from('friendships').update({ status: 'accepted' }).eq('id', row.id)); toast(t('nowFriends')); }
      if (b.dataset.f === 'remove') await q(sb.from('friendships').delete().eq('id', row.id));
      await loadFriends(); paintFriends();
    } catch { b.disabled = false; }
  };
}
async function addFriend(raw) {
  const username = String(raw || '').trim().replace(/^@/, '').toLowerCase();
  if (!/^[a-z0-9_.]{3,20}$/.test(username)) return toast(t('userRule'));
  if (username === ME.profile?.username) return toast(t('thatsYou'));
  try {
    const them = await q(sb.from('profiles').select('id,username,display_name').eq('username', username).maybeSingle());
    if (!them) return toast(t('noUser'));
    await loadFriends();
    const ex = F.list.find(r => r.user.id === them.id);
    if (ex?.status === 'accepted') return toast(t('alreadyFriends'));
    if (ex && ex.incoming) { await q(sb.from('friendships').update({ status: 'accepted' }).eq('id', ex.id)); toast(t('nowFriends')); }
    else if (ex) return toast(t('reqPending'));
    else { await q(sb.from('friendships').insert({ requester: ME.id, addressee: them.id })); toast(t('reqSent')); }
    const inp = $('#afUser'); if (inp) inp.value = '';
    await loadFriends(); paintFriends();
  } catch {}
}

// A friend's page: their shared playlists
views.user = async function (username) {
  main.innerHTML = `<div class="phead" style="--c:#2c4a6e"><div><div class="label">${t('friends')}</div><h1>@${esc(username)}</h1></div></div><div id="uBody" class="sec">${skel()}</div>`;
  try {
    const them = await q(sb.from('profiles').select('id,username,display_name').eq('username', username).maybeSingle());
    if (!them) { $('#uBody').innerHTML = `<p class="empty">${t('noUser')}</p>`; return; }
    main.querySelector('.phead').innerHTML = `${avatar(them).replace('class="ava"', 'class="ava big"')}<div><div class="label">${t('friends')}</div><h1>${esc(them.display_name || them.username)}</h1><div class="info">@${esc(them.username)}</div></div>`;
    if (them.id === ME.id) { location.hash = '#library'; return; }
    if (!F.list.some(r => r.user.id === them.id && r.status === 'accepted')) {
      $('#uBody').innerHTML = `<p class="empty">${t('notFriendYet')}</p><button class="btn" id="uAdd">${t('sendReq')}</button>`;
      $('#uAdd').onclick = () => addFriend(them.username).then(() => views.user(username));
      return;
    }
    const pls = (await q(sb.from('playlists').select('*').eq('owner', them.id).order('updated_at', { ascending: false }))).map(rowToPl);
    S.friendPls = Object.fromEntries(pls.map(p => [p.id, { ...p, ownerName: them.display_name || them.username, ownerUser: them.username }]));
    $('#uBody').innerHTML = `<h2>${t('playlists')}</h2>` + (pls.length
      ? `<div class="list">${pls.map(p => `<a class="pl-pick" href="#fp-${esc(p.id)}" style="text-decoration:none">${plMini(p)}<span>${esc(p.name)}<br><small style="color:var(--mute)">${p.tracks.length} ${t('songs')}</small></span></a>`).join('')}</div>`
      : `<p class="empty">${t('noShared')}</p>`);
  } catch { $('#uBody').innerHTML = `<p class="empty">${t('loadErr')}</p>`; }
};
// A friend's playlist (read only, with "save a copy")
views.fplaylist = async function (id) {
  let p = S.friendPls?.[id];
  if (!p) {
    try {
      const r = await q(sb.from('playlists').select('*, profiles(username,display_name)').eq('id', id).maybeSingle());
      if (r) p = { ...rowToPl(r), ownerName: r.profiles?.display_name || r.profiles?.username, ownerUser: r.profiles?.username };
    } catch {}
  }
  if (!p) { main.innerHTML = `<p class="note">${t('loadErr')}</p>`; return; }
  if (p.owner === ME.id) { location.hash = '#pl-' + p.id; return; }
  S.lists['fp-' + id] = p.tracks;
  main.innerHTML = `
    <div class="phead" style="--c:#2c4a6e"><div class="cover">${p.tracks[0]?.art ? `<img src="${esc(p.tracks[0].art)}" alt="">` : ico('music')}</div>
      <div><div class="label">${t('playlists')}</div><h1>${esc(p.name)}</h1><div class="info">${t('by')} <a href="#u-${esc(p.ownerUser)}">${esc(p.ownerName)}</a> · ${p.tracks.length} ${t('songs')}</div></div></div>
    ${actionsHTML(p.tracks.length)}
    <section class="sec" style="padding-top:0">${listHTML('fp-' + id, p.tracks)}</section>`;
  bindActions(p.tracks);
  const a = main.querySelector('.actions');
  const b = document.createElement('button');
  b.className = 'btn ghost'; b.innerHTML = `${ico('plus')} ${t('saveCopy')}`;
  b.onclick = async () => {
    const np = { id: newId(), name: p.name.slice(0, 60), tracks: p.tracks.slice(), is_public: true };
    try { await cloud.plCreate(np); S.playlists.push(np); persist(); renderSide(); toast(`${t('added')} ${t('library')}`); location.hash = '#pl-' + np.id; } catch {}
  };
  a.appendChild(b);
};

/* ---------- import from Anghami / Spotify ---------- */
function csvRow(line, d) {
  const out = []; let cur = '', inQ = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (inQ) { if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else inQ = false; } else cur += c; }
    else if (c === '"') inQ = true;
    else if (c === d) { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out.map(x => x.trim());
}
function parseImport(text) {
  const lines = String(text || '').replace(/^﻿/, '').split(/\r?\n/).filter(l => l.trim());
  const res = { name: '', songs: [], links: 0 };
  if (!lines.length) return res;
  const first = lines[0];
  const d = first.includes('\t') ? '\t' : (first.split(';').length > first.split(',').length ? ';' : ',');
  const head = csvRow(first, d).map(h => h.toLowerCase());
  const ti = head.findIndex(h => /^(track name|track|title|song|song name|name|track title)$/.test(h));
  const ai = head.findIndex(h => /artist/.test(h));
  const pi = head.findIndex(h => /playlist/.test(h));
  if (ti >= 0 && head.length > 1) {
    for (const l of lines.slice(1)) {
      const r = csvRow(l, d);
      if (r[ti]) res.songs.push({ title: r[ti], artist: ai >= 0 ? (r[ai] || '') : '' });
      if (pi >= 0 && !res.name && r[pi]) res.name = r[pi];
    }
  } else {
    for (let l of lines) {
      l = l.trim();
      if (/^https?:\/\//i.test(l)) { res.links++; continue; }
      l = l.replace(/^\d+[.)\-\s]+/, '').trim();
      const m = l.split(/\s+[-–—]\s+/);
      if (m.length >= 2) res.songs.push({ artist: m[0], title: m.slice(1).join(' - ') });
      else if (l) res.songs.push({ title: l, artist: '' });
    }
  }
  const seen = new Set();
  res.songs = res.songs.map(s => ({ title: s.title.slice(0, 150), artist: s.artist.slice(0, 150) }))
    .filter(s => { const k = (s.artist + '|' + s.title).toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; })
    .slice(0, 500);
  return res;
}

views.import = function () {
  main.innerHTML = `
    <div class="phead" style="--c:#4a3a20"><div class="cover">${ico('download')}</div><div><div class="label">${t('library')}</div><h1>${t('importT')}</h1><div class="info">${t('importSub')}</div></div></div>
    <section class="sec steps">
      <div class="step"><b>1</b><div><h3>${t('imp1T')}</h3><p>${t('imp1')}</p>
        <p class="links"><a href="https://www.tunemymusic.com/" target="_blank" rel="noopener">TuneMyMusic ↗</a> <a href="https://exportify.app/" target="_blank" rel="noopener">Exportify (Spotify) ↗</a></p></div></div>
      <div class="step"><b>2</b><div><h3>${t('imp2T')}</h3><p>${t('imp2')}</p>
        <label class="file-btn btn ghost">${ico('download')} ${t('chooseFile')}<input type="file" id="impFile" accept=".csv,.txt,text/csv,text/plain" hidden></label>
        <textarea id="impText" rows="8" placeholder="${t('pastePh')}"></textarea></div></div>
      <div class="step"><b>3</b><div><h3>${t('imp3T')}</h3>
        <input type="text" id="impName" maxlength="60" placeholder="${t('name')}" value="${t('importedPl')}">
        <div class="imp-go"><button class="btn" id="impGo">${t('importBtn')}</button><span id="impInfo" class="sub"></span></div>
        <div class="progress" id="impProg" hidden><i></i></div></div></div>
    </section>`;
  const text = $('#impText'), info = $('#impInfo'), name = $('#impName');
  const preview = () => {
    const r = parseImport(text.value);
    info.textContent = r.songs.length ? `${r.songs.length} ${t('songs')}` : (r.links ? t('linksOnly') : '');
    if (r.name && name.value === t('importedPl')) name.value = r.name.slice(0, 60);
    return r;
  };
  text.addEventListener('input', preview);
  $('#impFile').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    if (f.size > 2e6) return toast(t('fileBig'));
    text.value = await f.text();
    if (name.value === t('importedPl')) name.value = f.name.replace(/\.(csv|txt)$/i, '').slice(0, 60);
    preview();
  };
  $('#impGo').onclick = () => runImport(preview(), name.value.trim() || t('importedPl'));
};

async function runImport(parsed, plName) {
  if (!parsed.songs.length) return toast(parsed.links ? t('linksOnly') : t('nothingToImport'));
  const go = $('#impGo'), bar = $('#impProg'), info = $('#impInfo');
  go.disabled = true; bar.hidden = false;
  const out = new Array(parsed.songs.length);
  let done = 0, matched = 0, i = 0;
  const worker = async () => {
    while (i < parsed.songs.length) {
      const k = i++, s = parsed.songs[k];
      const query = `${s.artist} ${s.title}`.trim();
      let hit = null;
      try { hit = (await itunes(query, 3))[0] || null; } catch {}
      out[k] = hit || {
        id: 'im' + Math.abs([...query].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7)).toString(36),
        title: s.title, artist: s.artist, art: '', src: '', dur: 0, source: 'lazy', link: ''
      };
      if (hit) matched++;
      done++;
      bar.firstElementChild.style.width = (done / parsed.songs.length * 100) + '%';
      info.textContent = `${t('matching')} ${done} / ${parsed.songs.length}`;
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  const seen = new Set();
  const tracks = out.filter(x => x && !seen.has(x.id) && seen.add(x.id));
  const p = { id: newId(), name: plName.slice(0, 60), tracks, is_public: true };
  try {
    await cloud.plCreate(p);
    S.playlists.push(p); persist(); renderSide();
    toast(`${t('imported')} ${tracks.length} ${t('songs')}`);
    location.hash = '#pl-' + p.id;
  } catch { go.disabled = false; }
}

/* ---------- start ---------- */
applyLang();
for (const [id, n] of [['#pPrev', 'prev'], ['#pNext', 'next'], ['#sPrev', 'prev'], ['#sNext', 'next']]) $(id).innerHTML = ico(n);
paintPlay();
paintModes();
// Accounts are required: show the log-in screen until someone is signed in
if (!sb) showGate('setup');
else {
  showGate('loading');
  sb.auth.getSession().then(({ data }) => data.session ? boot(data.session) : showGate('login')).catch(() => showGate('login', t('netErr')));
  sb.auth.onAuthStateChange((ev, session) => {
    if (ev === 'SIGNED_IN' && session && !ME.id && gate.hidden === false && !document.querySelector('#gForm')) boot(session);
  });
  setInterval(() => { if (ME.id && !document.hidden) loadFriends().then(() => { if (location.hash === '#friends') paintFriends(); }).catch(() => {}); }, 60000);
}
}
