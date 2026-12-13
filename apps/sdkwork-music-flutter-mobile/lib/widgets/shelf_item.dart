import 'package:flutter/material.dart';

import '../models/music.dart';
import 'playlist_card.dart';
import 'track_card.dart';

class ShelfItem extends StatelessWidget {
  final MusicHomeShelf shelf;

  const ShelfItem({super.key, required this.shelf});

  @override
  Widget build(BuildContext context) {
    return Column(
      key: ValueKey('shelf-${shelf.id}'),
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  shelf.title,
                  style: Theme.of(context).textTheme.titleLarge,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              if (shelf.shelfType.isNotEmpty)
                Chip(label: Text(shelf.shelfType)),
            ],
          ),
        ),
        SizedBox(
          height: 210,
          child: ListView.builder(
            scrollDirection: Axis.horizontal,
            itemCount: shelf.items.length,
            itemBuilder: (context, index) {
              final item = shelf.items[index];
              final card = _buildItemCard(item);
              if (card == null) return const SizedBox.shrink();
              return Padding(
                padding: const EdgeInsets.symmetric(horizontal: 8),
                child: card,
              );
            },
          ),
        ),
      ],
    );
  }

  Widget? _buildItemCard(MusicRecommendationItem item) {
    final track = item.track;
    if (track != null) {
      // track.audio?.bestUrl is retained on the model for future audio use;
      // the simulated player does not stream it yet.
      return TrackCard(key: ValueKey('shelf-track-${track.id}'), track: track);
    }
    final playlist = item.playlist;
    if (playlist != null) {
      return PlaylistCard(
          key: ValueKey('shelf-playlist-${playlist.id}'), playlist: playlist);
    }
    return null;
  }
}
