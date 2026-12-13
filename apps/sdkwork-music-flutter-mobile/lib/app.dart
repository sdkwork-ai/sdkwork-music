import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import 'auth_gate.dart';
import 'routes/app_router.dart';
import 'services/music_service.dart';
import 'services/player_controller.dart';

class MusicApp extends StatelessWidget {
  const MusicApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        Provider<MusicService>.value(value: musicService),
        ChangeNotifierProvider<PlayerController>(
          create: (_) => PlayerController(service: musicService),
        ),
      ],
      child: MaterialApp.router(
        title: 'SDKWork Music',
        theme: ThemeData(
          colorScheme: ColorScheme.fromSeed(
            seedColor: Colors.deepPurple,
            brightness: Brightness.dark,
          ),
          useMaterial3: true,
        ),
        routerConfig: appRouter,
        builder: (context, child) => AuthGate(
          child: child ?? const SizedBox.shrink(),
        ),
      ),
    );
  }
}
