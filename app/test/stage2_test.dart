import 'dart:io';

import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:idb_shim/idb_client_memory.dart';
import 'package:material_ui/material_ui.dart';
import 'package:pizhy/art/art.dart';
import 'package:pizhy/core/look.dart';
import 'package:pizhy/core/room_items.dart';
import 'package:pizhy/data/app_state.dart';
import 'package:pizhy/data/progress.dart';
import 'package:pizhy/data/store.dart';
import 'package:pizhy/main.dart';
import 'package:pizhy/screens/decorate_screen.dart';
import 'package:pizhy/screens/share_sheet.dart';

/// The real app from the first screen, on a phone with a small screen, large text and Malay unless said otherwise.
/// Anything that does not fit fails the test by itself.
void main() {
  final photo = File('assets/art/fish_siakap.png').readAsBytesSync();
  setUpAll(() async {
    TestWidgetsFlutterBinding.ensureInitialized();
    for (final (f, a) in [('Sofia Sans', 'SofiaSans'), ('Sofia Sans Extra Condensed', 'SofiaSansExtraCondensed')]) {
      await (FontLoader(f)..addFont(rootBundle.load('assets/fonts/$a.ttf'))).load();
    }
    await Art.load();
  });

  var clock = DateTime.utc(2026, 12, 1, 2);
  setUp(() => clock = DateTime.utc(2026, 12, 1, 2));

  Future<void> settle(WidgetTester t, [int n = 8]) async {
    for (var i = 0; i < n; i++) {
      await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 60)));
      await t.pump(const Duration(milliseconds: 200));
    }
  }

  Future<AppState> start(WidgetTester t, {int fish = 1, int days = 0, void Function(Progress)? has, Size size = const Size(360, 640), double text = 1.3, int lang = 1}) async {
    t.view
      ..physicalSize = size * 2
      ..devicePixelRatio = 2;
    t.platformDispatcher.textScaleFactorTestValue = text;
    addTearDown(t.view.reset);
    addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
    final a = (await t.runAsync(() async {
      final a = AppState(await Store.open(newIdbFactoryMemory()), now: () => clock)..lang = lang;
      for (var i = 0; i < fish; i++) {
        await a.add(NewCatch(photo: photo, fromCamera: true, caughtAt: clock)
          ..fish = ['siakap', 'toman', 'peacock_bass'][i % 3]
          ..cm = 40 + i * 9);
      }
      await a.takeBadges();
      return a;
    }))!;
    has?.call(a.progress);
    clock = clock.add(Duration(days: days));
    await t.pumpWidget(PizhyApp(state: a));
    await settle(t);
    return a;
  }

  /// Leaves no timer running.
  Future<void> end(WidgetTester t) async {
    await t.pump(const Duration(seconds: 8));
    await t.pumpWidget(const Text('', textDirection: TextDirection.ltr));
    await t.pump(const Duration(seconds: 8));
  }

  testWidgets('try an item on, buy it, and it stays; leaving without buying puts the room back', (t) async {
    final a = await start(t, has: (p) => p.coins = 500);
    await t.tap(find.text('Hias'));
    await settle(t);
    final item = roomItems['tank']!.firstWhere((i) => i.price > 0 && i.price <= 500), before = a.look.tank;
    await t.scrollUntilVisible(find.text(item.ms), 120, scrollable: find.byType(Scrollable).last);
    await t.tap(find.text(item.ms).first);
    await settle(t);
    expect(a.look.tank, before, reason: 'only tried on');
    await t.tap(find.text('Selesai'));
    await settle(t);
    expect(find.text('Keluar tanpa membeli?'), findsOneWidget);
    await t.tap(find.text('Terus menghias'));
    await settle(t);
    await t.tap(find.text('Beli ${item.price}'));
    await settle(t);
    expect((a.look.tank, a.progress.coins), (item.id, 500 - item.price));
    await t.tap(find.text('Selesai'));
    await settle(t);
    expect(find.byType(DecorateScreen), findsNothing);
    await end(t);
  });

  testWidgets('every kind of item fits, and too few coins shows how to get more', (t) async {
    final a = await start(t, has: (p) => p.coins = 0);
    await t.tap(find.text('Hias'));
    await settle(t, 4);
    for (final g in roomGroups.entries) {
      await Scrollable.ensureVisible(t.element(find.text(g.value[1]).first), alignment: .5);
      await t.pump(const Duration(milliseconds: 300));
      await t.tap(find.text(g.value[1]).first);
      await t.pump(const Duration(milliseconds: 300));
    }
    final rug = roomItems['rug']!.firstWhere((i) => i.price > 0);
    await t.tap(find.text(rug.ms).first);
    await settle(t, 4);
    await t.tap(find.text('Dapatkan syiling'));
    await settle(t, 4);
    expect(find.text('Dapatkan lagi syiling'), findsOneWidget);
    expect(a.progress.owned, isEmpty);
    await end(t);
  });

  testWidgets('clean and feed on the next day: a day and a token, no coins', (t) async {
    final a = await start(t, days: 1), coins = a.progress.coins;
    expect((a.dirt, a.pale), (1, 1));
    await t.tap(find.text('Cuci tangki'));
    await settle(t);
    await t.tap(find.text('Cucikan untuk saya'));
    await settle(t, 16);
    expect(a.cleanDue, false);
    await t.tap(find.text('Beri makan'));
    await settle(t);
    expect((a.feedDue, a.progress.coins, a.progress.tokens, a.streak), (false, coins, 1, 1));
    await settle(t, 12);
    await t.pump(const Duration(seconds: 7));
    await t.tap(find.text('1 hari'));
    await settle(t, 4);
    expect(find.text('Token hari ini diterima'), findsOneWidget);
    await end(t);
  });

  testWidgets('rubbing the glass cleans it', (t) async {
    final a = await start(t, days: 3, size: const Size(390, 844), text: 1);
    await t.tap(find.text('Cuci tangki'));
    await settle(t);
    final g = await t.startGesture(const Offset(20, 330));
    for (var y = 330.0; y < 600 && a.cleanDue; y += 22) {
      for (var x = 20.0; x <= 370; x += 25) {
        await g.moveTo(Offset(x, y));
      }
    }
    await g.up();
    await settle(t, 10);
    expect(a.cleanDue, false);
    await end(t);
  });

  testWidgets('a token gives a capsule, and the prize goes into the room or tank', (t) async {
    final a = await start(t, has: (p) => p.tokens = 1);
    await t.tap(find.bySemanticsLabel(RegExp('Buka mesin kapsul')));
    await settle(t);
    await t.tap(find.text('Masukkan token'));
    await settle(t);
    expect((a.progress.tokens, a.progress.capsule), (0, Capsule.tokenIn));
    await t.tap(find.text('Pusing pemegang').last);
    await settle(t, 16);
    expect(a.progress.capsule, Capsule.out);
    await t.tap(find.text('Buka kapsul'));
    await settle(t);
    final won = prizeById(a.progress.won.single)!;
    expect(find.text(won.ms), findsWidgets);
    await t.tap(find.text(won.group == 'inside' ? 'Letak dalam tangki' : 'Letak dalam bilik'));
    await settle(t);
    expect(a.look.has(won.group, won.id), true);
    await end(t);
  });

  testWidgets('prizes and chances, and choosing one with repeats', (t) async {
    final a = await start(t, has: (p) => p..repeats = 3..won = {'stool'});
    await t.tap(find.bySemanticsLabel(RegExp('Buka mesin kapsul')));
    await settle(t, 4);
    await t.tap(find.text('Hadiah dan peluang'));
    await settle(t, 4);
    await t.scrollUntilVisible(find.text('Guli'), 200, scrollable: find.byType(Scrollable).last);
    await t.ensureVisible(find.text('Guli'));
    await t.pump();
    await t.tap(find.text('Guli'));
    await settle(t, 4);
    await t.tap(find.text('Tukar'));
    await settle(t, 4);
    expect((a.progress.repeats, a.progress.won.contains('marbles')), (0, true));
    await end(t);
  });

  testWidgets('new badges are told in the room and marked in the collection', (t) async {
    final a = await start(t, fish: 0);
    await t.runAsync(() => a.add(NewCatch(photo: photo, fromCamera: true, caughtAt: clock)
      ..fish = 'siakap'
      ..cm = 50));
    await settle(t, 10);
    expect(find.text('Tangkapan pertama'), findsOneWidget);
    expect(a.progress.coins, 40);
    await t.ensureVisible(find.text('Lihat semua lencana'));
    await t.tap(find.text('Lihat semua lencana'));
    await settle(t, 4);
    expect(find.text('1 daripada 11 lencana diperoleh'), findsOneWidget);
    expect(find.text('Baru'), findsOneWidget);
    await end(t);
  });

  testWidgets('day 7 of care: one panel with the badge and three tokens', (t) async {
    final a = await start(t, days: 1, has: (p) => p
      ..streak = 6
      ..doneDay = dayOf(clock)
      ..cleanDay = dayOf(clock) + 1);
    final coins = a.progress.coins;
    await t.tap(find.text('Beri makan'));
    await settle(t, 14);
    expect(find.text('7 hari menjaga ikan'), findsOneWidget);
    expect(find.text('+3 token'), findsOneWidget);
    expect((a.streak, a.progress.tokens, a.progress.coins, a.progress.badges.contains('days7')), (7, 3, coins, true));
    await t.ensureVisible(find.text('Selesai'));
    await t.tap(find.text('Selesai'));
    await settle(t, 6);
    expect(find.textContaining('minggu penuh'), findsNothing);
    await end(t);
  });

  for (final (name, size) in [('turned with the button', const Size(360, 640)), ('phone really on its side', const Size(640, 360))]) {
    testWidgets('sideways: $name', (t) async {
      final a = await start(t, fish: 3, days: 3, size: size, has: (p) => p..tokens = 12..coins = 400);
      if (size.width < size.height) {
        await t.tap(find.bySemanticsLabel('Pusing melintang'));
        await settle(t);
      }
      expect(isWide(t.element(find.text('Bilik saya'))), true);
      await t.tap(find.text('Hias'));
      await settle(t, 5);
      await t.tap(find.text('Selesai'));
      await settle(t, 5);
      await t.tap(find.bySemanticsLabel(RegExp('Buka mesin kapsul')));
      await settle(t, 5);
      expect(find.text('Masukkan token'), findsOneWidget);
      await t.tap(find.bySemanticsLabel('Kembali ke bilik'));
      await settle(t, 5);
      await t.tap(find.text('Cuci tangki'));
      await settle(t, 5);
      await t.tap(find.text('Nanti dulu'));
      await settle(t, 5);
      expect(a.dirt, 3);
      await t.tap(find.bySemanticsLabel('Masuk ke dalam tangki'));
      await settle(t, 5);
      await t.tap(find.text('Saiz sebenar'));
      await settle(t, 5);
      await end(t);
    });
  }

  testWidgets('the test room has only the finished fish and everything unlocked, and leaves the own room alone', (t) async {
    final a = await start(t, has: (p) => p.coins = 7), before = '${a.progress.toJson()} ${a.look.toJson()}';
    await t.tap(find.bySemanticsLabel('Tetapan'));
    await settle(t, 4);
    for (var i = 0; i < 7; i++) {
      await t.tapAt(const Offset(200, 40));
      await t.pump(const Duration(milliseconds: 400));
    }
    await settle(t, 4);
    await t.tap(find.text('Buka bilik ujian'));
    await settle(t, 10);
    expect(find.text('Bilik ujian'), findsOneWidget);
    final b = App.read(t.element(find.text('Bilik ujian')));
    expect([for (final c in b.tank) c.fish], ['siakap', 'siakap_merah', 'peacock_bass', 'toman']);
    expect(b.badgesDue, isEmpty);
    expect(roomItems.values.expand((l) => l).every(b.progress.owns), true);
    expect(b.progress.badges.length, 11);
    await t.tap(find.bySemanticsLabel(RegExp('Buka mesin kapsul')));
    await settle(t, 4);
    await t.tap(find.text('Masukkan token'));
    await settle(t, 4);
    expect(b.progress.capsule, Capsule.tokenIn);
    await t.tap(find.bySemanticsLabel('Kembali ke bilik'));
    await settle(t, 4);
    await t.tap(find.bySemanticsLabel('Tetapan'));
    await settle(t, 4);
    await t.tap(find.text('Kembali ke bilik sendiri'));
    await settle(t, 6);
    expect(find.text('Bilik saya'), findsOneWidget);
    expect((a.all.length, '${a.progress.toJson()} ${a.look.toJson()}'), (1, before));
    await end(t);
  });

  testWidgets('the shared picture has the right size, also with a dirty tank', (t) async {
    final a = await start(t, fish: 3, days: 3);
    for (final (story, h) in [(false, 1350), (true, 1920)]) {
      final b = (await t.runAsync(() => roomPicture(a, story: story)))!, d = ByteData.sublistView(b);
      expect((d.getUint32(16), d.getUint32(20)), (1080, h));
      if (Platform.environment['SHOTS'] case final dir?) File('$dir/share-$h.png').writeAsBytesSync(b);
    }
    await end(t);
  });
}
