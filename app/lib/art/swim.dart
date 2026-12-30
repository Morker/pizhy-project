import 'dart:math';
import 'dart:typed_data';
import 'dart:ui' as ui;

import '../core/fish.dart';
import 'art.dart';

/// One layer of a fish (body or a fin): the part of the picture it fills, and the grid that bends it.
class _Layer {
  _Layer(this.x0, this.x1, this.y0, this.y1, int at, this.first, int rows) {
    final cols = max(1, ((x1 - x0) / 2).ceil());
    xs = [for (var i = 0; i <= cols; i++) x0 + (x1 - x0) * i / cols];
    ys = [for (var i = 0; i <= rows; i++) y0 + (y1 - y0) * i / rows];
    tex = Float32List(xs.length * ys.length * 2);
    var n = 0;
    for (final x in xs) {
      for (final y in ys) {
        tex[n++] = x + 2;
        tex[n++] = y - y0 + at;
      }
    }
  }
  final double x0, x1, y0, y1;
  late final List<double> xs, ys;
  late final Float32List tex;

  /// Number of its first corner in the whole mesh.
  final int first;
  int get count => xs.length * ys.length;
}

/// A fish picture cut into body and fins, with its smoothed back and belly lines where the fins hinge.
class SwimData {
  SwimData(this.image, Map<String, dynamic> j)
    : w = j['w'] as int,
      h = j['h'] as int,
      top = _list(j['top'] as List),
      bot = _list(j['bot'] as List) {
    const rows = [1, 6, 3, 3, 3, 3, 1];
    var n = 0;
    for (final (i, r) in (j['layers'] as List).cast<List>().indexed) {
      final v = [for (final q in r) (q as num).toDouble()];
      final l = _Layer(v[0], v[1], v[2], v[3], v[4].toInt(), n, rows[i]);
      layers.add(l);
      n += l.count;
    }
    corners = n;
    tex = Float32List(n * 2);
    for (final l in layers) {
      tex.setAll(l.first * 2, l.tex);
    }
    straight = indices(null);
  }
  static Float32List _list(List l) => Float32List.fromList([for (final v in l) (v as num).toDouble()]);

  final ui.Image image;
  final int w, h;
  final Float32List top, bot;
  final layers = <_Layer>[];
  late final int corners;
  late final Float32List tex;
  late final Uint16List straight;

  /// Furthest first: pelvic, anal, soft and spiny back fins, tail, body, side fin.
  static const order = [5, 4, 3, 2, 1, 0, 6];

  /// Triangles in drawing order. [runs] splits the fish where it folds over itself in a turn, furthest part first.
  Uint16List indices(List<(double, double)>? runs) {
    final out = <int>[];
    for (final (a, b) in runs ?? [(double.negativeInfinity, double.infinity)]) {
      for (final n in order) {
        final l = layers[n], r = l.ys.length;
        for (var i = 0; i + 1 < l.xs.length; i++) {
          final mid = (l.xs[i] + l.xs[i + 1]) / 2;
          if (mid < a || mid >= b) continue;
          for (var j = 0; j + 1 < r; j++) {
            final p = l.first + i * r + j;
            out.addAll([p, p + r, p + 1, p + 1, p + r, p + r + 1]);
          }
        }
      }
    }
    return Uint16List.fromList(out);
  }
}

double _cl(double v, double a, double b) => v < a ? a : (v > b ? b : v);

/// A fish in the water. Places are in tank px (2 per cm).
abstract class Swimmer {
  Swimmer(this.id, this.art, int cm, this.x, this.y) : k = _cl(cm * 1.0, 16, 300) / art.cm;
  final String id;
  final FishArt art;

  /// Size against its drawing.
  final double k;
  double x, y;
  double get w => art.w;
  double get h => art.h;

  /// 1 facing right, -1 facing left, between while turning.
  double get facing;
  void step(SwimWorld t, double dt);
  void draw(ui.Canvas c, double pixels);
  void shadow(ui.Canvas c, SwimWorld t) {}
  void goTo(double tx, double ty) {}
  void pick(SwimWorld t) {}

  static Swimmer make(String id, String fish, int cm, double x, double y, {bool left = false, double cruise = 26, Random? random}) {
    final art = artOf(fish), data = Art.I.swims[art.swim];
    return data == null ? Drifter(id, art, cm, x, y, left) : SwimFish(id, art, data, cm, x, y, left: left, cruise: cruise, random: random);
  }
}

/// Swims with the approved motion: the same sums as pizhy-art/swim-template.html, drawn as a bent mesh.
class SwimFish extends Swimmer {
  SwimFish(super.id, super.art, this.data, super.cm, super.x, super.y, {bool left = false, this.cruise = 26, Random? random}) : _r = random ?? Random(), th = left ? pi : 0 {
    goal = th;
    _hist = List.filled(90, th, growable: true);
    fp = _r.nextDouble() * 6;
    _x = Float32List(data.w + 1);
    _z = Float32List(data.w + 1);
    _y = Float32List(data.w + 1);
    _m = Float32List(data.w + 1);
    _pos = Float32List(data.corners * 2);
    _light = Int32List(data.corners);
    _extra = Int32List(data.corners);
  }
  final SwimData data;
  final Random _r;
  final double cruise;
  double v = 14, vy = 0, th, dth = 0, ph = 0, amp = .5, tilt = 0, scull = .5, fold = 0;
  late double fp, goal;
  double tx = 0, ty = 0, burst = 1, _dt = .016;
  bool _picked = false;
  late final List<double> _hist;
  late final Float32List _x, _z, _y, _m, _pos;
  late final Int32List _light, _extra;

  @override
  double get facing => cos(th);

  double _rnd(double a, double b) => a + _r.nextDouble() * (b - a);

  @override
  void pick(SwimWorld t) {
    final m = w / 2 + 10, right = x < t.w / 2;
    tx = right ? _rnd(max(t.w * .6, t.w - m - 50), max(t.w * .62, t.w - m)) : _rnd(min(m, t.w * .38), min(m + 50, t.w * .4));
    ty = _rnd(t.h * .24, t.h * .62);
    burst = _rnd(.8, 1.25);
    _picked = true;
  }

  @override
  void goTo(double tx, double ty) {
    this.tx = tx;
    this.ty = ty;
    _picked = true;
  }

  @override
  void step(SwimWorld t, double dt) {
    if (!_picked) pick(t);
    final dx = tx - x, dy = ty - y, ax = dx.abs();
    if (ax < 14) {
      pick(t);
    } else {
      goal = dx > 0 ? 0 : pi;
    }
    // turning is a damped spring on the heading; the head leads and the tail follows
    const kk = 7.0;
    dth += ((goal - th) * kk - dth * 2 * sqrt(kk)) * dt;
    th += dth * dt;
    final turn = _cl(dth.abs() / 2.2, 0, 1);
    _hist
      ..removeLast()
      ..insert(0, th);
    _dt = dt;
    final beat = .82 + .18 * sin(t.time * .55 + fp), want = cruise * burst * beat * (1 - .6 * turn) * _cl(ax / 60 + .35, .35, 1);
    v += (want - v) * min(1, dt * 1.5);
    vy += (_cl(dy * .45, -want * .35, want * .35) - vy) * min(1, dt * 1.2);
    x += v * cos(th) * dt;
    y = _cl(y + vy * dt, h * .5 + 2, t.h - 20 - h * .5);
    final e = v / 42;
    amp += (_cl(.42 + e * .5 + turn * .35, .4, 1.05) - amp) * min(1, dt * 2);
    ph += dt * (2.3 + v * .115 + turn * 1.5);
    fold += (_cl((e - .75) * 1.1, 0, .8) - turn * .3 - fold) * min(1, dt * 2);
    scull += (_cl(1.15 - e * .8 + turn * .5, .25, 1.2) - scull) * min(1, dt * 2);
    fp += dt * (3.1 + turn * 2.5);
    tilt += (_cl(vy / 60, -.2, .2) - tilt) * min(1, dt * 2);
  }

  double _yaw(double u) {
    final q = min(88.0, u * .34 / max(.004, _dt)), i = q.toInt();
    return _hist[i] + (_hist[i + 1] - _hist[i]) * (q - i);
  }

  double _at(Float32List a, double x) {
    x = _cl(x, 0, a.length - 1.001);
    final i = x.toInt();
    return a[i] + (a[i + 1] - a[i]) * (x - i);
  }

  /// Bends the grid for this moment. Returns the triangles to draw.
  Uint16List _bend() {
    final w = data.w, l = data.layers;
    // the spine: a wave from head to tail that grows, seen from the side
    var x = 0.0, z = 0.0;
    var folds = false, sign = 0;
    for (var i = w; i >= 0; i--) {
      final u = 1 - i / w, a = (.07 + .18 * u + .6 * u * u) * amp, wv = a * sin(ph - u * 4.2), q = _yaw(u) + wv, c = cos(q);
      _x[i] = x;
      _z[i] = z;
      x -= c;
      z -= sin(q);
      _y[i] = .9 * a * sin(ph - u * 4.2 - 1.1);
      _m[i] = 1 - .2 * (1 - c.abs()) + .13 * wv;
      final s = c < 0 ? -1 : 1;
      if (sign != 0 && s != sign) folds = true;
      sign = s;
    }
    final root = _x[(w * .6).toInt()], til = tan(tilt), ox = w * .1 * cos(th) - root, oy = -data.h / 2;
    var n = 0;
    void put(double s, double y) {
      final q = _cl(s, 0, w * 1.0), i = min(w - 1, q.toInt()), f = s - i;
      final px = _x[i] + (_x[i + 1] - _x[i]) * f, m = _at(_m, q);
      _pos[n * 2] = px + ox;
      _pos[n * 2 + 1] = y + _y[i] + (_y[i + 1] - _y[i]) * (q - i) + (px - root) * til + oy;
      _light[n] = 0xFF000000 | (min(1.0, m) * 255).round() * 0x010101;
      _extra[n] = 0xFF000000 | (max(0.0, m - 1) * 255).round() * 0x010101;
      n++;
    }

    // fin poses
    final fo = max(0.0, fold), spH = 1 - .42 * fo + .09 * sin(fp * .45), spK = -.55 * fo - .13 * sin(fp * .45 + .8);
    final pf = .5 + .5 * sin(fp), pa = (-.12 + .62 * pf) * scull, pl = 1 - .42 * scull * (.5 + .5 * cos(fp)), pc = cos(-pa), ps = sin(-pa);
    final pvK = -.28 * sin(fp * .62 + 1) * (.5 + .5 * scull) - .55 * fo, pvH = 1 - .1 * sin(fp * .62 + 2) * scull - .25 * fo;
    final fan = 1 + .11 * sin(ph * .5 + .6) - .04 * fold;
    for (final (i, g) in l.indexed) {
      for (final sx in g.xs) {
        for (final sy in g.ys) {
          switch (i) {
            case 1: // tail: rays fan open and shut, tips trail the middle
              final cy = (g.y0 + g.y1) / 2, hh = (g.y1 - g.y0) / 2;
              var s = sx, y = sy;
              for (var k = 0; k < 2; k++) {
                final tq = _cl((g.x1 - s) / (g.x1 - g.x0), 0, 1);
                y = cy + (sy - cy) * (1 + (fan - 1) * tq);
                final v = (y - cy) / hh;
                s = sx + 1.5 * tq * v * v * amp * sin(ph - 5.2);
              }
              put(s, y);
            case 2: // spiny back fin: rises and folds back
              final e = _at(data.top, sx) - sy, s = sx + spK * max(0, e);
              put(s, _at(data.top, s) - e * spH);
            case 3: // soft back fin: ripple running front to back
              final e = _at(data.top, sx) - sy;
              var s = sx, d = e;
              for (var k = 0; k < 2; k++) {
                final pin = _cl((g.x1 - s) / 12, 0, 1), rp = sin(ph * .8 + s * .13) * pin;
                d = e * (1 + .15 * rp);
                s = sx - max(0.0, d) / 8 * (1.5 * rp + fo * pin);
              }
              put(s, _at(data.top, s) - d);
            case 4: // anal fin
              final e = sy - _at(data.bot, sx);
              var s = sx, d = e;
              for (var k = 0; k < 2; k++) {
                final rp = sin(ph * .8 + s * .11 + 1.4);
                d = e * (1 + .12 * rp);
                s = sx - max(0.0, d) / 8 * (1.6 * rp + fo);
              }
              put(s, _at(data.bot, s) + d);
            case 5: // pelvic fins sway
              final e = sy - _at(data.bot, sx), q = max(0.0, e), s = sx + pvK * q + .0625 * sin(fp * .62 - e * .18) * q;
              put(s, _at(data.bot, s) + e * pvH);
            case 6: // side fin paddles around its root
              final rx = g.x1 - 1, ry = g.y0 + (g.y1 - g.y0) * .45, a = (sx - rx) * pl, b = sy - ry;
              put(rx + a * pc + b * ps, ry - a * ps + b * pc);
            default:
              put(sx, sy);
          }
        }
      }
    }
    if (!folds) return data.straight;
    // part of the fish passes behind itself: draw those parts from the back to the front
    final runs = <(double, double, double)>[];
    var from = 0;
    for (var i = 1; i <= w; i++) {
      final turned = i < w && (_x[i + 1] - _x[i] < 0) != (_x[i] - _x[i - 1] < 0);
      if (turned || i == w) {
        runs.add((from * 1.0, i * 1.0, _z[(from + i) ~/ 2]));
        from = i;
      }
    }
    runs.sort((a, b) => a.$3.compareTo(b.$3));
    return data.indices([for (final r in runs) (r.$1, r.$2)]);
  }

  static final _id = Float64List.fromList([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  static final _shaders = <(ui.Image, bool), ui.ImageShader>{};

  @override
  void draw(ui.Canvas c, double pixels) {
    final tri = _bend(), sharp = pixels * k >= 1;
    final shader = _shaders[(data.image, sharp)] ??= ui.ImageShader(data.image, ui.TileMode.clamp, ui.TileMode.clamp, _id, filterQuality: sharp ? ui.FilterQuality.none : ui.FilterQuality.medium);
    c
      ..save()
      ..translate(x, y)
      ..scale(k);
    ui.Vertices mesh(Int32List light) => ui.Vertices.raw(ui.VertexMode.triangles, _pos, textureCoordinates: data.tex, colors: light, indices: tri);
    final a = mesh(_light), b = mesh(_extra);
    c
      ..drawVertices(a, ui.BlendMode.modulate, ui.Paint()..shader = shader)
      // the side of the wave that catches more light
      ..drawVertices(
        b,
        ui.BlendMode.modulate,
        ui.Paint()
          ..shader = shader
          ..blendMode = ui.BlendMode.plus,
      )
      ..restore();
    a.dispose();
    b.dispose();
  }

  @override
  void shadow(ui.Canvas c, SwimWorld t) {
    final r = w * .4 * (.35 + .65 * cos(th).abs()) * k, p = ui.Paint()..color = const ui.Color.fromRGBO(60, 45, 20, .16);
    for (var i = 0; i < 3; i++) {
      c.drawOval(ui.Rect.fromCenter(center: ui.Offset(x, t.h - 8), width: 2 * r * (1 - i * .2), height: 2 * (3.2 - i * .8)), p);
    }
  }
}

/// Only drifts: fish that are not drawn yet, and toman until its swimming is made.
class Drifter extends Swimmer {
  Drifter(super.id, super.art, super.cm, super.x, super.y, bool left) : dir = left ? -1 : 1;
  double dir;
  @override
  double get facing => dir;

  @override
  void step(SwimWorld t, double dt) {
    x += dir * 16 * dt;
    if (x > t.w - 80) dir = -1;
    if (x < 80) dir = 1;
    y += sin(t.time * .9) * 3 * dt;
  }

  @override
  void draw(ui.Canvas c, double pixels) {
    c
      ..save()
      ..translate(x, y)
      ..scale(dir * k, k);
    paintFish(c, art, ui.Rect.fromCenter(center: ui.Offset.zero, width: w, height: h), pixels * k);
    c.restore();
  }
}

final _plainShape = ui.Path()
  ..moveTo(4, 8)
  ..lineTo(26, 20)
  ..cubicTo(44, 6, 82, 2, 116, 22)
  ..cubicTo(82, 42, 44, 38, 26, 24)
  ..lineTo(4, 36)
  ..lineTo(10, 22)
  ..close();

/// A still fish, facing right. [pixels] = screen pixels per art pixel, to choose sharp or smooth.
void paintFish(ui.Canvas c, FishArt a, ui.Rect to, double pixels) {
  if (a.file.isEmpty) {
    c
      ..save()
      ..translate(to.left, to.top)
      ..scale(to.width / 120, to.height / 44)
      ..drawPath(_plainShape, ui.Paint()..color = const ui.Color(0xFF8AA5B5))
      ..restore();
    return;
  }
  final im = Art.I.ready(a.file);
  c.drawImageRect(im, ui.Rect.fromLTWH(0, 0, im.width * 1.0, im.height * 1.0), to, ui.Paint()..filterQuality = pixels >= 1 ? ui.FilterQuality.none : ui.FilterQuality.medium);
}

class _Food {
  _Food(this.x, this.y, this.v);
  double x, y, v;
}

class _Bubble {
  _Bubble(this.x, this.y, this.s, this.p);
  double x, y, s, p;
}

/// The moving part of a tank: fish, food and bubbles in w x h tank px.
class SwimWorld {
  SwimWorld(this.w, this.h, this.fish, {Random? random}) : _r = random ?? Random();
  final double w, h;
  List<Swimmer> fish;
  final Random _r;
  double time = 0;
  final _food = <_Food>[];
  final _bubbles = <_Bubble>[];
  bool get eating => _food.isNotEmpty;

  static const _px = [.24, .7, .5, .3, .78, .2, .55, .4, .85, .62], _py = [.2, .3, .5, .56, .68, .8, .8, .36, .16, .12];

  /// Fish spread out as in the design. Each is (catch id, fish id, length in cm).
  factory SwimWorld.of(double w, double h, List<(String, String, int)> list, {Random? random}) => SwimWorld(w, h, [
    for (final (i, (id, fish, cm)) in list.indexed)
      // after the first ten the same places again, moved along
      Swimmer.make(id, fish, cm, w * (i < 10 ? _px[i] : .08 + (_px[i % 10] + i ~/ 10 * .17) % .84), h * (i < 10 ? _py[i] : .1 + (_py[i % 10] + i ~/ 10 * .13) % .76), left: i.isOdd, cruise: 18.0 + (i * 7) % 11, random: random),
  ], random: random);

  void step(double dt) {
    time += dt;
    for (final f in fish) {
      f.step(this, dt);
    }
    if (fish.isNotEmpty && _r.nextDouble() < dt * .5) {
      final m = fish.first;
      _bubbles.add(_Bubble(m.x + m.facing * m.w * .5 * m.k, m.y, 1.4 + _r.nextDouble() * 1.2, _r.nextDouble() * 6));
    }
    for (final b in _bubbles) {
      b.y -= dt * (14 + b.s * 4);
    }
    _bubbles.removeWhere((b) => b.y <= 4);
    if (_food.isEmpty) return;
    for (final (i, f) in fish.indexed) {
      final m = _food[i % _food.length];
      f.goTo(_cl(m.x, 40, w - 40), m.y);
    }
    _food.removeWhere((m) {
      m.y += m.v * dt;
      return m.y >= h - 16 || fish.any((f) => (f.x + f.facing * f.w * f.k * .4 - m.x).abs() < 20 && (f.y - m.y).abs() < 16);
    });
    if (_food.isEmpty) {
      for (final f in fish) {
        f.pick(this);
      }
    }
  }

  void dropFood(double x) {
    for (var i = 0; i < 9; i++) {
      _food.add(_Food(x + (_r.nextDouble() - .5) * 70, 6 + _r.nextDouble() * 10, 16 + _r.nextDouble() * 12));
    }
  }

  /// [pixels]: screen pixels per tank px.
  void draw(ui.Canvas c, double pixels) {
    for (final f in fish) {
      f.shadow(c, this);
    }
    for (final f in fish) {
      f.draw(c, pixels);
    }
    final air = ui.Paint()..color = const ui.Color.fromRGBO(205, 234, 247, .8), feed = ui.Paint()..color = const ui.Color(0xFFFFB46B);
    for (final b in _bubbles) {
      c.drawRect(ui.Rect.fromLTWH(b.x + sin(b.y / 7 + b.p) * 2, b.y, b.s, b.s), air);
    }
    for (final m in _food) {
      c.drawRect(ui.Rect.fromLTWH(m.x, m.y, 5, 5), feed);
    }
  }

  /// The fish under a finger, if any.
  Swimmer? hit(double px, double py) {
    Swimmer? best;
    var d = 1.0;
    for (final f in fish) {
      final a = (f.x - px) / (f.w * f.k * .55), b = (f.y - py) / (f.h * f.k * .8), q = sqrt(a * a + b * b);
      if (q < d) {
        d = q;
        best = f;
      }
    }
    return best;
  }
}
