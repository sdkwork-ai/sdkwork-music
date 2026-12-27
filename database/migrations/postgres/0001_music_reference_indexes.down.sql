-- sdkwork:migration
-- id: 0001_music_reference_indexes
-- engine: postgres
-- module: music
-- purpose: Revert the reference/tenant supporting indexes.
-- reversible: true
-- rollback: down-migration
-- transactional: false
-- lock: share-update-exclusive (DROP INDEX CONCURRENTLY does not block reads/writes)
-- lock_timeout: 5s
-- statement_timeout: 60min

SET lock_timeout = '5s';
SET statement_timeout = '60min';

DROP INDEX CONCURRENTLY IF EXISTS idx_music_album_artist_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_track_artist_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_track_album_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_track_audio_asset_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_lyric_track_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_lyric_line_tenant_scope;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_playlist_track_track_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_playlist_follow_playlist_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_playlist_collaborator_playlist_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_comment_parent_comment_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_chart_entry_track_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_chart_entry_tenant_scope;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_recommendation_item_tenant_scope;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_listening_history_track_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_download_entitlement_track_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_download_entitlement_audio_asset_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_playback_session_current_track_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_ai_generation_provider_model_provider_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_ai_generation_task_project_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_ai_generation_task_rights_policy_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_ai_generation_provider_attempt_task_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_ai_generation_provider_attempt_provider_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_ai_generation_provider_event_task_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_ai_generation_provider_event_attempt_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_ai_generation_variant_audio_asset_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_ai_generation_variant_tenant_scope;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_ai_generation_credit_ledger_task_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_ai_generation_notification_task_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_release_track_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_release_rights_policy_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_music_play_event_track_id;
