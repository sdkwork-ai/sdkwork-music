import 'dart:async';

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../models/music.dart';
import '../services/music_service.dart';
import '../services/player_controller.dart';
import '../widgets/common_widgets.dart';

class GenerationScreen extends StatefulWidget {
  final String generationId;

  const GenerationScreen({super.key, required this.generationId});

  @override
  State<GenerationScreen> createState() => _GenerationScreenState();
}

class _GenerationScreenState extends State<GenerationScreen> {
  MusicAiGenerationTask? _task;
  List<MusicAiGenerationEvent> _events = [];
  bool _loading = true;
  Timer? _pollTimer;

  static const _terminal = {'succeeded', 'failed', 'cancelled', 'expired'};

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _pollTimer?.cancel();
    super.dispose();
  }

  Future<void> _load({bool silent = false}) async {
    if (!silent && mounted) setState(() => _loading = true);
    final task = await musicService.retrieveGeneration(widget.generationId);
    final events = await musicService.listGenerationEvents(widget.generationId);
    if (!mounted) return;
    setState(() {
      if (task != null) _task = task;
      if (events.isNotEmpty || _events.isEmpty) _events = events;
      _loading = false;
    });
    _syncPolling();
  }

  void _syncPolling() {
    final status = _task?.status ?? '';
    if (_terminal.contains(status)) {
      _pollTimer?.cancel();
      _pollTimer = null;
    } else {
      _pollTimer ??= Timer.periodic(const Duration(seconds: 3), (_) {
        _load(silent: true);
      });
    }
  }

  Color _statusColor(String status) => switch (status) {
        'succeeded' => Colors.green,
        'failed' || 'cancelled' || 'expired' => Colors.red,
        'running' ||
        'submitted' ||
        'routing' ||
        'waiting_webhook' =>
          Colors.orange,
        _ => Colors.grey,
      };

  MusicTrack _variantTrack(MusicAiGenerationVariant v) {
    final task = _task;
    return MusicTrack(
      id: v.audioAssetId ?? v.id,
      title: v.title.isEmpty ? (task?.prompt ?? v.id) : v.title,
      artistName: task?.providerModel ?? task?.providerCode,
      durationSeconds:
          v.durationSeconds ?? task?.requestedDurationSeconds ?? 90,
      slug: v.id,
      audio: v.audio,
    );
  }

  void _openCreate(String mode, MusicAiGenerationVariant v) {
    final task = _task;
    final reference = v.audio?.bestUrl ?? '';
    final query = <String, String>{
      'mode': mode,
      if ((task?.prompt ?? '').isNotEmpty) 'prompt': task!.prompt,
      if ((task?.lyricsPrompt ?? '').isNotEmpty) 'lyrics': task!.lyricsPrompt!,
      'style': (task?.styleTags ?? const []).join(','),
      if (reference.isNotEmpty) 'referenceDriveUri': reference,
    };
    // Shell branch route: go() switches branch (push() here
    // duplicates shell page keys).
    context.go(Uri(path: '/create', queryParameters: query).toString());
  }

  Future<void> _likeVariant(MusicAiGenerationVariant v) async {
    await musicService.createRecommendationFeedback('track', v.id, 'like');
    if (!mounted) return;
    ScaffoldMessenger.of(context)
        .showSnackBar(const SnackBar(content: Text('Variant liked')));
  }

  Future<void> _saveVariant(MusicAiGenerationVariant v) async {
    await musicService.addLibraryItem('track', v.id, source: 'generation');
    if (!mounted) return;
    ScaffoldMessenger.of(context)
        .showSnackBar(const SnackBar(content: Text('Saved to library')));
  }

  void _downloadVariant(MusicAiGenerationVariant v) {
    final url = v.audio?.bestUrl;
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(
      content: Text(url == null
          ? 'No downloadable audio for this variant yet'
          : 'Download entitlement required for: $url'),
    ));
  }

  @override
  Widget build(BuildContext context) {
    final task = _task;
    return Scaffold(
      appBar: AppBar(
        title: const Text('Generation'),
        actions: [
          DemoBadge(demo: musicService.demoMode),
          IconButton(
            icon: const Icon(Icons.refresh),
            tooltip: 'Refresh',
            onPressed: () => _load(),
          ),
        ],
      ),
      body: _loading && task == null
          ? const LoadingView()
          : task == null
              ? const EmptyView('Generation not found')
              : ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    Row(
                      children: [
                        Chip(
                          avatar: Icon(Icons.circle,
                              size: 10, color: _statusColor(task.status)),
                          label: Text(
                              task.status.isEmpty ? 'queued' : task.status),
                        ),
                        const SizedBox(width: 8),
                        Text('${task.providerCode}/${task.providerModel}'),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Text(task.prompt,
                        style: Theme.of(context).textTheme.titleLarge),
                    if ((task.lyricsPrompt ?? '').isNotEmpty) ...[
                      const SizedBox(height: 8),
                      Text(task.lyricsPrompt!,
                          style: Theme.of(context).textTheme.bodyMedium),
                    ],
                    if (task.styleTags.isNotEmpty) ...[
                      const SizedBox(height: 8),
                      Wrap(spacing: 8, children: [
                        for (final tag in task.styleTags)
                          Chip(label: Text(tag)),
                      ]),
                    ],
                    if (!_terminal.contains(task.status)) ...[
                      const SizedBox(height: 12),
                      const Row(children: [
                        SizedBox(
                          width: 16,
                          height: 16,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        ),
                        SizedBox(width: 8),
                        Text('Polling for updates…'),
                      ]),
                    ],
                    const SizedBox(height: 16),
                    Text('Variants',
                        style: Theme.of(context).textTheme.titleMedium),
                    if (task.variants.isEmpty)
                      const Padding(
                        padding: EdgeInsets.symmetric(vertical: 8),
                        child: Text('No variants yet'),
                      )
                    else
                      for (final v in task.variants)
                        Card(
                          key: ValueKey('variant-${v.id}'),
                          child: Padding(
                            padding: const EdgeInsets.all(12),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(v.title.isEmpty ? v.id : v.title,
                                    style: const TextStyle(
                                        fontWeight: FontWeight.bold)),
                                Text(
                                    'Duration ${formatDuration(v.durationSeconds ?? task.requestedDurationSeconds ?? 0)} • ${v.moderationStatus}'),
                                if (v.audio?.bestUrl != null)
                                  Text(v.audio!.bestUrl!,
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                      style: const TextStyle(fontSize: 12)),
                                const SizedBox(height: 8),
                                Wrap(spacing: 8, runSpacing: 8, children: [
                                  FilledButton.icon(
                                    onPressed: () => context
                                        .read<PlayerController>()
                                        .playTrack(_variantTrack(v)),
                                    icon: const Icon(Icons.play_arrow),
                                    label: const Text('Play'),
                                  ),
                                  OutlinedButton.icon(
                                    onPressed: () => _likeVariant(v),
                                    icon: const Icon(Icons.favorite_border),
                                    label: const Text('Like'),
                                  ),
                                  OutlinedButton.icon(
                                    onPressed: () => _downloadVariant(v),
                                    icon: const Icon(Icons.download),
                                    label: const Text('Download'),
                                  ),
                                  OutlinedButton.icon(
                                    onPressed: () => _saveVariant(v),
                                    icon: const Icon(Icons.library_add),
                                    label: const Text('Save'),
                                  ),
                                  OutlinedButton.icon(
                                    onPressed: () => _openCreate('extend', v),
                                    icon: const Icon(Icons.extension),
                                    label: const Text('Extend'),
                                  ),
                                  OutlinedButton.icon(
                                    onPressed: () => _openCreate('cover', v),
                                    icon: const Icon(Icons.style),
                                    label: const Text('Cover'),
                                  ),
                                ]),
                              ],
                            ),
                          ),
                        ),
                    const SizedBox(height: 16),
                    Text('Events',
                        style: Theme.of(context).textTheme.titleMedium),
                    if (_events.isEmpty)
                      const Padding(
                        padding: EdgeInsets.symmetric(vertical: 8),
                        child: Text('No events yet'),
                      )
                    else
                      for (final e in _events)
                        ListTile(
                          key: ValueKey('event-${e.id}'),
                          leading: const Icon(Icons.timeline),
                          title: Text(e.eventType.isEmpty ? e.id : e.eventType),
                          subtitle: Text([
                            if (e.statusAfter != null) '→ ${e.statusAfter}',
                            if (e.message != null) e.message!,
                            if (e.createdAt != null) e.createdAt!,
                          ].join(' • ')),
                        ),
                  ],
                ),
    );
  }
}
