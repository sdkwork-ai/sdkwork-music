import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../models/music.dart';
import '../services/player_controller.dart';
import 'common_widgets.dart';

class TrackCard extends StatelessWidget {
  final MusicTrack track;
  final List<MusicTrack>? queue;
  final VoidCallback? onTap;
  final VoidCallback? onPlay;

  const TrackCard({
    super.key,
    required this.track,
    this.queue,
    this.onTap,
    this.onPlay,
  });

  @override
  Widget build(BuildContext context) {
    return Consumer<PlayerController>(
      builder: (context, player, _) {
        final isCurrent = player.isCurrent(track);
        final playing = isCurrent && player.isPlaying;
        return SizedBox(
          width: 160,
          child: Card(
            clipBehavior: Clip.antiAlias,
            child: InkWell(
              onTap: onTap ?? () => openTrack(context, track, queue: queue),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: Container(
                      width: double.infinity,
                      decoration: const BoxDecoration(
                        gradient: LinearGradient(
                          colors: [Colors.deepPurple, Colors.indigo],
                          begin: Alignment.topLeft,
                          end: Alignment.bottomRight,
                        ),
                      ),
                      child: Stack(
                        alignment: Alignment.center,
                        children: [
                          const Icon(Icons.music_note,
                              size: 48, color: Colors.white70),
                          IconButton(
                            key: ValueKey('track-play-${track.id}'),
                            icon: Icon(
                              playing
                                  ? Icons.pause_circle_filled
                                  : Icons.play_circle_filled,
                              size: 44,
                              color: Colors.white,
                            ),
                            onPressed: onPlay ??
                                () => player.playTrack(track,
                                    queue: queue ?? [track]),
                          ),
                        ],
                      ),
                    ),
                  ),
                  Padding(
                    padding: const EdgeInsets.all(8),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          track.title.isEmpty ? track.id : track.title,
                          style: const TextStyle(
                              fontWeight: FontWeight.bold, fontSize: 14),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                        Text(
                          track.artistName ?? 'Unknown Artist',
                          style:
                              TextStyle(color: Colors.grey[600], fontSize: 12),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                        Text(
                          formatDuration(track.durationSeconds),
                          style:
                              TextStyle(color: Colors.grey[500], fontSize: 12),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }
}
