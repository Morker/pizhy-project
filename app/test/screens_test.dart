import 'dart:io';

import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:idb_shim/idb_client_memory.dart';
import 'package:material_ui/material_ui.dart';
import 'package:pizhy/art/art.dart';
import 'package:pizhy/core/look.dart';
import 'package:pizhy/data/app_state.dart';
import 'package:pizhy/data/store.dart';
import 'package:pizhy/screens/catch_flow.dart';
import 'package:pizhy/screens/collection_screen.dart';
import 'package:pizhy/screens/settings_screen.dart';

void main() {
  final photo = File('assets/art/fish_siakap.png').readAsBytesSync();
  setUpAll(() async {
    TestWidgetsFlutterBinding.ensureInitialized();
    for (final (f, a) in [('Sofia Sans', 'SofiaSans'), ('Sofia Sans Extra Condensed', 'SofiaSansExtraCondensed')]) {
      await (FontLoader(f)..addFont(rootBundle.load('assets/fonts/$a.ttf'))).load();
    }
    await Art.load();
  });

  Future<AppState> start(WidgetTester t, Widget Function(AppState) screen, {int fish = 0, Size size = const Size(360, 640), double text = 1.3, int lang = 1}) async {
    final a = (await t.runAsync(() async {
      final a = AppState(await Store.open(newIdbFactoryMemory()))..lang = lang;
      for (var i = 0; i < fish; i++) {
        await a.add(
          NewCatch(photo: photo, fromCamera: i.isEven, caughtAt: DateTime(2026, 12 - i, 3))
            ..fish = ['siakap', 'toman', 'peacock_bass', 'kelah', 'unknown'][i % 5]
            ..cm = 20 + i * 13,
        );
      }
      return a;
    }))!;
    t.view
      ..physicalSize = size * 2
      ..devicePixelRatio = 2;
    addTearDown(t.view.reset);
    await t.pumpWidget(
      App(
        state: a,
        child: MaterialApp(
          theme: pizhyTheme,
          builder: (c, child) => MediaQuery(
            data: MediaQuery.of(c).copyWith(textScaler: TextScaler.linear(text)),
            child: child!,
          ),
          home: Scaffold(body: screen(a)),
        ),
      ),
    );
    await t.pump(const Duration(milliseconds: 400));
    return a;
  }

  Future<void> settle(WidgetTester t) async {
    for (var i = 0; i < 6; i++) {
      await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 20)));
      await t.pump(const Duration(milliseconds: 150));
    }
  }

  testWidgets('photo, fish and length put a catch in the tank', (t) async {
    final a = await start(t, (_) => CatchFlow(photo: photo), size: const Size(390, 844), text: 1, lang: 0);
    await t.enterText(find.byType(TextField), 'barra');
    await t.pump();
    await t.tap(find.text('Barramundi'));
    await t.pump();
    await t.tap(find.text('Add my catch'), warnIfMissed: false);
    await settle(t);
    expect(a.all, isEmpty, reason: 'no length yet');
    await t.enterText(find.byType(TextField).first, '64');
    await t.pump();
    await t.tap(find.text('Add my catch'));
    await settle(t);
    expect((a.tank.single.fish, a.tank.single.cm), ('siakap', 64));
    expect(find.text('Your siakap is in the tank'), findsOneWidget);
    expect(find.textContaining('no verified badge'), findsOneWidget);
  });

  testWidgets('a full tank asks which fish to swap', (t) async {
    final a = await start(t, (_) => CatchFlow(photo: photo), fish: 10, size: const Size(390, 844), text: 1, lang: 0);
    await t.tap(find.text('Toman'));
    await t.pump();
    await t.enterText(find.byType(TextField).first, '71');
    await t.pump();
    await t.tap(find.text('Add my catch'));
    await settle(t);
    expect(a.all.length, 10);
    final old = a.tank.first;
    await t.tap(find.text('${a.fishName(old.fish)}, ${old.cm} cm'));
    await t.pump();
    await t.tap(find.text('Swap in my toman'));
    await settle(t);
    expect((a.all.length, a.tank.length, a.byId(old.id)!.inTank, a.tank.first.cm), (11, 10, false, 71));
  });

  // small phone, large text, Malay: nothing may overflow (an overflow fails the test)
  testWidgets('small phone with large text: collection', (t) async {
    await start(t, (_) => CollectionView(onSnap: () {}, onSeeTank: () {}), fish: 10);
    await t.tap(find.text('Terpanjang'));
    await t.pump();
    await t.tap(find.text('Ikan'));
    await t.pump();
    await t.drag(find.byType(ListView).first, const Offset(0, -900));
    await t.pump();
  });
  testWidgets('small phone with large text: empty collection', (t) async => start(t, (_) => CollectionView(onSnap: () {}, onSeeTank: () {})));
  testWidgets('small phone with large text: settings', (t) async => start(t, (_) => const SettingsScreen()));
  testWidgets('small phone with large text: catch card and editor', (t) async {
    await start(t, (_) => CollectionView(onSnap: () {}, onSeeTank: () {}), fish: 3);
    await t.tap(find.textContaining('Siakap').first);
    await settle(t);
    await t.tap(find.text('Tambah butiran'));
    await settle(t);
    expect(find.text('Simpan perubahan'), findsOneWidget);
    await t.drag(find.byType(SingleChildScrollView).last, const Offset(0, -1500));
    await t.pump();
  });
}
