import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../models/music.dart';
import '../services/music_service.dart';
import '../widgets/common_widgets.dart';
import '../widgets/shelf_list.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  List<MusicHomeShelf> _shelves = [];
  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadShelves();
  }

  Future<void> _loadShelves() async {
    if (mounted) {
      setState(() {
        _isLoading = true;
        _error = null;
      });
    }
    try {
      final shelves = await musicService.getHomeShelves();
      if (!mounted) return;
      setState(() {
        _shelves = shelves;
        _isLoading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _error = e.toString();
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('SDKWork Music'),
        actions: [
          DemoBadge(demo: musicService.demoMode),
          IconButton(
            icon: const Icon(Icons.notifications_outlined),
            tooltip: 'Notifications',
            onPressed: () => context.push('/notifications'),
          ),
        ],
      ),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    if (_isLoading) return const LoadingView();
    if (_error != null) return ErrorView(_error!, onRetry: _loadShelves);
    if (_shelves.isEmpty) {
      return RefreshIndicator(
        onRefresh: _loadShelves,
        child: ListView(
          children: const [EmptyView('No recommendations available')],
        ),
      );
    }
    return RefreshIndicator(
      onRefresh: _loadShelves,
      child: ShelfList(shelves: _shelves),
    );
  }
}
