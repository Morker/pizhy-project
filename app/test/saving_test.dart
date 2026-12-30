import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:idb_shim/idb_client_memory.dart';
import 'package:pizhy/data/app_state.dart';
import 'package:pizhy/data/catch.dart';
import 'package:pizhy/data/photo_date.dart';
import 'package:pizhy/data/store.dart';

void main() {
  late IdbFactory device;
  setUp(() => device = newIdbFactoryMemory());

  Future<AppState> open() async {
    final a = AppState(await Store.open(device));
    await a.load();
    return a;
  }

  NewCatch fresh([String fish = 'siakap', int cm = 62]) => NewCatch(photo: Uint8List.fromList([1, 2, 3, cm % 256]), fromCamera: true, caughtAt: DateTime(2026, 12, 30, 7))
    ..fish = fish
    ..cm = cm;

  test('a catch, its details and its photo survive closing and reopening', () async {
    var a = await open();
    final c = await a.add(fresh());
    await a.update(c.copyWith(kg: () => 2.4, bait: 'prawn', place: 'Kuala Selangor', see: SeePlace.nobody, notes: 'Air pasang'));
    await a.setLang(1);
    a.store.close();
    a = await open();
    final b = a.tank.single;
    expect((b.id, b.fish, b.cm, b.kg, b.bait, b.place, b.see, b.notes), (c.id, 'siakap', 62, 2.4, 'prawn', 'Kuala Selangor', SeePlace.nobody, 'Air pasang'));
    expect((b.caughtAt, a.lang), (DateTime(2026, 12, 30, 7), 1));
    expect(await a.store.photo(b.photo), [1, 2, 3, 62]);
  });

  test('no catch is verified before the photo check exists', () async {
    final a = await open(), c = await a.add(fresh());
    expect((c.verified, c.check), (false, PhotoCheck.waiting));
  });

  test('the free tank holds 10; a swap keeps the old fish in the collection', () async {
    var a = await open();
    for (var i = 0; i < 11; i++) {
      await a.add(fresh('toman', 40 + i));
    }
    expect((a.tank.length, a.all.length), (10, 11));
    final out = a.tank.last, c = await a.add(fresh(), moveOut: out);
    expect(() => a.putInTank(a.byId(out.id)!), throwsStateError);
    a.store.close();
    a = await open();
    expect((a.tank.length, a.all.length, a.byId(out.id)!.inTank, a.byId(c.id)!.inTank), (10, 12, false, true));
  });

  test('moving out and Undo keep the fish in its place', () async {
    final a = await open();
    for (var i = 0; i < 3; i++) {
      await a.add(fresh('siakap', 40 + i));
    }
    final before = [for (final c in a.tank) c.id], mid = a.tank[1];
    await a.moveToCollection(mid);
    expect(a.tank.length, 2);
    await a.putBack(mid);
    expect([for (final c in a.tank) c.id], before);
  });

  test('deleting removes the catch and its photo', () async {
    var a = await open();
    final c = await a.add(fresh());
    await a.delete(c);
    a.store.close();
    a = await open();
    expect(a.all, isEmpty);
    expect(await a.store.photo(c.photo), isNull);
  });

  test('length outside 1 to 600 cm and unknown names are refused', () async {
    final a = await open();
    for (final bad in [fresh('siakap', 0), fresh('siakap', 601), fresh('nemo')]) {
      await expectLater(a.add(bad), throwsArgumentError);
    }
    expect(a.all, isEmpty);
    await a.add(fresh('unknown', 600));
    expect(a.all.single.cm, 600);
  });

  test('kelah starts as released', () async {
    final a = await open();
    expect((await a.add(fresh('kelah'))).fate, 'released');
    expect((await a.add(fresh())).fate, '');
  });

  test('photo date is read from the photo, and broken photos give none', () {
    final tiff = BytesBuilder()
      ..add([0x49, 0x49, 42, 0, 8, 0, 0, 0]) // little endian, first list at 8
      ..add([1, 0, 0x69, 0x87, 4, 0, 1, 0, 0, 0, 26, 0, 0, 0, 0, 0, 0, 0]) // points to the photo list at 26
      ..add([1, 0, 0x03, 0x90, 2, 0, 20, 0, 0, 0, 44, 0, 0, 0, 0, 0, 0, 0])
      ..add('2026:11:05 06:42:10'.codeUnits)
      ..addByte(0);
    final t = tiff.toBytes(), size = t.length + 8;
    final jpg = Uint8List.fromList([0xFF, 0xD8, 0xFF, 0xE1, size >> 8, size & 255, ...'Exif'.codeUnits, 0, 0, ...t, 0xFF, 0xDA, 0, 2]);
    expect(photoDate(jpg), DateTime(2026, 11, 5, 6, 42, 10));
    for (var n = 0; n < jpg.length; n++) {
      photoDate(Uint8List.sublistView(jpg, 0, n)); // cut short anywhere: must not crash
    }
    expect(photoDate(Uint8List.fromList([1, 2, 3, 4, 5])), isNull);
  });
}
