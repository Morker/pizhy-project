import 'package:flutter/services.dart';

import '../core/fish.dart';
import '../core/room_items.dart';
import 'catch.dart';
import 'progress.dart';
import 'store.dart';

/// The test room: the finished fish and everything unlocked, to look at the whole app. It has its own database,
/// so the real catches and coins are never touched, and it always says that it is a test.
const testDatabase = 'pizhy-test-4';

/// Only fish with a finished drawing. A newly approved fish shows up here once this database gets a new name.
final testFish = [for (final f in fishList) if (f.drawn) f];

/// Fills an empty test database.
Future<Progress> fillTestRoom(Store store, DateTime now) async {
  final photo = (await rootBundle.load('assets/art/shop_tank_standard.png')).buffer.asUint8List(), today = dayOf(now), n = testFish.length;
  final all = [
    for (final (i, f) in testFish.indexed)
      Catch(
        id: 'test-${f.id}',
        fish: f.id,
        cm: f.art!.cm.round(),
        photo: 'test.jpg',
        fromCamera: true,
        caughtAt: now.subtract(Duration(days: i * 3)),
        addedAt: now.subtract(Duration(minutes: i)),
        inTank: true,
        tankPlace: n - i,
        see: SeePlace.nobody,
        fate: 'released',
        check: PhotoCheck.matched,
      ),
  ];
  final p = Progress()
    ..addPremium(12, now.millisecondsSinceEpoch)
    ..takePremium(now.millisecondsSinceEpoch)
    ..coins = 99999
    ..tokens = 999
    ..startDay = today
    ..owned = {for (final l in roomItems.values) for (final i in l) if (!i.prize && !i.free && i.id.isNotEmpty && (!i.premium || i.season != null)) i.key}
    ..won = {for (final i in prizes) i.id}
    ..repeats = 20
    ..badges = {for (final b in badgesOf(all)) b.id};
  await store.save(all, photos: {'test.jpg': photo});
  return p;
}
