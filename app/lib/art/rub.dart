import 'dart:math';
import 'dart:ui' as ui;

import 'package:flutter/foundation.dart';

import 'art.dart';
import 'pixels.dart';
import 'tank_games.dart';

/// Rubbing the green off the glass with a finger. Places are in scene units, from the corner of the tank.
class Rub {
  Rub._(this.w, this.h, this._film, this._spots) : _all = _spots.length;
  final double w, h;
  final Pixels _film;
  List<(double, double)> _spots;
  final int _all;
  (double, double)? _last;
  static const _hand = 32.0, enough = .8;

  /// The film as a picture, new after each rub.
  ui.Image? image;
  (double, double)? sponge;
  final foam = <(double x, double y, double size, double born)>[];
  double _time = 0;
  bool _making = false, _again = false;
  final _r = Random();

  static Future<Rub> start(String tank, int level) async {
    final t = Art.I.tanks[tank]!, film = await compute(_paint, ((t.w / 2).ceil(), (t.h / 2).ceil(), level)), inside = tankPath(tank, t.w, t.h);
    final r = Rub._(t.w, t.h, film, [
      for (var y = 4.0; y < t.h; y += 9)
        for (var x = 4.0; x < t.w; x += 9)
          if (inside.contains(ui.Offset(x, y))) (x, y),
    ]);
    r.image = await Art.toImage(film);
    return r;
  }

  static Pixels _paint((int, int, int) o) => paintDirt(o.$1, o.$2, o.$3);

  double get done => _all == 0 ? 1 : 1 - _spots.length / _all;
  bool get clean => done >= enough;

  void lift() => _last = null;

  void wipe(double x, double y) {
    final from = _last ?? (x, y), n = max(1, (sqrt(pow(x - from.$1, 2) + pow(y - from.$2, 2)) / 9).ceil()), d = _film.data;
    for (var i = 1; i <= n; i++) {
      final px = from.$1 + (x - from.$1) * i / n, py = from.$2 + (y - from.$2) * i / n, cx = (px / 2).round(), cy = (py / 2).round();
      const r = _hand ~/ 2;
      for (var j = -r; j <= r; j++) {
        final q = (sqrt(r * r - j * j) + (j & 1)).round(), row = cy + j;
        if (row < 0 || row >= _film.h) continue;
        for (var k = max(0, cx - q); k < min(_film.w, cx + q); k++) {
          d[(row * _film.w + k) * 4 + 3] = 0;
        }
      }
      _spots = [for (final s in _spots) if (pow(s.$1 - px, 2) + pow(s.$2 - py, 2) > _hand * _hand) s];
      if (_r.nextDouble() < .8 && px > 0 && px < w && py > 0 && py < h) foam.add((px + (_r.nextDouble() - .5) * 48, py + (_r.nextDouble() - .5) * 40, 4.0 + _r.nextInt(3) * 2, _time));
    }
    _last = sponge = (x, y);
    _redraw();
  }

  Future<void> _redraw() async {
    if (_making) {
      _again = true;
      return;
    }
    _making = true;
    do {
      _again = false;
      image = await Art.toImage(_film);
    } while (_again);
    _making = false;
  }

  void step(double dt) {
    _time += dt;
    foam.removeWhere((f) => _time - f.$4 > .55);
  }

  double fade(double born) => (1 - (_time - born) / .55).clamp(0, 1);
}
