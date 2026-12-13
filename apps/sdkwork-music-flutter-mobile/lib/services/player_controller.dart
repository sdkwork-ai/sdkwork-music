import 'dart:async';
import 'dart:math';

import 'package:flutter/widgets.dart';

import '../models/music.dart';
import 'music_service.dart';

enum PlayerRepeatMode { off, all, one }

typedef MusicRepeatMode = PlayerRepeatMode;

/// Simulated playback controller.
///
/// No audio plugin (just_audio/audioplayers) was present in the local pub
/// cache at implementation time, so this controller advances a simulated
/// progress timer (1s ticks while playing) to keep the player UI, queue and
/// play-event reporting identical to the real surface. Swap the timer body
/// for a platform audio player later without changing call sites.
class PlayerController extends ChangeNotifier {
  PlayerController({MusicService? service})
      : _service = service ?? musicService;

  final MusicService _service;
  static const String _deviceId = 'flutter-mobile-demo-device';

  List<MusicTrack> queue = const [];
  int _index = -1;
  bool isPlaying = false;
  Duration position = Duration.zero;
  bool shuffle = false;
  PlayerRepeatMode repeatMode = PlayerRepeatMode.off;

  Timer? _timer;
  String? _sessionId;
  MusicTrack? _lastReported;
  final Random _random = Random();

  MusicTrack? get currentTrack =>
      (_index >= 0 && _index < queue.length) ? queue[_index] : null;

  int get currentIndex => _index;

  Duration get duration {
    final seconds = currentTrack?.durationSeconds ?? 0;
    return Duration(seconds: seconds > 0 ? seconds : 180);
  }

  double get progress {
    final total = duration.inSeconds;
    if (total <= 0) return 0;
    return (position.inSeconds / total).clamp(0.0, 1.0);
  }

  bool isCurrent(MusicTrack track) => currentTrack?.id == track.id;

  void playTrack(MusicTrack track, {List<MusicTrack>? queue}) {
    if (queue != null && queue.isNotEmpty) {
      this.queue = List.of(queue);
      final idx = this.queue.indexWhere((t) => t.id == track.id);
      _index = idx >= 0 ? idx : 0;
      if (idx < 0) this.queue = [track, ...this.queue];
    } else if (isCurrent(track)) {
      toggle();
      return;
    } else {
      this.queue = [track];
      _index = 0;
    }
    _startAt(_index, report: true);
  }

  void _startAt(int index, {required bool report}) {
    if (index < 0 || index >= queue.length) return;
    _index = index;
    position = Duration.zero;
    isPlaying = true;
    _ensureTimer();
    final track = currentTrack;
    if (report && track != null && track.id != _lastReported?.id) {
      _lastReported = track;
      unawaited(_reportPlay(track));
    }
    notifyListeners();
  }

  Future<void> _reportPlay(MusicTrack track) async {
    try {
      await _service.recordPlayEvent(
        track.id,
        durationSeconds: track.durationSeconds,
        playedSeconds: 0,
        completionRate: 0,
      );
      if (_sessionId == null) {
        final session = await _service.createPlaybackSession(
          deviceId: _deviceId,
          currentTrackId: track.id,
          queue: queue.map((t) => t.id).toList(),
          positionMs: 0,
          playbackState: 'playing',
        );
        _sessionId = session?.id;
      } else {
        await _service.updatePlaybackSession(
          _sessionId!,
          deviceId: _deviceId,
          currentTrackId: track.id,
          queue: queue.map((t) => t.id).toList(),
          positionMs: 0,
          playbackState: 'playing',
        );
      }
    } catch (_) {
      // Fire-and-forget reporting must never break playback (the service
      // already falls back to demo mode, so this is a last-resort guard).
    }
  }

  void _ensureTimer() {
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (!isPlaying) return;
      position = position + const Duration(seconds: 1);
      if (position >= duration) {
        if (repeatMode == PlayerRepeatMode.one) {
          position = Duration.zero;
          final t = currentTrack;
          if (t != null) unawaited(_reportPlay(t));
        } else if (!next(auto: true)) {
          isPlaying = false;
          position = Duration.zero;
        }
      }
      notifyListeners();
    });
  }

  void toggle() {
    if (currentTrack == null) return;
    isPlaying = !isPlaying;
    if (isPlaying) {
      _ensureTimer();
    } else {
      _timer?.cancel();
      _timer = null;
    }
    notifyListeners();
  }

  void play() {
    if (currentTrack != null && !isPlaying) toggle();
  }

  void pause() {
    if (isPlaying) toggle();
  }

  void seek(Duration value) {
    if (value < Duration.zero) {
      position = Duration.zero;
    } else if (value > duration) {
      position = duration;
    } else {
      position = value;
    }
    notifyListeners();
  }

  bool next({bool auto = false}) {
    if (queue.isEmpty) return false;
    if (shuffle && queue.length > 1) {
      var idx = _random.nextInt(queue.length);
      if (idx == _index) idx = (idx + 1) % queue.length;
      _startAt(idx, report: true);
      return true;
    }
    if (_index + 1 < queue.length) {
      _startAt(_index + 1, report: true);
      return true;
    }
    if (repeatMode == PlayerRepeatMode.all) {
      _startAt(0, report: true);
      return true;
    }
    if (auto) return false;
    _startAt(0, report: true);
    return true;
  }

  void previous() {
    if (queue.isEmpty) return;
    if (position > const Duration(seconds: 3)) {
      position = Duration.zero;
      notifyListeners();
      return;
    }
    if (_index > 0) {
      _startAt(_index - 1, report: true);
    } else if (repeatMode == PlayerRepeatMode.all) {
      _startAt(queue.length - 1, report: true);
    } else {
      position = Duration.zero;
      notifyListeners();
    }
  }

  void toggleShuffle() {
    shuffle = !shuffle;
    notifyListeners();
  }

  void cycleRepeat() {
    repeatMode = switch (repeatMode) {
      PlayerRepeatMode.off => PlayerRepeatMode.all,
      PlayerRepeatMode.all => PlayerRepeatMode.one,
      PlayerRepeatMode.one => PlayerRepeatMode.off,
    };
    notifyListeners();
  }

  void setRepeatMode(PlayerRepeatMode mode) {
    repeatMode = mode;
    notifyListeners();
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }
}
