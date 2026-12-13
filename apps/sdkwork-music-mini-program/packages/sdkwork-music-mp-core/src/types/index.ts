/** Local DTO mirrors of the Music app-api OpenAPI schemas.
 * Field names follow `sdks/sdkwork-music-app-sdk/openapi/sdkwork-music-app-api.openapi.json`.
 * int64 values cross the wire as decimal strings and stay strings here.
 * The generated browser SDK (@sdkwork/music-app-sdk) is fetch-based and cannot be bundled
 * cleanly for the wx runtime; mp-core therefore defines MusicApiPort (see services) whose
 * shape mirrors the SDK surface, and mp-host implements it over WeChat-request. */
export interface PageInfo { mode?: string; page?: number; pageSize?: number; totalItems?: string; totalPages?: number; nextCursor?: string; hasMore?: boolean; }
export interface SdkWorkApiResponse<T> { code: number; data: T; traceId: string; }
export interface MusicMediaResource { id?: string; kind?: string; uri?: string; url?: string; publicUrl?: string; mimeType?: string; durationSeconds?: number; }
export interface MusicTrack { id: string; artistId?: string; artistName?: string; albumId?: string; albumTitle?: string; slug?: string; title: string; durationSeconds?: number; status?: string; tags?: string[]; audio?: MusicMediaResource; publishedAt?: string; updatedAt?: string; }
export interface MusicArtist { id: string; slug?: string; name: string; bio?: string; avatar?: MusicMediaResource; }
export interface MusicAlbum { id: string; artistId?: string; slug?: string; title: string; cover?: MusicMediaResource; releaseDate?: string; }
export interface MusicPlaylist { id: string; slug?: string; title: string; description?: string; cover?: MusicMediaResource; trackIds?: string[]; updatedAt?: string; }
export interface MusicRecommendationItem { id: string; itemType: string; itemId: string; position?: number; reasonCode?: string; track?: MusicTrack; playlist?: MusicPlaylist; }
export interface MusicHomeShelf { id: string; slug?: string; title: string; shelfType?: string; items?: MusicRecommendationItem[]; }
export interface MusicSearchResult { resourceType: string; resourceId: string; title: string; subtitle?: string; track?: MusicTrack; artist?: MusicArtist; album?: MusicAlbum; playlist?: MusicPlaylist; }
export interface MusicSearchSuggestion { id: string; suggestionType?: string; displayText: string; queryText: string; weight?: number; }
export interface MusicChart { id: string; slug?: string; title: string; chartType?: string; status?: string; periodStart?: string; periodEnd?: string; }
export interface MusicChartEntry { id: string; chartId?: string; trackId?: string; track?: MusicTrack; rank?: number; previousRank?: number; score?: string; }
export interface MusicComment { id: string; userId?: string; resourceType?: string; resourceId?: string; parentCommentId?: string; body: string; likeCount?: number; replyCount?: number; createdAt?: string; }
export interface MusicUserLibraryItem { id: string; userId?: string; itemType: string; itemId: string; source?: string; updatedAt?: string; }
export interface MusicListeningHistoryItem { trackId: string; trackTitle?: string; playCount?: number; lastPlayedAt?: string; track?: MusicTrack; }
export interface MusicDownloadEntitlement { id: string; trackId?: string; audioAssetId?: string; quality?: string; status?: string; expiresAt?: string; track?: MusicTrack; }
export interface MusicPlaybackSession { id: string; deviceId?: string; currentTrackId?: string; queue?: string[]; positionMs?: string; playbackState?: string; updatedAt?: string; }
export interface MusicAiStylePreset { id: string; slug?: string; title: string; styleTags?: string[]; promptHint?: string; status?: string; }
export interface MusicAiGenerationProviderModel { id: string; providerId?: string; providerCode?: string; modelName?: string; displayName?: string; minDurationSeconds?: number; maxDurationSeconds?: number; status?: string; }
export interface MusicAiGenerationVariant { id: string; taskId?: string; title?: string; durationSeconds?: number; moderationStatus?: string; audio?: MusicMediaResource; }
export interface MusicAiGenerationTask { id: string; prompt?: string; lyricsPrompt?: string; styleTags?: string[]; generationMode?: string; providerCode?: string; providerModel?: string; status?: string; requestedDurationSeconds?: number; variantCount?: number; variants?: MusicAiGenerationVariant[]; createdAt?: string; }
export interface MusicAiGenerationNotification { id: string; taskId?: string; notificationType?: string; title: string; body?: string; status?: string; readAt?: string; createdAt?: string; }
export interface CreateGenerationInput { prompt: string; lyricsPrompt?: string; styleTags?: string[]; generationMode: string; providerModel?: string; requestedDurationSeconds?: number; variantCount?: number; instrumental?: boolean; }
export interface CreateCommentInput { resourceType: string; resourceId: string; parentCommentId?: string; body: string; }
export interface MusicMpRuntimeEnv { SDKWORK_ACCESS_TOKEN: string; SDKWORK_API_BASE_URL: string; SDKWORK_APP_API_BASE_URL: string; SDKWORK_APP_ID: string; SDKWORK_DEPLOYMENT_PROFILE: string; SDKWORK_ENVIRONMENT: string; SDKWORK_PROFILE_ID: string; SDKWORK_RUNTIME_TARGET: string; }
