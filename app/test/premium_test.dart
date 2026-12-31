import 'package:flutter_test/flutter_test.dart';
import 'package:idb_shim/idb_client_memory.dart';
import 'package:pizhy/art/room_look.dart';
import 'package:pizhy/core/room_items.dart';
import 'package:pizhy/core/seasons.dart';
import 'package:pizhy/data/app_state.dart';
import 'package:pizhy/data/progress.dart';
import 'package:pizhy/data/store.dart';

void main() {
  int ms(int y, int m, int d, [int h = 4]) => DateTime.utc(y, m, d, h).millisecondsSinceEpoch;
  String keys(PremiumGain g) => ([for (final i in g.items) i.key]..sort()).join(' ');

  test('every season has two items of its own and times in order', () {
    for (final s in seasons) {
      expect(seasonItems(s.id).length, 2, reason: s.id);
      var last = 0;
      for (final (a, b) in s.times) {
        expect(seasonDay(a) > last && seasonDay(b) > seasonDay(a), true, reason: '${s.id} $a');
        last = seasonDay(b);
      }
    }
    for (final l in roomItems.values) {
      for (final i in l.where((i) => i.season != null)) {
        expect((i.premium, i.price, seasonById(i.season!).id), (true, 0, i.season));
      }
    }
  });

  test('the same months and gifts as the server test', () {
    final p = Progress()..addPremium(2, ms(2027, 1, 31));
    expect(p.premiumUntil, ms(2027, 3, 31));
    var g = p.takePremium(ms(2027, 1, 31));
    expect((g.coins, keys(g)), (300, 'corner:limau picture:lion'));
    expect(p.takePremium(ms(2027, 1, 31)).coins, 0);
    g = p.takePremium(ms(2027, 2, 28, 3));
    expect((g.coins, keys(g)), (0, 'picture:ketupat window:kampung'));
    expect(p.takePremium(ms(2027, 2, 28)).coins, 300);
    expect(p.takePremium(ms(2027, 12, 1)).coins, 0, reason: 'nothing after it ended');
    p.addPremium(1, ms(2027, 6, 1));
    p.addPremium(12, ms(2027, 6, 1));
    g = p.takePremium(ms(2027, 11, 20));
    expect((g.coins, g.items.length, p.coins), (1800, 6, 2400));
    final q = Progress.fromJson(p.toJson());
    expect((q.premium, q.premiumStart, q.premiumUntil, q.premiumMonths, q.premiumPaid), (true, p.premiumStart, p.premiumUntil, 13, 6));
  });

  test('Premium items are owned only while it is on; season items stay', () {
    final p = Progress(), arch = roomItem('tank', 'arch'), lion = roomItem('picture', 'lion');
    expect((p.owns(arch), p.owns(lion)), (false, false));
    p.addPremium(1, ms(2027, 6, 1));
    expect((p.owns(arch), p.owns(lion)), (true, false));
    p.owned.add(lion.key);
    p.premium = false;
    expect((p.owns(arch), p.owns(lion)), (false, true));
  });

  test('without Premium there are 10 places and nothing is due; the test room can switch it', () async {
    final clock = DateTime.utc(2026, 12, 31, 4), own = AppState(await Store.open(newIdbFactoryMemory()), now: () => clock);
    await own.load();
    expect((own.maxFish, own.premiumDue), (10, false));
    expect(() => own.testPremium(true), throwsStateError);
    final t = AppState(await Store.open(newIdbFactoryMemory()), now: () => clock, test: true)..progress = Progress();
    await t.testPremium(true);
    expect((t.maxFish, t.premiumDue), (30, true));
    final g = await t.takePremium();
    expect((g.coins, keys(g), t.premiumDue), (300, 'corner:payung window:monsoon', false));
    await t.setLook(const RoomLook(tank: 'arch', wall: 'kelong', window: 'monsoon', inside: ['weed']));
    await t.testPremium(false);
    expect((t.look.tank, t.look.wall, t.look.window, '${t.look.inside}', t.maxFish), ('standard', 'paint', '', '[weed]', 10));
    expect(t.premiumDue, false, reason: 'the gifts are not offered again');
  });

  test('only the test room can be made green', () async {
    final own = AppState(await Store.open(newIdbFactoryMemory())), t = AppState(await Store.open(newIdbFactoryMemory()), test: true);
    await own.load();
    expect(own.testGreen, throwsStateError);
    t.progress = Progress()..startDay = t.today;
    expect(t.progress.dirt(t.today), 0);
    await t.testGreen();
    expect(t.progress.dirt(t.today), 3);
  });
}
