import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../models/music.dart';
import '../services/music_service.dart';
import '../widgets/common_widgets.dart';

class ChartScreen extends StatefulWidget {
  final String chartId;
  final String? title;

  const ChartScreen({super.key, required this.chartId, this.title});

  @override
  State<ChartScreen> createState() => _ChartScreenState();
}

class _ChartScreenState extends State<ChartScreen> {
  MusicChart? _chart;
  List<MusicChartEntry> _entries = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    if (mounted) setState(() => _loading = true);
    final charts = await musicService.listCharts();
    MusicChart? chart;
    for (final c in charts) {
      if (c.id == widget.chartId) {
        chart = c;
        break;
      }
    }
    final entries = await musicService.getChartEntries(widget.chartId);
    if (!mounted) return;
    setState(() {
      _chart = chart;
      _entries = entries;
      _loading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final chart = _chart;
    return Scaffold(
      appBar: AppBar(
        title: Text(chart?.title ?? widget.title ?? 'Chart'),
        actions: [DemoBadge(demo: musicService.demoMode)],
      ),
      body: _loading
          ? const LoadingView()
          : RefreshIndicator(
              onRefresh: _load,
              child: _entries.isEmpty
                  ? ListView(
                      children: const [EmptyView('No entries in this chart')],
                    )
                  : ListView.builder(
                      itemCount: _entries.length,
                      itemBuilder: (context, i) {
                        final e = _entries[i];
                        final track = e.track;
                        final delta = e.previousRank == null
                            ? '—'
                            : e.previousRank! < e.rank
                                ? '▼ ${e.previousRank! - e.rank}'
                                : e.previousRank! > e.rank
                                    ? '▲ ${e.rank - e.previousRank!}'
                                    : '•';
                        return ListTile(
                          key: ValueKey('chart-entry-${e.id}-${e.trackId}'),
                          leading: CircleAvatar(child: Text('${e.rank}')),
                          title: Text(track?.title ?? e.trackId),
                          subtitle: Text(
                              '${track?.artistName ?? ''} • score ${e.score}'),
                          trailing: Chip(label: Text(delta)),
                          onTap: () {
                            if (track != null) {
                              context.push(trackRoute(track));
                            }
                          },
                        );
                      },
                    ),
            ),
    );
  }
}
