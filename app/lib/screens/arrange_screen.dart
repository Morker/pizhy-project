import 'dart:math';
import 'dart:ui' as ui;

import 'package:flutter/scheduler.dart';
import 'package:material_ui/material_ui.dart';

import '../art/art.dart';
import '../art/room_look.dart';
import '../art/tank_games.dart';
import '../core/look.dart';
import '../core/room_items.dart';
import '../data/app_state.dart';

/// Moves the decorations inside the tank: along the sand, and further back or in front.
class ArrangeScreen extends StatefulWidget {
  const ArrangeScreen({super.key, required this.look, this.start});

  /// May hold things that are only being tried on; only their places are saved.
  final RoomLook look;

  /// Decoration that is chosen at the start.
  final String? start;
  @override
  State<ArrangeScreen> createState() => _ArrangeState();
}

class _ArrangeState extends State<ArrangeScreen> with SingleTickerProviderStateMixin {
  static const _far = 352.0, _near = 394.0;
  late RoomLook _look = widget.look;
  late final Ticker _tick;
  ui.Image? _water;
  bool _ready = false, _whole = false, _busy = false, _placed = false;
  double _camX = 0, _zoom = 1, _top = 0, _wide = 0;
  (String, int)? _on;
  bool _drag = false;
  Offset _finger = Offset.zero, _grab = Offset.zero;
  Duration _was = Duration.zero;

  @override
  void initState() {
    super.initState();
    _tick = createTicker(_edge);
    Art.I.bigWater(_look).then((im) {
      if (!mounted) return;
      setState(() {
        _water = im;
        _ready = true;
        final p = Art.I.pieces(_look).where((p) => p.id == widget.start).firstOrNull;
        if (p != null) _on = (p.id, p.index);
      });
    });
  }

  @override
  void dispose() {
    _tick.dispose();
    super.dispose();
  }

  List<Piece> get _pieces => _ready ? Art.I.pieces(_look) : const [];
  Piece? get _chosen => _pieces.where((p) => (p.id, p.index) == _on).firstOrNull;

  void _put(Piece p, double x, double depth, bool flip) {
    final half = p.width / 2, all = {..._look.spots}, mine = _pieces.where((q) => q.id == p.id).toList()..sort((a, b) => a.index - b.index);
    all[p.id] = [
      for (final q in mine)
        if (q.index == p.index) [x.clamp(half, 900 - half).round(), depth.clamp(_far, _near).round(), flip ? 1 : 0] else [q.x, q.depth, q.flip ? 1 : 0],
    ];
    _look = _look.withSpots(all);
  }

  Offset _toTank(Offset s) => Offset((s.dx / _zoom + _camX) / 2, (s.dy - _top) / _zoom / 2);
  void _pan(double dx) => _camX = (_camX - dx / _zoom).clamp(0, max(0, 1800 - _wide / _zoom)).toDouble();

  void _down(Offset at) {
    final q = _toTank(at), room = 23 / _zoom / 2;
    // the front one first; small things have a larger area to touch
    final hit = _pieces.reversed.where((p) => p.box.inflate(max(0, room - min(p.box.width, p.box.height) / 2)).contains(q)).firstOrNull;
    setState(() {
      _on = hit == null ? null : (hit.id, hit.index);
      _drag = hit != null;
      _finger = at;
      if (hit != null) _grab = Offset(hit.x, hit.depth) - q;
    });
    if (_drag) {
      _was = Duration.zero;
      if (!_tick.isActive) _tick.start();
    }
  }

  void _move(DragUpdateDetails d) => setState(() {
    if (!_drag) return _pan(d.delta.dx);
    _finger = d.localPosition;
    _follow();
  });

  void _follow() {
    final p = _chosen;
    if (p == null) return;
    final to = _toTank(_finger) + _grab;
    _put(p, to.dx, to.dy, p.flip);
  }

  void _up() {
    _tick.stop();
    setState(() => _drag = false);
  }

  /// Holding a piece at the edge of the screen moves the view along.
  void _edge(Duration t) {
    final dt = _was == Duration.zero ? 0.0 : (t - _was).inMicroseconds / 1e6;
    _was = t;
    const zone = 46.0;
    final v = _finger.dx < zone ? _finger.dx - zone : max(0.0, _finger.dx - _wide + zone);
    if (!_drag || _whole || v == 0) return;
    setState(() {
      _pan(-(v / zone).clamp(-1, 1) * 900 * min(.05, dt) * _zoom);
      _follow();
    });
  }

  Future<void> _done() async {
    final app = App.read(context);
    setState(() => _busy = true);
    try {
      await app.setLook(app.look.withSpots(_look.spots));
    } catch (_) {
      if (mounted) {
        say(context, app.t('saveBad'), good: false);
        setState(() => _busy = false);
      }
      return;
    }
    if (!mounted) return;
    say(context, app.t('arrDone'));
    Navigator.pop(context);
  }

  @override
  Widget build(BuildContext context) {
    final app = App.of(context), pad = MediaQuery.paddingOf(context), p = _chosen;
    return Scaffold(
      backgroundColor: C.bar,
      body: LayoutBuilder(
        builder: (context, box) {
          final side = isWide(context), free = box.maxHeight - pad.bottom - (side ? 82 : 152);
          _wide = box.maxWidth;
          _zoom = _whole ? _wide / 1800 : max(free / 800, _wide / 1800);
          _top = _whole ? max(0, (free - 800 * _zoom) / 2) : free - 800 * _zoom;
          if (_ready && !_placed) {
            _placed = true;
            final first = p ?? _pieces.lastOrNull;
            if (first != null) _camX = first.x * 2 - _wide / _zoom / 2;
          }
          _pan(0);
          return Stack(
            children: [
              Positioned.fill(
                child: GestureDetector(
                  behavior: HitTestBehavior.opaque,
                  excludeFromSemantics: true,
                  onPanDown: (d) => _down(d.localPosition),
                  onPanUpdate: _move,
                  onPanEnd: (_) => _up(),
                  onPanCancel: _up,
                  child: CustomPaint(painter: _TankPainter(_water, _look, _camX, _zoom, _top, p?.box)),
                ),
              ),
              Positioned(
                left: 24,
                right: 24,
                top: pad.top + 6,
                child: IgnorePointer(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(app.t('arr'), style: title(24, Colors.white)),
                      const SizedBox(height: 2),
                      Text(app.t('arrP'), style: type(16, weight: 500, color: const Color(0xFFD3E6F2))),
                    ],
                  ),
                ),
              ),
              Positioned(
                left: 0,
                right: 0,
                bottom: 0,
                child: Container(
                  color: C.bar,
                  padding: EdgeInsets.fromLTRB(16, 10, 16, 14 + pad.bottom),
                  child: Builder(
                    builder: (_) {
                      final view = Btn(app.t(_whole ? 'closer' : 'whole'), icon: 'tank', kind: Kind.sheet, height: side ? 56 : 48, size: 16.5, onTap: () => setState(() {
                        final mid = _camX + _wide / _zoom / 2;
                        _whole = !_whole;
                        if (!_whole) _camX = (p == null ? mid : p.x * 2) - _wide / max(free / 800, _wide / 1800) / 2;
                      }));
                      final flip = Btn(
                        p == null ? app.t('flip') : '${app.t('flip')}: ${roomItem('inside', p.id).name(app.lang)}',
                        icon: 'flip',
                        kind: Kind.sheet,
                        height: side ? 56 : 48,
                        size: 16.5,
                        onTap: p == null ? null : () => setState(() => _put(p, p.x, p.depth, !p.flip)),
                      );
                      final no = Btn(app.t('cancel'), kind: Kind.soft, onTap: () => Navigator.pop(context)), yes = Btn(app.t('done'), onTap: _busy ? null : _done);
                      Widget row(List<Widget> l) => Row(children: [for (final (i, b) in l.indexed) ...[if (i > 0) const SizedBox(width: 10), Expanded(child: b)]]);
                      return side ? row([view, flip, no, yes]) : Column(children: [row([view, flip]), const SizedBox(height: 10), row([no, yes])]);
                    },
                  ),
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}

class _TankPainter extends CustomPainter {
  const _TankPainter(this.water, this.look, this.x, this.zoom, this.top, this.on);
  final ui.Image? water;
  final RoomLook look;
  final double x, zoom, top;
  final Rect? on;
  @override
  void paint(Canvas c, Size s) {
    c
      ..clipRect(Offset.zero & s)
      ..translate(-x * zoom, top)
      ..scale(zoom);
    BigTankGame.paintTank(c, water, look);
    if (on case final b?) {
      c.drawRRect(
        RRect.fromRectAndRadius(Rect.fromLTRB(b.left * 2, b.top * 2, b.right * 2, b.bottom * 2).inflate(5 / zoom), Radius.circular(8 / zoom)),
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2.5 / zoom
          ..color = C.deep,
      );
    }
  }

  @override
  bool shouldRepaint(_TankPainter o) => o.water != water || o.look != look || o.x != x || o.zoom != zoom || o.top != top || o.on != on;
}
