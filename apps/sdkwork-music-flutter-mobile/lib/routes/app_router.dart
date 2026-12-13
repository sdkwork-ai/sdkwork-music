import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../screens/artist_screen.dart';
import '../screens/chart_screen.dart';
import '../screens/create_screen.dart';
import '../screens/discover_screen.dart';
import '../screens/generation_screen.dart';
import '../screens/home_screen.dart';
import '../screens/library_screen.dart';
import '../screens/notifications_screen.dart';
import '../screens/playlist_screen.dart';
import '../screens/profile_screen.dart';
import '../screens/track_screen.dart';

/// App routes:
/// Shell (bottom NavigationBar): `/`, `/discover`, `/create`, `/library`,
/// `/profile`. Outside the shell (no bottom bar): `/tracks/:id`,
/// `/playlists/:id`, `/charts/:id`, `/artists/:id`, `/generations/:id`,
/// `/notifications`.
final appRouter = GoRouter(
  initialLocation: '/',
  routes: [
    StatefulShellRoute.indexedStack(
      builder: (context, state, navigationShell) =>
          _ShellScaffold(navigationShell: navigationShell),
      branches: [
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/',
              builder: (context, state) => const HomeScreen(),
            ),
          ],
        ),
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/discover',
              builder: (context, state) => const DiscoverScreen(),
            ),
          ],
        ),
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/create',
              builder: (context, state) {
                final q = state.uri.queryParameters;
                return CreateScreen(
                  initialPrompt: q['prompt'],
                  initialLyrics: q['lyrics'],
                  initialStyle: q['style'],
                  initialMode: q['mode'],
                  referenceDriveUri: q['referenceDriveUri'],
                );
              },
            ),
          ],
        ),
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/library',
              builder: (context, state) => const LibraryScreen(),
            ),
          ],
        ),
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/profile',
              builder: (context, state) => const ProfileScreen(),
            ),
          ],
        ),
      ],
    ),
    GoRoute(
      path: '/tracks/:id',
      builder: (context, state) {
        final q = state.uri.queryParameters;
        return TrackScreen(
          trackId: state.pathParameters['id'] ?? '',
          title: q['title'],
          artistName: q['artist'],
          albumTitle: q['albumTitle'],
          artistId: q['artistId'],
          durationSeconds: int.tryParse(q['durationSeconds'] ?? ''),
        );
      },
    ),
    GoRoute(
      path: '/playlists/:id',
      builder: (context, state) => PlaylistScreen(
        playlistId: state.pathParameters['id'] ?? '',
        title: state.uri.queryParameters['title'],
      ),
    ),
    GoRoute(
      path: '/charts/:id',
      builder: (context, state) => ChartScreen(
        chartId: state.pathParameters['id'] ?? '',
        title: state.uri.queryParameters['title'],
      ),
    ),
    GoRoute(
      path: '/artists/:id',
      builder: (context, state) {
        final q = state.uri.queryParameters;
        return ArtistScreen(
          artistId: state.pathParameters['id'] ?? '',
          name: q['name'],
          albumId: q['albumId'],
          albumTitle: q['albumTitle'],
        );
      },
    ),
    GoRoute(
      path: '/generations/:id',
      builder: (context, state) => GenerationScreen(
        generationId: state.pathParameters['id'] ?? '',
      ),
    ),
    GoRoute(
      path: '/notifications',
      builder: (context, state) => const NotificationsScreen(),
    ),
  ],
);

class _ShellScaffold extends StatelessWidget {
  final StatefulNavigationShell navigationShell;

  const _ShellScaffold({required this.navigationShell});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: navigationShell,
      bottomNavigationBar: NavigationBar(
        selectedIndex: navigationShell.currentIndex,
        onDestinationSelected: (index) {
          navigationShell.goBranch(
            index,
            initialLocation: index == navigationShell.currentIndex,
          );
        },
        destinations: const [
          NavigationDestination(
              icon: Icon(Icons.home_outlined),
              selectedIcon: Icon(Icons.home),
              label: 'Home'),
          NavigationDestination(
              icon: Icon(Icons.explore_outlined),
              selectedIcon: Icon(Icons.explore),
              label: 'Discover'),
          NavigationDestination(
              icon: Icon(Icons.auto_awesome_outlined),
              selectedIcon: Icon(Icons.auto_awesome),
              label: 'Create'),
          NavigationDestination(
              icon: Icon(Icons.library_music_outlined),
              selectedIcon: Icon(Icons.library_music),
              label: 'Library'),
          NavigationDestination(
              icon: Icon(Icons.person_outline),
              selectedIcon: Icon(Icons.person),
              label: 'Profile'),
        ],
      ),
    );
  }
}
