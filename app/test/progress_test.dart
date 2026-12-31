import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:idb_shim/idb_client_memory.dart';
import 'package:pizhy/art/room_look.dart';
import 'package:pizhy/core/room_items.dart';
import 'package:pizhy/data/app_state.dart';
import 'package:pizhy/data/catch.dart';
import 'package:pizhy/data/progress.dart';
import 'package:pizhy/data/store.dart';

void main() {
  late IdbFactory device;
  late DateTime clock;
  setUp(() {
    device = newIdbFactoryMemory();
    clock = DateTime.utc(2027, 1, 4, 2); // 10 in the morning in Malaysia
  });
  Future<AppState> open() async {
    final a = AppState(await Store.open(device), now: () => clock);
    await a.load();
    return a;
  }

  Future<AppState> again(AppState a) {
    a.store.close();
    return open();
  }

  NewCatch fresh([String fish = 'siakap', int cm = 62]) => NewCatch(photo: Uint8List.fromList([1, 2, cm % 256]), fromCamera: true, caughtAt: clock)
    ..fish = fish
    ..cm = cm;
  void sleep([int days = 1]) => clock = clock.add(Duration(days: days));
  Future<void> care(AppState a) async {
    await a.feed();
    await a.clean();
  }

  test('the day changes at midnight in Malaysia', () {
    expect(dayOf(DateTime.utc(2027, 1, 4, 15, 59)) + 1, dayOf(DateTime.utc(2027, 1, 4, 16)));
  });

  test('coins: 20 for a catch, five a day; feeding gives none; all saved', () async {
    var a = await open();
    for (var i = 0; i < 6; i++) {
      await a.add(fresh());
      expect(a.lastCoins, i < 5 ? 20 : 0);
    }
    expect((await a.feed()).tokens, 1);
    expect((await a.feed()).tokens, 0);
    a = await again(a);
    expect((a.progress.coins, a.feedDue), (100, false));
    sleep();
    await a.add(fresh());
    await care(a);
    expect((a.lastCoins, a.progress.coins, a.progress.tokens), (20, 120, 2));
  });

  test('two taps at once pay only once', () async {
    final a = await open();
    await a.add(fresh());
    await Future.wait([a.feed(), a.feed(), a.feed()]);
    expect((a.progress.coins, a.progress.tokens, a.streak), (20, 1, 1));
  });

  test('streak badges: no coins, told once, and kept when the streak is lost', () async {
    final a = await open();
    await a.add(fresh());
    await a.takeBadges();
    final coins = a.progress.coins;
    for (var d = 1; d <= 30; d++) {
      await care(a);
      expect([for (final b in await a.takeBadges()) b.id], [if (d == 7) 'days7', if (d == 30) 'days30']);
      sleep();
    }
    expect(a.progress.coins, coins);
    sleep(10);
    expect((a.streak, a.progress.badges.containsAll(['days7', 'days30']), a.badgesDue.length), (28, true, 0));
  });

  test('buying takes the price once, and only what is owned stays in the room', () async {
    var a = await open();
    for (var d = 0; d < 2; d++) {
      for (var i = 0; i < 5; i++) {
        await a.add(fresh());
      }
      sleep();
    }
    final rack = roomItem('stand', 'rack'), perahu = roomItem('stand', 'perahu'), arch = roomItem('tank', 'arch'), prize = roomItem('inside', 'anchor');
    expect(a.progress.coins, 200);
    for (final bad in [perahu, arch, prize, roomItem('stand', 'table')]) {
      await expectLater(a.buy([bad], const RoomLook().withItem(bad.group, bad.id)), throwsStateError);
      if (!bad.free) await expectLater(a.setLook(const RoomLook().withItem(bad.group, bad.id)), throwsStateError);
    }
    expect((a.progress.coins, a.look.stand), (200, 'table'));
    await a.buy([rack], const RoomLook().withItem('stand', 'rack'));
    await expectLater(a.buy([rack], a.look), throwsStateError);
    await a.setLook(a.look.withItem('inside', 'weed'));
    a = await again(a);
    expect((a.progress.coins, a.look.stand, a.look.inside.single, a.progress.owns(rack)), (80, 'rack', 'weed', true));
  });

  test('the tank turns green and the fish pale over three days, then stops', () async {
    final a = await open();
    expect((a.dirt, a.feedDue, a.cleanDue), (0, false, false), reason: 'no fish, no care');
    await a.add(fresh());
    expect((a.dirt, a.pale, a.cleanDue, a.feedDue), (0, 0, false, true));
    for (final want in [1, 2, 3, 3]) {
      sleep();
      expect((a.dirt, a.pale), (want, want));
    }
    await care(a);
    expect((a.dirt, a.pale, a.streak, a.progress.tokens), (0, 0, 1, 1));
  });

  test('a token a day and two more on day 7; the streak waits 3 days, then goes back to a full week', () async {
    var a = await open();
    await a.add(fresh());
    for (var d = 1; d <= 9; d++) {
      await care(a);
      expect((a.streak, a.progress.tokens), (d, d + (d >= 7 ? 2 : 0)));
      sleep();
    }
    sleep(3);
    expect((a.progress.missed(a.today), a.streak), (3, 9));
    a = await again(a);
    sleep();
    expect(a.streak, 7);
    sleep(30);
    expect(a.streak, 7);
    await care(a);
    expect(a.streak, 8);
  });

  test('turning the phone clock back gives nothing twice', () async {
    final a = await open();
    await a.add(fresh());
    sleep();
    await care(a);
    final had = (a.progress.coins, a.progress.tokens, a.streak);
    sleep(-1);
    await care(a);
    expect((a.progress.coins, a.progress.tokens, a.streak), had);
  });

  test('leaving halfway keeps the token and the capsule', () async {
    var a = await open();
    await a.add(fresh());
    await expectLater(a.putToken(), throwsStateError);
    await care(a);
    await a.putToken();
    a = await again(a);
    expect((a.progress.capsule, a.progress.tokens), (Capsule.tokenIn, 0));
    final p = await a.turnHandle();
    a = await again(a);
    final o = await a.openCapsule();
    expect((o.prize.id, o.repeat, a.progress.capsule, a.progress.owns(p)), (p.id, false, Capsule.none, true));
    await expectLater(a.openCapsule(), throwsStateError);
  });

  test('chances are as written, and a rare one comes within 15', () {
    final p = Progress(), n = <Level, int>{};
    for (var i = 0; i < 1000; i++) {
      final l = p.draw(i / 1000, .5).level!;
      n[l] = (n[l] ?? 0) + 1;
    }
    expect(n, {Level.common: 600, Level.rare: 280, Level.epic: 100, Level.legend: 20});
    p.sinceRare = Rules.sure - 1;
    for (var i = 0; i < 1000; i++) {
      expect(p.draw(i / 1000, .99).level!.index, greaterThanOrEqualTo(Level.epic.index));
    }
    expect({for (final q in prizes) q.id}.length, 16);
  });

  test('badges are told and paid once, and stay after a delete', () async {
    var a = await open();
    final c = await a.add(fresh('toman', 90));
    expect([for (final b in await a.takeBadges()) b.id], ['first'], reason: 'toman and 80 cm need a verified photo');
    expect(a.progress.coins, 40);
    await a.delete(c);
    a = await again(a);
    expect(((await a.takeBadges()).length, a.progress.badges.single, a.progress.coins), (0, 'first', 40));
    await a.add(fresh());
    expect(await a.takeBadges(), isEmpty);
    final sure = [for (final f in ['toman', 'siakap', 'cupak', 'aya', 'baung']) c.copyWith(fish: f, check: PhotoCheck.matched)];
    expect([for (final b in badgesOf(sure)) if (b.reached) b.id], ['first', 'toman', 'cm80', 'kinds5']);
  });
}
