import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../models/music.dart';
import '../services/music_service.dart';
import '../widgets/common_widgets.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  List<MusicDownloadEntitlement> _entitlements = [];
  List<MusicAiGenerationNotification> _notifications = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    if (mounted) setState(() => _loading = true);
    final entitlements = await musicService.listDownloadEntitlements();
    final notifications = await musicService.listGenerationNotifications();
    if (!mounted) return;
    setState(() {
      _entitlements = entitlements;
      _notifications = notifications;
      _loading = false;
    });
  }

  Future<void> _markRead(MusicAiGenerationNotification n) async {
    setState(() {
      _notifications = _notifications
          .map((e) => e.id == n.id ? e.copyWith(status: 'read') : e)
          .toList();
    });
    await musicService.updateGenerationNotification(n.id, 'read');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Profile'),
        actions: [DemoBadge(demo: musicService.demoMode)],
      ),
      body: _loading
          ? const LoadingView()
          : RefreshIndicator(
              onRefresh: _load,
              child: ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  ListTile(
                    leading: const CircleAvatar(child: Icon(Icons.person)),
                    title: const Text('SDKWork Listener'),
                    subtitle: Text(musicService.baseUrl),
                  ),
                  ListTile(
                    leading: const Icon(Icons.science_outlined),
                    title: const Text('Demo mode'),
                    subtitle: Text(musicService.demoMode
                        ? 'Showing demo data (backend unreachable)'
                        : 'Connected to backend'),
                  ),
                  ListTile(
                    leading: const Icon(Icons.notifications_outlined),
                    title: const Text('Generation notifications'),
                    trailing: const Icon(Icons.chevron_right),
                    onTap: () => context.push('/notifications'),
                  ),
                  const SizedBox(height: 16),
                  Text('Download entitlements',
                      style: Theme.of(context).textTheme.titleMedium),
                  if (_entitlements.isEmpty)
                    const Padding(
                      padding: EdgeInsets.symmetric(vertical: 8),
                      child: Text('No entitlements'),
                    )
                  else
                    for (final e in _entitlements)
                      ListTile(
                        key: ValueKey('entitlement-${e.id}'),
                        leading: const Icon(Icons.download_done),
                        title: Text(e.track?.title ?? e.trackId),
                        subtitle: Text(
                            '${e.quality} • ${e.status}${e.expiresAt != null ? ' • expires ${e.expiresAt}' : ''}'),
                      ),
                  const SizedBox(height: 16),
                  Text('Recent generation notifications',
                      style: Theme.of(context).textTheme.titleMedium),
                  if (_notifications.isEmpty)
                    const Padding(
                      padding: EdgeInsets.symmetric(vertical: 8),
                      child: Text('No notifications'),
                    )
                  else
                    for (final n in _notifications)
                      ListTile(
                        key: ValueKey('profile-notif-${n.id}'),
                        leading: Icon(n.status == 'read'
                            ? Icons.mark_email_read_outlined
                            : Icons.mark_email_unread_outlined),
                        title: Text(n.title ?? n.notificationType),
                        subtitle: Text(n.body ?? n.status),
                        trailing: n.status == 'read'
                            ? null
                            : TextButton(
                                onPressed: () => _markRead(n),
                                child: const Text('Mark read'),
                              ),
                        onTap: () {
                          if (n.taskId.isNotEmpty) {
                            context.push('/generations/${n.taskId}');
                          }
                        },
                      ),
                  const SizedBox(height: 24),
                  const AboutListTile(
                    applicationName: 'SDKWork Music',
                    aboutBoxChildren: [
                      Padding(
                        padding: EdgeInsets.all(8),
                        child: Text(
                            'Suno-aligned create, discovery, library and simulated playback. Audio plugins are not bundled; playback progress is simulated while play events are still reported.'),
                      ),
                    ],
                  ),
                ],
              ),
            ),
    );
  }
}
