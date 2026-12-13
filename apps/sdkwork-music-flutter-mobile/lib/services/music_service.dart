import 'dart:convert';
import 'dart:math';

import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:http/http.dart' as http;

import '../models/music.dart';
import 'demo_music_data.dart';

typedef MusicTokenProvider = Future<String?> Function();

class MusicApiException implements Exception {
  final int code;
  final String message;
  final String? traceId;
  const MusicApiException(this.code, this.message, {this.traceId});
  @override
  String toString() =>
      'MusicApiException(code: $code, message: $message, traceId: $traceId)';
}

/// Typed client for the SDKWork Music app API.
///
/// - Base URL is configurable at compile time:
///   `--dart-define=SDKWORK_MUSIC_API_BASE_URL=https://host` (default
///   `http://127.0.0.1:18080`); the `/app/v3/api` prefix is appended here.
/// - Auth: injectable token provider (default: empty string, so requests
///   are still dispatched and the server resolves scope or rejects them;
///   see [MusicService.withSecureStorageToken] for secure-storage backed
///   tokens). Sends `Authorization` and `Access-Token`. The server
///   resolves tenant/org from the credential —
///   this client NEVER sends tenantId/organizationId (API_SPEC §10).
/// - Envelope: `{code:0,data:{...},traceId}`; non-zero code or HTTP error
///   throws [MusicApiException]. External awaits time out after 15s.
/// - Demo fallback: any error on a read returns demo data (see
///   [DemoMusicData]) and sets [demoMode]; writes fall back to
///   demo-constructed objects / no-ops. UI shows a Demo badge when set.
class MusicService {
  MusicService({
    String? baseUrl,
    MusicTokenProvider? tokenProvider,
    http.Client? client,
  })  : baseUrl = (baseUrl ??
                const String.fromEnvironment(
                  'SDKWORK_MUSIC_API_BASE_URL',
                  defaultValue: 'http://127.0.0.1:18080',
                ))
            .replaceAll(RegExp(r'/+$/'), ''),
        _tokenProvider = tokenProvider ?? _defaultTokenProvider,
        _client = client ?? http.Client();

  static const String appApiPrefix = '/app/v3/api';
  final String baseUrl;
  final MusicTokenProvider _tokenProvider;
  final http.Client _client;

  bool demoMode = false;

  /// Default token provider: empty. Callers with a real session inject a
  /// provider (see [withSecureStorageToken]); a missing token must never
  /// block dispatch client-side.
  static Future<String?> _defaultTokenProvider() async => '';

  /// Token provider backed by flutter_secure_storage
  /// (`sdkwork_access_token`), bounded by a timeout.
  static Future<String?> secureStorageTokenProvider() async {
    try {
      return await const FlutterSecureStorage()
          .read(key: 'sdkwork_access_token')
          .timeout(const Duration(seconds: 2));
    } catch (_) {
      return '';
    }
  }

  factory MusicService.withSecureStorageToken({
    String? baseUrl,
    http.Client? client,
  }) =>
      MusicService(
        baseUrl: baseUrl,
        tokenProvider: secureStorageTokenProvider,
        client: client,
      );

  String _url(String path) => '$baseUrl$appApiPrefix$path';

  Future<Map<String, String>> _headers(
      {bool json = false, bool idempotent = false}) async {
    final token = (await _tokenProvider()) ?? '';
    final headers = <String, String>{
      'Authorization': token.isEmpty ? 'Bearer ' : 'Bearer $token',
      'Access-Token': token,
      if (json) 'Content-Type': 'application/json',
      'Accept': 'application/json',
      if (idempotent) 'Idempotency-Key': _idempotencyKey(),
    };
    return headers;
  }

  static String _idempotencyKey() {
    final rand = Random.secure();
    String hex(int n) =>
        rand.nextInt(1 << n).toRadixString(16).padLeft(n >> 2, '0');
    final ts = DateTime.now()
        .microsecondsSinceEpoch
        .toRadixString(16)
        .padLeft(12, '0');
    return '$ts-${hex(16)}-${hex(16)}-${hex(16)}';
  }

  // ---- envelope handling -------------------------------------------------

  Object? _unwrap(http.Response response) {
    if (response.statusCode == 204) return null;
    dynamic decoded;
    try {
      decoded = response.body.isEmpty ? null : json.decode(response.body);
    } catch (e) {
      throw MusicApiException(response.statusCode, 'Invalid JSON: $e');
    }
    if (decoded is Map<String, dynamic>) {
      final codeRaw = decoded['code'];
      final code = codeRaw is num ? codeRaw.toInt() : int.tryParse('$codeRaw');
      if (response.statusCode >= 400 || (code != null && code != 0)) {
        final message = (decoded['detail'] ??
                decoded['message'] ??
                decoded['title'] ??
                'Request failed (${response.statusCode})')
            .toString();
        throw MusicApiException(
          code ?? response.statusCode,
          message,
          traceId: decoded['traceId']?.toString(),
        );
      }
      if (decoded.containsKey('data')) return decoded['data'];
      return decoded;
    }
    if (response.statusCode >= 400) {
      throw MusicApiException(
          response.statusCode, 'Request failed (${response.statusCode})');
    }
    return decoded; // tolerate bare list/object
  }

  List<Map<String, dynamic>> _itemsOf(Object? data) {
    if (data is Map) {
      final items = data['items'];
      if (items is List) {
        return items
            .whereType<Map>()
            .map((e) => e.map((k, v) => MapEntry(k.toString(), v)))
            .toList();
      }
      final item = data['item'];
      if (item is Map) return [item.map((k, v) => MapEntry(k.toString(), v))];
      return [];
    }
    if (data is List) {
      return data
          .whereType<Map>()
          .map((e) => e.map((k, v) => MapEntry(k.toString(), v)))
          .toList();
    }
    return [];
  }

  Map<String, dynamic>? _itemOf(Object? data) {
    if (data is Map) {
      final item = data['item'];
      if (item is Map) return item.map((k, v) => MapEntry(k.toString(), v));
      // Command/resource payloads that are the object itself.
      return data.map((k, v) => MapEntry(k.toString(), v));
    }
    return null;
  }

  Map<String, String> _query(Map<String, Object?> params) => {
        for (final e in params.entries)
          if (e.value != null && '${e.value}'.isNotEmpty) e.key: '${e.value}',
      };

  Future<List<T>> _getList<T>(
    String path,
    Map<String, Object?> query,
    T Function(Map<String, dynamic>) parse,
    List<T> Function() demo,
  ) async {
    try {
      final uri = Uri.parse(_url(path)).replace(queryParameters: _query(query));
      final res = await _client
          .get(uri, headers: await _headers())
          .timeout(const Duration(seconds: 15));
      final items = _itemsOf(_unwrap(res));
      return items.map(parse).toList();
    } catch (_) {
      demoMode = true;
      return demo();
    }
  }

  Future<T?> _getItem<T>(
    String path,
    T Function(Map<String, dynamic>) parse,
    T? Function() demo,
  ) async {
    try {
      final res = await _client
          .get(Uri.parse(_url(path)), headers: await _headers())
          .timeout(const Duration(seconds: 15));
      final item = _itemOf(_unwrap(res));
      if (item == null) throw const FormatException('missing item');
      return parse(item);
    } catch (_) {
      demoMode = true;
      return demo();
    }
  }

  Future<T?> _send<T>(
    String method,
    String path,
    Map<String, dynamic>? body,
    T Function(Map<String, dynamic>) parse,
    T? Function() demo, {
    bool idempotent = false,
  }) async {
    try {
      final headers =
          await _headers(json: body != null, idempotent: idempotent);
      final uri = Uri.parse(_url(path));
      final encoded = body == null ? null : json.encode(body);
      final http.Response res;
      switch (method) {
        case 'POST':
          res = await _client
              .post(uri, headers: headers, body: encoded)
              .timeout(const Duration(seconds: 15));
          break;
        case 'PATCH':
          res = await _client
              .patch(uri, headers: headers, body: encoded)
              .timeout(const Duration(seconds: 15));
          break;
        case 'DELETE':
          res = await _client
              .delete(uri, headers: headers)
              .timeout(const Duration(seconds: 15));
          break;
        default:
          res = await _client
              .get(uri, headers: headers)
              .timeout(const Duration(seconds: 15));
      }
      final data = _unwrap(res);
      final item = _itemOf(data);
      if (item == null) return demo();
      // Command responses may only carry {accepted, resourceId, status}.
      if (item.containsKey('accepted') && !item.containsKey('id')) {
        return demo();
      }
      return parse(item);
    } catch (_) {
      demoMode = true;
      return demo();
    }
  }

  // ---- reads ---------------------------------------------------------------

  Future<List<MusicHomeShelf>> getHomeShelves(
          {String? cursor, int? pageSize, int? limit}) =>
      _getList(
        '/music/home/shelves',
        {'cursor': cursor, 'page_size': pageSize ?? limit},
        MusicHomeShelf.fromJson,
        () => DemoMusicData.shelves,
      );

  Future<List<MusicSearchResult>> search(String query,
          {String? type, int? pageSize}) =>
      _getList(
          '/music/search',
          {'q': query, 'type': type, 'page_size': pageSize},
          MusicSearchResult.fromJson,
          () => DemoMusicData.search(query, type: type));

  Future<List<MusicSearchSuggestion>> searchSuggestions(
          {String? type, String? q, int? pageSize}) =>
      _getList(
        '/music/search/suggestions',
        {'type': type, 'q': q, 'page_size': pageSize},
        MusicSearchSuggestion.fromJson,
        () => DemoMusicData.suggestions,
      );

  Future<List<MusicTrack>> listTracks(
          {String? artistId,
          String? albumId,
          String? q,
          String? status,
          int? pageSize}) =>
      _getList(
        '/music/tracks',
        {
          'artist_id': artistId,
          'album_id': albumId,
          'q': q,
          'status': status,
          'page_size': pageSize,
        },
        MusicTrack.fromJson,
        () => DemoMusicData.tracks
            .where((t) =>
                (artistId == null || t.artistId == artistId) &&
                (albumId == null || t.albumId == albumId))
            .toList(),
      );

  Future<List<MusicArtist>> listArtists({String? q, String? status}) =>
      _getList('/music/artists', {'q': q, 'status': status},
          MusicArtist.fromJson, () => DemoMusicData.artists);

  Future<List<MusicAlbum>> listAlbums(
          {String? artistId, String? q, String? status}) =>
      _getList(
        '/music/albums',
        {'artist_id': artistId, 'q': q, 'status': status},
        MusicAlbum.fromJson,
        () => DemoMusicData.albums
            .where((a) => artistId == null || a.artistId == artistId)
            .toList(),
      );

  Future<List<MusicPlaylist>> listPlaylists({String? q, String? status}) =>
      _getList('/music/playlists', {'q': q, 'status': status},
          MusicPlaylist.fromJson, () => DemoMusicData.playlists);

  Future<List<MusicChart>> listCharts({String? q, String? status}) => _getList(
      '/music/charts',
      {'q': q, 'status': status},
      MusicChart.fromJson,
      () => DemoMusicData.charts);

  Future<List<MusicChartEntry>> getChartEntries(String chartId,
          {int? pageSize}) =>
      _getList(
        '/music/charts/$chartId',
        {'page_size': pageSize},
        MusicChartEntry.fromJson,
        () => DemoMusicData.chartEntries(chartId),
      );

  Future<List<MusicUserLibraryItem>> listLibraryItems(
          {String? itemType, int? pageSize}) =>
      _getList(
        '/music/library/items',
        {'item_type': itemType, 'page_size': pageSize},
        MusicUserLibraryItem.fromJson,
        () => DemoMusicData.libraryItems,
      );

  Future<List<MusicComment>> listComments(
          String resourceType, String resourceId,
          {int? pageSize}) =>
      _getList(
        '/music/comments',
        {
          'resource_type': resourceType,
          'resource_id': resourceId,
          'page_size': pageSize,
        },
        MusicComment.fromJson,
        () => DemoMusicData.commentsFor(resourceId),
      );

  Future<List<MusicDownloadEntitlement>> listDownloadEntitlements(
          {String? status, int? pageSize}) =>
      _getList(
        '/music/downloads/entitlements',
        {'status': status, 'page_size': pageSize},
        MusicDownloadEntitlement.fromJson,
        () => DemoMusicData.entitlements,
      );

  Future<List<MusicPlaybackSession>> listPlaybackSessions(
          {String? deviceId, int? pageSize}) =>
      _getList(
        '/music/playback/sessions',
        {'device_id': deviceId, 'page_size': pageSize},
        MusicPlaybackSession.fromJson,
        () => const [],
      );

  Future<List<MusicListeningHistoryItem>> listListeningHistory(
          {int? pageSize}) =>
      _getList(
        '/music/listening_history',
        {'page_size': pageSize},
        MusicListeningHistoryItem.fromJson,
        () => DemoMusicData.history,
      );

  Future<List<MusicAiGenerationTask>> listGenerations(
          {String? status, int? pageSize}) =>
      _getList(
        '/music/generations',
        {'status': status, 'page_size': pageSize},
        MusicAiGenerationTask.fromJson,
        () => [DemoMusicData.demoGeneration()],
      );

  Future<MusicAiGenerationTask?> retrieveGeneration(String generationId) =>
      _getItem(
          '/music/generations/$generationId', MusicAiGenerationTask.fromJson,
          () {
        final base = DemoMusicData.demoGeneration(id: generationId);
        return base;
      });

  Future<List<MusicAiGenerationEvent>> listGenerationEvents(
          String generationId) =>
      _getList(
        '/music/generations/$generationId/events',
        {},
        MusicAiGenerationEvent.fromJson,
        () => DemoMusicData.demoGeneration(id: generationId).events,
      );

  Future<List<MusicAiStylePreset>> listStylePresets(
          {String? status, int? pageSize}) =>
      _getList(
        '/music/generations/style_presets',
        {'status': status, 'page_size': pageSize},
        MusicAiStylePreset.fromJson,
        () => DemoMusicData.stylePresets,
      );

  Future<List<MusicAiPromptTemplate>> listPromptTemplates(
          {String? status, int? pageSize}) =>
      _getList(
        '/music/generations/prompt_templates',
        {'status': status, 'page_size': pageSize},
        MusicAiPromptTemplate.fromJson,
        () => DemoMusicData.promptTemplates,
      );

  Future<List<MusicAiGenerationProvider>> listProviders(
          {String? status, int? pageSize}) =>
      _getList(
        '/music/generations/providers',
        {'status': status, 'page_size': pageSize},
        MusicAiGenerationProvider.fromJson,
        () => DemoMusicData.providers,
      );

  Future<List<MusicAiGenerationProviderModel>> listProviderModels(
          {String? providerCode, String? status, int? pageSize}) =>
      _getList(
        '/music/generations/provider_models',
        {
          'provider_code': providerCode,
          'status': status,
          'page_size': pageSize,
        },
        MusicAiGenerationProviderModel.fromJson,
        () => DemoMusicData.providerModels,
      );

  Future<List<MusicAiGenerationNotification>> listGenerationNotifications(
          {String? status, int? pageSize}) =>
      _getList(
        '/music/generations/notifications',
        {'status': status, 'page_size': pageSize},
        MusicAiGenerationNotification.fromJson,
        () => DemoMusicData.generationNotifications,
      );

  // ---- writes --------------------------------------------------------------

  Future<MusicUserLibraryItem?> addLibraryItem(String itemType, String itemId,
          {String source = 'mobile'}) =>
      _send(
        'POST',
        '/music/library/items',
        {'itemType': itemType, 'itemId': itemId, 'source': source},
        MusicUserLibraryItem.fromJson,
        () => MusicUserLibraryItem(
            id: 'demo-lib-$itemId',
            userId: 'demo-user',
            itemType: itemType,
            itemId: itemId,
            source: source),
        idempotent: true,
      );

  Future<void> removeLibraryItem(String itemId) async {
    await _send<dynamic>('DELETE', '/music/library/items/$itemId', null,
        (_) => null, () => null);
  }

  Future<void> addPlaylistTrack(String playlistId, String trackId,
      {int? position}) async {
    await _send<dynamic>(
        'POST',
        '/music/playlists/$playlistId/tracks',
        {
          'trackId': trackId,
          if (position != null) 'position': position,
        },
        (_) => null,
        () => null,
        idempotent: true);
  }

  Future<void> removePlaylistTrack(String playlistId, String trackId) async {
    await _send<dynamic>(
        'DELETE',
        '/music/playlists/$playlistId/tracks/$trackId',
        null,
        (_) => null,
        () => null);
  }

  Future<void> followPlaylist(String playlistId,
      {String source = 'mobile'}) async {
    await _send<dynamic>('POST', '/music/playlists/$playlistId/follow',
        {'source': source}, (_) => null, () => null,
        idempotent: true);
  }

  Future<void> unfollowPlaylist(String playlistId) async {
    await _send<dynamic>('DELETE', '/music/playlists/$playlistId/follow', null,
        (_) => null, () => null);
  }

  Future<MusicComment?> createComment(
      String resourceType, String resourceId, String body,
      {String? parentCommentId}) {
    final fallback = MusicComment(
      id: 'demo-comment-${DateTime.now().microsecondsSinceEpoch}',
      userId: 'demo-user',
      resourceType: resourceType,
      resourceId: resourceId,
      parentCommentId: parentCommentId,
      body: body,
      moderationStatus: 'pending',
    );
    return _send(
      'POST',
      '/music/comments',
      {
        'resourceType': resourceType,
        'resourceId': resourceId,
        if (parentCommentId != null) 'parentCommentId': parentCommentId,
        'body': body,
      },
      MusicComment.fromJson,
      () => fallback,
      idempotent: true,
    );
  }

  Future<MusicContentReport?> createContentReport(
          String resourceType, String resourceId, String reasonCode,
          {String? description}) =>
      _send(
        'POST',
        '/music/content_reports',
        {
          'resourceType': resourceType,
          'resourceId': resourceId,
          'reasonCode': reasonCode,
          if (description != null && description.isNotEmpty)
            'description': description,
        },
        MusicContentReport.fromJson,
        () => MusicContentReport(
            id: 'demo-report-$resourceId',
            resourceType: resourceType,
            resourceId: resourceId,
            reasonCode: reasonCode,
            description: description,
            status: 'pending'),
        idempotent: true,
      );

  Future<MusicRecommendationFeedback?> createRecommendationFeedback(
          String itemType, String itemId, String feedbackType,
          {String? reasonCode, Map<String, dynamic>? context}) =>
      _send(
        'POST',
        '/music/recommendation/feedback',
        {
          'itemType': itemType,
          'itemId': itemId,
          'feedbackType': feedbackType,
          if (reasonCode != null) 'reasonCode': reasonCode,
          if (context != null) 'context': context,
        },
        MusicRecommendationFeedback.fromJson,
        () => MusicRecommendationFeedback(
            id: 'demo-feedback-$itemId',
            itemType: itemType,
            itemId: itemId,
            feedbackType: feedbackType,
            reasonCode: reasonCode),
        idempotent: true,
      );

  Future<MusicPlaybackSession?> createPlaybackSession({
    required String deviceId,
    String? currentTrackId,
    List<String>? queue,
    int? positionMs,
    String playbackState = 'playing',
  }) =>
      _send(
        'POST',
        '/music/playback/sessions',
        {
          'deviceId': deviceId,
          if (currentTrackId != null) 'currentTrackId': currentTrackId,
          if (queue != null) 'queue': queue,
          if (positionMs != null) 'positionMs': positionMs,
          'playbackState': playbackState,
        },
        MusicPlaybackSession.fromJson,
        () => MusicPlaybackSession(
            id: 'demo-session-1',
            userId: 'demo-user',
            deviceId: deviceId,
            currentTrackId: currentTrackId,
            queue: queue ?? const [],
            positionMs: positionMs ?? 0,
            playbackState: playbackState),
        idempotent: true,
      );

  Future<MusicPlaybackSession?> updatePlaybackSession(
    String sessionId, {
    required String deviceId,
    String? currentTrackId,
    List<String>? queue,
    int? positionMs,
    String playbackState = 'paused',
  }) =>
      _send(
        'PATCH',
        '/music/playback/sessions/$sessionId',
        {
          'deviceId': deviceId,
          if (currentTrackId != null) 'currentTrackId': currentTrackId,
          if (queue != null) 'queue': queue,
          if (positionMs != null) 'positionMs': positionMs,
          'playbackState': playbackState,
        },
        MusicPlaybackSession.fromJson,
        () => MusicPlaybackSession(
            id: sessionId,
            userId: 'demo-user',
            deviceId: deviceId,
            currentTrackId: currentTrackId,
            queue: queue ?? const [],
            positionMs: positionMs ?? 0,
            playbackState: playbackState),
      );

  Future<void> recordPlayEvent(String trackId,
      {int? durationSeconds,
      int? playedSeconds,
      int? completionRate,
      String source = 'mobile',
      DateTime? occurredAt}) async {
    await _send<dynamic>(
        'POST',
        '/music/play_events',
        {
          'trackId': trackId,
          if (durationSeconds != null) 'durationSeconds': durationSeconds,
          if (playedSeconds != null) 'playedSeconds': playedSeconds,
          if (completionRate != null) 'completionRate': completionRate,
          'source': source,
          'occurredAt':
              (occurredAt ?? DateTime.now()).toUtc().toIso8601String(),
        },
        (_) => null,
        () => null,
        idempotent: true);
  }

  Future<MusicAiGenerationTask?> createGeneration({
    required String prompt,
    String? lyricsPrompt,
    List<String> styleTags = const [],
    String generationMode = 'custom',
    String providerCode = 'suno',
    String providerModel = 'chirp-v4',
    String? modelProvider,
    String? modelName,
    String? referenceDriveUri,
    int? requestedDurationSeconds,
    int? variantCount,
    int? seed,
    String? negativePrompt,
    bool? instrumental,
    String? projectId,
  }) {
    final body = <String, dynamic>{
      'prompt': prompt,
      'styleTags': styleTags,
      'generationMode': generationMode,
      'providerCode': providerCode,
      'providerModel': providerModel,
      if (lyricsPrompt != null && lyricsPrompt.isNotEmpty)
        'lyricsPrompt': lyricsPrompt,
      if (modelProvider != null) 'modelProvider': modelProvider,
      if (modelName != null) 'modelName': modelName,
      if (referenceDriveUri != null && referenceDriveUri.isNotEmpty)
        'referenceDriveUri': referenceDriveUri,
      if (requestedDurationSeconds != null)
        'requestedDurationSeconds': requestedDurationSeconds,
      if (variantCount != null) 'variantCount': variantCount,
      if (seed != null) 'seed': seed,
      if (negativePrompt != null && negativePrompt.isNotEmpty)
        'negativePrompt': negativePrompt,
      if (projectId != null) 'projectId': projectId,
      if (instrumental != null)
        'providerOptions': {'instrumental': instrumental},
    };
    return _send(
      'POST',
      '/music/generations',
      body,
      MusicAiGenerationTask.fromJson,
      () => DemoMusicData.demoGeneration(
        id: 'demo-generation-${DateTime.now().millisecondsSinceEpoch}',
        prompt: prompt,
        status: 'queued',
        styleTags: styleTags,
        variantCount: variantCount ?? 2,
        durationSeconds: requestedDurationSeconds,
        providerCode: providerCode,
        providerModel: providerModel,
      ),
      idempotent: true,
    );
  }

  Future<MusicAiGenerationNotification?> updateGenerationNotification(
          String notificationId, String status) =>
      _send(
        'PATCH',
        '/music/generations/notifications/$notificationId',
        {'status': status},
        MusicAiGenerationNotification.fromJson,
        () {
          final match = DemoMusicData.generationNotifications
              .where((n) => n.id == notificationId);
          final base = match.isNotEmpty
              ? match.first
              : DemoMusicData.generationNotifications.first;
          return base.copyWith(status: status);
        },
      );
}

final musicService = MusicService();
