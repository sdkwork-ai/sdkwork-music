-- sdkwork:migration
-- id: 0001_music_reference_indexes
-- engine: postgres
-- module: music
-- purpose: Add leading supporting indexes for reference/foreign-key columns
--   and tenant-leading indexes for tenant-scoped tables without one
--   (DATABASE_SPEC.md sections 10.1 and 10.2, DB180).
-- reversible: true
-- rollback: down-migration
-- transactional: false
-- lock: share-update-exclusive (concurrent builds; does not block reads/writes)
-- lock_timeout: 5s
-- statement_timeout: 60min
--
-- Run each statement outside a transaction (CREATE INDEX CONCURRENTLY is
-- rejected inside one). An interrupted build may leave an invalid index; drop
-- that exact invalid index and rerun.

SET lock_timeout = '5s';
SET statement_timeout = '60min';

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_album_artist_id
    ON music_album (artist_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_track_artist_id
    ON music_track (artist_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_track_album_id
    ON music_track (album_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_track_audio_asset_id
    ON music_track (audio_asset_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_lyric_track_id
    ON music_lyric (track_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_lyric_line_tenant_scope
    ON music_lyric_line (tenant_id, id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_playlist_track_track_id
    ON music_playlist_track (track_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_playlist_follow_playlist_id
    ON music_playlist_follow (playlist_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_playlist_collaborator_playlist_id
    ON music_playlist_collaborator (playlist_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_comment_parent_comment_id
    ON music_comment (parent_comment_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_chart_entry_track_id
    ON music_chart_entry (track_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_chart_entry_tenant_scope
    ON music_chart_entry (tenant_id, id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_recommendation_item_tenant_scope
    ON music_recommendation_item (tenant_id, id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_listening_history_track_id
    ON music_listening_history (track_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_download_entitlement_track_id
    ON music_download_entitlement (track_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_download_entitlement_audio_asset_id
    ON music_download_entitlement (audio_asset_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_playback_session_current_track_id
    ON music_playback_session (current_track_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_ai_generation_provider_model_provider_id
    ON music_ai_generation_provider_model (provider_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_ai_generation_task_project_id
    ON music_ai_generation_task (project_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_ai_generation_task_rights_policy_id
    ON music_ai_generation_task (rights_policy_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_ai_generation_provider_attempt_task_id
    ON music_ai_generation_provider_attempt (task_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_ai_generation_provider_attempt_provider_id
    ON music_ai_generation_provider_attempt (provider_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_ai_generation_provider_event_task_id
    ON music_ai_generation_provider_event (task_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_ai_generation_provider_event_attempt_id
    ON music_ai_generation_provider_event (attempt_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_ai_generation_variant_audio_asset_id
    ON music_ai_generation_variant (audio_asset_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_ai_generation_variant_tenant_scope
    ON music_ai_generation_variant (tenant_id, id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_ai_generation_credit_ledger_task_id
    ON music_ai_generation_credit_ledger (task_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_ai_generation_notification_task_id
    ON music_ai_generation_notification (task_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_release_track_id
    ON music_release (track_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_release_rights_policy_id
    ON music_release (rights_policy_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_music_play_event_track_id
    ON music_play_event (track_id);
