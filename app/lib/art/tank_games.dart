import 'dart:math';
import 'dart:ui' as ui;

import 'package:flame/game.dart';
import 'package:flutter/painting.dart' show Color;

import 'art.dart';
import 'room_look.dart';
import 'rub.dart';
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

/// Hungry fish lose colour. Only the colours change: 0 full colour to 3 very pale.
ui.ColorFilter? paleFilter(double level) {
  if (level <= 0) return null;
  const steps = [(1.0, 1.0, 1.0), (.55, 1.12, .92), (.3, 1.22, .82), (.12, 1.3, .74), (.12, 1.3, .74)];
  final i = min(3, level.floor()), f = level - i, p = steps[i], q = steps[i + 1];
  final s = p.$1 + (q.$1 - p.$1) * f, b = p.$2 + (q.$2 - p.$2) * f, k = p.$3 + (q.$3 - p.$3) * f;
  final m = b * k, o = 127.5 * (1 - k);
  double c(double weight, bool same) => m * (weight * (1 - s) + (same ? s : 0));
  return ui.ColorFilter.matrix([
    for (var r = 0; r < 3; r++) ...[c(.213, r == 0), c(.715, r == 1), c(.072, r == 2), o / 255, 0], // through the alpha, so empty places stay empty
    0, 0, 0, 1, 0, //
  ]);
}

void _fishIn(ui.Canvas c, SwimWorld? world, double pixels, double pale) {
  if (world == null) return;
  if (paleFilter(pale) case final f?) {
    c.saveLayer(null, ui.Paint()..colorFilter = f);
    world.draw(c, pixels);
    c.restore();
  } else {
    world.draw(c, pixels);
  }
}

/// The room with its tank and the fish swimming in it.
class RoomGame extends Game {
  RoomPictures? pictures;
  SwimWorld? world;
  double _k = 1;
  double pixelRatio = 3;

  /// The wider room of a phone on its side, and how much of its height is on screen.
  bool wide = false;
  double seen = 464;
  double get sceneW => wide ? 1240 : Art.sceneW;
  double get cx => wide ? 620 : Art.cx;

  /// Green film on the glass, and the rubbing while it is being cleaned.
  ui.Image? film;
  double filmFade = 1;
  bool fading = false;
  Rub? rub;

  /// How pale the fish are, and what that moves to: fed fish get their colour back slowly.
  double pale = 0, paleTo = 0;

  /// For the moving window, wall and picture. [still]: the phone is set to show no movement, or this is a photo of the room.
  double _time = 0;
  bool still = false;

  /// Nearer to the glass, for cleaning.
  bool near = false;

  /// Scene drawn from here, at this size.
  double get scale => (wide ? max(size.y / seen, size.x / sceneW) : max(size.y / Art.sceneH, size.x / sceneW)) * (near ? (wide ? 1.4 : 1.18) : 1);
  double get left => size.x / 2 - cx * scale;
  double get up => wide ? size.y - (near ? 550 : 685) * scale : (near ? -10 : 0);
  ui.Offset toScene(ui.Offset p) => ui.Offset((p.dx - left) / scale, (p.dy - up) / scale);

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
    return ui.Rect.fromLTWH(left + (cx - t.w / 2) * scale, up + (Art.top - t.h) * scale, t.w * scale, t.h * scale);
  }

  @override
  Color backgroundColor() => const Color(0xFF051A2E);

  @override
  void update(double dt) {
    _time += min(.1, dt);
    world?.step(min(.04, dt));
    rub?.step(dt);
    pale = pale < paleTo ? paleTo : max(paleTo, pale - dt * 1.3);
    if (fading) filmFade = max(0, filmFade - dt * 1.7);
  }

  @override
  void render(ui.Canvas c) {
    final p = pictures;
    if (p == null || (p.room.width == 620) != wide) return;
    final t = Art.I.tanks[p.look.tank]!, s = scale, all = ui.Rect.fromLTWH(0, 0, sceneW, Art.sceneH);
    c
      ..save()
      ..translate(left, up)
      ..scale(s);
    _image(c, p.room, all);
    if (!still) {
      for (final m in p.moving) {
        c.drawImageRect(m.sheet, m.from(_time), m.to, _sharp);
      }
    }
    c
      ..save()
      ..translate(cx - t.w / 2, Art.top - t.h)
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
    _fishIn(c, world, s * _k * pixelRatio, pale);
    c.restore();
    if ((rub?.image ?? film) case final f? when filmFade > 0) {
      c
        ..save()
        ..clipPath(tankPath(p.look.tank, t.w, t.h))
        ..drawImageRect(f, ui.Rect.fromLTWH(0, 0, f.width * 1.0, f.height * 1.0), ui.Rect.fromLTWH(0, 0, t.w, t.h), ui.Paint()..color = Color.fromRGBO(0, 0, 0, filmFade))
        ..restore();
    }
    _image(c, p.glass, ui.Rect.fromLTWH(-Art.margin, -Art.margin, p.glass.width * 1.0, p.glass.height * 1.0));
    c.restore();
    if (p.front case final f?) _image(c, f, all);
    if (rub case final r?) {
      c.translate(cx - t.w / 2, Art.top - t.h);
      for (final (x, y, size, born) in r.foam) {
        c.drawRect(ui.Rect.fromLTWH((x / 2).floor() * 2, (y / 2).floor() * 2, size, size), ui.Paint()..color = Color.fromRGBO(214, 242, 250, r.fade(born) * .85));
      }
      if (r.sponge case (final x, final y)?) _image(c, Art.I.ready('sponge'), ui.Rect.fromLTWH(x - 34, y - 26, 68, 52));
    }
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
  ui.Image? film;
  double pale = 0, paleTo = 0;

  /// Left edge of the view in tank px, and how far the tank is moved up for the card, in screen px.
  double camX = 0, lift = 0;

  /// On its side the phone shows only part of the height, so the view also moves up and down.
  bool wide = false;
  double camY = 400;

  /// Width of the card at the side, when the phone is on its side.
  double cardWidth = 0;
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
    final real = wide ? 1.055 : size.y / tankH, want = whole ? min(size.x / tankW, size.y / tankH) : real;
    camY = max(0, min(max(0, tankH - size.y / want), camY));
    final top = whole ? (wide ? (size.y - tankH * want) / 2 : size.y * .39) : (wide ? -camY * want : 0.0);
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
      final room = wide ? size.x - cardWidth : size.x;
      camX += (f.x - room / 2 / _zoom - camX) * k;
      if (wide) camY += (f.y - size.y / 2 / _zoom - camY) * k;
      if (!wide) up = max(0, min(cardHeight - 30, f.y * _zoom - (barHeight + size.y - cardHeight) / 2));
    }
    lift += (up - lift) * k;
    if (f == null && lift < .5) lift = 0;
    camX = _side(camX);
    onView?.call();
  }

  /// A tank narrower than the screen stands in the middle.
  double _side(double x) {
    final free = tankW - (size.x - (wide && followed != null ? cardWidth : 0)) / _zoom;
    return free < 0 ? (tankW - size.x / _zoom) / 2 : max(0, min(free, x));
  }

  void pan(double dx, [double dy = 0]) {
    camX = _side(camX - dx / _zoom);
    if (wide && !whole) camY = max(0, min(max(0, tankH - size.y / _zoom), camY - dy / _zoom));
  }

  /// Screen place to tank place.
  ui.Offset toTank(ui.Offset p) => ui.Offset(p.dx / _zoom + camX, (p.dy - _top + lift) / _zoom);

  @override
  void update(double dt) {
    world.step(min(.04, dt));
    pale = pale < paleTo ? paleTo : max(paleTo, pale - dt * 1.3);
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
    _fishIn(c, world, _zoom * pixelRatio, pale);
    if (film case final f?) _image(c, f, const ui.Rect.fromLTWH(0, 0, tankW, tankH));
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
