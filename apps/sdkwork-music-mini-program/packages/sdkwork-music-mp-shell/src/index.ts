import type { MusicMpRouteContribution } from "@sdkwork/music-mp-core";
export interface MusicMpTabBarItem { pagePath: string; textKey: string; iconPath: string; selectedIconPath: string; kind: string; }
export const MUSIC_MP_TAB_BAR: MusicMpTabBarItem[] = [
  { pagePath: "pages/home/index", textKey: "music.tab.home", iconPath: "assets/tab/home.png", selectedIconPath: "assets/tab/home-filled.png", kind: "home" },
  { pagePath: "pages/search/index", textKey: "music.tab.search", iconPath: "assets/tab/search.png", selectedIconPath: "assets/tab/search-filled.png", kind: "search" },
  { pagePath: "pages/create/index", textKey: "music.tab.create", iconPath: "assets/tab/create.png", selectedIconPath: "assets/tab/create-filled.png", kind: "create" },
  { pagePath: "pages/library/index", textKey: "music.tab.library", iconPath: "assets/tab/library.png", selectedIconPath: "assets/tab/library-filled.png", kind: "library" },
  { pagePath: "pages/profile/index", textKey: "music.tab.profile", iconPath: "assets/tab/profile.png", selectedIconPath: "assets/tab/profile-filled.png", kind: "profile" },
];
export const MUSIC_MP_IMPLEMENTED_ROUTE_IDS: readonly string[] = [
  "app.music.home.home", "app.music.search.search", "app.music.create.create", "app.music.library.library", "app.music.profile.profile",
  "app.music.player.track", "app.music.library.playlist", "app.music.discover.chart", "app.music.discover.artist", "app.music.create.generation", "app.music.profile.notifications",
];
/** Projects route contributions intersected with shipped route ids into app.json pages/subPackages. */
export function composeMusicMpAppJson(routes: readonly MusicMpRouteContribution[] = [], implemented: readonly string[] = MUSIC_MP_IMPLEMENTED_ROUTE_IDS): { pages: string[]; subPackages: { root: string; pages: string[] }[] } {
  const shipped = new Set(implemented);
  const pages: string[] = [];
  const subs = new Map<string, string[]>();
  for (const route of routes) {
    if (!shipped.has(route.id)) continue;
    const placement = route.miniProgram;
    if (!placement.subpackage) { pages.push(placement.pagePath); continue; }
    const bucket = subs.get(placement.subpackage) ?? [];
    bucket.push(placement.pagePath);
    subs.set(placement.subpackage, bucket);
  }
  return { pages, subPackages: [...subs.entries()].map(([root, ps]) => ({ root, pages: ps })) };
}
export function groupMusicMpShellRoutes(routes: readonly MusicMpRouteContribution[]): { surface: "app"; routes: readonly MusicMpRouteContribution[] } { return { surface: "app", routes }; }
