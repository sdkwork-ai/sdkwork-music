import { formatDurationSeconds, type MusicApiPort } from "@sdkwork/music-mp-core";
export async function loadHomePageData(api: MusicApiPort) {
  const shelves = await api.getHomeShelves();
  const charts = await api.listCharts().catch(() => []);
  return { title: "Home", chartId: charts[0]?.id ?? "", shelves: shelves.map((s) => ({ id: s.id, title: s.title, shelfType: s.shelfType ?? "", items: (s.items ?? []).map((i) => ({ id: i.itemId, itemId: i.itemId, itemType: i.itemType, title: i.track?.title ?? i.playlist?.title ?? i.itemId, subtitle: i.track?.artistName ?? i.playlist?.description ?? "", durationText: i.track ? formatDurationSeconds(i.track.durationSeconds) : "" })) })) };
}
export async function loadSearchPageData(api: MusicApiPort, q = "") {
  const [results, suggestions] = await Promise.all([api.search(q), api.getSearchSuggestions(q)]);
  return { query: q, suggestions: suggestions.map((s) => ({ id: s.id, text: s.displayText, queryText: s.queryText })), results: results.map((r) => ({ id: r.resourceId, resourceType: r.resourceType, title: r.title, subtitle: r.subtitle ?? r.track?.artistName ?? "", durationText: r.track ? formatDurationSeconds(r.track.durationSeconds) : "" })) };
}
export async function loadDiscoverPageData(api: MusicApiPort, q = "") { return loadSearchPageData(api, q); }
export async function loadChartPageData(api: MusicApiPort, chartId?: string) {
  const charts = await api.listCharts();
  const id = chartId ?? charts[0]?.id ?? "";
  const entries = id ? await api.getChart(id) : [];
  return { title: charts.find((c) => c.id === id)?.title ?? "Charts", chartId: id, entries: entries.map((e) => ({ id: e.id, trackId: e.trackId ?? e.track?.id ?? "", rank: e.rank ?? 0, title: e.track?.title ?? e.trackId ?? "", subtitle: e.track?.artistName ?? "", durationText: e.track ? formatDurationSeconds(e.track.durationSeconds) : "" })) };
}
export async function loadArtistPageData(api: MusicApiPort, artistId?: string) {
  const artists = await api.listArtists();
  const artist = await api.getArtist(artistId ?? artists[0]?.id ?? "");
  const tracks = (await api.listTracks()).filter((t) => !artistId || t.artistId === artist.id || t.artistName === artist.name);
  return { artist: { id: artist.id, name: artist.name, bio: artist.bio ?? "" }, tracks: tracks.map((t) => ({ id: t.id, title: t.title, subtitle: t.artistName ?? "", durationText: formatDurationSeconds(t.durationSeconds) })) };
}
