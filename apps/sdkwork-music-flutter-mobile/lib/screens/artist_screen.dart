import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../models/music.dart';
import '../services/demo_music_data.dart';
import '../services/music_service.dart';
import '../services/player_controller.dart';
import '../widgets/common_widgets.dart';

class ArtistScreen extends StatefulWidget {
  final String artistId;
  final String? name;
  final String? albumId;
  final String? albumTitle;

  const ArtistScreen({
    super.key,
    required this.artistId,
    this.name,
    this.albumId,
    this.albumTitle,
  });

  @override
  State<ArtistScreen> createState() => _ArtistScreenState();
}

class _ArtistScreenState extends State<ArtistScreen> {
  MusicArtist? _artist;
  List<MusicTrack> _tracks = [];
  List<MusicTrack> _albumTracks = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    if (mounted) setState(() => _loading = true);
    final artists = await musicService.listArtists();
    MusicArtist? artist;
    for (final a in artists) {
      if (a.id == widget.artistId) {
        artist = a;
        break;
      }
    }
    artist ??= DemoMusicData.artists.firstWhere(
      (a) => a.id == widget.artistId,
      orElse: () => MusicArtist(
          id: widget.artistId,
          name: widget.name ?? 'Artist ${widget.artistId}'),
    );
    final tracks = await musicService.listTracks(artistId: widget.artistId);
    List<MusicTrack> albumTracks = const [];
    if (widget.albumId != null && widget.albumId!.isNotEmpty) {
      albumTracks = await musicService.listTracks(albumId: widget.albumId);
    }
    if (!mounted) return;
    setState(() {
      _artist = artist;
      _tracks = tracks;
      _albumTracks = albumTracks;
      _loading = false;
    });
  }

  void _playAll(List<MusicTrack> tracks) {
    if (tracks.isEmpty) return;
    context.read<PlayerController>().playTrack(tracks.first, queue: tracks);
  }

  @override
  Widget build(BuildContext context) {
    final artist = _artist;
    return Scaffold(
      appBar: AppBar(
        title: Text(artist?.name ?? 'Artist'),
        actions: [DemoBadge(demo: musicService.demoMode)],
      ),
      body: _loading || artist == null
          ? const LoadingView()
          : ListView(
              padding: const EdgeInsets.all(16),
              children: [
                Row(
                  children: [
                    CircleAvatar(
                      radius: 40,
                      backgroundColor: Colors.deepPurple.shade700,
                      child: Text(
                        artist.name.isEmpty
                            ? '?'
                            : artist.name.characters.first,
                        style:
                            const TextStyle(fontSize: 28, color: Colors.white),
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(artist.name,
                              style: Theme.of(context).textTheme.headlineSmall),
                          if (artist.bio != null) Text(artist.bio!),
                          Text('${_tracks.length} tracks'),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                if (widget.albumId != null && widget.albumId!.isNotEmpty) ...[
                  Text(widget.albumTitle ?? 'Album',
                      style: Theme.of(context).textTheme.titleMedium),
                  if (_albumTracks.isEmpty)
                    const Padding(
                      padding: EdgeInsets.symmetric(vertical: 8),
                      child: Text('No tracks in this album yet'),
                    )
                  else ...[
                    for (final t in _albumTracks)
                      TrackListTile(track: t, queue: _albumTracks),
                  ],
                  const SizedBox(height: 12),
                ],
                Row(
                  children: [
                    Text('Tracks',
                        style: Theme.of(context).textTheme.titleMedium),
                    const Spacer(),
                    FilledButton.icon(
                      onPressed:
                          _tracks.isEmpty ? null : () => _playAll(_tracks),
                      icon: const Icon(Icons.play_arrow),
                      label: const Text('Play all'),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                if (_tracks.isEmpty)
                  const EmptyView('No tracks for this artist yet')
                else
                  for (final t in _tracks)
                    TrackListTile(track: t, queue: _tracks),
              ],
            ),
    );
  }
}
