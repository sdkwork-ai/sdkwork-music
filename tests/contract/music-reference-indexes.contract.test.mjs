#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const baseline = readFileSync(path.join(ROOT, 'database/ddl/baseline/postgres/0001_music_baseline.sql'), 'utf8');
const up = readFileSync(path.join(ROOT, 'database/migrations/postgres/0001_music_reference_indexes.up.sql'), 'utf8');
const down = readFileSync(path.join(ROOT, 'database/migrations/postgres/0001_music_reference_indexes.down.sql'), 'utf8');
const expected = ["idx_music_album_artist_id","idx_music_track_artist_id","idx_music_track_album_id","idx_music_track_audio_asset_id","idx_music_lyric_track_id","idx_music_lyric_line_tenant_scope","idx_music_playlist_track_track_id","idx_music_playlist_follow_playlist_id","idx_music_playlist_collaborator_playlist_id","idx_music_comment_parent_comment_id","idx_music_chart_entry_track_id","idx_music_chart_entry_tenant_scope","idx_music_recommendation_item_tenant_scope","idx_music_listening_history_track_id","idx_music_download_entitlement_track_id","idx_music_download_entitlement_audio_asset_id","idx_music_playback_session_current_track_id","idx_music_ai_generation_provider_model_provider_id","idx_music_ai_generation_task_project_id","idx_music_ai_generation_task_rights_policy_id","idx_music_ai_generation_provider_attempt_task_id","idx_music_ai_generation_provider_attempt_provider_id","idx_music_ai_generation_provider_event_task_id","idx_music_ai_generation_provider_event_attempt_id","idx_music_ai_generation_variant_audio_asset_id","idx_music_ai_generation_variant_tenant_scope","idx_music_ai_generation_credit_ledger_task_id","idx_music_ai_generation_notification_task_id","idx_music_release_track_id","idx_music_release_rights_policy_id","idx_music_play_event_track_id"];
for (const name of expected) {
  assert.ok(name.length <= 63, `index name too long: ${name}`);
  assert.ok(baseline.includes(`CREATE INDEX IF NOT EXISTS ${name}`), `baseline missing ${name}`);
  assert.ok(up.includes(`CREATE INDEX CONCURRENTLY IF NOT EXISTS ${name}`), `up missing ${name}`);
  assert.ok(down.includes(`DROP INDEX CONCURRENTLY IF EXISTS ${name}`), `down missing ${name}`);
}
process.stdout.write('music-reference-indexes.contract.test.mjs passed (' + expected.length + ' indexes)\n');
