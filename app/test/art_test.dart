import 'dart:io';
import 'dart:math';
import 'dart:typed_data';
import 'dart:ui' as ui;


import 'package:flutter_test/flutter_test.dart';
import 'package:pizhy/art/art.dart';
import 'package:pizhy/core/room_items.dart';
import 'package:pizhy/art/pixels.dart';
import 'package:pizhy/art/room_look.dart';
import 'package:pizhy/art/swim.dart';
import 'package:pizhy/art/tank_games.dart';
import 'package:pizhy/core/fish.dart';
import 'package:pizhy/core/icons.dart';
import 'package:pizhy/core/words.dart';

// ignore: avoid_print
void say(String s) => print(s);

const looks = {
  'start': RoomLook(),
  'lived': RoomLook(wall: 'plank', floor: 'board', window: 'sawah', picture: 'calendar', lamp: 'floorlamp', inside: ['weed', 'rock', 'house']),
  'kelong': RoomLook(wall: 'kelong', floor: 'deck', stand: 'perahu', tank: 'arch', light: 'aurora', lamp: 'pelita', corner: 'rods', inside: ['weed', 'house', 'sampan']),
};

Future<Pixels> decode(Uint8List png) async {
  final c = await ui.instantiateImageCodec(png), im = (await c.getNextFrame()).image, d = await im.toByteData(format: ui.ImageByteFormat.rawStraightRgba);
  return Pixels(im.width, im.height, d!.buffer.asUint8List());
}

/// Share of pixels that differ clearly from the design's own picture. Parts the design leaves unpainted are skipped.
double difference(Pixels a, Pixels b, {int from = 0}) {
  expect((a.w, a.h), (b.w, b.h));
  var n = 0, all = 0;
  for (var i = from * a.w * 4; i < a.data.length; i += 4) {
    if (b.data[i + 3] < 255) continue;
    all++;
    if (max((a.data[i] - b.data[i]).abs(), max((a.data[i + 1] - b.data[i + 1]).abs(), (a.data[i + 2] - b.data[i + 2]).abs())) > 24) n++;
  }
  expect(all, greaterThan(a.w * a.h * .5));
  return n / all;
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  setUpAll(Art.load);

  for (final e in looks.entries) {
    for (final wide in [false, true]) {
      test('room "${e.key}"${wide ? ' sideways' : ''} looks like the design', () async {
        final (p, _, _) = await Art.I.mixRoom(e.value, wide: wide);
        final ref = await decode(File('test/reference/room_${e.key}${wide ? '_wide' : ''}.png').readAsBytesSync());
        final d = difference(p, ref, from: wide ? 56 : 0); // sideways starts at row 56
        say('room ${e.key} wide=$wide: ${(d * 100).toStringAsFixed(2)}% differs');
        expect(d, lessThan(.01));
      });
    }
    test('big tank "${e.key}" looks like the design', () async {
      final water = await Art.I.bigWater(e.value), r = ui.PictureRecorder(), c = ui.Canvas(r)..scale(.5);
      BigTankGame.paintTank(c, water, e.value);
      final im = await r.endRecording().toImage(900, 400), d = await im.toByteData(format: ui.ImageByteFormat.rawStraightRgba);
      final v = difference(Pixels(900, 400, d!.buffer.asUint8List()), await decode(File('test/reference/inside_${e.key}.png').readAsBytesSync()));
      say('tank ${e.key}: ${(v * 100).toStringAsFixed(2)}% differs');
      expect(v, lessThan(.02));
    });
  }

  test('a fish swims for ten minutes without leaving the tank or breaking', () {
    for (final (w, h) in [(1800.0, 800.0), (560.0, 320.0)]) {
      final t = SwimWorld.of(w, h, [for (final (i, f) in ['siakap', 'siakap_merah', 'peacock_bass', 'toman', 'keli'].indexed) ('$i', f, 40 + i * 10)], random: Random(4));
      var turns = 0;
      final side = {for (final f in t.fish) f.id: f.facing > 0};
      for (var i = 0; i < 60 * 600; i++) {
        if (i % 6000 == 0) t.dropFood(w / 3);
        t.step(1 / 60);
        for (final f in t.fish) {
          expect(f.x.isFinite && f.y.isFinite && f.x > 0 && f.x < w && f.y > 0 && f.y < h, isTrue, reason: '${f.art.file} at ${f.x}, ${f.y} after $i steps');
          if (side[f.id] != f.facing > 0) {
            side[f.id] = f.facing > 0;
            turns++;
          }
        }
      }
      expect(turns, greaterThan(10));
      expect(t.eating, isFalse);
    }
  });

  test('the bent fish keeps its approved colours', () async {
    for (final id in ['siakap', 'siakap_merah', 'peacock_bass']) {
      final a = artOf(id), f = Swimmer.make('x', id, a.cm.toInt(), 120, 60, random: Random(1)), t = SwimWorld(400, 120, [f], random: Random(1));
      for (var i = 0; i < 20; i++) {
        t.step(1 / 60);
      }
      final r = ui.PictureRecorder();
      f.draw(ui.Canvas(r), 1);
      final im = await r.endRecording().toImage(400, 120), got = (await im.toByteData(format: ui.ImageByteFormat.rawStraightRgba))!.buffer.asUint8List();
      final still = (await Art.I.ready(a.file).toByteData(format: ui.ImageByteFormat.rawStraightRgba))!.buffer.asUint8List();
      List<double> mean(Uint8List d) {
        var n = 0, x = 0, y = 0, z = 0;
        for (var i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 128) continue;
          n++;
          x += d[i];
          y += d[i + 1];
          z += d[i + 2];
        }
        return [x / n, y / n, z / n, n * 1.0];
      }

      final m = mean(got), s = mean(still);
      say('$id swimming $m still $s');
      for (var k = 0; k < 3; k++) {
        expect(m[k], closeTo(s[k], 8));
      }
      expect(m[3] / s[3], closeTo(1, .08));
    }
  });

  test('see-through colours do not glow, and wiped glass leaves nothing', () async {
    final p = Pixels(3, 1)..data.setAll(0, [200, 100, 50, 0, 200, 100, 50, 128, 200, 100, 50, 255]);
    final d = (await (await Art.toImage(p)).toByteData(format: ui.ImageByteFormat.rawRgba))!.buffer.asUint8List();
    expect([...d], [0, 0, 0, 0, 100, 50, 25, 128, 200, 100, 50, 255]);
  });

  test('every word has English and Malay, and every fish a unique id', () {
    for (final e in words.entries) {
      expect(e.value.length == 2 && e.value.every((s) => s.trim().isNotEmpty), isTrue, reason: e.key);
      final v = RegExp(r'\{[a-z]\}', caseSensitive: false);
      expect({for (final m in v.allMatches(e.value[0])) m[0]!.toLowerCase()}, {for (final m in v.allMatches(e.value[1])) m[0]!.toLowerCase()}, reason: e.key);
    }
    expect({for (final f in fishList) f.id}.length, 45);
    expect(icons.length, greaterThan(30));
  });

  test('moving items: every picture is there, and the waterfall stays behind what hangs in front of it', () async {
    for (final l in roomItems.values) {
      for (final i in l.where((i) => i.live)) {
        for (final wide in [false, true]) {
          final p = await Art.I.room(const RoomLook().withItem(i.group, i.id), wide: wide), m = p.moving.single;
          expect((m.sheet.width, m.sheet.height), (m.at[2] * m.cols, m.at[3] * (m.n / m.cols).ceil()), reason: i.key);
          expect(m.from(0), isNot(m.from(1.01 / m.fps)));
          expect(m.from(m.n / m.fps + .001), m.from(0), reason: 'starts again');
        }
      }
    }
    expect((await Art.I.room(const RoomLook(wall: 'kelong', window: 'train'))).moving, isEmpty, reason: 'no window in the open wall');
    int seen(Pixels p) => [for (var i = 3; i < p.data.length; i += 4) if (p.data[i] > 0) 1].length;
    final (_, _, bare) = await Art.I.mixRoom(const RoomLook(wall: 'waterfall'));
    final (_, _, full) = await Art.I.mixRoom(const RoomLook(wall: 'waterfall', window: 'city', picture: 'wau'));
    expect(seen(full!), lessThan(seen(bare!) * .95));
  });
}
