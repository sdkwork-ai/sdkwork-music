import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../models/music.dart';
import '../services/music_service.dart';
import '../widgets/common_widgets.dart';
import '../widgets/playlist_card.dart';
import '../widgets/track_card.dart';

class DiscoverScreen extends StatefulWidget {
  const DiscoverScreen({super.key});

  @override
  State<DiscoverScreen> createState() => _DiscoverScreenState();
}

class _DiscoverScreenState extends State<DiscoverScreen> {
  final _searchController = TextEditingController();
  List<MusicSearchSuggestion> _suggestions = [];
  List<MusicSearchResult> _results = [];
  List<MusicChart> _charts = [];
  List<MusicArtist> _artists = [];
  List<MusicAlbum> _albums = [];
  List<MusicPlaylist> _playlists = [];
  bool _loading = true;
  bool _searching = false;
  String? _type;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    if (mounted) setState(() => _loading = true);
    final suggestions = await musicService.searchSuggestions();
    final charts = await musicService.listCharts();
    final artists = await musicService.listArtists();
    final albums = await musicService.listAlbums();
    final playlists = await musicService.listPlaylists();
    if (!mounted) return;
    setState(() {
      _suggestions = suggestions;
      _charts = charts;
      _artists = artists;
      _albums = albums;
      _playlists = playlists;
      _loading = false;
    });
  }

  Future<void> _runSearch(String query) async {
    if (query.trim().isEmpty) {
      setState(() => _results = []);
      return;
    }
    setState(() => _searching = true);
    final results = await musicService.search(query.trim(), type: _type);
    if (!mounted) return;
    setState(() {
      _results = results;
      _searching = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Discover'),
        actions: [DemoBadge(demo: musicService.demoMode)],
      ),
      body: _loading
          ? const LoadingView()
          : ListView(
              children: [
                Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      TextField(
                        key: const ValueKey('discover-search-field'),
                        controller: _searchController,
                        decoration: InputDecoration(
                          hintText: 'Search tracks, artists, playlists…',
                          prefixIcon: const Icon(Icons.search),
                          border: const OutlineInputBorder(),
                          suffixIcon: IconButton(
                            icon: const Icon(Icons.arrow_forward),
                            tooltip: 'Search',
                            onPressed: () => _runSearch(_searchController.text),
                          ),
                        ),
                        textInputAction: TextInputAction.search,
                        onSubmitted: _runSearch,
                      ),
                      const SizedBox(height: 8),
                      SingleChildScrollView(
                        scrollDirection: Axis.horizontal,
                        child: Row(
                          children: [
                            for (final t in [
                              (null, 'All'),
                              ('track', 'Tracks'),
                              ('artist', 'Artists'),
                              ('album', 'Albums'),
                              ('playlist', 'Playlists'),
                            ])
                              Padding(
                                padding: const EdgeInsets.only(right: 8),
                                child: ChoiceChip(
                                  label: Text(t.$2),
                                  selected: _type == t.$1,
                                  onSelected: (_) {
                                    setState(() => _type = t.$1);
                                    _runSearch(_searchController.text);
                                  },
                                ),
                              ),
                          ],
                        ),
                      ),
                      if (_suggestions.isNotEmpty) ...[
                        const SizedBox(height: 8),
                        Wrap(
                          spacing: 8,
                          children: [
                            for (final s in _suggestions)
                              ActionChip(
                                key: ValueKey('suggestion-${s.id}'),
                                avatar: const Icon(Icons.trending_up, size: 16),
                                label: Text(s.displayText),
                                onPressed: () {
                                  _searchController.text = s.queryText;
                                  _runSearch(s.queryText);
                                },
                              ),
                          ],
                        ),
                      ],
                    ],
                  ),
                ),
                if (_searching)
                  const Padding(
                    padding: EdgeInsets.all(16),
                    child: Center(child: CircularProgressIndicator()),
                  )
                else if (_results.isNotEmpty)
                  _buildResults(context),
                _section(
                    'Charts',
                    _charts.isEmpty
                        ? const []
                        : _charts.map((c) {
                            return _horizontalCard(
                              key: ValueKey('chart-${c.id}'),
                              title: c.title,
                              subtitle: c.chartType,
                              icon: Icons.leaderboard,
                              onTap: () => context.push(Uri(
                                      path: '/charts/${c.id}',
                                      queryParameters: {'title': c.title})
                                  .toString()),
                            );
                          }).toList()),
                _section(
                    'Artists',
                    _artists.map((a) {
                      return _horizontalCard(
                        key: ValueKey('artist-${a.id}'),
                        title: a.name,
                        subtitle: a.bio ?? '',
                        icon: Icons.person,
                        onTap: () => context.push(Uri(
                            path: '/artists/${a.id}',
                            queryParameters: {'name': a.name}).toString()),
                      );
                    }).toList()),
                _section(
                    'Albums',
                    _albums.map((a) {
                      return _horizontalCard(
                        key: ValueKey('album-${a.id}'),
                        title: a.title,
                        subtitle: a.releaseDate ?? '',
                        icon: Icons.album,
                        onTap: () => context.push(Uri(
                          path: '/artists/${a.artistId}',
                          queryParameters: {
                            'albumId': a.id,
                            'albumTitle': a.title,
                          },
                        ).toString()),
                      );
                    }).toList()),
                if (_playlists.isNotEmpty) ...[
                  const Padding(
                    padding: EdgeInsets.fromLTRB(16, 16, 16, 8),
                    child: Text('Playlists',
                        style: TextStyle(
                            fontSize: 18, fontWeight: FontWeight.bold)),
                  ),
                  SizedBox(
                    height: 200,
                    child: ListView.builder(
                      scrollDirection: Axis.horizontal,
                      itemCount: _playlists.length,
                      itemBuilder: (context, i) => Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 8),
                        child: PlaylistCard(playlist: _playlists[i]),
                      ),
                    ),
                  ),
                ],
                const SizedBox(height: 24),
              ],
            ),
    );
  }

  Widget _buildResults(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Padding(
          padding: EdgeInsets.fromLTRB(16, 0, 16, 8),
          child: Text('Results',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
        ),
        for (final r in _results)
          if (r.track != null)
            TrackCard(
                    key: ValueKey('result-track-${r.track!.id}'),
                    track: r.track!)
                .letSized()
          else
            ListTile(
              key: ValueKey('result-${r.resourceType}-${r.resourceId}'),
              leading: Icon(switch (r.resourceType) {
                'artist' => Icons.person,
                'album' => Icons.album,
                'playlist' => Icons.playlist_play,
                _ => Icons.search,
              }),
              title: Text(r.title),
              subtitle: Text([r.resourceType, r.subtitle ?? ''].join(' • ')),
              onTap: () => _openResult(context, r),
            ),
      ],
    );
  }

  void _openResult(BuildContext context, MusicSearchResult r) {
    switch (r.resourceType) {
      case 'track':
        if (r.track != null) context.push(trackRoute(r.track!));
        break;
      case 'artist':
        context.push(Uri(
            path: '/artists/${r.resourceId}',
            queryParameters: {'name': r.title}).toString());
        break;
      case 'album':
        if (r.album != null) {
          context.push(Uri(
            path: '/artists/${r.album!.artistId}',
            queryParameters: {
              'albumId': r.album!.id,
              'albumTitle': r.album!.title,
            },
          ).toString());
        }
        break;
      case 'playlist':
        context.push(Uri(
            path: '/playlists/${r.resourceId}',
            queryParameters: {'title': r.title}).toString());
        break;
    }
  }

  Widget _section(String title, List<Widget> cards) {
    if (cards.isEmpty) return const SizedBox.shrink();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
          child: Text(title,
              style:
                  const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
        ),
        SizedBox(
          height: 140,
          child: ListView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 8),
            children: cards,
          ),
        ),
      ],
    );
  }

  Widget _horizontalCard({
    required Key key,
    required String title,
    required String subtitle,
    required IconData icon,
    required VoidCallback onTap,
  }) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 8),
      child: SizedBox(
        width: 160,
        child: Card(
          clipBehavior: Clip.antiAlias,
          child: InkWell(
            key: key,
            onTap: onTap,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: Container(
                    width: double.infinity,
                    color: Colors.deepPurple.shade700,
                    child: Icon(icon, size: 40, color: Colors.white70),
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.all(8),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(title,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(fontWeight: FontWeight.bold)),
                      if (subtitle.isNotEmpty)
                        Text(subtitle,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(fontSize: 12)),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

extension on Widget {
  Widget letSized() => SizedBox(height: 210, child: this);
}
