import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../models/music.dart';
import '../services/demo_music_data.dart';
import '../services/music_service.dart';
import '../services/player_controller.dart';
import '../widgets/common_widgets.dart';

class TrackScreen extends StatefulWidget {
  final String trackId;
  final String? title;
  final String? artistName;
  final String? albumTitle;
  final String? artistId;
  final int? durationSeconds;

  const TrackScreen({
    super.key,
    required this.trackId,
    this.title,
    this.artistName,
    this.albumTitle,
    this.artistId,
    this.durationSeconds,
  });

  @override
  State<TrackScreen> createState() => _TrackScreenState();
}

class _TrackScreenState extends State<TrackScreen> {
  MusicTrack? _track;
  List<MusicComment> _comments = [];
  List<MusicDownloadEntitlement> _entitlements = [];
  bool _loading = true;
  bool _liked = false;
  final _commentController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _commentController.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    if (mounted) setState(() => _loading = true);
    final tracks = await musicService.listTracks();
    MusicTrack? found;
    for (final t in tracks) {
      if (t.id == widget.trackId) {
        found = t;
        break;
      }
    }
    // Fall back to demo catalogue, then to query-passed fields.
    if (found == null) {
      final demoTrack =
          DemoMusicData.tracks.where((t) => t.id == widget.trackId);
      if (demoTrack.isNotEmpty) found = demoTrack.first;
    }
    found ??= MusicTrack(
      id: widget.trackId,
      title: widget.title ?? 'Track ${widget.trackId}',
      artistName: widget.artistName,
      albumTitle: widget.albumTitle,
      artistId: widget.artistId ?? '',
      durationSeconds: widget.durationSeconds ?? 180,
    );
    final comments = await musicService.listComments('track', widget.trackId);
    final entitlements = await musicService.listDownloadEntitlements();
    if (!mounted) return;
    setState(() {
      _track = found;
      _comments = comments;
      _entitlements =
          entitlements.where((e) => e.trackId == widget.trackId).toList();
      _loading = false;
    });
  }

  MusicDownloadEntitlement? get _entitlement {
    for (final e in _entitlements) {
      if (e.status == 'active' || e.status == 'granted') return e;
    }
    return _entitlements.isNotEmpty ? _entitlements.first : null;
  }

  Future<void> _like() async {
    setState(() => _liked = !_liked);
    await musicService.createRecommendationFeedback(
        'track', widget.trackId, _liked ? 'like' : 'unlike');
    await musicService.addLibraryItem('track', widget.trackId);
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(_liked ? 'Liked and saved' : 'Like removed')));
  }

  Future<void> _postComment() async {
    final body = _commentController.text.trim();
    if (body.isEmpty) return;
    final created =
        await musicService.createComment('track', widget.trackId, body);
    if (!mounted) return;
    setState(() {
      _commentController.clear();
      if (created != null) _comments = [created, ..._comments];
    });
  }

  Future<void> _showAddToPlaylist() async {
    final playlists = await musicService.listPlaylists();
    if (!mounted) return;
    await showModalBottomSheet<void>(
      context: context,
      builder: (sheetContext) => ListView(
        shrinkWrap: true,
        children: [
          const ListTile(title: Text('Add to playlist')),
          if (playlists.isEmpty)
            const ListTile(title: Text('No playlists available'))
          else
            for (final p in playlists)
              ListTile(
                key: ValueKey('add-to-${p.id}'),
                leading: const Icon(Icons.playlist_add),
                title: Text(p.title),
                onTap: () async {
                  Navigator.of(sheetContext).pop();
                  await musicService.addPlaylistTrack(p.id, widget.trackId);
                  if (!context.mounted) return;
                  ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(content: Text('Added to ${p.title}')));
                },
              ),
        ],
      ),
    );
  }

  Future<void> _showReport() async {
    final controller = TextEditingController();
    var reason = 'inappropriate';
    final submitted = await showDialog<bool>(
      context: context,
      builder: (dialogContext) => StatefulBuilder(
        builder: (context, setLocal) => AlertDialog(
          title: const Text('Report track'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              DropdownButtonFormField<String>(
                initialValue: reason,
                decoration: const InputDecoration(labelText: 'Reason'),
                items: const [
                  DropdownMenuItem(
                      value: 'inappropriate', child: Text('Inappropriate')),
                  DropdownMenuItem(
                      value: 'copyright', child: Text('Copyright')),
                  DropdownMenuItem(value: 'spam', child: Text('Spam')),
                  DropdownMenuItem(value: 'other', child: Text('Other')),
                ],
                onChanged: (v) => setLocal(() => reason = v ?? reason),
              ),
              TextField(
                controller: controller,
                decoration:
                    const InputDecoration(labelText: 'Details (optional)'),
              ),
            ],
          ),
          actions: [
            TextButton(
                onPressed: () => Navigator.of(dialogContext).pop(false),
                child: const Text('Cancel')),
            FilledButton(
                onPressed: () => Navigator.of(dialogContext).pop(true),
                child: const Text('Submit report')),
          ],
        ),
      ),
    );
    if (submitted == true) {
      await musicService.createContentReport('track', widget.trackId, reason,
          description: controller.text.trim());
      if (!mounted) return;
      ScaffoldMessenger.of(context)
          .showSnackBar(const SnackBar(content: Text('Report submitted')));
    }
    controller.dispose();
  }

  void _openCreate(String mode) {
    final track = _track;
    final reference = track?.audio?.bestUrl ?? '';
    final query = <String, String>{
      'mode': mode == 'simple' ? 'simple' : 'custom',
      if ((track?.title ?? '').isNotEmpty) 'prompt': track!.title,
      'lyrics': track?.title ?? '',
      'style': (track?.tags ?? const []).join(','),
      if (reference.isNotEmpty) 'referenceDriveUri': reference,
    };
    // Shell branch route: go() switches branch (push() here
    // duplicates shell page keys).
    context.go(Uri(path: '/create', queryParameters: query).toString());
  }

  @override
  Widget build(BuildContext context) {
    final track = _track;
    return Scaffold(
      appBar: AppBar(
        title: Text(track?.title ?? 'Track'),
        actions: [DemoBadge(demo: musicService.demoMode)],
      ),
      body: _loading || track == null
          ? const LoadingView()
          : Consumer<PlayerController>(
              builder: (context, player, _) {
                final isCurrent = player.isCurrent(track);
                final position = isCurrent ? player.position : Duration.zero;
                final duration = isCurrent
                    ? player.duration
                    : Duration(
                        seconds: track.durationSeconds > 0
                            ? track.durationSeconds
                            : 180);
                return ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    Container(
                      height: 240,
                      decoration: const BoxDecoration(
                        gradient: LinearGradient(
                          colors: [Colors.deepPurple, Colors.indigo],
                          begin: Alignment.topLeft,
                          end: Alignment.bottomRight,
                        ),
                        borderRadius: BorderRadius.all(Radius.circular(16)),
                      ),
                      child: const Center(
                          child: Icon(Icons.music_note,
                              size: 96, color: Colors.white70)),
                    ),
                    const SizedBox(height: 16),
                    Text(track.title.isEmpty ? track.id : track.title,
                        style: Theme.of(context).textTheme.headlineSmall),
                    Text(
                        '${track.artistName ?? 'Unknown Artist'}${track.albumTitle != null ? ' • ${track.albumTitle}' : ''}'),
                    if (track.tags.isNotEmpty)
                      Wrap(spacing: 8, children: [
                        for (final tag in track.tags) Chip(label: Text(tag)),
                      ]),
                    const SizedBox(height: 16),
                    Slider(
                      value: position.inSeconds
                          .clamp(0, duration.inSeconds)
                          .toDouble(),
                      max: duration.inSeconds.toDouble(),
                      onChanged: (v) {
                        if (!isCurrent) {
                          player.playTrack(track);
                        }
                        player.seek(Duration(seconds: v.toInt()));
                      },
                    ),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(formatDuration(position.inSeconds)),
                        Text(formatDuration(duration.inSeconds)),
                      ],
                    ),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                      children: [
                        IconButton(
                          icon: Icon(Icons.shuffle,
                              color: player.shuffle
                                  ? Theme.of(context).colorScheme.primary
                                  : null),
                          tooltip: 'Shuffle',
                          onPressed: player.toggleShuffle,
                        ),
                        IconButton(
                          icon: const Icon(Icons.skip_previous),
                          tooltip: 'Previous',
                          onPressed: player.previous,
                        ),
                        IconButton(
                          icon: Icon(
                            isCurrent && player.isPlaying
                                ? Icons.pause_circle_filled
                                : Icons.play_circle_filled,
                            size: 56,
                          ),
                          tooltip:
                              isCurrent && player.isPlaying ? 'Pause' : 'Play',
                          onPressed: () => player.playTrack(track),
                        ),
                        IconButton(
                          icon: const Icon(Icons.skip_next),
                          tooltip: 'Next',
                          onPressed: () => player.next(),
                        ),
                        IconButton(
                          icon: Icon(
                            player.repeatMode == PlayerRepeatMode.one
                                ? Icons.repeat_one
                                : Icons.repeat,
                            color: player.repeatMode == PlayerRepeatMode.off
                                ? null
                                : Theme.of(context).colorScheme.primary,
                          ),
                          tooltip: 'Repeat: ${player.repeatMode.name}',
                          onPressed: player.cycleRepeat,
                        ),
                      ],
                    ),
                    Wrap(spacing: 8, runSpacing: 8, children: [
                      OutlinedButton.icon(
                        onPressed: _like,
                        icon: Icon(
                            _liked ? Icons.favorite : Icons.favorite_border),
                        label: const Text('Like'),
                      ),
                      OutlinedButton.icon(
                        onPressed: _showAddToPlaylist,
                        icon: const Icon(Icons.playlist_add),
                        label: const Text('Add to playlist'),
                      ),
                      OutlinedButton.icon(
                        onPressed: () => _openCreate('extend'),
                        icon: const Icon(Icons.extension),
                        label: const Text('Extend'),
                      ),
                      OutlinedButton.icon(
                        onPressed: () => _openCreate('cover'),
                        icon: const Icon(Icons.style),
                        label: const Text('Cover'),
                      ),
                      OutlinedButton.icon(
                        onPressed: _showReport,
                        icon: const Icon(Icons.flag_outlined),
                        label: const Text('Report'),
                      ),
                    ]),
                    const SizedBox(height: 12),
                    ListTile(
                      leading: const Icon(Icons.download_done),
                      title: Text(_entitlement == null
                          ? 'No download entitlement'
                          : 'Download: ${_entitlement!.status} (${_entitlement!.quality})'),
                      subtitle: Text(_entitlement == null
                          ? 'Streaming only for this track'
                          : _entitlement!.expiresAt == null
                              ? 'Entitled in ${_entitlement!.quality}'
                              : 'Expires ${_entitlement!.expiresAt}'),
                      trailing: _entitlement == null
                          ? null
                          : const Chip(label: Text('Entitled')),
                    ),
                    const Divider(),
                    Text('Comments',
                        style: Theme.of(context).textTheme.titleMedium),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Expanded(
                          child: TextField(
                            key: const ValueKey('comment-field'),
                            controller: _commentController,
                            decoration: const InputDecoration(
                              hintText: 'Add a comment…',
                              border: OutlineInputBorder(),
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        FilledButton(
                            onPressed: _postComment, child: const Text('Post')),
                      ],
                    ),
                    if (_comments.isEmpty)
                      const Padding(
                        padding: EdgeInsets.symmetric(vertical: 16),
                        child: Text('No comments yet'),
                      )
                    else
                      for (final c in _comments)
                        ListTile(
                          key: ValueKey('comment-${c.id}'),
                          leading: const CircleAvatar(
                              child: Icon(Icons.person, size: 18)),
                          title: Text(c.body),
                          subtitle: Text(
                              '${c.userId}${c.createdAt != null ? ' • ${c.createdAt}' : ''} • ${c.likeCount} likes'),
                        ),
                  ],
                );
              },
            ),
    );
  }
}
