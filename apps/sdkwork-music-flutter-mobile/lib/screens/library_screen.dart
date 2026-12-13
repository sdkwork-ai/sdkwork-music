import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../models/music.dart';
import '../services/demo_music_data.dart';
import '../services/music_service.dart';
import '../widgets/common_widgets.dart';

class LibraryScreen extends StatefulWidget {
  const LibraryScreen({super.key});

  @override
  State<LibraryScreen> createState() => _LibraryScreenState();
}

class _LibraryScreenState extends State<LibraryScreen> {
  List<MusicUserLibraryItem> _items = [];
  List<MusicListeningHistoryItem> _history = [];
  List<MusicAiGenerationTask> _generations = [];
  List<MusicPlaylist> _playlists = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    if (mounted) setState(() => _loading = true);
    final items = await musicService.listLibraryItems();
    final history = await musicService.listListeningHistory();
    final generations = await musicService.listGenerations();
    final playlists = await musicService.listPlaylists();
    if (!mounted) return;
    setState(() {
      _items = items;
      _history = history;
      _generations = generations;
      _playlists = playlists;
      _loading = false;
    });
  }

  Future<void> _removeItem(MusicUserLibraryItem item) async {
    setState(() => _items = _items.where((e) => e.id != item.id).toList());
    await musicService.removeLibraryItem(item.id);
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Removed from library')),
    );
  }

  @override
  Widget build(BuildContext context) {
    return DefaultTabController(
      length: 4,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Library'),
          actions: [
            DemoBadge(demo: musicService.demoMode),
            IconButton(
              icon: const Icon(Icons.refresh),
              tooltip: 'Refresh',
              onPressed: _load,
            ),
          ],
          bottom: const TabBar(
            isScrollable: true,
            tabs: [
              Tab(text: 'Saved'),
              Tab(text: 'History'),
              Tab(text: 'Generations'),
              Tab(text: 'Playlists'),
            ],
          ),
        ),
        body: _loading
            ? const LoadingView()
            : TabBarView(
                children: [
                  _savedTab(),
                  _historyTab(),
                  _generationsTab(),
                  _playlistsTab(),
                ],
              ),
      ),
    );
  }

  Widget _savedTab() {
    if (_items.isEmpty) return const EmptyView('Nothing saved yet');
    return ListView.builder(
      itemCount: _items.length,
      itemBuilder: (context, i) {
        final item = _items[i];
        final track = item.itemType == 'track'
            ? DemoMusicData.trackById(item.itemId)
            : null;
        return ListTile(
          key: ValueKey('library-${item.id}'),
          leading: Icon(item.itemType == 'playlist'
              ? Icons.playlist_play
              : Icons.music_note),
          title: Text(track?.title ?? '${item.itemType} ${item.itemId}'),
          subtitle: Text('${item.itemType} • ${item.source}'),
          trailing: IconButton(
            icon: const Icon(Icons.delete_outline),
            tooltip: 'Remove',
            onPressed: () => _removeItem(item),
            key: ValueKey('library-remove-${item.id}'),
          ),
          onTap: () {
            if (item.itemType == 'track' && track != null) {
              context.push(trackRoute(track));
            } else if (item.itemType == 'playlist') {
              context.push('/playlists/${item.itemId}');
            }
          },
        );
      },
    );
  }

  Widget _historyTab() {
    if (_history.isEmpty) return const EmptyView('No listening history yet');
    return ListView.builder(
      itemCount: _history.length,
      itemBuilder: (context, i) {
        final h = _history[i];
        final track = h.track;
        return ListTile(
          key: ValueKey('history-${h.trackId}'),
          leading: const Icon(Icons.history),
          title: Text(h.trackTitle),
          subtitle: Text('${h.playCount} plays • ${h.lastPlayedAt}'),
          onTap: () {
            if (track != null) context.push(trackRoute(track));
          },
        );
      },
    );
  }

  Widget _generationsTab() {
    if (_generations.isEmpty) return const EmptyView('No generations yet');
    return ListView.builder(
      itemCount: _generations.length,
      itemBuilder: (context, i) {
        final g = _generations[i];
        return ListTile(
          key: ValueKey('generation-${g.id}'),
          leading: const Icon(Icons.auto_awesome),
          title: Text(g.prompt.isEmpty ? g.id : g.prompt,
              maxLines: 2, overflow: TextOverflow.ellipsis),
          subtitle: Text('${g.providerCode}/${g.providerModel}'),
          trailing: Chip(label: Text(g.status)),
          onTap: () => context.push('/generations/${g.id}'),
        );
      },
    );
  }

  Widget _playlistsTab() {
    if (_playlists.isEmpty) return const EmptyView('No playlists yet');
    return ListView.builder(
      itemCount: _playlists.length,
      itemBuilder: (context, i) {
        final p = _playlists[i];
        return ListTile(
          key: ValueKey('library-playlist-${p.id}'),
          leading: const Icon(Icons.playlist_play),
          title: Text(p.title),
          subtitle: Text('${p.trackIds.length} tracks'),
          onTap: () => context.push(Uri(
              path: '/playlists/${p.id}',
              queryParameters: {'title': p.title}).toString()),
        );
      },
    );
  }
}
