import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../models/music.dart';
import '../services/demo_music_data.dart';
import '../services/music_service.dart';
import '../services/player_controller.dart';
import '../widgets/common_widgets.dart';

class PlaylistScreen extends StatefulWidget {
  final String playlistId;
  final String? title;

  const PlaylistScreen({super.key, required this.playlistId, this.title});

  @override
  State<PlaylistScreen> createState() => _PlaylistScreenState();
}

class _PlaylistScreenState extends State<PlaylistScreen> {
  MusicPlaylist? _playlist;
  List<MusicTrack> _tracks = [];
  bool _loading = true;
  bool _following = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    if (mounted) setState(() => _loading = true);
    final playlists = await musicService.listPlaylists();
    MusicPlaylist? found;
    for (final p in playlists) {
      if (p.id == widget.playlistId) {
        found = p;
        break;
      }
    }
    found ??= DemoMusicData.playlists.firstWhere(
      (p) => p.id == widget.playlistId,
      orElse: () => MusicPlaylist(
        id: widget.playlistId,
        title: widget.title ?? 'Playlist ${widget.playlistId}',
      ),
    );

    List<MusicTrack> tracks = found.tracks;
    if (tracks.isEmpty && found.trackIds.isNotEmpty) {
      final all = await musicService.listTracks();
      final byId = {for (final t in all) t.id: t};
      tracks = [
        for (final id in found.trackIds)
          byId[id] ?? DemoMusicData.trackById(id),
      ];
    }
    if (!mounted) return;
    setState(() {
      _playlist = found;
      _tracks = tracks;
      _loading = false;
    });
  }

  Future<void> _playAll() async {
    if (_tracks.isEmpty) return;
    context.read<PlayerController>().playTrack(_tracks.first, queue: _tracks);
  }

  Future<void> _toggleFollow() async {
    final next = !_following;
    setState(() => _following = next);
    if (next) {
      await musicService.followPlaylist(widget.playlistId);
    } else {
      await musicService.unfollowPlaylist(widget.playlistId);
    }
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(
        content: Text(next ? 'Following playlist' : 'Unfollowed playlist')));
  }

  Future<void> _removeTrack(MusicTrack track) async {
    setState(() => _tracks = _tracks.where((t) => t.id != track.id).toList());
    await musicService.removePlaylistTrack(widget.playlistId, track.id);
  }

  @override
  Widget build(BuildContext context) {
    final playlist = _playlist;
    return Scaffold(
      appBar: AppBar(
        title: Text(playlist?.title ?? 'Playlist'),
        actions: [DemoBadge(demo: musicService.demoMode)],
      ),
      body: _loading || playlist == null
          ? const LoadingView()
          : ListView(
              padding: const EdgeInsets.all(16),
              children: [
                Row(
                  children: [
                    Container(
                      width: 96,
                      height: 96,
                      decoration: const BoxDecoration(
                        gradient: LinearGradient(
                          colors: [Colors.indigo, Colors.teal],
                          begin: Alignment.topLeft,
                          end: Alignment.bottomRight,
                        ),
                        borderRadius: BorderRadius.all(Radius.circular(12)),
                      ),
                      child: const Icon(Icons.playlist_play,
                          size: 48, color: Colors.white70),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                              playlist.title.isEmpty
                                  ? playlist.id
                                  : playlist.title,
                              style: Theme.of(context).textTheme.headlineSmall),
                          if (playlist.description != null)
                            Text(playlist.description!),
                          Text('${_tracks.length} tracks'),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                Row(
                  children: [
                    FilledButton.icon(
                      onPressed: _tracks.isEmpty ? null : _playAll,
                      icon: const Icon(Icons.play_arrow),
                      label: const Text('Play all'),
                    ),
                    const SizedBox(width: 8),
                    OutlinedButton.icon(
                      onPressed: _toggleFollow,
                      icon: Icon(
                          _following ? Icons.favorite : Icons.favorite_border),
                      label: Text(_following ? 'Following' : 'Follow'),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                if (_tracks.isEmpty)
                  const EmptyView('No tracks in this playlist')
                else
                  for (final track in _tracks)
                    TrackListTile(
                      track: track,
                      queue: _tracks,
                      trailing: IconButton(
                        key: ValueKey('remove-${track.id}'),
                        icon: const Icon(Icons.remove_circle_outline),
                        tooltip: 'Remove from playlist',
                        onPressed: () => _removeTrack(track),
                      ),
                    ),
              ],
            ),
    );
  }
}
