import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sdkwork_music_flutter_mobile/app.dart';

void main() {
  testWidgets('shows home shelves from demo fallback and navigates to Discover',
      (tester) async {
    await tester.pumpWidget(const MusicApp());
    // Let async service calls (fake HTTP in tests) resolve to demo data.
    for (var i = 0; i < 20; i++) {
      await tester.pump(const Duration(milliseconds: 100));
      if (find.text('Made for You').evaluate().isNotEmpty) break;
    }
    expect(find.text('SDKWork Music'), findsWidgets);
    expect(find.text('Made for You'), findsOneWidget);

    await tester.tap(find.text('Discover').last);
    for (var i = 0; i < 20; i++) {
      await tester.pump(const Duration(milliseconds: 100));
      if (find.text('Charts').evaluate().isNotEmpty) break;
    }
    expect(find.text('Charts'), findsWidgets);
    expect(find.byType(TextField), findsWidgets);
  });
}
