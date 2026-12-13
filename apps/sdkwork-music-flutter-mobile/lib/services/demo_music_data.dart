import '../models/music.dart';

/// Demo constants ported from the PC web mock
/// (apps/sdkwork-music-pc/src/services/musicService.ts): same ids/titles
/// (Digital Dreams / The SDK Workers, ...) so screenshots and manual QA
/// match across surfaces while the backend is unavailable.
class DemoMusicData {
  DemoMusicData._();

  static const _t = '100001';

  static MusicTrack _track(
    String id,
    String artistId,
    String? artistName,
    String? albumId,
    String? albumTitle,
    String slug,
    String title,
    int duration,
    List<String> tags,
  ) =>
      MusicTrack(
        id: id,
        tenantId: _t,
        artistId: artistId,
        artistName: artistName,
        albumId: albumId,
        albumTitle: albumTitle,
        slug: slug,
        title: title,
        durationSeconds: duration,
        status: 'published',
        tags: tags,
        audio: MusicMediaResource(
          kind: 'audio',
          source: 'demo',
          uri: 'https://example.invalid/demo/$slug.mp3',
          mimeType: 'audio/mpeg',
          durationSeconds: duration,
        ),
      );

  static final List<MusicTrack> tracks = [
    _track(
        'track-1',
        'artist-1',
        'The SDK Workers',
        'album-1',
        'Digital Dreams',
        'digital-dreams',
        'Digital Dreams',
        245,
        ['electronic', 'ambient']),
    _track('track-2', 'artist-2', 'Code Beats', 'album-2', 'Algorithm Rhythms',
        'algorithm-rhythms', 'Algorithm Rhythms', 198, ['hip-hop', 'tech']),
    _track('track-3', 'artist-3', 'Binary Band', 'album-3', 'Pixel Perfect',
        'pixel-perfect', 'Pixel Perfect', 312, ['rock', 'digital']),
    _track(
        'track-4',
        'artist-1',
        'The SDK Workers',
        'album-1',
        'Digital Dreams',
        'summer-circuit',
        'Summer Circuit',
        221,
        ['pop', 'summer']),
    _track('track-5', 'artist-4', 'Cloud Nine', 'album-6', 'Sky High',
        'beach-build', 'Beach Build', 203, ['pop']),
    _track('track-6', 'artist-2', 'Code Beats', 'album-2', 'Algorithm Rhythms',
        'sunset-sync', 'Sunset Sync', 234, ['chill']),
    _track('track-7', 'artist-5', 'Midnight Coder', null, null, 'focus-flow',
        'Focus Flow', 267, ['lo-fi', 'chill']),
    _track('track-8', 'artist-1', 'The SDK Workers', 'album-1',
        'Digital Dreams', 'compile-time', 'Compile Time', 189, ['ambient']),
    _track('track-9', 'artist-3', 'Binary Band', 'album-3', 'Pixel Perfect',
        'render-loop', 'Render Loop', 276, ['rock']),
    _track('track-10', 'artist-6', 'Stack Overflow', null, null,
        'deep-recursion', 'Deep Recursion', 301, ['experimental']),
    _track(
        'track-11',
        'ai-artist-1',
        'AI Composer',
        null,
        null,
        'neural-symphony',
        'Neural Symphony',
        278,
        ['ai-generated', 'classical', 'electronic']),
    _track(
        'track-12',
        'ai-artist-2',
        'Deep Learning Beats',
        null,
        null,
        'gradient-descent-groove',
        'Gradient Descent Groove',
        224,
        ['ai-generated', 'dance', 'tech']),
    _track('track-13', 'artist-4', 'Cloud Nine', 'album-6', 'Sky High',
        'cloud-walker', 'Cloud Walker', 195, ['pop', 'uplifting']),
    _track('track-14', 'artist-5', 'Midnight Coder', null, null,
        'debugging-dreams', 'Debugging Dreams', 267, ['lo-fi', 'chill']),
    _track(
        'track-15',
        'artist-6',
        'Stack Overflow',
        null,
        null,
        'recursive-melody',
        'Recursive Melody',
        301,
        ['experimental', 'electronic']),
  ];

  static MusicTrack trackById(String id) => tracks.firstWhere(
        (t) => t.id == id,
        orElse: () => MusicTrack(
          id: id,
          tenantId: _t,
          title: 'Demo Track $id',
          slug: 'demo-$id',
          durationSeconds: 180,
        ),
      );

  static final List<MusicPlaylist> playlists = [
    const MusicPlaylist(
      id: 'playlist-1',
      tenantId: _t,
      slug: 'summer-vibes',
      title: 'Summer Vibes 2026',
      description: 'The hottest tracks for summer',
      trackIds: ['track-4', 'track-5', 'track-6'],
    ),
    const MusicPlaylist(
      id: 'playlist-2',
      tenantId: _t,
      slug: 'chill-coding',
      title: 'Chill Coding Sessions',
      description: 'Perfect background music for coding',
      trackIds: ['track-7', 'track-8', 'track-9', 'track-10'],
    ),
    const MusicPlaylist(
      id: 'playlist-3',
      tenantId: _t,
      slug: 'made-for-you',
      title: 'Made for You',
      description: 'Personalized demo mix',
      trackIds: ['track-1', 'track-2', 'track-3'],
    ),
  ];

  static const List<MusicArtist> artists = [
    MusicArtist(
        id: 'artist-1',
        tenantId: _t,
        slug: 'the-sdk-workers',
        name: 'The SDK Workers',
        bio: 'Electronic duo building tools and tunes.'),
    MusicArtist(
        id: 'artist-2',
        tenantId: _t,
        slug: 'code-beats',
        name: 'Code Beats',
        bio: 'Hip-hop rhythms from the terminal.'),
    MusicArtist(
        id: 'artist-3',
        tenantId: _t,
        slug: 'binary-band',
        name: 'Binary Band',
        bio: 'Rock, digitally perfected.'),
    MusicArtist(
        id: 'artist-4',
        tenantId: _t,
        slug: 'cloud-nine',
        name: 'Cloud Nine',
        bio: 'Pop choruses at altitude.'),
    MusicArtist(
        id: 'artist-5',
        tenantId: _t,
        slug: 'midnight-coder',
        name: 'Midnight Coder',
        bio: 'Lo-fi for late-night debugging.'),
    MusicArtist(
        id: 'artist-6',
        tenantId: _t,
        slug: 'stack-overflow',
        name: 'Stack Overflow',
        bio: 'Experimental recursion in melody.'),
    MusicArtist(
        id: 'ai-artist-1',
        tenantId: _t,
        slug: 'ai-composer',
        name: 'AI Composer',
        bio: 'Generated classical-electronic hybrids.'),
    MusicArtist(
        id: 'ai-artist-2',
        tenantId: _t,
        slug: 'deep-learning-beats',
        name: 'Deep Learning Beats',
        bio: 'Dance tracks trained on gradients.'),
  ];

  static const List<MusicAlbum> albums = [
    MusicAlbum(
        id: 'album-1',
        tenantId: _t,
        artistId: 'artist-1',
        slug: 'digital-dreams',
        title: 'Digital Dreams',
        releaseDate: '2026-01-15'),
    MusicAlbum(
        id: 'album-2',
        tenantId: _t,
        artistId: 'artist-2',
        slug: 'algorithm-rhythms',
        title: 'Algorithm Rhythms',
        releaseDate: '2026-02-02'),
    MusicAlbum(
        id: 'album-3',
        tenantId: _t,
        artistId: 'artist-3',
        slug: 'pixel-perfect',
        title: 'Pixel Perfect',
        releaseDate: '2026-03-10'),
    MusicAlbum(
        id: 'album-6',
        tenantId: _t,
        artistId: 'artist-4',
        slug: 'sky-high',
        title: 'Sky High',
        releaseDate: '2026-04-01'),
  ];

  static List<MusicHomeShelf> get shelves => [
        MusicHomeShelf(
          id: 'shelf-1',
          tenantId: _t,
          slug: 'personalized-for-you',
          title: 'Made for You',
          shelfType: 'personalized',
          items: [
            for (var i = 0; i < 3; i++)
              MusicRecommendationItem(
                id: 'item-${i + 1}',
                itemType: 'track',
                itemId: trackById('track-${i + 1}').id,
                position: i,
                reasonCode: 'based_on_listening',
                track: trackById('track-${i + 1}'),
              ),
          ],
        ),
        MusicHomeShelf(
          id: 'shelf-2',
          tenantId: _t,
          slug: 'new-releases',
          title: 'New Releases',
          shelfType: 'new_release',
          items: [
            MusicRecommendationItem(
              id: 'item-4',
              itemType: 'playlist',
              itemId: 'playlist-1',
              position: 0,
              playlist: playlists[0],
            ),
            MusicRecommendationItem(
              id: 'item-5',
              itemType: 'playlist',
              itemId: 'playlist-2',
              position: 1,
              playlist: playlists[1],
            ),
          ],
        ),
        MusicHomeShelf(
          id: 'shelf-3',
          tenantId: _t,
          slug: 'ai-generated',
          title: 'AI Generated Hits',
          shelfType: 'ai_generation',
          items: [
            MusicRecommendationItem(
              id: 'item-6',
              itemType: 'track',
              itemId: 'track-11',
              position: 0,
              reasonCode: 'trending_ai',
              track: trackById('track-11'),
            ),
            MusicRecommendationItem(
              id: 'item-7',
              itemType: 'track',
              itemId: 'track-12',
              position: 1,
              reasonCode: 'trending_ai',
              track: trackById('track-12'),
            ),
          ],
        ),
        MusicHomeShelf(
          id: 'shelf-4',
          tenantId: _t,
          slug: 'top-charts',
          title: 'Top Charts',
          shelfType: 'chart',
          items: [
            for (var i = 0; i < 3; i++)
              MusicRecommendationItem(
                id: 'item-${i + 8}',
                itemType: 'track',
                itemId: trackById('track-${i + 13}').id,
                position: i,
                track: trackById('track-${i + 13}'),
              ),
          ],
        ),
      ];

  static const List<MusicChart> charts = [
    MusicChart(
        id: 'chart-1',
        tenantId: _t,
        slug: 'top-50',
        title: 'Top 50',
        chartType: 'top',
        status: 'published'),
    MusicChart(
        id: 'chart-2',
        tenantId: _t,
        slug: 'viral',
        title: 'Viral 50',
        chartType: 'viral',
        status: 'published'),
  ];

  static List<MusicChartEntry> chartEntries(String chartId) => [
        for (var i = 0; i < tracks.length && i < 10; i++)
          MusicChartEntry(
            id: 'entry-$chartId-$i',
            tenantId: _t,
            chartId: chartId,
            trackId: tracks[i].id,
            track: tracks[i],
            rank: i + 1,
            previousRank: i == 0 ? null : i,
            score: 1000 - i * 37,
          ),
      ];

  static const List<MusicSearchSuggestion> suggestions = [
    MusicSearchSuggestion(
        id: 'sug-1',
        tenantId: _t,
        suggestionType: 'query',
        displayText: 'Digital Dreams',
        queryText: 'Digital Dreams',
        weight: 10),
    MusicSearchSuggestion(
        id: 'sug-2',
        tenantId: _t,
        suggestionType: 'artist',
        displayText: 'The SDK Workers',
        queryText: 'The SDK Workers',
        weight: 9),
    MusicSearchSuggestion(
        id: 'sug-3',
        tenantId: _t,
        suggestionType: 'query',
        displayText: 'chill coding',
        queryText: 'chill',
        weight: 8),
  ];

  static List<MusicSearchResult> search(String query, {String? type}) {
    final q = query.trim().toLowerCase();
    bool match(String s) => q.isEmpty || s.toLowerCase().contains(q);
    final out = <MusicSearchResult>[];
    if (type == null || type == 'track') {
      for (final t in tracks) {
        if (match('${t.title} ${t.artistName ?? ''}')) {
          out.add(MusicSearchResult(
              resourceType: 'track',
              resourceId: t.id,
              title: t.title,
              subtitle: t.artistName,
              track: t));
        }
      }
    }
    if (type == null || type == 'artist') {
      for (final a in artists) {
        if (match(a.name)) {
          out.add(MusicSearchResult(
              resourceType: 'artist',
              resourceId: a.id,
              title: a.name,
              subtitle: a.bio,
              artist: a));
        }
      }
    }
    if (type == null || type == 'album') {
      for (final a in albums) {
        if (match(a.title)) {
          out.add(MusicSearchResult(
              resourceType: 'album',
              resourceId: a.id,
              title: a.title,
              subtitle: a.artistId,
              album: a));
        }
      }
    }
    if (type == null || type == 'playlist') {
      for (final p in playlists) {
        if (match(p.title)) {
          out.add(MusicSearchResult(
              resourceType: 'playlist',
              resourceId: p.id,
              title: p.title,
              subtitle: p.description,
              playlist: p));
        }
      }
    }
    return out;
  }

  static const List<MusicUserLibraryItem> libraryItems = [
    MusicUserLibraryItem(
        id: 'lib-1',
        tenantId: _t,
        userId: 'demo-user',
        itemType: 'track',
        itemId: 'track-1',
        source: 'demo'),
    MusicUserLibraryItem(
        id: 'lib-2',
        tenantId: _t,
        userId: 'demo-user',
        itemType: 'playlist',
        itemId: 'playlist-1',
        source: 'demo'),
  ];

  static List<MusicListeningHistoryItem> get history => [
        for (var i = 0; i < 5; i++)
          MusicListeningHistoryItem(
            trackId: tracks[i].id,
            trackTitle: tracks[i].title,
            playCount: 12 - i,
            lastPlayedAt: '2026-12-0${i + 1}T10:00:00Z',
            track: tracks[i],
          ),
      ];

  static List<MusicDownloadEntitlement> get entitlements => [
        for (final t in tracks.take(3))
          MusicDownloadEntitlement(
            id: 'ent-${t.id}',
            tenantId: _t,
            userId: 'demo-user',
            trackId: t.id,
            audioAssetId: 'asset-${t.id}',
            quality: '320k',
            status: 'active',
            track: t,
          ),
      ];

  static List<MusicComment> commentsFor(String resourceId) => [
        MusicComment(
          id: 'comment-1-$resourceId',
          tenantId: _t,
          userId: 'demo-user-2',
          resourceType: 'track',
          resourceId: resourceId,
          body: 'Demo comment — lovely mix.',
          moderationStatus: 'approved',
          likeCount: 3,
          createdAt: '2026-12-10T09:00:00Z',
        ),
        MusicComment(
          id: 'comment-2-$resourceId',
          tenantId: _t,
          userId: 'demo-user',
          resourceType: 'track',
          resourceId: resourceId,
          body: 'Played this while shipping. Works.',
          moderationStatus: 'approved',
          likeCount: 1,
          createdAt: '2026-12-11T09:00:00Z',
        ),
      ];

  static const List<MusicAiStylePreset> stylePresets = [
    MusicAiStylePreset(
        id: 'style-1',
        tenantId: _t,
        slug: 'pop',
        title: 'Pop',
        styleTags: ['pop', 'catchy'],
        status: 'published'),
    MusicAiStylePreset(
        id: 'style-2',
        tenantId: _t,
        slug: 'electronic',
        title: 'Electronic',
        styleTags: ['electronic', 'synth'],
        status: 'published'),
    MusicAiStylePreset(
        id: 'style-3',
        tenantId: _t,
        slug: 'lofi',
        title: 'Lo-fi',
        styleTags: ['lo-fi', 'chill', 'jazzy'],
        status: 'published'),
    MusicAiStylePreset(
        id: 'style-4',
        tenantId: _t,
        slug: 'rock',
        title: 'Rock',
        styleTags: ['rock', 'energetic'],
        status: 'published'),
  ];

  static const List<MusicAiPromptTemplate> promptTemplates = [
    MusicAiPromptTemplate(
        id: 'tpl-1',
        tenantId: _t,
        slug: 'suno-song',
        title: 'Suno song',
        templateText: 'A {style} song about {topic}',
        variables: ['style', 'topic'],
        status: 'published'),
  ];

  static const List<MusicAiGenerationProvider> providers = [
    MusicAiGenerationProvider(
        id: 'provider-1',
        tenantId: _t,
        providerCode: 'suno',
        displayName: 'Suno',
        providerFamily: 'suno',
        capability: 'music_generation',
        invocationMode: 'async_task',
        status: 'published',
        supportsPolling: true),
  ];

  static const List<MusicAiGenerationProviderModel> providerModels = [
    MusicAiGenerationProviderModel(
        id: 'model-1',
        tenantId: _t,
        providerId: 'provider-1',
        providerCode: 'suno',
        modelName: 'chirp-v4',
        displayName: 'Chirp v4',
        capability: 'music_generation',
        minDurationSeconds: 10,
        maxDurationSeconds: 240,
        maxVariantCount: 4,
        supportedFormats: ['mp3'],
        pricingUnit: 'per_generation',
        status: 'published'),
    MusicAiGenerationProviderModel(
        id: 'model-2',
        tenantId: _t,
        providerId: 'provider-1',
        providerCode: 'suno',
        modelName: 'chirp-v3-5',
        displayName: 'Chirp v3.5',
        capability: 'music_generation',
        minDurationSeconds: 10,
        maxDurationSeconds: 180,
        maxVariantCount: 2,
        supportedFormats: ['mp3'],
        pricingUnit: 'per_generation',
        status: 'published'),
  ];

  static MusicAiGenerationTask demoGeneration({
    String id = 'demo-generation-1',
    String prompt = 'A bright electronic demo song',
    String status = 'succeeded',
    List<String> styleTags = const ['electronic'],
    int variantCount = 2,
    int? durationSeconds,
    String providerCode = 'suno',
    String providerModel = 'chirp-v4',
  }) {
    final dur = durationSeconds ?? 90;
    return MusicAiGenerationTask(
      id: id,
      tenantId: _t,
      userId: 'demo-user',
      prompt: prompt,
      styleTags: styleTags,
      generationMode: 'custom',
      providerCode: providerCode,
      providerModel: providerModel,
      requestedDurationSeconds: dur,
      variantCount: variantCount,
      status: status,
      moderationStatus: 'approved',
      createdAt: '2026-12-12T10:00:00Z',
      variants: status == 'succeeded'
          ? [
              for (var i = 0; i < variantCount; i++)
                MusicAiGenerationVariant(
                  id: '$id-variant-${i + 1}',
                  tenantId: _t,
                  taskId: id,
                  title: '$prompt (v${i + 1})',
                  durationSeconds: dur,
                  moderationStatus: 'approved',
                  audio: MusicMediaResource(
                    kind: 'audio',
                    source: 'demo',
                    uri: 'https://example.invalid/demo/$id-${i + 1}.mp3',
                    mimeType: 'audio/mpeg',
                    durationSeconds: dur,
                  ),
                ),
            ]
          : const [],
      events: [
        MusicAiGenerationEvent(
          id: '$id-event-1',
          taskId: id,
          eventType: 'created',
          source: 'demo',
          statusAfter: 'queued',
          createdAt: '2026-12-12T10:00:00Z',
        ),
        if (status == 'succeeded')
          MusicAiGenerationEvent(
            id: '$id-event-2',
            taskId: id,
            eventType: 'completed',
            source: 'demo',
            statusAfter: 'succeeded',
            createdAt: '2026-12-12T10:01:00Z',
          ),
      ],
    );
  }

  static const List<MusicAiGenerationNotification> generationNotifications = [
    MusicAiGenerationNotification(
      id: 'notif-1',
      tenantId: _t,
      userId: 'demo-user',
      taskId: 'demo-generation-1',
      notificationType: 'generation_succeeded',
      title: 'Your song is ready',
      body: 'Demo generation completed.',
      status: 'unread',
      createdAt: '2026-12-12T10:01:00Z',
    ),
    MusicAiGenerationNotification(
      id: 'notif-2',
      tenantId: _t,
      userId: 'demo-user',
      taskId: 'demo-generation-1',
      notificationType: 'generation_started',
      title: 'Generation started',
      body: 'We are composing your track.',
      status: 'read',
      createdAt: '2026-12-12T10:00:00Z',
    ),
  ];
}
