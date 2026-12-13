import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:sdkwork_music_flutter_mobile/app.dart';

Future<void> _pumpUntil(WidgetTester tester, Finder finder) async {
  for (var i = 0; i < 30; i++) {
    await tester.pump(const Duration(milliseconds: 100));
    if (finder.evaluate().isNotEmpty) return;
  }
}

void main() {
  testWidgets('detail routes resolve demo data', (tester) async {
    tester.view.physicalSize = const Size(800, 1800);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(const MusicApp());
    await _pumpUntil(tester, find.text('Made for You'));
    final context = tester.element(find.byType(Navigator).first);

    GoRouter.of(context).push(
        '/tracks/track-1?title=Digital%20Dreams&artist=The%20SDK%20Workers&durationSeconds=245');
    await _pumpUntil(tester, find.text('Digital Dreams'));
    expect(find.text('Digital Dreams'), findsWidgets);
    await _pumpUntil(tester, find.text('Comments'));
    expect(find.text('Comments'), findsOneWidget);
    expect(find.text('Extend'), findsOneWidget);

    await tester.tap(find.text('Extend'));
    await _pumpUntil(tester, find.byKey(const ValueKey('create-prompt-field')));
    expect(find.byKey(const ValueKey('create-prompt-field')), findsOneWidget);
    await tester.pump(const Duration(milliseconds: 100));

    GoRouter.of(context).push('/generations/demo-generation-1');
    await _pumpUntil(tester, find.text('Variants'));
    expect(find.text('Variants'), findsOneWidget);
    expect(find.text('Play'), findsWidgets);
  });
}
