// Tolerant DTOs for the SDKWork Music app API.
//
// Wire notes (backend authority:
// sdks/sdkwork-music-app-sdk/openapi/sdkwork-music-app-api.openapi.json):
// - Success envelope is {code, data:{items,pageInfo}|{item}|{accepted,...}, traceId}.
// - int64 ids cross JSON as decimal strings; Dart models therefore store ids
//   as [String] and also tolerate numeric ids via toString().
// - Media resources use uri/url/publicUrl (there is no `driveUri` field).

String _str(Object? v, [String fallback = '']) =>
    v == null ? fallback : v.toString();

String? _strOrNull(Object? v) {
  if (v == null) return null;
  final s = v.toString();
  return s.isEmpty ? null : s;
}

int _int(Object? v, [int fallback = 0]) {
  if (v == null) return fallback;
  if (v is int) return v;
  if (v is num) return v.toInt();
  return int.tryParse(v.toString()) ?? fallback;
}

int? _intOrNull(Object? v) {
  if (v == null) return null;
  if (v is int) return v;
  if (v is num) return v.toInt();
  return int.tryParse(v.toString());
}

bool _bool(Object? v, [bool fallback = false]) {
  if (v is bool) return v;
  if (v is num) return v != 0;
  if (v is String) return v == 'true' || v == '1';
  return fallback;
}

List<String> _strList(Object? v) {
  if (v is List) return v.map((e) => e.toString()).toList();
  return const [];
}

Map<String, dynamic> _map(Object? v) {
  if (v is Map<String, dynamic>) return v;
  if (v is Map) return v.map((k, value) => MapEntry(k.toString(), value));
  return const {};
}

Map<String, dynamic>? _mapOrNull(Object? v) => (v is Map) ? _map(v) : null;

List<T> _listOf<T>(Object? v, T Function(Map<String, dynamic>) parse) {
  if (v is! List) return [];
  return v.whereType<Map>().map((e) => parse(_map(e))).toList(growable: false);
}

class MusicMediaChecksum {
  final String algorithm;
  final String value;
  const MusicMediaChecksum({this.algorithm = '', this.value = ''});
  factory MusicMediaChecksum.fromJson(Map<String, dynamic> json) =>
      MusicMediaChecksum(
        algorithm: _str(json['algorithm']),
        value: _str(json['value']),
      );
}

class MusicMediaAiProvenance {
  final String provenance;
  final String? provider;
  final String? model;
  final String? taskId;
  final String? moderationStatus;
  const MusicMediaAiProvenance({
    this.provenance = '',
    this.provider,
    this.model,
    this.taskId,
    this.moderationStatus,
  });
  factory MusicMediaAiProvenance.fromJson(Map<String, dynamic> json) =>
      MusicMediaAiProvenance(
        provenance: _str(json['provenance']),
        provider: _strOrNull(json['provider']),
        model: _strOrNull(json['model']),
        taskId: _strOrNull(json['taskId']),
        moderationStatus: _strOrNull(json['moderationStatus']),
      );
}

class MusicMediaResource {
  final String? id;
  final String kind;
  final String source;
  final String? uri;
  final String? url;
  final String? publicUrl;
  final String? mimeType;
  final String? sizeBytes;
  final int? durationSeconds;
  final MusicMediaChecksum? checksum;
  final MusicMediaAiProvenance? ai;
  final Map<String, dynamic> metadata;

  const MusicMediaResource({
    this.id,
    this.kind = '',
    this.source = '',
    this.uri,
    this.url,
    this.publicUrl,
    this.mimeType,
    this.sizeBytes,
    this.durationSeconds,
    this.checksum,
    this.ai,
    this.metadata = const {},
  });

  /// Best playable/displayable URL: publicUrl, then url, then uri.
  String? get bestUrl {
    for (final c in [publicUrl, url, uri]) {
      if (c != null && c.isNotEmpty) return c;
    }
    return null;
  }

  factory MusicMediaResource.fromJson(Map<String, dynamic> json) {
    return MusicMediaResource(
      id: _strOrNull(json['id']),
      kind: _str(json['kind']),
      source: _str(json['source']),
      uri: _strOrNull(json['uri']),
      url: _strOrNull(json['url']),
      publicUrl: _strOrNull(json['publicUrl']),
      mimeType: _strOrNull(json['mimeType']),
      sizeBytes: _strOrNull(json['sizeBytes']),
      durationSeconds: _intOrNull(json['durationSeconds']),
      checksum: _mapOrNull(json['checksum']) != null
          ? MusicMediaChecksum.fromJson(_map(json['checksum']))
          : null,
      ai: _mapOrNull(json['ai']) != null
          ? MusicMediaAiProvenance.fromJson(_map(json['ai']))
          : null,
      metadata: _map(json['metadata']),
    );
  }

  Map<String, dynamic> toJson() => {
        if (id != null) 'id': id,
        'kind': kind,
        'source': source,
        if (uri != null) 'uri': uri,
        if (url != null) 'url': url,
        if (publicUrl != null) 'publicUrl': publicUrl,
        if (mimeType != null) 'mimeType': mimeType,
        if (sizeBytes != null) 'sizeBytes': sizeBytes,
        if (durationSeconds != null) 'durationSeconds': durationSeconds,
      };
}

MusicMediaResource? _mediaOrNull(Object? v) =>
    _mapOrNull(v) != null ? MusicMediaResource.fromJson(_map(v)) : null;

class MusicTrack {
  final String id;
  final String tenantId;
  final String artistId;
  final String? artistName;
  final String? albumId;
  final String? albumTitle;
  final String? audioAssetId;
  final MusicMediaResource? audio;
  final String slug;
  final String title;
  final int durationSeconds;
  final String status;
  final List<String> tags;
  final String? publishedAt;
  final String? updatedAt;

  const MusicTrack({
    this.id = '',
    this.tenantId = '',
    this.artistId = '',
    this.artistName,
    this.albumId,
    this.albumTitle,
    this.audioAssetId,
    this.audio,
    this.slug = '',
    this.title = '',
    this.durationSeconds = 0,
    this.status = 'published',
    this.tags = const [],
    this.publishedAt,
    this.updatedAt,
  });

  factory MusicTrack.fromJson(Map<String, dynamic> json) => MusicTrack(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        artistId: _str(json['artistId']),
        artistName: _strOrNull(json['artistName']),
        albumId: _strOrNull(json['albumId']),
        albumTitle: _strOrNull(json['albumTitle']),
        audioAssetId: _strOrNull(json['audioAssetId']),
        audio: _mediaOrNull(json['audio']),
        slug: _str(json['slug']),
        title: _str(json['title']),
        durationSeconds: _int(json['durationSeconds']),
        status: _str(json['status'], 'published'),
        tags: _strList(json['tags']),
        publishedAt: _strOrNull(json['publishedAt']),
        updatedAt: _strOrNull(json['updatedAt']),
      );
}

class MusicArtist {
  final String id;
  final String tenantId;
  final String slug;
  final String name;
  final String? bio;
  final MusicMediaResource? avatar;
  final String? avatarMediaResourceId;

  const MusicArtist({
    this.id = '',
    this.tenantId = '',
    this.slug = '',
    this.name = '',
    this.bio,
    this.avatar,
    this.avatarMediaResourceId,
  });

  factory MusicArtist.fromJson(Map<String, dynamic> json) => MusicArtist(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        slug: _str(json['slug']),
        name: _str(json['name']),
        bio: _strOrNull(json['bio']),
        avatar: _mediaOrNull(json['avatar']),
        avatarMediaResourceId: _strOrNull(json['avatarMediaResourceId']),
      );
}

class MusicAlbum {
  final String id;
  final String tenantId;
  final String artistId;
  final String slug;
  final String title;
  final MusicMediaResource? cover;
  final String? coverMediaResourceId;
  final String? releaseDate;

  const MusicAlbum({
    this.id = '',
    this.tenantId = '',
    this.artistId = '',
    this.slug = '',
    this.title = '',
    this.cover,
    this.coverMediaResourceId,
    this.releaseDate,
  });

  factory MusicAlbum.fromJson(Map<String, dynamic> json) => MusicAlbum(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        artistId: _str(json['artistId']),
        slug: _str(json['slug']),
        title: _str(json['title']),
        cover: _mediaOrNull(json['cover']),
        coverMediaResourceId: _strOrNull(json['coverMediaResourceId']),
        releaseDate: _strOrNull(json['releaseDate']),
      );
}

class MusicPlaylist {
  final String id;
  final String tenantId;
  final String slug;
  final String title;
  final String? description;
  final MusicMediaResource? cover;
  final List<String> trackIds;
  final List<MusicTrack> tracks;
  final String? updatedAt;

  const MusicPlaylist({
    this.id = '',
    this.tenantId = '',
    this.slug = '',
    this.title = '',
    this.description,
    this.cover,
    this.trackIds = const [],
    this.tracks = const [],
    this.updatedAt,
  });

  factory MusicPlaylist.fromJson(Map<String, dynamic> json) => MusicPlaylist(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        slug: _str(json['slug']),
        title: _str(json['title']),
        description: _strOrNull(json['description']),
        cover: _mediaOrNull(json['cover']),
        trackIds: _strList(json['trackIds']),
        tracks: _listOf(json['tracks'], MusicTrack.fromJson),
        updatedAt: _strOrNull(json['updatedAt']),
      );
}

class MusicChart {
  final String id;
  final String tenantId;
  final String slug;
  final String title;
  final String chartType;
  final String status;
  final String? periodStart;
  final String? periodEnd;

  const MusicChart({
    this.id = '',
    this.tenantId = '',
    this.slug = '',
    this.title = '',
    this.chartType = '',
    this.status = '',
    this.periodStart,
    this.periodEnd,
  });

  factory MusicChart.fromJson(Map<String, dynamic> json) => MusicChart(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        slug: _str(json['slug']),
        title: _str(json['title']),
        chartType: _str(json['chartType']),
        status: _str(json['status']),
        periodStart: _strOrNull(json['periodStart']),
        periodEnd: _strOrNull(json['periodEnd']),
      );
}

class MusicChartEntry {
  final String id;
  final String tenantId;
  final String chartId;
  final String trackId;
  final MusicTrack? track;
  final int rank;
  final int? previousRank;
  final int score;

  const MusicChartEntry({
    this.id = '',
    this.tenantId = '',
    this.chartId = '',
    this.trackId = '',
    this.track,
    this.rank = 0,
    this.previousRank,
    this.score = 0,
  });

  factory MusicChartEntry.fromJson(Map<String, dynamic> json) =>
      MusicChartEntry(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        chartId: _str(json['chartId']),
        trackId: _str(json['trackId']),
        track: _mapOrNull(json['track']) != null
            ? MusicTrack.fromJson(_map(json['track']))
            : null,
        rank: _int(json['rank']),
        previousRank: _intOrNull(json['previousRank']),
        score: _int(json['score']),
      );
}

class MusicRecommendationItem {
  final String id;
  final String itemType;
  final String itemId;
  final int position;
  final String? reasonCode;
  final MusicTrack? track;
  final MusicPlaylist? playlist;
  final MusicArtist? artist;
  final MusicAlbum? album;

  const MusicRecommendationItem({
    this.id = '',
    this.itemType = '',
    this.itemId = '',
    this.position = 0,
    this.reasonCode,
    this.track,
    this.playlist,
    this.artist,
    this.album,
  });

  factory MusicRecommendationItem.fromJson(Map<String, dynamic> json) =>
      MusicRecommendationItem(
        id: _str(json['id']),
        itemType: _str(json['itemType']),
        itemId: _str(json['itemId']),
        position: _int(json['position']),
        reasonCode: _strOrNull(json['reasonCode']),
        track: _mapOrNull(json['track']) != null
            ? MusicTrack.fromJson(_map(json['track']))
            : null,
        playlist: _mapOrNull(json['playlist']) != null
            ? MusicPlaylist.fromJson(_map(json['playlist']))
            : null,
        artist: _mapOrNull(json['artist']) != null
            ? MusicArtist.fromJson(_map(json['artist']))
            : null,
        album: _mapOrNull(json['album']) != null
            ? MusicAlbum.fromJson(_map(json['album']))
            : null,
      );
}

class MusicHomeShelf {
  final String id;
  final String tenantId;
  final String slug;
  final String title;
  final String shelfType;
  final List<MusicRecommendationItem> items;

  const MusicHomeShelf({
    this.id = '',
    this.tenantId = '',
    this.slug = '',
    this.title = '',
    this.shelfType = '',
    this.items = const [],
  });

  factory MusicHomeShelf.fromJson(Map<String, dynamic> json) => MusicHomeShelf(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        slug: _str(json['slug']),
        title: _str(json['title']),
        shelfType: _str(json['shelfType']),
        items: _listOf(json['items'], MusicRecommendationItem.fromJson),
      );
}

class MusicSearchResult {
  final String resourceType;
  final String resourceId;
  final String title;
  final String? subtitle;
  final MusicTrack? track;
  final MusicArtist? artist;
  final MusicAlbum? album;
  final MusicPlaylist? playlist;

  const MusicSearchResult({
    this.resourceType = '',
    this.resourceId = '',
    this.title = '',
    this.subtitle,
    this.track,
    this.artist,
    this.album,
    this.playlist,
  });

  factory MusicSearchResult.fromJson(Map<String, dynamic> json) =>
      MusicSearchResult(
        resourceType: _str(json['resourceType']),
        resourceId: _str(json['resourceId']),
        title: _str(json['title']),
        subtitle: _strOrNull(json['subtitle']),
        track: _mapOrNull(json['track']) != null
            ? MusicTrack.fromJson(_map(json['track']))
            : null,
        artist: _mapOrNull(json['artist']) != null
            ? MusicArtist.fromJson(_map(json['artist']))
            : null,
        album: _mapOrNull(json['album']) != null
            ? MusicAlbum.fromJson(_map(json['album']))
            : null,
        playlist: _mapOrNull(json['playlist']) != null
            ? MusicPlaylist.fromJson(_map(json['playlist']))
            : null,
      );
}

class MusicSearchSuggestion {
  final String id;
  final String tenantId;
  final String suggestionType;
  final String displayText;
  final String queryText;
  final int weight;

  const MusicSearchSuggestion({
    this.id = '',
    this.tenantId = '',
    this.suggestionType = '',
    this.displayText = '',
    this.queryText = '',
    this.weight = 0,
  });

  factory MusicSearchSuggestion.fromJson(Map<String, dynamic> json) =>
      MusicSearchSuggestion(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        suggestionType: _str(json['suggestionType']),
        displayText: _str(json['displayText']),
        queryText: _str(json['queryText']),
        weight: _int(json['weight']),
      );
}

class MusicUserLibraryItem {
  final String id;
  final String tenantId;
  final String userId;
  final String itemType;
  final String itemId;
  final String source;
  final String? updatedAt;

  const MusicUserLibraryItem({
    this.id = '',
    this.tenantId = '',
    this.userId = '',
    this.itemType = '',
    this.itemId = '',
    this.source = '',
    this.updatedAt,
  });

  factory MusicUserLibraryItem.fromJson(Map<String, dynamic> json) =>
      MusicUserLibraryItem(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        userId: _str(json['userId']),
        itemType: _str(json['itemType']),
        itemId: _str(json['itemId']),
        source: _str(json['source']),
        updatedAt: _strOrNull(json['updatedAt']),
      );
}

class MusicListeningHistoryItem {
  final String trackId;
  final String trackTitle;
  final int playCount;
  final String lastPlayedAt;
  final MusicTrack? track;

  const MusicListeningHistoryItem({
    this.trackId = '',
    this.trackTitle = '',
    this.playCount = 0,
    this.lastPlayedAt = '',
    this.track,
  });

  factory MusicListeningHistoryItem.fromJson(Map<String, dynamic> json) =>
      MusicListeningHistoryItem(
        trackId: _str(json['trackId']),
        trackTitle: _str(json['trackTitle']),
        playCount: _int(json['playCount']),
        lastPlayedAt: _str(json['lastPlayedAt']),
        track: _mapOrNull(json['track']) != null
            ? MusicTrack.fromJson(_map(json['track']))
            : null,
      );
}

class MusicDownloadEntitlement {
  final String id;
  final String tenantId;
  final String userId;
  final String trackId;
  final String audioAssetId;
  final String quality;
  final String status;
  final String? expiresAt;
  final MusicTrack? track;

  const MusicDownloadEntitlement({
    this.id = '',
    this.tenantId = '',
    this.userId = '',
    this.trackId = '',
    this.audioAssetId = '',
    this.quality = '',
    this.status = '',
    this.expiresAt,
    this.track,
  });

  factory MusicDownloadEntitlement.fromJson(Map<String, dynamic> json) =>
      MusicDownloadEntitlement(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        userId: _str(json['userId']),
        trackId: _str(json['trackId']),
        audioAssetId: _str(json['audioAssetId']),
        quality: _str(json['quality']),
        status: _str(json['status']),
        expiresAt: _strOrNull(json['expiresAt']),
        track: _mapOrNull(json['track']) != null
            ? MusicTrack.fromJson(_map(json['track']))
            : null,
      );
}

class MusicPlaybackSession {
  final String id;
  final String tenantId;
  final String userId;
  final String deviceId;
  final String? currentTrackId;
  final List<String> queue;
  final int positionMs;
  final String playbackState;
  final String? updatedAt;

  const MusicPlaybackSession({
    this.id = '',
    this.tenantId = '',
    this.userId = '',
    this.deviceId = '',
    this.currentTrackId,
    this.queue = const [],
    this.positionMs = 0,
    this.playbackState = '',
    this.updatedAt,
  });

  factory MusicPlaybackSession.fromJson(Map<String, dynamic> json) =>
      MusicPlaybackSession(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        userId: _str(json['userId']),
        deviceId: _str(json['deviceId']),
        currentTrackId: _strOrNull(json['currentTrackId']),
        queue: _strList(json['queue']),
        positionMs: _int(json['positionMs']),
        playbackState: _str(json['playbackState']),
        updatedAt: _strOrNull(json['updatedAt']),
      );
}

class MusicComment {
  final String id;
  final String tenantId;
  final String userId;
  final String resourceType;
  final String resourceId;
  final String? parentCommentId;
  final String body;
  final String moderationStatus;
  final int likeCount;
  final int replyCount;
  final String? createdAt;
  final String? updatedAt;

  const MusicComment({
    this.id = '',
    this.tenantId = '',
    this.userId = '',
    this.resourceType = '',
    this.resourceId = '',
    this.parentCommentId,
    this.body = '',
    this.moderationStatus = '',
    this.likeCount = 0,
    this.replyCount = 0,
    this.createdAt,
    this.updatedAt,
  });

  factory MusicComment.fromJson(Map<String, dynamic> json) => MusicComment(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        userId: _str(json['userId']),
        resourceType: _str(json['resourceType']),
        resourceId: _str(json['resourceId']),
        parentCommentId: _strOrNull(json['parentCommentId']),
        body: _str(json['body']),
        moderationStatus: _str(json['moderationStatus']),
        likeCount: _int(json['likeCount']),
        replyCount: _int(json['replyCount']),
        createdAt: _strOrNull(json['createdAt']),
        updatedAt: _strOrNull(json['updatedAt']),
      );
}

class MusicContentReport {
  final String id;
  final String tenantId;
  final String reporterUserId;
  final String resourceType;
  final String resourceId;
  final String reasonCode;
  final String? description;
  final String status;
  final String? createdAt;

  const MusicContentReport({
    this.id = '',
    this.tenantId = '',
    this.reporterUserId = '',
    this.resourceType = '',
    this.resourceId = '',
    this.reasonCode = '',
    this.description,
    this.status = '',
    this.createdAt,
  });

  factory MusicContentReport.fromJson(Map<String, dynamic> json) =>
      MusicContentReport(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        reporterUserId: _str(json['reporterUserId']),
        resourceType: _str(json['resourceType']),
        resourceId: _str(json['resourceId']),
        reasonCode: _str(json['reasonCode']),
        description: _strOrNull(json['description']),
        status: _str(json['status']),
        createdAt: _strOrNull(json['createdAt']),
      );
}

class MusicRecommendationFeedback {
  final String id;
  final String tenantId;
  final String userId;
  final String itemType;
  final String itemId;
  final String feedbackType;
  final String? reasonCode;
  final String? createdAt;

  const MusicRecommendationFeedback({
    this.id = '',
    this.tenantId = '',
    this.userId = '',
    this.itemType = '',
    this.itemId = '',
    this.feedbackType = '',
    this.reasonCode,
    this.createdAt,
  });

  factory MusicRecommendationFeedback.fromJson(Map<String, dynamic> json) =>
      MusicRecommendationFeedback(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        userId: _str(json['userId']),
        itemType: _str(json['itemType']),
        itemId: _str(json['itemId']),
        feedbackType: _str(json['feedbackType']),
        reasonCode: _strOrNull(json['reasonCode']),
        createdAt: _strOrNull(json['createdAt']),
      );
}

class MusicAiGenerationVariant {
  final String id;
  final String tenantId;
  final String taskId;
  final String? audioAssetId;
  final String title;
  final MusicMediaResource? audio;
  final int? durationSeconds;
  final String moderationStatus;

  const MusicAiGenerationVariant({
    this.id = '',
    this.tenantId = '',
    this.taskId = '',
    this.audioAssetId,
    this.title = '',
    this.audio,
    this.durationSeconds,
    this.moderationStatus = '',
  });

  factory MusicAiGenerationVariant.fromJson(Map<String, dynamic> json) =>
      MusicAiGenerationVariant(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        taskId: _str(json['taskId']),
        audioAssetId: _strOrNull(json['audioAssetId']),
        title: _str(json['title']),
        audio: _mediaOrNull(json['audio']),
        durationSeconds: _intOrNull(json['durationSeconds']),
        moderationStatus: _str(json['moderationStatus']),
      );
}

/// Flexible generation/provider event. Handles both the generation-events
/// list shape and provider-event fields (statusBefore/After etc.).
class MusicAiGenerationEvent {
  final String id;
  final String tenantId;
  final String taskId;
  final String eventType;
  final String source;
  final String providerCode;
  final String? providerStatus;
  final String? statusBefore;
  final String? statusAfter;
  final String? message;
  final String? createdAt;
  final Map<String, dynamic> raw;

  const MusicAiGenerationEvent({
    this.id = '',
    this.tenantId = '',
    this.taskId = '',
    this.eventType = '',
    this.source = '',
    this.providerCode = '',
    this.providerStatus,
    this.statusBefore,
    this.statusAfter,
    this.message,
    this.createdAt,
    this.raw = const {},
  });

  factory MusicAiGenerationEvent.fromJson(Map<String, dynamic> json) =>
      MusicAiGenerationEvent(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        taskId: _str(json['taskId'] ?? json['generationId']),
        eventType: _str(json['eventType'] ?? json['type'] ?? json['status']),
        source: _str(json['source']),
        providerCode: _str(json['providerCode']),
        providerStatus: _strOrNull(json['providerStatus']),
        statusBefore: _strOrNull(json['statusBefore']),
        statusAfter: _strOrNull(json['statusAfter']),
        message: _strOrNull(json['message'] ?? json['body'] ?? json['detail']),
        createdAt: _strOrNull(json['createdAt']),
        raw: json,
      );
}

class MusicAiGenerationTask {
  final String id;
  final String tenantId;
  final String? projectId;
  final String userId;
  final String prompt;
  final String? lyricsPrompt;
  final List<String> styleTags;
  final String generationMode;
  final String providerCode;
  final String providerModel;
  final String? providerInvocationMode;
  final String? providerTaskId;
  final String? externalTaskId;
  final String? providerStatus;
  final int? providerOutputCount;
  final String? modelProvider;
  final String? modelName;
  final MusicMediaResource? reference;
  final String? referenceDriveUri;
  final int? requestedDurationSeconds;
  final int? variantCount;
  final String status;
  final String moderationStatus;
  final String? rightsPolicyId;
  final List<MusicAiGenerationVariant> variants;
  final List<MusicAiGenerationEvent> events;
  final String? createdAt;
  final String? updatedAt;
  final String? completedAt;

  const MusicAiGenerationTask({
    this.id = '',
    this.tenantId = '',
    this.projectId,
    this.userId = '',
    this.prompt = '',
    this.lyricsPrompt,
    this.styleTags = const [],
    this.generationMode = '',
    this.providerCode = '',
    this.providerModel = '',
    this.providerInvocationMode,
    this.providerTaskId,
    this.externalTaskId,
    this.providerStatus,
    this.providerOutputCount,
    this.modelProvider,
    this.modelName,
    this.reference,
    this.referenceDriveUri,
    this.requestedDurationSeconds,
    this.variantCount,
    this.status = '',
    this.moderationStatus = '',
    this.rightsPolicyId,
    this.variants = const [],
    this.events = const [],
    this.createdAt,
    this.updatedAt,
    this.completedAt,
  });

  bool get isTerminal =>
      const {'succeeded', 'failed', 'cancelled', 'expired'}.contains(status);

  factory MusicAiGenerationTask.fromJson(Map<String, dynamic> json) =>
      MusicAiGenerationTask(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        projectId: _strOrNull(json['projectId']),
        userId: _str(json['userId']),
        prompt: _str(json['prompt']),
        lyricsPrompt: _strOrNull(json['lyricsPrompt']),
        styleTags: _strList(json['styleTags']),
        generationMode: _str(json['generationMode']),
        providerCode: _str(json['providerCode']),
        providerModel: _str(json['providerModel']),
        providerInvocationMode: _strOrNull(json['providerInvocationMode']),
        providerTaskId: _strOrNull(json['providerTaskId']),
        externalTaskId: _strOrNull(json['externalTaskId']),
        providerStatus: _strOrNull(json['providerStatus']),
        providerOutputCount: _intOrNull(json['providerOutputCount']),
        modelProvider: _strOrNull(json['modelProvider']),
        modelName: _strOrNull(json['modelName']),
        reference: _mediaOrNull(json['reference']),
        referenceDriveUri: _strOrNull(json['referenceDriveUri']),
        requestedDurationSeconds: _intOrNull(json['requestedDurationSeconds']),
        variantCount: _intOrNull(json['variantCount']),
        status: _str(json['status']),
        moderationStatus: _str(json['moderationStatus']),
        rightsPolicyId: _strOrNull(json['rightsPolicyId']),
        variants: _listOf(json['variants'], MusicAiGenerationVariant.fromJson),
        events: _listOf(json['events'], MusicAiGenerationEvent.fromJson),
        createdAt: _strOrNull(json['createdAt']),
        updatedAt: _strOrNull(json['updatedAt']),
        completedAt: _strOrNull(json['completedAt']),
      );

  MusicAiGenerationTask copyWith({
    String? status,
    List<MusicAiGenerationVariant>? variants,
    List<MusicAiGenerationEvent>? events,
  }) =>
      MusicAiGenerationTask(
        id: id,
        tenantId: tenantId,
        projectId: projectId,
        userId: userId,
        prompt: prompt,
        lyricsPrompt: lyricsPrompt,
        styleTags: styleTags,
        generationMode: generationMode,
        providerCode: providerCode,
        providerModel: providerModel,
        providerInvocationMode: providerInvocationMode,
        providerTaskId: providerTaskId,
        externalTaskId: externalTaskId,
        providerStatus: providerStatus,
        providerOutputCount: providerOutputCount,
        modelProvider: modelProvider,
        modelName: modelName,
        reference: reference,
        referenceDriveUri: referenceDriveUri,
        requestedDurationSeconds: requestedDurationSeconds,
        variantCount: variantCount,
        status: status ?? this.status,
        moderationStatus: moderationStatus,
        rightsPolicyId: rightsPolicyId,
        variants: variants ?? this.variants,
        events: events ?? this.events,
        createdAt: createdAt,
        updatedAt: updatedAt,
        completedAt: completedAt,
      );
}

class MusicAiStylePreset {
  final String id;
  final String tenantId;
  final String slug;
  final String title;
  final List<String> styleTags;
  final String? promptHint;
  final String status;

  const MusicAiStylePreset({
    this.id = '',
    this.tenantId = '',
    this.slug = '',
    this.title = '',
    this.styleTags = const [],
    this.promptHint,
    this.status = '',
  });

  factory MusicAiStylePreset.fromJson(Map<String, dynamic> json) =>
      MusicAiStylePreset(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        slug: _str(json['slug']),
        title: _str(json['title']),
        styleTags: _strList(json['styleTags']),
        promptHint: _strOrNull(json['promptHint']),
        status: _str(json['status']),
      );
}

class MusicAiPromptTemplate {
  final String id;
  final String tenantId;
  final String slug;
  final String title;
  final String templateText;
  final List<String> variables;
  final String status;

  const MusicAiPromptTemplate({
    this.id = '',
    this.tenantId = '',
    this.slug = '',
    this.title = '',
    this.templateText = '',
    this.variables = const [],
    this.status = '',
  });

  factory MusicAiPromptTemplate.fromJson(Map<String, dynamic> json) =>
      MusicAiPromptTemplate(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        slug: _str(json['slug']),
        title: _str(json['title']),
        templateText: _str(json['templateText']),
        variables: _strList(json['variables']),
        status: _str(json['status']),
      );
}

class MusicAiGenerationProvider {
  final String id;
  final String tenantId;
  final String providerCode;
  final String displayName;
  final String providerFamily;
  final String capability;
  final String? invocationMode;
  final String status;
  final bool supportsPolling;

  const MusicAiGenerationProvider({
    this.id = '',
    this.tenantId = '',
    this.providerCode = '',
    this.displayName = '',
    this.providerFamily = '',
    this.capability = '',
    this.invocationMode,
    this.status = '',
    this.supportsPolling = false,
  });

  factory MusicAiGenerationProvider.fromJson(Map<String, dynamic> json) =>
      MusicAiGenerationProvider(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        providerCode: _str(json['providerCode']),
        displayName: _str(json['displayName']),
        providerFamily: _str(json['providerFamily']),
        capability: _str(json['capability']),
        invocationMode: _strOrNull(json['invocationMode']),
        status: _str(json['status']),
        supportsPolling: _bool(json['supportsPolling']),
      );
}

class MusicAiGenerationProviderModel {
  final String id;
  final String tenantId;
  final String providerId;
  final String providerCode;
  final String modelName;
  final String displayName;
  final String capability;
  final int minDurationSeconds;
  final int maxDurationSeconds;
  final int maxVariantCount;
  final List<String> supportedFormats;
  final List<String> supportedStyleTags;
  final String pricingUnit;
  final String status;

  const MusicAiGenerationProviderModel({
    this.id = '',
    this.tenantId = '',
    this.providerId = '',
    this.providerCode = '',
    this.modelName = '',
    this.displayName = '',
    this.capability = '',
    this.minDurationSeconds = 0,
    this.maxDurationSeconds = 0,
    this.maxVariantCount = 0,
    this.supportedFormats = const [],
    this.supportedStyleTags = const [],
    this.pricingUnit = '',
    this.status = '',
  });

  factory MusicAiGenerationProviderModel.fromJson(Map<String, dynamic> json) =>
      MusicAiGenerationProviderModel(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        providerId: _str(json['providerId']),
        providerCode: _str(json['providerCode']),
        modelName: _str(json['modelName']),
        displayName: _str(json['displayName']),
        capability: _str(json['capability']),
        minDurationSeconds: _int(json['minDurationSeconds']),
        maxDurationSeconds: _int(json['maxDurationSeconds']),
        maxVariantCount: _int(json['maxVariantCount']),
        supportedFormats: _strList(json['supportedFormats']),
        supportedStyleTags: _strList(json['supportedStyleTags']),
        pricingUnit: _str(json['pricingUnit']),
        status: _str(json['status']),
      );
}

class MusicAiGenerationNotification {
  final String id;
  final String tenantId;
  final String userId;
  final String taskId;
  final String notificationType;
  final String? title;
  final String? body;
  final String status;
  final String? createdAt;
  final String? readAt;

  const MusicAiGenerationNotification({
    this.id = '',
    this.tenantId = '',
    this.userId = '',
    this.taskId = '',
    this.notificationType = '',
    this.title,
    this.body,
    this.status = '',
    this.createdAt,
    this.readAt,
  });

  factory MusicAiGenerationNotification.fromJson(Map<String, dynamic> json) =>
      MusicAiGenerationNotification(
        id: _str(json['id']),
        tenantId: _str(json['tenantId']),
        userId: _str(json['userId']),
        taskId: _str(json['taskId']),
        notificationType: _str(json['notificationType']),
        title: _strOrNull(json['title']),
        body: _strOrNull(json['body']),
        status: _str(json['status']),
        createdAt: _strOrNull(json['createdAt']),
        readAt: _strOrNull(json['readAt']),
      );

  MusicAiGenerationNotification copyWith({String? status}) =>
      MusicAiGenerationNotification(
        id: id,
        tenantId: tenantId,
        userId: userId,
        taskId: taskId,
        notificationType: notificationType,
        title: title,
        body: body,
        status: status ?? this.status,
        createdAt: createdAt,
        readAt: readAt,
      );
}

// Friendly aliases matching short names used in product copy.
typedef MusicGenerationTask = MusicAiGenerationTask;
typedef MusicGenerationVariant = MusicAiGenerationVariant;
typedef MusicGenerationEvent = MusicAiGenerationEvent;
typedef MusicStylePreset = MusicAiStylePreset;
typedef MusicPromptTemplate = MusicAiPromptTemplate;
typedef MusicGenerationProvider = MusicAiGenerationProvider;
typedef MusicGenerationProviderModel = MusicAiGenerationProviderModel;
typedef MusicGenerationNotification = MusicAiGenerationNotification;
