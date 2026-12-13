import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../models/music.dart';
import '../services/music_service.dart';
import '../services/player_controller.dart';

class DemoBadge extends StatelessWidget {
  final bool demo;
  const DemoBadge({super.key, required this.demo});

  @override
  Widget build(BuildContext context) {
    if (!demo) return const SizedBox.shrink();
    return const Chip(
      label: Text('Demo'),
      avatar: Icon(Icons.science_outlined, size: 16),
      visualDensity: VisualDensity.compact,
    );
  }
}

/// Reads the shared [musicService] demo flag without a rebuild storm: hosts
/// call this after their loads complete.
bool currentDemoMode() => musicService.demoMode;

class LoadingView extends StatelessWidget {
  const LoadingView({super.key});
  @override
  Widget build(BuildContext context) =>
      const Center(child: CircularProgressIndicator());
}

class EmptyView extends StatelessWidget {
  final String message;
  const EmptyView(this.message, {super.key});
  @override
  Widget build(BuildContext context) => Center(child: Text(message));
}

class ErrorView extends StatelessWidget {
  final String message;
  final VoidCallback? onRetry;
  const ErrorView(this.message, {super.key, this.onRetry});
  @override
  Widget build(BuildContext context) => Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text(message, textAlign: TextAlign.center),
            if (onRetry != null) ...[
              const SizedBox(height: 16),
              ElevatedButton(onPressed: onRetry, child: const Text('Retry')),
            ],
          ],
        ),
      );
}

String formatDuration(int seconds) {
  final s = seconds < 0 ? 0 : seconds;
  return '${s ~/ 60}:${(s % 60).toString().padLeft(2, '0')}';
}

String trackRoute(MusicTrack track) {
  final query = <String, String>{
    if (track.title.isNotEmpty) 'title': track.title,
    if ((track.artistName ?? '').isNotEmpty) 'artist': track.artistName!,
    if (track.albumTitle != null) 'albumTitle': track.albumTitle!,
    if (track.artistId.isNotEmpty) 'artistId': track.artistId,
    'durationSeconds': '${track.durationSeconds}',
  };
  return Uri(path: '/tracks/${track.id}', queryParameters: query).toString();
}

void openTrack(BuildContext context, MusicTrack track,
    {List<MusicTrack>? queue}) {
  try {
    context.read<PlayerController>().playTrack(track, queue: queue);
  } catch (_) {
    // No provider ancestor (e.g. isolated widget tests): navigation alone.
  }
  context.push(trackRoute(track));
}

/// Compact list row for a track with play toggle + tap-through support.
class TrackListTile extends StatelessWidget {
  final MusicTrack track;
  final List<MusicTrack>? queue;
  final Widget? trailing;

  const TrackListTile(
      {super.key, required this.track, this.queue, this.trailing});

  @override
  Widget build(BuildContext context) {
    return Consumer<PlayerController>(
      builder: (context, player, _) {
        final isCurrent = player.isCurrent(track);
        return ListTile(
          key: ValueKey('track-${track.id}'),
          leading: CircleAvatar(
            child: Icon(
                isCurrent && player.isPlaying ? Icons.pause : Icons.music_note,
                size: 18),
          ),
          title: Text(track.title.isEmpty ? track.id : track.title,
              maxLines: 1, overflow: TextOverflow.ellipsis),
          subtitle: Text(
              '${track.artistName ?? 'Unknown Artist'} • ${formatDuration(track.durationSeconds)}',
              maxLines: 1,
              overflow: TextOverflow.ellipsis),
          trailing: trailing ??
              IconButton(
                icon: Icon(isCurrent && player.isPlaying
                    ? Icons.pause_circle
                    : Icons.play_circle_outline),
                onPressed: () =>
                    player.playTrack(track, queue: queue ?? [track]),
              ),
          onTap: () => openTrack(context, track, queue: queue),
        );
      },
    );
  }
}
