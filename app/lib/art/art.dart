import 'dart:async';
import 'dart:convert';
import 'dart:math';
import 'dart:ui' as ui;

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';

import 'pixels.dart';
import 'room_look.dart';
import 'swim.dart';

/// Shape of an aquarium in the room, in scene units.
class TankShape {
  TankShape(Map<String, dynamic> j)
    : w = (j['w'] as num).toDouble(),
      h = (j['h'] as num).toDouble(),
      show = j['show'] as int,
      round = j['round'] == 1,
      water = _rect(j['in'] as List);
  static ui.Rect _rect(List l) => ui.Rect.fromLTWH((l[0] as num).toDouble(), (l[1] as num).toDouble(), (l[2] as num).toDouble(), (l[3] as num).toDouble());
  final double w, h;

  /// How many fish show at once in the room.
  final int show;
  final bool round;

  /// Where the fish swim.
  final ui.Rect water;
}

/// One decoration standing in the tank.
class Piece {
  Piece(this.id, this.index, this.image, this.x, this.depth, this.flip, this.parts, this.small, this.mid);
  final String id;
  final int index;
  final ui.Image image;
  final double x, depth;
  final bool flip;

  /// Offset and size of each clump.
  final List<(double, double)> parts;
  final double small, mid;

  /// Size and place in the big tank, in its 900 x 400 units.
  double get width => parts.map((q) => q.$1 + image.width * q.$2 / 2).reduce(max) - parts.map((q) => q.$1 - image.width * q.$2 / 2).reduce(min);
  double get height => image.height * parts.map((q) => q.$2).reduce(max);
  ui.Rect get box => ui.Rect.fromLTWH(x - width / 2, depth - height, width, height);
}

/// A part of the room that moves: all its pictures in one sheet, and its place in art pixels.
class Moving {
  Moving(this.sheet, Map<String, dynamic> j, this.dx, this.dy) : at = [for (final v in j['at'] as List) v as int], n = j['n'] as int, cols = j['cols'] as int, fps = j['fps'] as int;
  final ui.Image sheet;
  final List<int> at;
  final int dx, dy, n, cols, fps;

  /// Where the picture of this moment is in the sheet.
  ui.Rect from(double time) {
    final i = (time * fps).floor() % n;
    return ui.Rect.fromLTWH(i % cols * at[2] * 1.0, i ~/ cols * at[3] * 1.0, at[2] * 1.0, at[3] * 1.0);
  }

  /// Its place in the room, in scene units.
  ui.Rect get to => ui.Rect.fromLTWH((at[0] + dx) * 2.0, (at[1] + dy) * 2.0, at[2] * 2.0, at[3] * 2.0);
}

/// The finished pictures of one room.
class RoomPictures {
  RoomPictures(this.room, this.front, this.water, this.glass, this.look, [this.moving = const []]);

  /// Drawn over [room], in this order.
  final List<Moving> moving;
  final ui.Image room;

  /// The corner item again, to stand in front of the glass.
  final ui.Image? front;
  final ui.Image water, glass;
  final RoomLook look;
}

/// All pictures of the app. Room layers were exported from the approved design by tool/art/export.js.
class Art {
  Art._(this._meta);
  final Map<String, dynamic> _meta;
  static late Art I;

  final _images = <String, ui.Image>{};
  final swims = <String, SwimData>{};
  late final tanks = {for (final e in (_meta['tanks'] as Map<String, dynamic>).entries) e.key: TankShape(e.value as Map<String, dynamic>)};
  late final lights = {for (final e in (_meta['lights'] as Map<String, dynamic>).entries) e.key: Light(e.value as Map<String, dynamic>)};

  /// Scene places: width, middle, table top.
  static const sceneW = 520.0, sceneH = 844.0, cx = 260.0, top = 470.0, margin = 40.0;
  static const lampX = 101.0, cornerX = 372.0, pictureAt = ui.Offset(122, 116), windowAt = ui.Offset(278, 118);
  double standWidth(String tank) => ((_meta['standW'] as Map<String, dynamic>)[tank] as num).toDouble();

  static Future<void> load() async {
    final a = I = Art._(jsonDecode(await rootBundle.loadString('assets/art/meta.json')) as Map<String, dynamic>);
    final swim = a._meta['swim'] as Map<String, dynamic>;
    await Future.wait([
      for (final n in ['fish_siakap', 'fish_siakapmerah', 'fish_peacock', 'fish_toman']) a.image(n),
      a.image('sponge'),
      for (final k in swim.keys) a.image('swim_$k').then((im) => a.swims['swim_$k'] = SwimData(im, swim[k] as Map<String, dynamic>)),
    ]);
  }

  Future<ui.Image> image(String name) async => _images[name] ??= await _decode('assets/art/$name.png');
  ui.Image ready(String name) => _images[name]!;

  static Future<ui.Image> _decode(String asset) async {
    final data = await rootBundle.load(asset), buf = await ui.ImmutableBuffer.fromUint8List(data.buffer.asUint8List(data.offsetInBytes, data.lengthInBytes));
    final codec = await ui.instantiateImageCodecFromBuffer(buf), im = (await codec.getNextFrame()).image;
    codec.dispose();
    return im;
  }

  static Future<Pixels> _pixels(String name) async {
    final im = await _decode('assets/art/$name.png'), d = await im.toByteData(format: ui.ImageByteFormat.rawStraightRgba);
    final p = Pixels(im.width, im.height, d!.buffer.asUint8List());
    im.dispose();
    return p;
  }

  static Future<ui.Image> toImage(Pixels p) {
    final c = Completer<ui.Image>(), d = Uint8List.fromList(p.data);
    // Flutter wants see-through colours already dimmed; without this they glow
    for (var i = 0; i < d.length; i += 4) {
      final a = d[i + 3];
      if (a == 255) continue;
      for (var k = i; k < i + 3; k++) {
        d[k] = (d[k] * a / 255).round();
      }
    }
    ui.decodeImageFromPixels(d, p.w, p.h, ui.PixelFormat.rgba8888, c.complete);
    return c.future;
  }

  /// Mixes the room layers and lights them, off the screen thread.
  /// The last part is the moving sheet of the wall, cut out where something hangs or stands in front of it.
  Future<(Pixels, Pixels?, Pixels?)> mixRoom(RoomLook s, {bool wide = false}) async {
    final w = wide ? 620 : 260, open = const {'kelong'}.contains(s.wall), up = open && !wide ? '_up' : '';
    // how far each thing moves from the upright room to the wide one, in art pixels
    final dc = wide ? (180, 0) : (0, 0), dl = wide ? (147, 0) : (0, 0), dk = wide ? (240, 0) : (0, 0), dw = wide ? (292, 68) : (0, 0), dp = wide ? (65, 73) : (0, 0);
    final layers = <(Pixels, int, int)>[], after = <(Pixels, int, int)>[];
    Future<void> put(List<(Pixels, int, int)> to, String n, (int, int) d) async {
      final at = (_meta['layers'] as Map<String, dynamic>)[n] as List;
      to.add((await _pixels(n), (at[0] as int) + d.$1, (at[1] as int) + d.$2));
    }

    final wall = await _pixels('wall_${s.wall}$up'), floor = await _pixels('floor_${s.floor}');
    final base = Pixels(w, 422)
      ..lay(wall, wide || wall.w == 260 ? 0 : -180, 0)
      ..lay(floor, wide ? 0 : -180, 280);
    if (s.rug.isNotEmpty) {
      final l = <(Pixels, int, int)>[];
      await put(l, 'rug_${s.rug}', dc);
      base.lay(l[0].$1, l[0].$2, l[0].$3);
    }
    if (open) await put(layers, 'deck_${s.wall}$up', (0, 0));
    if (!open && s.window.isNotEmpty) await put(layers, 'window_shadow', dw);
    if (!open && s.picture.isNotEmpty) await put(layers, 'picture_${s.picture}', dp);
    if (s.lamp.isNotEmpty) await put(layers, 'lamp_${s.lamp}', dl);
    await put(layers, 'stand_${s.stand}_${s.tank}', dc);
    (Pixels, int, int)? mask;
    if (s.corner.isNotEmpty) {
      await put(layers, 'corner_${s.corner}', dk);
      final l = <(Pixels, int, int)>[];
      await put(l, 'corner_${s.corner}_front', dk);
      mask = l[0];
    }
    if (!open && s.window.isNotEmpty) await put(after, 'window_${s.window}', dw);
    if (s.lamp.isNotEmpty) await put(after, 'lamp_${s.lamp}_${s.lampOn ? 'on' : 'off'}', dl);

    final t = tanks[s.tank]!, mid = cx + dc.$1 * 2, lampAt = (_meta['lamps'] as Map<String, dynamic>)[s.lamp] as Map<String, dynamic>?;
    Rgb v(List l) => ((l[0] as num).toDouble(), (l[1] as num).toDouble(), (l[2] as num).toDouble());
    final light = RoomLight(
      glow: lights[s.light]!,
      tank: (mid, top - t.h / 2, t.w / 2, t.h / 2, t.w),
      cx: mid,
      wide: wide,
      open: open,
      lamp: lampAt == null || !s.lampOn ? null : ((lampAt['glow'] as List)[0] + dl.$1 * 2.0, ((lampAt['glow'] as List)[1] as num).toDouble(), v(lampAt['col'] as List)),
      window: open || s.window.isEmpty ? null : (278 + 58 + dw.$1 * 2.0, 118 + 62 + dw.$2 * 2.0),
    );
    final live = _live('wall_${s.wall}'), move = live == null ? null : (await _pixels('live_wall_${s.wall}'), [for (final v in live['at'] as List) v as int], wide ? 180 : 0);
    return compute(_mix, (base, layers, after, mask, light, move));
  }

  Map<String, dynamic>? _live(String layer) => (_meta['live'] as Map<String, dynamic>)[layer] as Map<String, dynamic>?;

  static final _dirt = <(bool, String, int), ui.Image>{};

  /// The green film of a tank that was not cleaned; [tank] is empty for the big tank.
  Future<ui.Image?> dirt(int level, [String tank = '']) async {
    if (level == 0) return null;
    final t = tanks[tank], size = t == null ? (900, 400) : ((t.w / 2).ceil(), (t.h / 2).ceil());
    return _dirt[(t == null, tank, level)] ??= await toImage(await compute(_film, (size.$1, size.$2, level)));
  }

  static Pixels _film((int, int, int) o) => paintDirt(o.$1, o.$2, o.$3);
  static Pixels _water((int, int, Light) o) => paintWater(o.$1, o.$2, o.$3);

  static (Pixels, Pixels?, Pixels?) _mix((Pixels, List<(Pixels, int, int)>, List<(Pixels, int, int)>, (Pixels, int, int)?, RoomLight, (Pixels, List<int>, int)?) o) {
    final (base, layers, after, mask, light, move) = o;
    final p = Pixels(base.w, base.h)..data.setAll(0, base.data);
    for (final (im, x, y) in layers) {
      p.lay(im, x, y);
    }
    if (move case (final sheet, final at, final dx)?) _cut(sheet, at, dx, p, base, after);
    lightRoom(p, base, light);
    Pixels? front;
    if (mask case (final m, final mx, final my)?) {
      front = Pixels(p.w, p.h);
      for (var y = 0; y < m.h; y++) {
        for (var x = 0; x < m.w; x++) {
          final n = ((y + my) * p.w + x + mx) * 4;
          if (m.data[(y * m.w + x) * 4 + 3] < 128 || y + my >= p.h || x + mx >= p.w) continue;
          front.data.setRange(n, n + 4, p.data, n);
        }
      }
    }
    for (final (im, x, y) in after) {
      p.lay(im, x, y);
    }
    return (p, front, move?.$1);
  }

  /// Clears every picture of a moving wall where the bare wall is not in sight.
  static void _cut(Pixels sheet, List<int> at, int dx, Pixels p, Pixels base, List<(Pixels, int, int)> after) {
    final [x0, y0, w, h] = at;
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        final px = x + x0 + dx, py = y + y0, n = (py * p.w + px) * 4;
        var seen = p.data[n] == base.data[n] && p.data[n + 1] == base.data[n + 1] && p.data[n + 2] == base.data[n + 2];
        for (final (im, ax, ay) in after) {
          final i = px - ax, j = py - ay;
          if (i >= 0 && j >= 0 && i < im.w && j < im.h && im.data[(j * im.w + i) * 4 + 3] > 0) seen = false;
        }
        if (seen) continue;
        for (var top = 0; top < sheet.h; top += h) {
          for (var left = 0; left < sheet.w; left += w) {
            sheet.data[((top + y) * sheet.w + left + x) * 4 + 3] = 0;
          }
        }
      }
    }
  }

  Future<RoomPictures> room(RoomLook s, {bool wide = false}) async {
    final t = tanks[s.tank]!, l = lights[s.light]!, w = t.w.toInt(), h = t.h.toInt() + 8;
    final mixing = mixRoom(s, wide: wide), water = compute(_water, (w, h, l));
    await _decorImages(s);
    final (room, front, wall) = await mixing;
    final view = s.wall == 'kelong' ? null : _live('window_${s.window}'), smoke = s.wall == 'kelong' ? null : _live('picture_${s.picture}');
    final moving = [
      if (wall != null) Moving(await toImage(wall), _live('wall_${s.wall}')!, wide ? 180 : 0, 0),
      if (view != null) Moving(await image('live_window_${s.window}'), view, wide ? 292 : 0, wide ? 68 : 0),
      if (smoke != null) Moving(await image('live_picture_${s.picture}'), smoke, wide ? 65 : 0, wide ? 73 : 0),
    ];
    return RoomPictures(await toImage(room), front == null ? null : await toImage(front), await toImage(await water), await image('glass_${s.tank}_${s.light}'), s, moving);
  }

  /// Water of the big tank, 900 x 400: one picture pixel is 2 px of the 1800 x 800 tank.
  Future<ui.Image> bigWater(RoomLook s) async {
    final l = lights[s.light]!;
    await _decorImages(s);
    return toImage(await compute(_water, (900, 400, l)));
  }

  Future<void> _decorImages(RoomLook s) => Future.wait([for (final id in s.inside) image('decor_$id')]);

  /// Every decoration in the tank with its place, furthest first.
  List<Piece> pieces(RoomLook s) {
    final out = <Piece>[], decor = _meta['decor'] as Map<String, dynamic>;
    for (final id in decor.keys) {
      if (!s.inside.contains(id)) continue;
      final im = ready('decor_$id'), at = (decor[id] as Map<String, dynamic>)['at'] as List;
      for (final (i, a) in at.indexed) {
        final parts = [for (final q in (a as List)[1] as List) (((q as List)[0] as num).toDouble(), (q[1] as num).toDouble())];
        final e = [for (final (o, k) in parts) ...[o - im.width * k / 2, o + im.width * k / 2]]..sort();
        final moved = s.spots[id], m = moved != null && i < moved.length ? moved[i] : [a[0] as num, 372, 0];
        out.add(Piece(id, i, im, m[0].toDouble(), m[1].toDouble(), m[2] == 1, parts, (a[2] as num).toDouble(), (e.first + e.last) / 2));
      }
    }
    return out..sort((a, b) => a.depth.compareTo(b.depth));
  }
}
