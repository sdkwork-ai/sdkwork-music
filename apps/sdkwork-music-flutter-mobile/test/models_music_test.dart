import 'package:flutter_test/flutter_test.dart';
import 'package:sdkwork_music_flutter_mobile/models/music.dart';
import 'package:sdkwork_music_flutter_mobile/services/demo_music_data.dart';

void main() {
  test('media resource prefers publicUrl and tolerates numeric id', () {
    final media = MusicMediaResource.fromJson({
      'id': 123,
      'kind': 'audio',
      'source': 'drive',
      'uri': 'drive://x',
      'url': 'https://cdn/x.mp3',
      'publicUrl': 'https://public/x.mp3',
      'durationSeconds': '90',
    });
    expect(media.id, '123');
    expect(media.bestUrl, 'https://public/x.mp3');
    expect(media.durationSeconds, 90);
  });

  test('track fromJson tolerates missing optional fields and string ids', () {
    final track = MusicTrack.fromJson({'id': 9007199254740993, 'title': 'T'});
    expect(track.id, '9007199254740993');
    expect(track.durationSeconds, 0);
    expect(track.tags, isEmpty);
  });

  test('demo shelves contain PC mock titles', () {
    final shelves = DemoMusicData.shelves;
    expect(shelves.first.title, 'Made for You');
    final firstTrack = shelves.first.items.first.track;
    expect(firstTrack?.title, 'Digital Dreams');
    expect(firstTrack?.artistName, 'The SDK Workers');
    expect(firstTrack?.audio?.bestUrl, contains('digital-dreams'));
  });

  test('generation task parses variants and terminal states', () {
    final task = MusicAiGenerationTask.fromJson({
      'id': 'g1',
      'prompt': 'p',
      'status': 'succeeded',
      'styleTags': ['pop'],
      'variants': [
        {'id': 'v1', 'taskId': 'g1', 'title': 'v', 'durationSeconds': 60}
      ],
    });
    expect(task.isTerminal, isTrue);
    expect(task.variants.single.durationSeconds, 60);
  });
}
