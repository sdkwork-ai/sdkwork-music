/**
 * Music domain types are owned by the generated app SDK contract.
 * This module only re-exports them so app code has a single local import
 * surface without drifting from the wire contract.
 */
export type {
  MusicHomeShelf,
  MusicRecommendationItem,
  MusicTrack,
  MusicTrackStatus,
  MusicPlaylist,
  MusicMediaResource,
  MusicArtist,
  MusicAlbum,
  MusicChart,
  MusicChartEntry,
  MusicComment,
  MusicCommentCommand,
  MusicContentReport,
  MusicContentReportCommand,
  MusicSearchResult,
  MusicSearchSuggestion,
  MusicUserLibraryItem,
  MusicLibraryItemCommand,
  MusicPlaylistTrackCommand,
  MusicPlaylistFollowCommand,
  MusicListeningHistoryItem,
  MusicDownloadEntitlement,
  MusicPlaybackSession,
  MusicPlaybackSessionCommand,
  MusicPlayEventCommand,
  MusicRecommendationFeedback,
  MusicRecommendationFeedbackCommand,
  MusicAiStylePreset,
  MusicAiPromptTemplate,
  MusicAiGenerationProvider,
  MusicAiGenerationProviderModel,
  MusicAiGenerationProviderEvent,
  MusicAiGenerationNotification,
  MusicAiGenerationNotificationCommand,
  MusicAiGenerationTask,
  MusicAiGenerationTaskCommand,
  MusicAiGenerationTaskStatus,
  MusicAiGenerationVariant,
  PageInfo,
} from '@sdkwork/music-app-sdk';

/** Playable URL for a media resource: uri, then url, then publicUrl. */
export function mediaUrl(
  media: import('@sdkwork/music-app-sdk').MusicMediaResource | undefined | null,
): string | undefined {
  if (!media) return undefined;
  return media.uri ?? media.url ?? media.publicUrl;
}

export function trackAudioUrl(
  track: import('@sdkwork/music-app-sdk').MusicTrack | undefined | null,
): string | undefined {
  return mediaUrl(track?.audio);
}
