# Sada — music streaming web app

A music app you can actually use. Everyone makes an account, adds their friends, and sees what friends are listening to. You can search Arabic and international songs, play them, like them, make playlists, and import your playlists from Anghami or Spotify. It works in English and Arabic (right-to-left).

## Where the music comes from

- **Popular songs** (Amr Diab, Wegz, Dua Lipa…) come from the free **iTunes Search API**. Apple only allows **30-second previews**, so these songs are short clips. Each one has a link to the full song on Apple Music.
- **Full famous songs** come from **YouTube**, through YouTube's official embedded player. When you tap a famous song, the app finds it on YouTube and plays the whole thing. This needs a free YouTube API key (see below). Without the key, the app still works but plays the 30-second previews.
- **Full indie songs** come from **Audius**, a free, legal music platform for independent artists. These play from start to finish.

## Features

- Home page with Arabic hits, trending full songs, international hits, and moods/genres
- Search that shows previews and full songs side by side
- Player with play/pause, next/previous, seek bar, shuffle, repeat (all / one) and volume
- Full-screen "now playing" view on phones
- Liked songs, playlists (create, rename, delete, add, remove) and recently played
- Arabic / English switch
- Controls on the lock screen and headphones (Media Session API)
- Can be added to a phone's home screen like an app

- **Accounts:** you need to sign up (name, username, email, password) before you can use the app.
- **Friends:** add people by their @username. They accept your request, then you can see each other's shared playlists, what each of you is listening to right now, and save a copy of a friend's playlist.
- **Import:** bring a playlist over from Anghami or Spotify.
- **Sync:** likes and playlists are saved in the cloud, so they show up on any phone or computer you log in on.

## Set up accounts (Supabase, free) — do this first

The app won't open without this. It shows "Almost ready" until it's done.

1. Go to supabase.com, sign up, and click **New project**. Pick any name and a database password, and choose a region close to you (e.g. Frankfurt).
2. When it's ready, open **SQL Editor → New query**. Copy everything in `supabase.sql` from this folder, paste it in, and click **Run**. This creates the tables and the security rules that stop people from reading other people's private data.
3. Open **Project Settings → API** (or **API Keys**). Copy the **Project URL** and the **anon public** key (or the **publishable** key).
4. Paste them into `config.js`:
   ```js
   window.SADA_CONFIG = {
     supabaseUrl: 'https://abcdefgh.supabase.co',
     supabaseKey: 'eyJhbGciOi...'
   };
   ```
   This key is meant to be public, and the rules in `supabase.sql` protect the data. **Never** put the `service_role` / secret key in this file.
5. Go to **Authentication → URL Configuration** and set **Site URL** to your Vercel link (e.g. `https://sada-yourname.vercel.app`).
6. **Email confirmation:** by default Supabase emails a confirmation link to every new account, but its free email service only sends a few emails per hour. For a school project, it's easier to turn it off: **Authentication → Sign In / Providers → Email → turn off "Confirm email"**. Then people can log in right after signing up.

Push the change to GitHub, and Vercel updates the site.

**Who can see what:**
- Your liked songs: only you.
- Your playlists: you, plus your friends if "Friends can see this playlist" is on (it's on by default and can be switched off on each playlist).
- What you're listening to: only your friends.
- Your username and name: anyone logged in (so friends can find you). Your email isn't shown to anyone.

You can see and delete accounts and data in Supabase under **Authentication → Users** and **Table Editor**.

## Importing from Anghami or Spotify

Anghami has no public way for other apps to read playlists, and since 2026 Spotify only lets very small test apps use its API. So the import works with a file:

1. Go to **tunemymusic.com** (free). Choose **Anghami** or **Spotify** as the source and paste your playlist link (or log in there). For the destination, choose **Export to file** and download it. For Spotify, **exportify.app** also works and gives you a CSV file.
2. In Sada, go to **Library → Import from Anghami or Spotify**, upload the file, give the playlist a name, and press **Import**.

You can also just paste a list with one song per line (`Artist - Song`). Sada searches for each song and makes the playlist. Songs it can't find right away are kept by name and found when you play them.

## Turn on YouTube (full famous songs)

**1. Get a free API key**
1. Go to console.cloud.google.com and sign in with a Google account.
2. Create a new project (any name, e.g. "sada").
3. Search for **YouTube Data API v3** and click **Enable**.
4. Go to **APIs & Services → Credentials → Create credentials → API key**. Copy the key.
5. Click the key, choose **Restrict key → YouTube Data API v3**, and save. That way the key can't be used for anything else.

**2. Add it to Vercel**
1. In your Vercel project, open **Settings → Environment Variables**.
2. Name: `YOUTUBE_API_KEY`, Value: your key. Save.
3. Go to **Deployments**, click the three dots on the newest one, then **Redeploy**.

Now the home page shows "Top music videos in Egypt", search has a YouTube section, and famous songs play in full. You can switch this off in **Library → Settings**.

The key is only used inside `api/yt.js`, which runs on Vercel's server. It never goes to the browser, so nobody can steal it from your site.

**Daily limit:** YouTube gives every key 10,000 points a day. Each new search costs 100 points, so that's about **100 new searches a day**. The app stretches this:
- Vercel caches every search for a day, so the same song searched by 50 people costs points only once.
- Each phone remembers which YouTube video goes with each song.
- The YouTube search in the Search page only runs when you press Enter or the button, not on every letter.
- "Top music videos" costs just 1 point.

When the limit runs out, the app says so and goes back to previews until the next day. If you need more, you can ask Google for a bigger quota for free in the Cloud Console.

**YouTube's rules:** the video player has to stay visible (at least 200×200 pixels), so the app shows a small video box while a YouTube song plays. Don't hide it or make it audio-only. On phones, YouTube pauses when the screen locks. That's YouTube's rule, and Anghami's own app doesn't have this problem because it pays for licenses.

## Run it on your computer

There's no build step. Open a terminal in this folder and run:

```
npx serve .
```

Then open the address it prints (usually http://localhost:3000). Accounts work here too once `config.js` is filled in. This mode has no YouTube, because `/api/yt` only runs on Vercel.

To test YouTube on your computer, run this instead:

```
npm i -g vercel
vercel dev
```

It asks you to log in and link the project, then uses the `YOUTUBE_API_KEY` from your Vercel settings (or add a `.env` file with `YOUTUBE_API_KEY=...`; never upload `.env` to GitHub).

## Put it online with Vercel (free)

**Option A: GitHub (best)**
1. Create a new repository on GitHub and upload all the files in this folder.
2. Go to vercel.com, sign in with GitHub, click **Add New → Project**, and choose your repo.
3. Leave all settings as they are (Framework: "Other") and click **Deploy**.
4. You get a link like `sada-yourname.vercel.app`. Every time you push to GitHub, it updates.

**Option B: Command line**
```
npm i -g vercel
vercel
```
Press Enter through the questions. Run `vercel --prod` to publish.

## Files

| File | What it does |
|---|---|
| `index.html` | The page layout: sidebar, player, tabs, pop-ups |
| `style.css` | All the styling, including the phone layout |
| `app.js` | Everything else: loading music, the player, playlists, language |
| `api/yt.js` | Server function that talks to YouTube with your secret key |
| `config.js` | Your Supabase URL and public key |
| `supabase.sql` | Database tables and security rules (run once in Supabase) |
| `manifest.json`, `icon.svg` | Let people install it on their phone |

## Easy things to change

At the top of `app.js`:
- `STORE_COUNTRY`: which country to use for iTunes and YouTube's top videos (`eg`, `sa`, `ae`, `us`…)
- `ARABIC` and `WORLD`: the artists shown on the home page
- `GENRES`: the mood buttons

## Ideas for next steps

- **Profile pictures**: Supabase Storage can hold uploaded photos.
- **Collaborative playlists**: let friends add songs to the same playlist.
- **Artist pages**: iTunes has `entity=musicArtist` and lookup by `artistId`.
- **Lyrics**: song lyrics are copyrighted, so only use a licensed lyrics API.

## Important

This is an original app inspired by apps like Anghami and Spotify. It doesn't use their names, logos or music files: everything plays through official APIs and players. Don't host MP3 files of commercial songs yourself, because that's copyright infringement and Vercel can take the site down.
