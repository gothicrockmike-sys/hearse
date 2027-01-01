// NAME: Paceline
// AUTHOR: Paceline
// DESCRIPTION: Shows what you are playing in the Paceline timer, and lets Paceline play, pause and skip.
// Written by Paceline. It only talks to Paceline on this computer.
(function paceline() {
  if (!window.Spicetify?.Player) return void setTimeout(paceline, 400);
  const P = Spicetify.Player, url = "ws://localhost:%PORT%/spotify?k=%KEY%";
  let ws = null, wait = 2000, last = "", sent = 0, told = "";
  const safe = (f, z = null) => { try { return f() ?? z; } catch { return z; } };
  // Spotify moves things around between versions, so the player is looked for in every place it has lived.
  const api = () => safe(() => Spicetify.Platform.PlayerAPI) || safe(() => P.origin) || safe(() => Spicetify.Platform.Registry.resolve(Symbol.for("PlayerAPI")));
  const state = () => [() => P.data, () => api().getState(), () => api()._state, () => P.origin._state].map((f) => safe(f)).find((s) => s?.item || s?.track) || null;
  const image = (...l) => {
    for (const u of l) {
      if (typeof u !== "string" || !u) continue;
      if (u.startsWith("https://")) return u;
      if (u.startsWith("spotify:image:")) return "https://i.scdn.co/image/" + u.slice(14);
    }
    return "";
  };
  const big = (l) => { const a = Array.isArray(l) ? l : []; return (a.find((x) => x?.label === "xlarge") || a.find((x) => x?.label === "large") || a[0])?.url; };
  const fromState = () => {
    const d = state(), it = d?.item || d?.track;
    if (!it) return null;
    const m = it.metadata || {}, title = it.name || m.title || it.title;
    if (!title) return null;
    const names = Array.isArray(it.artists) && it.artists.length ? it.artists.map((a) => a?.name) : [m.artist_name];
    if (names.length === 1) for (let i = 1; m["artist_name:" + i]; i++) names.push(m["artist_name:" + i]);
    const paused = !!d.isPaused, base = +d.positionAsOfTimestamp || 0;
    return {
      title, artist: names.filter(Boolean).join(", ") || it.show?.name || m.album_title || "", album: it.album?.name || m.album_title || "",
      cover: image(big(it.images), big(it.album?.images), m.image_xlarge_url, m.image_large_url, m.image_url),
      dur: +d.duration || +it.duration?.milliseconds || +m.duration || 0, playing: !paused,
      pos: Math.max(0, base + (paused || !d.timestamp ? 0 : (Date.now() - d.timestamp) * (d.speed || 1))),
      heart: m["collection.in_collection"] === "true", ad: it.type === "ad" || m.is_advertisement === "true",
    };
  };
  // The bar at the bottom of the window, for when none of the above answers.
  const fromPage = () => {
    const bar = document.querySelector('[data-testid="now-playing-widget"], .main-nowPlayingBar-left, footer');
    const t = bar?.querySelector('[data-testid="context-item-info-title"], [data-testid="context-item-link"]')?.textContent;
    if (!t) return null;
    const ms = (s) => (s || "").split(":").reduce((a, x) => a * 60 + (+x || 0), 0) * 1000, q = (s) => document.querySelector(s)?.textContent;
    return { title: t, artist: [...bar.querySelectorAll('[data-testid="context-item-info-artist"]')].map((x) => x.textContent).join(", "), album: "", cover: image(bar.querySelector("img")?.src), dur: ms(q('[data-testid="playback-duration"]')), pos: ms(q('[data-testid="playback-position"]')), playing: safe(() => navigator.mediaSession.playbackState) === "playing", heart: false, ad: false };
  };
  const put = (o) => { if (ws?.readyState === 1) ws.send(JSON.stringify(o)); };
  const send = (force) => {
    if (ws?.readyState !== 1) return;
    let from = "state", v = safe(fromState);
    if (!v) { from = "page"; v = safe(fromPage); }
    // Says only where a song was looked for, never anything about you or your library.
    const why = `found=${v ? from : "none"} data=${!!safe(() => P.data)} origin=${!!safe(() => P.origin)} api=${!!api()} state=${!!safe(() => api().getState())} item=${!!safe(() => api().getState().item)} cover=${!!v?.cover}`;
    if (why !== told) { told = why; put({ op: "diag", v: why }); }
    const key = v ? [v.title, v.artist, v.cover, v.playing, v.heart, v.dur].join("|") : "", now = Date.now();
    if (!force && key === last && now - sent < 5000) return;
    last = key; sent = now;
    put({ op: "now", v });
  };
  const paused = () => safe(() => fromState().playing) === false;
  const act = {
    play: () => (api()?.resume ? api().resume() : P.play()), pause: () => (api()?.pause ? api().pause() : P.pause()),
    toggle: () => (paused() ? act.play() : act.pause()),
    next: () => (api()?.skipToNext ? api().skipToNext() : P.next()), prev: () => (api()?.skipToPrevious ? api().skipToPrevious() : P.back()),
    heart: () => P.toggleHeart(),
  };
  const link = () => {
    try { ws = new WebSocket(url); } catch { return void setTimeout(link, wait); }
    ws.onopen = () => { wait = 2000; told = ""; send(true); };
    ws.onmessage = (e) => { safe(() => act[JSON.parse(e.data).op]?.()); setTimeout(() => send(true), 300); };
    ws.onclose = () => { ws = null; setTimeout(link, wait); wait = Math.min(wait * 1.5, 15000); };
  };
  safe(() => api().getEvents().addListener("update", () => setTimeout(() => send(false), 80)));
  setInterval(() => send(false), 1000);
  link();
})();
