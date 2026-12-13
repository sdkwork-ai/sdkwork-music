/**
 * Build-contract test for the Music mini program.
 * Invariants: every page in app.json exists on disk (js/json/wxml);
 * manifest == projection from the committed bundle; tabBar icons present
 * (filled + outline); runtime-env artifact matches the committed profile;
 * bundle exposes page loaders and works against demo data without wx.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bundlePath = path.join(appRoot, 'src', 'runtime', 'music-app.js');

function loadBundle() {
  assert.ok(fs.existsSync(bundlePath), 'src/runtime/music-app.js is missing: run scripts/build-runtime.mjs');
  const source = fs.readFileSync(bundlePath, 'utf8');
  const loaded = { exports: {} };
  new Function('module', 'exports', 'require', source)(loaded, loaded.exports, (specifier) => {
    throw new Error(`bundle must be self-contained but required ${specifier}`);
  });
  return loaded.exports;
}
function readAppJson() {
  return JSON.parse(fs.readFileSync(path.join(appRoot, 'src', 'app.json'), 'utf8').replace(/^\uFEFF/u, ''));
}
function declaredPhysicalPages(appJson) {
  return [...appJson.pages, ...(appJson.subPackages ?? []).flatMap((s) => s.pages.map((p) => `${s.root}/${p}`))];
}

test('every page named by app.json exists on disk', () => {
  const missing = [];
  for (const page of declaredPhysicalPages(readAppJson())) {
    for (const ext of ['.js', '.json', '.wxml']) {
      const abs = path.join(appRoot, 'src', `${page}${ext}`);
      if (!fs.existsSync(abs)) missing.push(path.relative(appRoot, abs));
    }
  }
  assert.deepEqual(missing, [], `app.json names pages without files: ${missing.join(', ')}`);
});

test('the manifest matches the projection exactly', () => {
  const bundle = loadBundle();
  const appJson = readAppJson();
  const composition = bundle.composeMusicMpAppJson();
  assert.deepEqual(appJson.pages, composition.pages);
  assert.deepEqual(appJson.subPackages, composition.subPackages.map((s) => ({ pages: s.pages, root: s.root })));
});

test('every implemented route id is a real route of the registry', () => {
  const bundle = loadBundle();
  const registry = new Set(bundle.MUSIC_MP_ROUTE_CONTRIBUTIONS.map((r) => r.id));
  const unknown = bundle.MUSIC_MP_IMPLEMENTED_ROUTE_IDS.filter((id) => !registry.has(id));
  assert.deepEqual(unknown, []);
  for (const route of bundle.MUSIC_MP_ROUTE_CONTRIBUTIONS) {
    assert.match(route.id, /^app\.music\.[a-z-]+\.[a-z-]+$/);
  }
});

test('tab bar declares filled and outline icons for every tab', () => {
  const bundle = loadBundle();
  const appJson = readAppJson();
  assert.equal(appJson.tabBar.list.length, 5);
  for (const tab of appJson.tabBar.list) {
    assert.ok(tab.iconPath && tab.selectedIconPath, `tab ${tab.pagePath} missing icon pair`);
    assert.notEqual(tab.iconPath, tab.selectedIconPath);
    assert.ok(fs.existsSync(path.join(appRoot, 'src', tab.iconPath)), `missing ${tab.iconPath}`);
    assert.ok(fs.existsSync(path.join(appRoot, 'src', tab.selectedIconPath)), `missing ${tab.selectedIconPath}`);
    assert.ok(bundle.MUSIC_MP_TAB_BAR.some((t) => t.pagePath === tab.pagePath));
  }
});

test('the runtime exposes page loaders and demo data loads without wx', async () => {
  const bundle = loadBundle();
  for (const name of ['composeMusicMpAppJson', 'getMusicMpRuntime', 'loadHomePageData', 'loadSearchPageData', 'loadTrackPageData', 'resolveMusicMpMessage', 'submitGeneration']) {
    assert.ok(bundle[name] !== undefined, `runtime bundle must export ${name}`);
  }
  const runtime = bundle.getMusicMpRuntime();
  assert.equal(typeof runtime.loadPageData, 'function');
  const home = await runtime.loadPageData('home', {});
  assert.ok(Array.isArray(home.shelves) && home.shelves.length >= 1);
  const joined = JSON.stringify(home);
  assert.ok(joined.includes('Digital Dreams') && joined.includes('The SDK Workers'));
  assert.ok(joined.includes('Summer Vibes 2026'));
  const track = await bundle.loadTrackPageData('track-1');
  assert.equal(track.track.title, 'Digital Dreams');
});

test('the runtime-env artifact matches the committed profile', () => {
  const envPath = path.join(appRoot, 'src', 'runtime', 'runtime-env.js');
  assert.ok(fs.existsSync(envPath), 'src/runtime/runtime-env.js is missing: run scripts/build-runtime.mjs');
  const loaded = { exports: {} };
  new Function('module', 'exports', fs.readFileSync(envPath, 'utf8'))(loaded, loaded.exports);
  const profileId = loaded.exports.SDKWORK_PROFILE_ID;
  assert.ok(typeof profileId === 'string' && profileId.includes('.'));
  const profilePath = path.join(appRoot, 'config', 'mini-program', `runtime-env.${profileId}.json`);
  const profile = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
  for (const key of ['SDKWORK_ACCESS_TOKEN', 'SDKWORK_APP_API_BASE_URL', 'SDKWORK_PROFILE_ID', 'SDKWORK_RUNTIME_TARGET']) {
    assert.equal(loaded.exports[key], profile[key], `runtime-env.js drifted for ${key}`);
  }
  assert.equal(loaded.exports.SDKWORK_RUNTIME_TARGET, 'mini-program');
  assert.equal(loaded.exports.SDKWORK_ACCESS_TOKEN, '');
});

test('no tenant selector leaks into runtime config or authored TS', () => {
  const profile = JSON.parse(fs.readFileSync(path.join(appRoot, 'config', 'mini-program', 'runtime-env.standalone.development.json'), 'utf8'));
  for (const key of Object.keys(profile)) assert.ok(!/tenant|organization/iu.test(key), `profile declares ${key}`);
  const scan = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, entry.name);
      if (entry.isDirectory()) scan(abs);
      else if (abs.endsWith('.ts')) {
        const text = fs.readFileSync(abs, 'utf8');
        assert.ok(!/\btenantId\b|\borganizationId\b/.test(text), `${path.relative(appRoot, abs)} references a tenant selector`);
      }
    }
  };
  scan(path.join(appRoot, 'packages'));
  scan(path.join(appRoot, 'src', 'bootstrap'));
});
