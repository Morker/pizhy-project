import 'dart:math';
import 'dart:typed_data';

/// A plain RGBA picture in memory (straight alpha), so art can be mixed off the screen thread.
class Pixels {
  Pixels(this.w, this.h, [Uint8List? data]) : data = data ?? Uint8List(w * h * 4);
  final int w, h;
  final Uint8List data;

  /// Lays [top] over this picture with its corner at [dx], [dy].
  void lay(Pixels top, int dx, int dy) {
    for (var y = max(0, -dy); y < top.h && y + dy < h; y++) {
      for (var x = max(0, -dx); x < top.w && x + dx < w; x++) {
        final s = (y * top.w + x) * 4, a = top.data[s + 3];
        if (a == 0) continue;
        final d = ((y + dy) * w + x + dx) * 4, o = data[d + 3];
        if (a == 255 || o == 0) {
          for (var k = 0; k < 4; k++) {
            data[d + k] = top.data[s + k];
          }
        } else {
          final out = a * 255 + o * (255 - a);
          for (var k = 0; k < 3; k++) {
            data[d + k] = ((top.data[s + k] * a * 255 + data[d + k] * o * (255 - a)) / out).round();
          }
          data[d + 3] = (out / 255).round();
        }
      }
    }
  }
}

/// 4 x 4 pattern that turns smooth shading into pixel-art steps.
final dither = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + .5) / 16).toList(growable: false);

/// Same "random" number for the same place, as in the design.
double grain(int x, int y) {
  final v = sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - v.floorToDouble();
}

typedef Rgb = (double, double, double);
Rgb rgb(String h) => (int.parse(h.substring(1, 3), radix: 16) * 1.0, int.parse(h.substring(3, 5), radix: 16) * 1.0, int.parse(h.substring(5, 7), radix: 16) * 1.0);
Rgb blend(Rgb a, Rgb b, double t) => (a.$1 + (b.$1 - a.$1) * t, a.$2 + (b.$2 - a.$2) * t, a.$3 + (b.$3 - a.$3) * t);

/// Colours of an aquarium light, from meta.json.
class Light {
  Light(Map<String, dynamic> j)
    : glow = _v(j['glow'] as List),
      glow2 = _v((j['glow2'] ?? j['glow']) as List),
      water = [for (final c in j['water'] as List) rgb(c as String)],
      water2 = [for (final c in (j['water2'] ?? j['water']) as List) rgb(c as String)];
  static Rgb _v(List l) => ((l[0] as num).toDouble(), (l[1] as num).toDouble(), (l[2] as num).toDouble());
  final Rgb glow, glow2;
  final List<Rgb> water, water2;
}

/// Water and sand of a tank, w x h.
Pixels paintWater(int w, int h, Light l) {
  final out = Pixels(w, h), d = out.data, a = l.water, b = l.water2, sand = h * .86, sandA = rgb('#ecd6a4'), sandB = rgb('#b8854f');
  Rgb pick(List<Rgb> p, double t) => t < .5 ? blend(p[0], p[1], t * 2) : blend(p[1], p[2], t * 2 - 1);
  for (var y = 0; y < h; y++) {
    final t0 = y / h;
    for (var x = 0; x < w; x++) {
      final dz = dither[(y & 3) * 4 + (x & 3)], t = min(1.0, (t0 * 13 + dz).floor() / 13), s = min(1.0, (x / w * 10 + dz).floor() / 10);
      var c = blend(pick(a, t), pick(b, t), s);
      final q0 = (x + y * .45) / w, ray = sin(q0 * 21) + sin(q0 * 9 + 1);
      if (ray > 1.15 - dz * .5 && t0 < .7) c = blend(c, (255, 255, 255), .13 * (1 - t0));
      if (y > h * (.74 + .035 * sin(x / w * 11) + .02 * sin(x / w * 27))) c = blend(c, a[2], .55);
      final sy = sand + sin(x / w * 14) * h * .012;
      if (y > sy) {
        final q = (y - sy) / (h - sy), g = blend(l.glow, l.glow2, x / w), k = grain(x, y) > .94 ? .8 : 1.0;
        c = blend(sandA, sandB, (q * 4 + dz).floor() / 4);
        c = (c.$1 * (.62 + .36 * min(1.1, g.$1)) * k, c.$2 * (.62 + .36 * min(1.1, g.$2)) * k, c.$3 * (.62 + .36 * min(1.1, g.$3)) * k);
      }
      final p = (y * w + x) * 4;
      d[p] = _byte(c.$1);
      d[p + 1] = _byte(c.$2);
      d[p + 2] = _byte(c.$3);
      d[p + 3] = 255;
    }
  }
  return out;
}

int _byte(double v) => v <= 0 ? 0 : v >= 255 ? 255 : v.round();

/// What [lightRoom] needs to know. Places are in scene units (2 per art pixel).
class RoomLight {
  RoomLight({required this.glow, required this.tank, required this.cx, required this.wide, required this.open, this.lamp, this.window});
  final Light glow;

  /// Middle x, middle y, half width, half height, full width.
  final (double, double, double, double, double) tank;
  final double cx;
  final bool wide, open;

  /// Glow x, y and colour of a lamp that is on.
  final (double, double, Rgb)? lamp;

  /// Middle of a window.
  final (double, double)? window;
}

/// Evening air, ceiling light, aquarium light, lamp and window, then cut into pixel-art steps.
/// [base] is the bare wall and floor: with an open sea view those parts keep their own light.
void lightRoom(Pixels p, Pixels base, RoomLight o) {
  const floor = 560, steps = 11;
  final (tx, ty, hw, hh, tw) = o.tank;
  final g = o.glow.glow, g2 = o.glow.glow2, d = p.data, bd = base.data;
  for (var j = 0; j < p.h; j++) {
    for (var i = 0; i < p.w; i++) {
      final x = i * 2 + 1, y = j * 2 + 1, n = (j * p.w + i) * 4;
      final sky = o.open && y < floor && d[n] == bd[n] && d[n + 1] == bd[n + 1];
      double r, gg, b;
      if (sky) {
        r = gg = b = 1;
      } else {
        final e = exp(-((x - o.cx) * (x - o.cx) / (o.wide ? 230000 : 78000) + (y - 210) * (y - 210) / 90000)) * (o.open ? .12 : .34);
        r = .40 + e;
        gg = .45 + e * .9;
        b = .58 + e * .74;
      }
      final dx = max(0.0, (x - tx).abs() - hw), dy = max(0.0, (y - ty).abs() - hh), q = sqrt(dx * dx + dy * dy);
      final f = (.72 * exp(-q / 42) + .34 * exp(-q / 170)) * (sky ? .25 : 1), s = ((x - tx) / tw + .5).clamp(0.0, 1.0);
      r += f * (g.$1 + (g2.$1 - g.$1) * s);
      gg += f * (g.$2 + (g2.$2 - g.$2) * s);
      b += f * (g.$3 + (g2.$3 - g.$3) * s);
      if (o.lamp case (final lx, final ly, final col)?) {
        final v = (y - ly) * .85, q2 = sqrt((x - lx) * (x - lx) + v * v), f2 = .8 * exp(-pow(q2 / 105, 1.35));
        r += f2 * col.$1;
        gg += f2 * col.$2;
        b += f2 * col.$3;
      }
      if (o.window case (final wx, final wy)?) {
        final f3 = .16 * exp(-sqrt((x - wx) * (x - wx) + (y - wy) * (y - wy)) / 80);
        r += f3 * .7;
        gg += f3 * .8;
        b += f3;
      }
      final z = dither[(j & 3) * 4 + (i & 3)];
      d[n] = min(255, (d[n] * r / steps + z).floor() * steps);
      d[n + 1] = min(255, (d[n + 1] * gg / steps + z).floor() * steps);
      d[n + 2] = min(255, (d[n + 2] * b / steps + z).floor() * steps);
      d[n + 3] = 255;
    }
  }
}

double _soft(double x, double y) {
  final i = x.floor(), j = y.floor();
  final a = x - i, b = y - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b);
  return (grain(i, j) * (1 - s) + grain(i + 1, j) * s) * (1 - t) + (grain(i, j + 1) * (1 - s) + grain(i + 1, j + 1) * s) * t;
}

/// Green water with algae growing in from the edges. [level] is 0 to 3; w x h in art pixels.
Pixels paintDirt(int w, int h, int level) {
  final out = Pixels(w, h), d = out.data, big = w > 450, s = big ? 26.0 : 9.0, lv = const [0, .34, .66, 1.0][level];
  if (level == 0) return out;
  final green = [rgb('#33602f'), rgb('#4d7f38'), rgb('#6d9c4a')];
  for (var j = 0; j < h; j++) {
    for (var i = 0; i < w; i++) {
      final x = i / w, y = j / h, side = max(0.0, 1 - min(x, 1 - x) * (big ? 14 : 5.5)), low = max(0.0, (y - .66) * 2.6), high = max(0.0, 1 - y * 9) * .5;
      final e = max(side, max(low, high)), n = _soft(i / s, j / s) * .62 + _soft(i / s * 2.7 + 9, j / s * 2.7) * .38, v = e * .5 + n * .62 + lv * .4 + grain(i, j) * .09, p = (j * w + i) * 4;
      var c = (86.0, 112.0, 58.0), a = (56 + 92 * lv) * (.72 + n * .5) * (big ? .8 : 1.0);
      if (v > 1.06) {
        c = green[v > 1.24 ? 0 : v > 1.14 ? 1 : 2];
        a = 150.0 + 90 * lv;
      } else if (grain(i + 3, j + 11) > 1 - .012 * lv) {
        c = (46.0, 62.0, 34.0);
        a = 210.0;
      }
      d[p] = _byte(c.$1);
      d[p + 1] = _byte(c.$2);
      d[p + 2] = _byte(c.$3);
      d[p + 3] = _byte(a);
    }
  }
  return out;
}
