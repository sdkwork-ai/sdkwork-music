import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../models/music.dart';
import '../services/music_service.dart';
import '../widgets/common_widgets.dart';

class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key});

  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  List<MusicAiGenerationNotification> _items = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    if (mounted) setState(() => _loading = true);
    final items = await musicService.listGenerationNotifications();
    if (!mounted) return;
    setState(() {
      _items = items;
      _loading = false;
    });
  }

  Future<void> _update(MusicAiGenerationNotification n, String status) async {
    setState(() {
      _items = _items
          .map((e) => e.id == n.id ? e.copyWith(status: status) : e)
          .toList();
    });
    await musicService.updateGenerationNotification(n.id, status);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        actions: [DemoBadge(demo: musicService.demoMode)],
      ),
      body: _loading
          ? const LoadingView()
          : RefreshIndicator(
              onRefresh: _load,
              child: _items.isEmpty
                  ? ListView(
                      children: const [EmptyView('No notifications')],
                    )
                  : ListView.builder(
                      itemCount: _items.length,
                      itemBuilder: (context, i) {
                        final n = _items[i];
                        return ListTile(
                          key: ValueKey('notification-${n.id}'),
                          leading: Icon(n.status == 'read'
                              ? Icons.mark_email_read_outlined
                              : Icons.mark_email_unread_outlined),
                          title: Text(n.title ?? n.notificationType),
                          subtitle: Text([
                            if (n.body != null) n.body!,
                            n.status,
                            if (n.createdAt != null) n.createdAt!,
                          ].join(' • ')),
                          trailing: PopupMenuButton<String>(
                            key: ValueKey('notif-menu-${n.id}'),
                            onSelected: (v) => _update(n, v),
                            itemBuilder: (context) => const [
                              PopupMenuItem(
                                  value: 'read', child: Text('Mark read')),
                              PopupMenuItem(
                                  value: 'archived', child: Text('Archive')),
                            ],
                          ),
                          onTap: () {
                            if (n.taskId.isNotEmpty) {
                              context.push('/generations/${n.taskId}');
                            }
                          },
                        );
                      },
                    ),
            ),
    );
  }
}
