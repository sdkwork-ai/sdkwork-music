/** Canonical mini-program route placement metadata shared by every package. */
export interface MiniProgramRoutePlacement { rootPackage?: boolean; subpackage?: string; pagePath: string; preload?: boolean; }
export interface MusicMpRouteContribution {
  id: string; surface: "app"; domain: string; capability: string; screen: string;
  titleKey: string; auth: "public" | "required"; permissionHint?: string;
  /** Physical page template kind the build script projects (see scripts/build-runtime.mjs). */
  pageKind: string; tab?: boolean; miniProgram: MiniProgramRoutePlacement;
}
export const MUSIC_MP_ROUTE_CONTRIBUTIONS: MusicMpRouteContribution[] = [
  { id: "app.music.home.home", surface: "app", domain: "music", capability: "home", screen: "home", titleKey: "music.home.title", auth: "public", pageKind: "home", tab: true, miniProgram: { rootPackage: true, pagePath: "pages/home/index" } },
  { id: "app.music.search.search", surface: "app", domain: "music", capability: "search", screen: "search", titleKey: "music.search.title", auth: "public", pageKind: "search", tab: true, miniProgram: { rootPackage: true, pagePath: "pages/search/index" } },
  { id: "app.music.create.create", surface: "app", domain: "music", capability: "create", screen: "create", titleKey: "music.create.title", auth: "required", pageKind: "create", tab: true, miniProgram: { rootPackage: true, pagePath: "pages/create/index" } },
  { id: "app.music.library.library", surface: "app", domain: "music", capability: "library", screen: "library", titleKey: "music.library.title", auth: "required", pageKind: "library", tab: true, miniProgram: { rootPackage: true, pagePath: "pages/library/index" } },
  { id: "app.music.profile.profile", surface: "app", domain: "music", capability: "profile", screen: "profile", titleKey: "music.profile.title", auth: "required", pageKind: "profile", tab: true, miniProgram: { rootPackage: true, pagePath: "pages/profile/index" } },
  { id: "app.music.player.track", surface: "app", domain: "music", capability: "player", screen: "track", titleKey: "music.player.track.title", auth: "public", pageKind: "track", miniProgram: { subpackage: "player", pagePath: "pages/track/index" } },
  { id: "app.music.library.playlist", surface: "app", domain: "music", capability: "library", screen: "playlist", titleKey: "music.library.playlist.title", auth: "public", pageKind: "playlist", miniProgram: { subpackage: "library", pagePath: "pages/playlist/index" } },
  { id: "app.music.discover.chart", surface: "app", domain: "music", capability: "discover", screen: "chart", titleKey: "music.discover.chart.title", auth: "public", pageKind: "chart", miniProgram: { subpackage: "discover", pagePath: "pages/chart/index" } },
  { id: "app.music.discover.artist", surface: "app", domain: "music", capability: "discover", screen: "artist", titleKey: "music.discover.artist.title", auth: "public", pageKind: "artist", miniProgram: { subpackage: "discover", pagePath: "pages/artist/index" } },
  { id: "app.music.create.generation", surface: "app", domain: "music", capability: "create", screen: "generation", titleKey: "music.create.generation.title", auth: "required", pageKind: "generation", miniProgram: { subpackage: "create", pagePath: "pages/generation/index" } },
  { id: "app.music.profile.notifications", surface: "app", domain: "music", capability: "profile", screen: "notifications", titleKey: "music.profile.notifications.title", auth: "required", pageKind: "notifications", miniProgram: { subpackage: "library", pagePath: "pages/notifications/index" } },
];
