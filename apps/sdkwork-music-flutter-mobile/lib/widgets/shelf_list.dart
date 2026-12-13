import 'package:flutter/material.dart';

import '../models/music.dart';
import 'shelf_item.dart';

class ShelfList extends StatelessWidget {
  final List<MusicHomeShelf> shelves;

  const ShelfList({super.key, required this.shelves});

  @override
  Widget build(BuildContext context) {
    return ListView.builder(
      key: const ValueKey('shelf-list'),
      itemCount: shelves.length,
      itemBuilder: (context, index) {
        final shelf = shelves[index];
        return ShelfItem(key: ValueKey('shelf-${shelf.id}'), shelf: shelf);
      },
    );
  }
}
