import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../models/music.dart';
import '../services/music_service.dart';
import '../widgets/common_widgets.dart';

class CreateScreen extends StatefulWidget {
  final String? initialPrompt;
  final String? initialLyrics;
  final String? initialStyle;
  final String? initialMode;
  final String? referenceDriveUri;

  const CreateScreen({
    super.key,
    this.initialPrompt,
    this.initialLyrics,
    this.initialStyle,
    this.initialMode,
    this.referenceDriveUri,
  });

  @override
  State<CreateScreen> createState() => _CreateScreenState();
}

class _CreateScreenState extends State<CreateScreen> {
  final _promptController = TextEditingController();
  final _lyricsController = TextEditingController();
  final _styleController = TextEditingController();
  final _negativeController = TextEditingController();
  final _seedController = TextEditingController();

  String _mode = 'simple';
  bool _instrumental = false;
  bool _submitting = false;
  bool _loading = true;

  List<MusicAiStylePreset> _presets = [];
  List<MusicAiGenerationProviderModel> _models = [];
  final Set<String> _selectedPresetIds = {};
  String? _selectedModelKey; // providerCode|modelName
  double _duration = 90;
  double _variants = 2;

  @override
  void initState() {
    super.initState();
    _promptController.text = widget.initialPrompt ?? '';
    _lyricsController.text = widget.initialLyrics ?? '';
    _styleController.text = widget.initialStyle ?? '';
    _mode = widget.initialMode == 'simple' ? 'simple' : 'custom';
    if ((widget.initialLyrics ?? '').isNotEmpty) _mode = 'custom';
    _load();
  }

  @override
  void didUpdateWidget(CreateScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    // The shell branch keeps this State alive across go() navigations, so
    // re-apply Extend/Cover prefill when the route parameters change.
    if (widget.initialPrompt != oldWidget.initialPrompt &&
        widget.initialPrompt != null) {
      _promptController.text = widget.initialPrompt!;
    }
    if (widget.initialLyrics != oldWidget.initialLyrics &&
        widget.initialLyrics != null) {
      _lyricsController.text = widget.initialLyrics!;
    }
    if (widget.initialStyle != oldWidget.initialStyle &&
        widget.initialStyle != null) {
      _styleController.text = widget.initialStyle!;
    }
    if (widget.initialMode != null && widget.initialMode!.isNotEmpty) {
      _mode = widget.initialMode == 'simple' ? 'simple' : 'custom';
    }
  }

  @override
  void dispose() {
    _promptController.dispose();
    _lyricsController.dispose();
    _styleController.dispose();
    _negativeController.dispose();
    _seedController.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    final presets = await musicService.listStylePresets();
    final models = await musicService.listProviderModels();
    // Touch prompt templates endpoint for parity (list is available to
    // power future template insertion; failures fall back to demo).
    await musicService.listPromptTemplates();
    if (!mounted) return;
    setState(() {
      _presets = presets;
      _models = models;
      _loading = false;
      if (models.isNotEmpty) {
        final preferred = models.firstWhere(
          (m) => m.modelName == 'chirp-v4',
          orElse: () => models.first,
        );
        _selectedModelKey = '${preferred.providerCode}|${preferred.modelName}';
      }
    });
  }

  List<String> get _selectedStyleTags {
    final tags = <String>[];
    for (final p in _presets) {
      if (_selectedPresetIds.contains(p.id)) tags.addAll(p.styleTags);
    }
    final free = _styleController.text
        .split(',')
        .map((s) => s.trim())
        .where((s) => s.isNotEmpty);
    tags.addAll(free);
    return tags.toSet().toList();
  }

  MusicAiGenerationProviderModel? get _selectedModel {
    if (_models.isEmpty || _selectedModelKey == null) return null;
    for (final m in _models) {
      if ('${m.providerCode}|${m.modelName}' == _selectedModelKey) return m;
    }
    return null;
  }

  Future<void> _submit() async {
    if (_submitting) return;
    final prompt = _promptController.text.trim();
    if (prompt.isEmpty && _lyricsController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Describe your song first')),
      );
      return;
    }
    final model = _selectedModel;
    setState(() => _submitting = true);
    final task = await musicService.createGeneration(
      prompt: prompt.isEmpty ? _lyricsController.text.trim() : prompt,
      lyricsPrompt: _mode == 'custom' && !_instrumental
          ? _lyricsController.text.trim()
          : null,
      styleTags: _selectedStyleTags,
      generationMode: _mode,
      providerCode: model?.providerCode ?? 'suno',
      providerModel: model?.modelName ?? 'chirp-v4',
      referenceDriveUri: widget.referenceDriveUri,
      requestedDurationSeconds: _duration.round(),
      variantCount: _variants.round(),
      seed: int.tryParse(_seedController.text.trim()),
      negativePrompt: _negativeController.text.trim().isEmpty
          ? null
          : _negativeController.text.trim(),
      instrumental: _instrumental ? true : null,
    );
    if (!mounted) return;
    setState(() => _submitting = false);
    if (task == null || task.id.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Could not start generation. Try again.')),
      );
      return;
    }
    context.push('/generations/${task.id}');
  }

  @override
  Widget build(BuildContext context) {
    final model = _selectedModel;
    final minDur = (model?.minDurationSeconds ?? 10).toDouble();
    final maxDur = (model?.maxDurationSeconds ?? 240).toDouble();
    return Scaffold(
      appBar: AppBar(
        title: const Text('Create'),
        actions: [DemoBadge(demo: musicService.demoMode)],
      ),
      body: _loading
          ? const LoadingView()
          : ListView(
              padding: const EdgeInsets.all(16),
              children: [
                SegmentedButton<String>(
                  segments: const [
                    ButtonSegment(value: 'simple', label: Text('Simple')),
                    ButtonSegment(value: 'custom', label: Text('Custom')),
                  ],
                  selected: {_mode},
                  onSelectionChanged: (s) => setState(() => _mode = s.first),
                ),
                const SizedBox(height: 16),
                TextField(
                  key: const ValueKey('create-prompt-field'),
                  controller: _promptController,
                  decoration: InputDecoration(
                    labelText: _mode == 'simple'
                        ? 'Describe your song'
                        : 'Song title / prompt',
                    hintText: 'A sunny electropop track about coding…',
                    border: const OutlineInputBorder(),
                  ),
                  maxLines: 2,
                ),
                if (widget.referenceDriveUri != null &&
                    widget.referenceDriveUri!.isNotEmpty) ...[
                  const SizedBox(height: 8),
                  Chip(
                    avatar: const Icon(Icons.link, size: 16),
                    label: Text(
                        'Reference: ${widget.referenceDriveUri!.length > 48 ? '${widget.referenceDriveUri!.substring(0, 48)}…' : widget.referenceDriveUri!}'),
                  ),
                ],
                if (_mode == 'custom') ...[
                  const SizedBox(height: 12),
                  TextField(
                    key: const ValueKey('create-lyrics-field'),
                    controller: _lyricsController,
                    enabled: !_instrumental,
                    decoration: const InputDecoration(
                      labelText: 'Lyrics',
                      hintText: 'Write your lyrics…',
                      border: OutlineInputBorder(),
                    ),
                    maxLines: 5,
                  ),
                ],
                const SizedBox(height: 12),
                TextField(
                  controller: _styleController,
                  decoration: const InputDecoration(
                    labelText: 'Style tags (comma separated)',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 12),
                if (_presets.isNotEmpty) ...[
                  const Text('Style presets',
                      style: TextStyle(fontWeight: FontWeight.bold)),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      for (final p in _presets)
                        FilterChip(
                          key: ValueKey('style-${p.id}'),
                          label: Text(p.title),
                          selected: _selectedPresetIds.contains(p.id),
                          onSelected: (v) => setState(() {
                            if (v) {
                              _selectedPresetIds.add(p.id);
                            } else {
                              _selectedPresetIds.remove(p.id);
                            }
                          }),
                        ),
                    ],
                  ),
                  const SizedBox(height: 8),
                ],
                SwitchListTile(
                  title: const Text('Instrumental'),
                  subtitle: const Text('No vocals or lyrics'),
                  value: _instrumental,
                  onChanged: (v) => setState(() => _instrumental = v),
                ),
                DropdownButtonFormField<String>(
                  key: const ValueKey('create-model-dropdown'),
                  initialValue: _selectedModelKey,
                  decoration: const InputDecoration(
                    labelText: 'Model',
                    border: OutlineInputBorder(),
                  ),
                  items: [
                    for (final m in _models)
                      DropdownMenuItem(
                        value: '${m.providerCode}|${m.modelName}',
                        child: Text(
                            '${m.displayName.isEmpty ? m.modelName : m.displayName} (${m.providerCode}/${m.modelName})'),
                      ),
                    if (_models.isEmpty)
                      const DropdownMenuItem(
                        value: 'suno|chirp-v4',
                        child: Text('Chirp v4 (suno/chirp-v4)'),
                      ),
                  ],
                  onChanged: (v) => setState(() => _selectedModelKey = v),
                ),
                const SizedBox(height: 16),
                Text('Duration: ${_duration.round()}s '
                    '(${minDur.round()}–${maxDur.round()}s)'),
                Slider(
                  key: const ValueKey('create-duration-slider'),
                  value: _duration.clamp(minDur, maxDur),
                  min: minDur,
                  max: maxDur,
                  divisions: ((maxDur - minDur) / 5).round().clamp(1, 100),
                  label: '${_duration.round()}s',
                  onChanged: (v) => setState(() => _duration = v),
                ),
                Text('Variants: ${_variants.round()}'),
                Slider(
                  value: _variants,
                  min: 1,
                  max: _variantsMax(model),
                  divisions: (_variantsMax(model) - 1).round(),
                  label: '${_variants.round()}',
                  onChanged: (v) => setState(() => _variants = v),
                ),
                TextField(
                  controller: _negativeController,
                  decoration: const InputDecoration(
                    labelText: 'Negative prompt',
                    border: OutlineInputBorder(),
                  ),
                ),
                ExpansionTile(
                  title: const Text('Advanced'),
                  children: [
                    Padding(
                      padding: const EdgeInsets.all(8),
                      child: TextField(
                        controller: _seedController,
                        keyboardType: TextInputType.number,
                        decoration: const InputDecoration(
                          labelText: 'Seed (optional)',
                          border: OutlineInputBorder(),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                FilledButton.icon(
                  onPressed: _submitting ? null : _submit,
                  icon: _submitting
                      ? const SizedBox(
                          width: 18,
                          height: 18,
                          child: CircularProgressIndicator(strokeWidth: 2))
                      : const Icon(Icons.auto_awesome),
                  label: Text(_submitting ? 'Creating…' : 'Create song'),
                ),
              ],
            ),
    );
  }

  double _variantsMax(MusicAiGenerationProviderModel? model) {
    final m = model?.maxVariantCount ?? 0;
    return (m >= 1 && m <= 8) ? m.toDouble() : 4.0;
  }
}
