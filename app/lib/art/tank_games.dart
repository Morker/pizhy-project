import 'dart:math';
import 'dart:ui' as ui;

import 'package:flame/game.dart';
import 'package:flutter/painting.dart' show Color;

import 'art.dart';
import 'room_look.dart';
import 'swim.dart';

/// Outline of a tank in the room.
ui.Path tankPath(String id, double w, double h) => switch (id) {
  'bow' =>
    ui.Path()
      ..quadraticBezierTo(w / 2, 18, w, 0)
      ..lineTo(w, h - 8)
      ..quadraticBezierTo(w / 2, h + 8, 0, h - 8)
      ..close(),
  'bowl' =>
    ui.Path()
      ..moveTo(46, 6)
      ..cubicTo(-18, 40, -18, h - 14, 56, h)
      ..lineTo(w - 56, h)
      ..cubicTo(w + 18, h - 14, w + 18, 40, w - 46, 6)
      ..close(),
  'arch' =>
    ui.Path()
      ..moveTo(0, h)
      ..lineTo(0, 110)
      ..cubicTo(0, 36, 70, 0, w / 2, 0)
      ..cubicTo(w - 70, 0, w, 36, w, 110)
      ..lineTo(w, h)
      ..close(),
  _ => ui.Path()..addRRect(ui.RRect.fromRectAndRadius(ui.Rect.fromLTWH(0, 0, w, h), ui.Radius.circular(id == 'cube' ? 3 : 2))),
};

final _sharp = ui.Paint()..filterQuality = ui.FilterQuality.none;
void _image(ui.Canvas c, ui.Image im, ui.Rect to) => c.drawImageRect(im, ui.Rect.fromLTWH(0, 0, im.width * 1.0, im.height * 1.0), to, _sharp);

/// The room with its tank and the fish swimming in it.
class RoomGame extends Game {
  RoomPictures? pictures;
  SwimWorld? world;
  double _k = 1;
  double pixelRatio = 3;

  /// Scene drawn from here, at this size.
  double get scale => max(size.y / Art.sceneH, size.x / Art.sceneW);
  double get left => size.x / 2 - Art.cx * scale;

  /// Places the fish: same shrink for all, so big and small stay true to each other.
  void setFish(List<(String, String, int)> list, String tank) {
    final t = Art.I.tanks[tank]!, show = list.take(t.show).toList();
    if (show.isEmpty) {
      world = null;
      return;
    }
    final long = show.map((f) => f.$3).reduce(max);
    _k = min(.5, t.water.width * .45 / (long * 2));
    world = SwimWorld.of(t.water.width / _k, t.water.height / _k, show);
  }

  ui.Rect tankRect(String tank) {
    final t = Art.I.tanks[tank]!;
    return ui.Rect.fromLTWH(left + (Art.cx - t.w / 2) * scale, (Art.top - t.h) * scale, t.w * scale, t.h * scale);
  }

  @override
  Color backgroundColor() => const Color(0xFF051A2E);

  @override
  void update(double dt) => world?.step(min(.04, dt));

  @override
  void render(ui.Canvas c) {
    final p = pictures;
    if (p == null) return;
    final t = Art.I.tanks[p.look.tank]!, s = scale;
    c
      ..save()
      ..translate(left, 0)
      ..scale(s);
    _image(c, p.room, const ui.Rect.fromLTWH(0, 0, Art.sceneW, Art.sceneH));
    c
      ..save()
      ..translate(Art.cx - t.w / 2, Art.top - t.h)
      ..save()
      ..clipPath(tankPath(p.look.tank, t.w, t.h));
    _image(c, p.water, ui.Rect.fromLTWH(0, 0, t.w, t.h + 8));
    _decorations(c, p.look, t);
    c
      ..restore()
      ..save()
      ..clipRect(t.water)
      ..translate(t.water.left, t.water.top)
      ..scale(_k);
    world?.draw(c, s * _k * pixelRatio);
    c.restore();
    _image(c, p.glass, ui.Rect.fromLTWH(-Art.margin, -Art.margin, p.glass.width * 1.0, p.glass.height * 1.0));
    c.restore();
    if (p.front case final f?) _image(c, f, const ui.Rect.fromLTWH(0, 0, Art.sceneW, Art.sceneH));
    c.restore();
  }

  void _decorations(ui.Canvas c, RoomLook look, TankShape t) {
    final x0 = t.round ? t.w * .16 : 0.0, span = t.w - 2 * x0, k = min(1.0, t.w / 262);
    for (final p in Art.I.pieces(look)) {
      final w = p.image.width * p.small * k, h = p.image.height * p.small * k, x = x0 + max(w / 2 + 5, min(span - w / 2 - 5, span * p.x / 900));
      c
        ..save()
        ..translate(x.roundToDouble(), (t.h * (.915 + (p.depth - 372) * .0015)).roundToDouble())
        ..scale(p.flip ? -1 : 1, 1);
      _image(c, p.image, ui.Rect.fromLTWH((-w / 2).roundToDouble(), (-h).roundToDouble(), w, h));
      c.restore();
    }
  }
}

/// The tank at real size: 1800 x 800 px for 9 m x 4 m.
class BigTankGame extends Game {
  BigTankGame(List<(String, String, int)> fish) : world = SwimWorld.of(tankW, tankH, fish) {
    // open where most of the fish are
    var most = -1;
    for (var x = 0.0; x < 1430; x += 40) {
      final n = world.fish.where((f) => f.x > x + 60 && f.x < x + 310).length;
      if (n > most) {
        most = n;
        camX = x;
      }
    }
  }
  static const tankW = 1800.0, tankH = 800.0;
  SwimWorld world;
  ui.Image? water;
  RoomLook look = const RoomLook();
  double pixelRatio = 3;

  /// Left edge of the view in tank px, and how far the tank is moved up for the card, in screen px.
  double camX = 0, lift = 0;
  bool whole = false;

  /// The fish whose card is open. The view follows it.
  Swimmer? followed;

  /// Height of the open card and of the bar at the top.
  double cardHeight = 0, barHeight = 92;
  double _zoom = 0, _top = 0;
  void Function()? onView;

  double get zoom => _zoom;
  double get viewWidth => size.x / _zoom;

  @override
  Color backgroundColor() => const Color(0x00000000);

  void _camera(double dt) {
    final real = size.y / tankH, want = whole ? size.x / tankW : real, top = whole ? size.y * .39 : 0.0;
    if (_zoom == 0) {
      _zoom = want;
      _top = top;
    }
    final near = 1 - exp(-dt * 9), mid = camX + size.x / 2 / _zoom;
    if ((want - _zoom).abs() > .0005) {
      _zoom += (want - _zoom) * near;
      camX = mid - size.x / 2 / _zoom;
    } else {
      _zoom = want;
    }
    _top += (top - _top) * near;
    final f = followed, k = min(1.0, dt * 3);
    var up = 0.0;
    if (f != null) {
      camX += (f.x - size.x / 2 / _zoom - camX) * k;
      up = max(0, min(cardHeight - 30, f.y * _zoom - (barHeight + size.y - cardHeight) / 2));
    }
    lift += (up - lift) * k;
    if (f == null && lift < .5) lift = 0;
    camX = max(0, min(max(0, tankW - size.x / _zoom), camX));
    onView?.call();
  }

  void pan(double dx) => camX = max(0, min(max(0, tankW - size.x / _zoom), camX - dx / _zoom));

  /// Screen place to tank place.
  ui.Offset toTank(ui.Offset p) => ui.Offset(p.dx / _zoom + camX, (p.dy - _top + lift) / _zoom);

  @override
  void update(double dt) {
    world.step(min(.04, dt));
    _camera(min(.04, dt));
  }

  @override
  void render(ui.Canvas c) {
    if (_zoom == 0) return;
    c
      ..save()
      ..translate(-camX * _zoom, _top - lift)
      ..scale(_zoom)
      ..clipRect(const ui.Rect.fromLTWH(0, 0, tankW, tankH));
    paintTank(c, water, look);
    world.draw(c, _zoom * pixelRatio);
    c.restore();
  }

  /// Water and decorations, also used for the small map.
  static void paintTank(ui.Canvas c, ui.Image? water, RoomLook look) {
    if (water == null) return;
    _image(c, water, const ui.Rect.fromLTWH(0, 0, tankW, tankH));
    for (final p in Art.I.pieces(look)) {
      c
        ..save()
        ..translate(p.x.roundToDouble() * 2, p.depth.roundToDouble() * 2)
        ..scale(p.flip ? -2 : 2, 2);
      for (final (o, s) in p.parts) {
        final w = p.image.width * s, h = p.image.height * s;
        _image(c, p.image, ui.Rect.fromLTWH((o - p.mid - w / 2).roundToDouble(), (-h).roundToDouble(), w.roundToDouble(), h.roundToDouble()));
      }
      c.restore();
    }
  }
}
