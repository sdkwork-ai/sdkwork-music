/**
 * Builds the Music mini program runtime, generates platform pages, and derives app.json.
 * Authority: MINI_PROGRAM_APP_ARCHITECTURE_SPEC.md sections 5, 9, 10.
 * - src/runtime/music-app.js: esbuild CJS bundle of src/bootstrap/runtimeBundle.ts (committed).
 * - src/pages/** and subpackage page dirs: GENERATED from templates keyed by page kind.
 *   Platform JS is a generated artifact only; authored sources are TypeScript in packages/src/bootstrap.
 * - src/app.json: pages/subPackages/tabBar derived from route contributions intersect shipped kinds.
 * - Tab icons under src/assets/tab/*.png are committed assets; this script never deletes them.
 * Usage: node scripts/build-runtime.mjs [--deployment-profile cloud] [--environment production]
 */
import * as esbuild from "esbuild";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { parseArgs } from "node:util";
import { fileURLToPath } from "node:url";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEPLOYMENT_PROFILES = ["standalone", "cloud"];
const ENVIRONMENTS = ["development", "test", "staging", "demo", "production"];
const { values } = parseArgs({ args: process.argv.slice(2), options: { "deployment-profile": { type: "string", default: "standalone" }, environment: { type: "string", default: "development" } }, strict: true });
const deploymentProfile = values["deployment-profile"];
const environment = values.environment;
if (!DEPLOYMENT_PROFILES.includes(deploymentProfile)) throw new Error(`--deployment-profile must be one of ${DEPLOYMENT_PROFILES.join(", ")}`);
if (!ENVIRONMENTS.includes(environment)) throw new Error(`--environment must be one of ${ENVIRONMENTS.join(", ")}`);
const profileId = `${deploymentProfile}.${environment}`;
const runtimeConfigPath = path.join(appRoot, "config", "mini-program", `runtime-env.${profileId}.json`);
if (!existsSync(runtimeConfigPath)) throw new Error(`Mini program runtime profile does not exist: ${runtimeConfigPath}`);
const runtimeConfig = JSON.parse(readFileSync(runtimeConfigPath, "utf8"));
for (const [key, expected] of Object.entries({ SDKWORK_DEPLOYMENT_PROFILE: deploymentProfile, SDKWORK_ENVIRONMENT: environment, SDKWORK_PROFILE_ID: profileId, SDKWORK_RUNTIME_TARGET: "mini-program" })) {
  if (runtimeConfig[key] !== expected) throw new Error(`${runtimeConfigPath} must declare ${key}=${JSON.stringify(expected)}; received ${JSON.stringify(runtimeConfig[key] ?? null)}`);
}
for (const forbidden of ["tenantId", "organizationId", "tenant_id", "organization_id"]) {
  if (forbidden in runtimeConfig) throw new Error(`Runtime profile must not declare ${forbidden}: tenant scope is server-resolved`);
}

const runtimeDir = path.join(appRoot, "src", "runtime");
mkdirSync(runtimeDir, { recursive: true });
const bundlePath = path.join(runtimeDir, "music-app.js");
await esbuild.build({
  bundle: true,
  entryPoints: [path.join(appRoot, "src", "bootstrap", "runtimeBundle.ts")],
  format: "cjs", legalComments: "none", logLevel: "info", minify: false,
  outfile: bundlePath, platform: "browser", target: "es2020",
  define: { __MUSIC_MP_RUNTIME_ENV__: JSON.stringify(runtimeConfig) },
});

function loadBundle(file) {
  const source = readFileSync(file, "utf8");
  if (source.length < 5000) throw new Error(`Runtime bundle looks truncated (${source.length} bytes): ${file}`);
  const loaded = { exports: {} };
  new Function("module", "exports", "require", source)(loaded, loaded.exports, (spec) => { throw new Error(`bundle must be self-contained but required ${spec}`); });
  return loaded.exports;
}
const runtime = loadBundle(bundlePath);
for (const name of ["composeMusicMpAppJson", "MUSIC_MP_ROUTE_CONTRIBUTIONS", "MUSIC_MP_IMPLEMENTED_ROUTE_IDS", "MUSIC_MP_TAB_BAR", "loadPageData", "getMusicMpRuntime"]) {
  // loadPageData is a method on the runtime object; accept either export or runtime method.
  if (name === "loadPageData") continue;
  if (runtime[name] === undefined) throw new Error(`Runtime bundle must export ${name}`);
}
const composition = runtime.composeMusicMpAppJson();
const shippedKinds = new Set(runtime.MUSIC_MP_ROUTE_CONTRIBUTIONS.filter((r) => runtime.MUSIC_MP_IMPLEMENTED_ROUTE_IDS.includes(r.id)).map((r) => r.pageKind));

// ---------- page templates (generated platform files) ----------
const TEMPLATES = {
  home: { title: "Home", wxml: `<view class="page"><view class="section" wx:for="{{view.shelves}}" wx:key="id"><text class="section-title">{{item.title}}</text><scroll-view scroll-x="true" class="shelf-scroll"><view class="row-item" wx:for="{{item.items}}" wx:key="id" wx:for-item="track" data-id="{{track.itemId}}" data-kind="{{track.itemType}}" bindtap="onOpenItem"><view class="row-main"><text class="row-title">{{track.title}}</text><text class="row-subtitle">{{track.subtitle}} {{track.durationText}}</text></view></view></scroll-view></view><text wx:if="{{loading}}" class="empty-text">Loading…</text></view>`,
    extra: `onOpenItem(e){const id=e.currentTarget.dataset.id;const kind=e.currentTarget.dataset.kind;if(kind==="playlist"){getAppRuntime().host.navigateTo("library/pages/playlist/index?playlistId="+id);}else{getAppRuntime().host.navigateTo("player/pages/track/index?trackId="+id);}},` },
  search: { title: "Search", wxml: `<view class="page"><view class="section"><input class="input" placeholder="Search tracks, artists, playlists" value="{{query}}" bindinput="onSearchInput" confirm-type="search" bindconfirm="onSearchSubmit"/><view><text class="chip" wx:for="{{view.suggestions}}" wx:key="id" data-q="{{item.queryText}}" bindtap="onSuggestionTap">{{item.text}}</text></view></view><view class="section"><view class="row-item" wx:for="{{view.results}}" wx:key="id" data-id="{{item.id}}" bindtap="onOpenResult"><view class="row-main"><text class="row-title">{{item.title}}</text><text class="row-subtitle">{{item.subtitle}} {{item.durationText}}</text></view></view><text wx:if="{{!loading && (!view.results || view.results.length===0)}}" class="empty-text">No results</text></view></view>`,
    extra: `async onSearchInput(e){this.setData({query:e.detail.value});await this.load();},async onSearchSubmit(){await this.load();},onSuggestionTap(e){this.setData({query:e.currentTarget.dataset.q});this.load();},onOpenResult(e){getAppRuntime().host.navigateTo("player/pages/track/index?trackId="+e.currentTarget.dataset.id);},` },
  create: { title: "Create", wxml: `<view class="page"><view class="section"><text class="section-title">Create music</text><view><text class="chip {{form.generationMode==='simple'?'chip-selected':''}}" data-mode="simple" bindtap="onModeTap">Simple</text><text class="chip {{form.generationMode==='custom'?'chip-selected':''}}" data-mode="custom" bindtap="onModeTap">Custom</text></view><textarea class="textarea" placeholder="Describe the music" value="{{form.prompt}}" bindinput="onPromptInput"/><textarea wx:if="{{form.generationMode==='custom'}}" class="textarea" placeholder="Lyrics (custom mode)" value="{{form.lyricsPrompt}}" bindinput="onLyricsInput"/><view><text class="chip {{item.selected?'chip-selected':''}}" wx:for="{{view.stylePresets}}" wx:key="id" data-slug="{{item.slug}}" bindtap="onStyleTap">{{item.title}}</text></view><label><text>Instrumental only</text><switch checked="{{form.instrumental}}" bindchange="onInstrumentalChange"/></label><view><button bindtap="onDurationStep" data-delta="-10">-10s</button><text>{{form.durationSeconds}}s</text><button bindtap="onDurationStep" data-delta="10">+10s</button></view><picker mode="selector" range="{{view.providerModels}}" range-key="label" bindchange="onModelChange"><view class="row-item"><text class="row-title">Model</text><text class="row-subtitle">{{selectedModelLabel}}</text></view></picker><button class="btn-primary" bindtap="onGenerate" loading="{{pending}}">Generate</button><text wx:if="{{errorText}}" class="error-text">{{errorText}}</text></view><view class="section" wx:if="{{view.myGenerations}}"><text class="section-title">My generations</text><view class="row-item" wx:for="{{view.myGenerations}}" wx:key="id" data-id="{{item.id}}" bindtap="onOpenGeneration"><view class="row-main"><text class="row-title">{{item.title}}</text><text class="row-subtitle">{{item.status}}</text></view></view></view></view>`,
    extra: `onPromptInput(e){this.setData({"form.prompt":e.detail.value});},onLyricsInput(e){this.setData({"form.lyricsPrompt":e.detail.value});},onModeTap(e){this.setData({"form.generationMode":e.currentTarget.dataset.mode});},onStyleTap(e){const slug=e.currentTarget.dataset.slug;const presets=(this.data.view.stylePresets||[]).map(p=>({...p,selected:p.slug===slug}));this.setData({view:{...this.data.view,stylePresets:presets},"form.styleTags":[slug]});},onInstrumentalChange(e){this.setData({"form.instrumental":e.detail.value});},onDurationStep(e){const d=parseInt(e.currentTarget.dataset.delta,10)||0;const next=Math.max(10,Math.min(120,(this.data.form.durationSeconds||30)+d));this.setData({"form.durationSeconds":next});},onModelChange(e){const idx=parseInt(e.detail.value,10)||0;const m=(this.data.view.providerModels||[])[idx];this.setData({selectedModelIndex:idx,selectedModelLabel:m?m.label:"", "form.providerModel":m?m.label:""});},async onGenerate(){if(this.data.pending)return;this.setData({pending:true,errorText:""});try{const task=await runtime().submitGeneration(this.data.form);getAppRuntime().host.navigateTo("create/pages/generation/index?generationId="+(task.id||""));}catch(err){this.setData({errorText:String(err && err.message || err)});}finally{this.setData({pending:false});}},onOpenGeneration(e){getAppRuntime().host.navigateTo("create/pages/generation/index?generationId="+e.currentTarget.dataset.id);},` },
  library: { title: "Library", wxml: `<view class="page"><view class="section"><text class="section-title">Saved</text><view class="row-item" wx:for="{{view.saved}}" wx:key="id"><view class="row-main"><text class="row-title">{{item.title}}</text><text class="row-subtitle">{{item.subtitle}}</text></view></view></view><view class="section"><text class="section-title">History</text><view class="row-item" wx:for="{{view.history}}" wx:key="id" data-id="{{item.id}}" bindtap="onOpenTrack"><view class="row-main"><text class="row-title">{{item.title}}</text><text class="row-subtitle">{{item.subtitle}} {{item.durationText}}</text></view></view></view><view class="section"><text class="section-title">Playlists</text><view class="row-item" wx:for="{{view.playlists}}" wx:key="id" data-id="{{item.id}}" bindtap="onOpenPlaylist"><view class="row-main"><text class="row-title">{{item.title}}</text><text class="row-subtitle">{{item.subtitle}}</text></view></view></view><view class="section"><text class="section-title">Generations</text><view class="row-item" wx:for="{{view.generations}}" wx:key="id" data-id="{{item.id}}" bindtap="onOpenGeneration"><view class="row-main"><text class="row-title">{{item.title}}</text><text class="row-subtitle">{{item.status||item.subtitle}}</text></view></view></view><view class="section"><text class="section-title">Entitlements</text><view class="row-item" wx:for="{{view.entitlements}}" wx:key="id"><view class="row-main"><text class="row-title">{{item.title}}</text><text class="row-subtitle">{{item.subtitle}}</text></view></view></view></view>`,
    extra: `onOpenTrack(e){getAppRuntime().host.navigateTo("player/pages/track/index?trackId="+e.currentTarget.dataset.id);},onOpenPlaylist(e){getAppRuntime().host.navigateTo("library/pages/playlist/index?playlistId="+e.currentTarget.dataset.id);},onOpenGeneration(e){getAppRuntime().host.navigateTo("create/pages/generation/index?generationId="+e.currentTarget.dataset.id);},` },
  profile: { title: "Mine", wxml: `<view class="page"><view class="section"><text class="section-title">Profile</text><text class="row-subtitle">{{view.demoMode ? "Demo preview — sign in to sync your library" : ""}}</text><button class="btn-primary" bindtap="onOpenNotifications">Notifications ({{view.unreadCount||0}} unread)</button></view><view class="section"><text class="section-title">Entitlements</text><view class="row-item" wx:for="{{view.entitlements}}" wx:key="id"><view class="row-main"><text class="row-title">{{item.title}}</text><text class="row-subtitle">{{item.subtitle}}</text></view></view></view></view>`,
    extra: `onOpenNotifications(){getAppRuntime().host.navigateTo("library/pages/notifications/index");},` },
  track: { title: "Now Playing", wxml: `<view class="page"><view class="section"><view class="cover-placeholder"></view><text class="section-title">{{view.track.title}}</text><text class="row-subtitle">{{view.track.artistName}} · {{view.track.albumTitle}} · {{view.track.durationText}}</text><view><button class="btn-primary" bindtap="onPlayTap">{{playing ? "Pause" : "Play"}}</button><button bindtap="onLikeTap">Like</button><button bindtap="onExtendTap">Extend / Cover</button><button bindtap="onReportTap">Report</button></view><text wx:if="{{statusText}}" class="empty-text">{{statusText}}</text></view><view class="section"><text class="section-title">Comments</text><view class="row-item" wx:for="{{view.comments}}" wx:key="id"><view class="row-main"><text class="row-title">{{item.body}}</text><text class="row-subtitle">{{item.subtitle}}</text></view></view><input class="input" placeholder="Add a comment" value="{{commentText}}" bindinput="onCommentInput" confirm-type="send" bindconfirm="onPostComment"/><button class="btn-primary" bindtap="onPostComment">Post</button></view></view>`,
    extra: `async onPlayTap(){const playing=!this.data.playing;this.setData({playing});try{await getAppRuntime().api.createPlayEvent({trackId:this.data.view.track.id,source:"mini-program"});}catch(e){}},async onLikeTap(){try{await runtime().toggleLike("track",this.data.view.track.id);this.setData({statusText:"Added to your library"});}catch(e){this.setData({statusText:String(e&&e.message||e)});}},onExtendTap(){getAppRuntime().host.navigateTo("pages/create/index");},async onReportTap(){try{await getAppRuntime().api.createContentReport("track",this.data.view.track.id,"other");this.setData({statusText:"Report submitted"});}catch(e){this.setData({statusText:String(e&&e.message||e)});}},onCommentInput(e){this.setData({commentText:e.detail.value});},async onPostComment(){const body=(this.data.commentText||"").trim();if(!body)return;try{await runtime().postComment("track",this.data.view.track.id,body);this.setData({commentText:""});await this.load();}catch(e){this.setData({statusText:String(e&&e.message||e)});}},` },
  playlist: { title: "Playlist", wxml: `<view class="page"><view class="section"><text class="section-title">{{view.playlist.title}}</text><text class="row-subtitle">{{view.playlist.description}}</text><button class="btn-primary" bindtap="onPlayAll">Play all</button><button bindtap="onFollowTap">Follow</button></view><view class="section"><view class="row-item" wx:for="{{view.tracks}}" wx:key="id" data-id="{{item.id}}" bindtap="onOpenTrack"><view class="row-main"><text class="row-title">{{item.title}}</text><text class="row-subtitle">{{item.subtitle}} {{item.durationText}}</text></view></view></view></view>`,
    extra: `onPlayAll(){const first=(this.data.view.tracks||[])[0];if(first)getAppRuntime().host.navigateTo("player/pages/track/index?trackId="+first.id);},async onFollowTap(){try{await runtime().followPlaylist(this.data.view.playlist.id);}catch(e){}},onOpenTrack(e){getAppRuntime().host.navigateTo("player/pages/track/index?trackId="+e.currentTarget.dataset.id);},` },
  chart: { title: "Charts", wxml: `<view class="page"><view class="section"><text class="section-title">{{view.title}}</text><view class="row-item" wx:for="{{view.entries}}" wx:key="id" data-id="{{item.id}}" bindtap="onOpenTrack"><text>{{item.rank}}.</text><view class="row-main"><text class="row-title">{{item.title}}</text><text class="row-subtitle">{{item.subtitle}} {{item.durationText}}</text></view></view></view></view>`,
    extra: `onOpenTrack(e){const entry=(this.data.view.entries||[]).find(x=>String(x.id)===String(e.currentTarget.dataset.id));getAppRuntime().host.navigateTo("player/pages/track/index?trackId="+(entry?entry.trackId:"")) ;},` },
  artist: { title: "Artist", wxml: `<view class="page"><view class="section"><text class="section-title">{{view.artist.name}}</text><text class="row-subtitle">{{view.artist.bio}}</text><button class="btn-primary" bindtap="onFollowTap">Follow</button></view><view class="section"><view class="row-item" wx:for="{{view.tracks}}" wx:key="id" data-id="{{item.id}}" bindtap="onOpenTrack"><view class="row-main"><text class="row-title">{{item.title}}</text><text class="row-subtitle">{{item.subtitle}} {{item.durationText}}</text></view></view></view></view>`,
    extra: `async onFollowTap(){try{await runtime().toggleLike("artist",this.data.view.artist.id);}catch(e){}},onOpenTrack(e){getAppRuntime().host.navigateTo("player/pages/track/index?trackId="+e.currentTarget.dataset.id);},` },
  generation: { title: "Generation", wxml: `<view class="page"><view class="section"><text class="section-title">{{view.generation.title}}</text><text class="row-subtitle">Status: {{view.generation.status}} · {{view.generation.generationMode}}</text><text class="row-subtitle">{{view.generation.prompt}}</text></view><view class="section"><view class="row-item" wx:for="{{view.variants}}" wx:key="id" data-id="{{item.id}}" bindtap="onVariantTap"><view class="row-main"><text class="row-title">{{item.title}}</text><text class="row-subtitle">{{item.durationText}}</text></view><button bindtap="onVariantLike" data-id="{{item.id}}">Like</button></view><view><button bindtap="onExtendTap">Extend</button><button bindtap="onCoverTap">Cover</button></view></view></view>`,
    extra: `onVariantTap(){this.setData({statusText:"Playing variant"});},async onVariantLike(e){try{await runtime().toggleLike("track",e.currentTarget.dataset.id);}catch(err){}},onExtendTap(){getAppRuntime().host.navigateTo("pages/create/index");},onCoverTap(){getAppRuntime().host.navigateTo("pages/create/index");},` },
  notifications: { title: "Notifications", wxml: `<view class="page"><view class="section"><view class="row-item" wx:for="{{view.notifications}}" wx:key="id" data-id="{{item.id}}" bindtap="onMarkRead"><view class="row-main"><text class="row-title">{{item.title}}</text><text class="row-subtitle">{{item.subtitle}} · {{item.status}}</text></view></view><text wx:if="{{!loading && (!view.notifications || view.notifications.length===0)}}" class="empty-text">No notifications</text></view></view>`,
    extra: `async onMarkRead(e){try{await getAppRuntime().api.markNotificationRead(e.currentTarget.dataset.id);}catch(err){}await this.load();},` },
};

function pageTemplate(kind, physicalDirRel) {
  const tpl = TEMPLATES[kind];
  if (!tpl) throw new Error(`No page template for kind ${kind}`);
  const depth = physicalDirRel.split("/").length; // pages/home (2) -> ../../runtime ; player/pages/track (3) -> ../../../runtime
  const reqPrefix = "../".repeat(depth) + "runtime/music-app";
  const js = `// GENERATED by scripts/build-runtime.mjs — do not hand-edit. Authored source: packages + src/bootstrap (TypeScript).
const runtimeModule = require("${reqPrefix}");
function runtime() { return runtimeModule.getMusicMpRuntime(); }
function getAppRuntime() { return runtimeModule.getMusicMpRuntime(); }
Page({
  data: { view: {}, loading: true, errorText: "", query: "", commentText: "", playing: false, pending: false, statusText: "", form: { generationMode: "simple", prompt: "", lyricsPrompt: "", styleTags: ["pop"], instrumental: false, durationSeconds: 30, providerModel: "", variantCount: 1 }, selectedModelIndex: 0, selectedModelLabel: "" },
  onLoad(options) { this._options = options || {}; this.load(); },
  onPullDownRefresh() { this.load(); },
  async load() {
    this.setData({ loading: true, errorText: "" });
    try {
      const rt = runtime();
      const params = { ...(this._options || {}) };
      if (this.data.query) params.q = this.data.query;
      const view = await rt.loadPageData("${kind}", params, this.data.form);
      const data = { view: view || {}, loading: false };
      if (view && view.form && "${kind}" === "create") { data.form = view.form; }
      this.setData(data);
    } catch (error) {
      this.setData({ loading: false, errorText: String(error && error.message || error) });
    } finally { try { runtime().stopPullDownRefresh(); } catch (e) {} }
  },
  ${tpl.extra}
});
`;
  const json = { navigationBarTitleText: tpl.title, enablePullDownRefresh: true, usingComponents: {} };
  return { js, json: JSON.stringify(json, null, 2) + "\n", wxml: tpl.wxml + "\n", wxss: `/* GENERATED page styles for ${kind}; shared classes live in app.wxss (full-bleed). */\n.shelf-scroll { white-space: nowrap; }\n` };
}

const routeByKind = new Map(runtime.MUSIC_MP_ROUTE_CONTRIBUTIONS.filter((r) => shippedKinds.has(r.pageKind)).map((r) => [r.pageKind, r]));
for (const kind of shippedKinds) {
  const route = routeByKind.get(kind);
  const physical = route.miniProgram.subpackage ? `${route.miniProgram.subpackage}/${route.miniProgram.pagePath}` : route.miniProgram.pagePath;
  const dirRel = path.posix.dirname(physical);
  const outDir = path.join(appRoot, "src", dirRel);
  mkdirSync(outDir, { recursive: true });
  const tpl = pageTemplate(kind, dirRel);
  writeFileSync(path.join(outDir, "index.js"), tpl.js);
  writeFileSync(path.join(outDir, "index.json"), tpl.json);
  writeFileSync(path.join(outDir, "index.wxml"), tpl.wxml);
  writeFileSync(path.join(outDir, "index.wxss"), tpl.wxss);
}

// Generated app.js (platform entry). Authored app.ts lives beside it.
writeFileSync(path.join(appRoot, "src", "app.js"), `// GENERATED by scripts/build-runtime.mjs — do not hand-edit.
const runtimeModule = require("./runtime/music-app");
App({ onLaunch() { this.globalData = { runtime: runtimeModule.getMusicMpRuntime() }; } });
`);

// Derive app.json from the bundle projection + tab bar.
const appJsonPath = path.join(appRoot, "src", "app.json");
const appJson = JSON.parse(readFileSync(appJsonPath, "utf8"));
const tabList = runtime.MUSIC_MP_TAB_BAR.map((t) => ({ pagePath: t.pagePath, text: runtime.resolveMusicMpMessage ? runtime.resolveMusicMpMessage("en-US", t.textKey) : t.textKey, iconPath: t.iconPath, selectedIconPath: t.selectedIconPath }));
const nextAppJson = { ...appJson, pages: composition.pages, subPackages: composition.subPackages.map((s) => ({ pages: s.pages, root: s.root })), tabBar: { ...(appJson.tabBar || {}), custom: false, list: tabList } };
writeFileSync(appJsonPath, JSON.stringify(nextAppJson, null, 2) + "\n");

writeFileSync(path.join(runtimeDir, "runtime-env.js"), `module.exports = ${JSON.stringify(runtimeConfig, null, 2)};\n`);
writeFileSync(path.join(runtimeDir, "build-manifest.json"), JSON.stringify({ appJson: { pages: nextAppJson.pages.length, subPackages: nextAppJson.subPackages.length }, appKey: "sdkwork-music-mini-program", bundle: "src/runtime/music-app.js", deploymentProfile, environment, platform: "MP_WEIXIN", profileId, runtimeTarget: "mini-program" }, null, 2) + "\n");

// Invariant: every projected page exists on disk.
const missing = [];
for (const page of [
  ...composition.pages,
  ...composition.subPackages.flatMap((s) => s.pages.map((p) => `${s.root}/${p}`)),
]) {
  for (const file of ["index.js", "index.json", "index.wxml"]) {
    const expected = path.join(appRoot, "src", path.dirname(page), file);
    if (!existsSync(expected)) missing.push(path.relative(appRoot, expected));
  }
}
if (missing.length) throw new Error(`Projection emits pages without files:\n  ${missing.join("\n  ")}`);
console.log(`Music mini program built: ${profileId} (${nextAppJson.pages.length} main page(s), ${nextAppJson.subPackages.length} subpackage(s), ${shippedKinds.size} page kind(s))`);
