// // js/posters.js
// const TMDB_API_KEY = "YOUR_TMDB_API_KEY_HERE";
// const RAWG_API_KEY = "YOUR_RAWG_API_KEY_HERE";

// const CACHE_KEY = "loreprep_poster_cache_v1";
// const posterCache = loadCache();
// const inFlight = new Map();

// function loadCache() {
//   try {
//     return JSON.parse(localStorage.getItem(CACHE_KEY)) || {};
//   } catch {
//     return {};
//   }
// }

// function saveCache() {
//   try {
//     localStorage.setItem(CACHE_KEY, JSON.stringify(posterCache));
//   } catch (err) {
//     console.warn("Poster cache storage limit reached:", err);
//   }
// }

// async function fetchTmdbPoster(title, year, medium) {
//   if (!TMDB_API_KEY || TMDB_API_KEY.startsWith("YOUR_")) return null;

//   const endpoint = medium === "series" ? "search/tv" : "search/movie";
//   const yearParam = medium === "series" ? "first_air_date_year" : "year";
//   const url = `https://api.themoviedb.org/3/${endpoint}?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(title)}&${yearParam}=${year}`;

//   const res = await fetch(url);
//   if (!res.ok) return null;
//   const data = await res.json();

//   const match = data.results?.[0];
//   return match?.poster_path
//     ? `https://image.tmdb.org/t/p/w500${match.poster_path}`
//     : null;
// }

// async function fetchRawgPoster(title) {
//   if (!RAWG_API_KEY || RAWG_API_KEY.startsWith("YOUR_")) return null;

//   const url = `https://api.rawg.io/api/games?key=${RAWG_API_KEY}&search=${encodeURIComponent(title)}&page_size=1`;

//   const res = await fetch(url);
//   if (!res.ok) return null;
//   const data = await res.json();

//   return data.results?.[0]?.background_image || null;
// }

// export async function getEntryPoster(entry) {
//   // 1. Manual override in data/*.js always wins
//   if (entry.poster) return entry.poster;

//   // 2. Return cached URL (or null if already checked and not found)
//   if (entry.id in posterCache) {
//     return posterCache[entry.id];
//   }

//   // 3. Deduplicate simultaneous requests for the same entry
//   if (inFlight.has(entry.id)) {
//     return inFlight.get(entry.id);
//   }

//   const request = (async () => {
//     try {
//       const posterUrl =
//         entry.medium === "game"
//           ? await fetchRawgPoster(entry.title)
//           : await fetchTmdbPoster(entry.title, entry.year, entry.medium);

//       posterCache[entry.id] = posterUrl || null;
//       saveCache();
//       return posterUrl;
//     } catch {
//       return null;
//     } finally {
//       inFlight.delete(entry.id);
//     }
//   })();

//   inFlight.set(entry.id, request);
//   return request;
// }

// export function attachCardPoster(cardElement, entry) {
//   getEntryPoster(entry).then((url) => {
//     if (!url || !cardElement.isConnected) return;

//     let posterLayer = cardElement.querySelector(".card-poster");
//     if (!posterLayer) {
//       posterLayer = document.createElement("div");
//       posterLayer.className = "card-poster";
//       cardElement.prepend(posterLayer);
//     }
//     posterLayer.style.backgroundImage = `url("${url}")`;
//   });
// }