import 'dart:ui' as ui;

import 'package:flame/game.dart';
import 'package:material_ui/material_ui.dart';

import '../art/art.dart';
import '../art/swim.dart';
import '../art/tank_games.dart';
import '../core/look.dart';
import '../data/app_state.dart';
import '../data/catch.dart';
import 'catch_card.dart';

Future<void> openTank(BuildContext context, {String? show}) => Navigator.push(
  context,
  PageRouteBuilder<void>(
    transitionDuration: const Duration(milliseconds: 450),
    pageBuilder: (_, _, _) => TankScreen(show: show),
    transitionsBuilder: (_, a, _, child) => FadeTransition(
      opacity: a,
      child: ScaleTransition(scale: Tween(begin: .82, end: 1.0).animate(CurvedAnimation(parent: a, curve: Curves.easeOutCubic)), child: child),
    ),
  ),
);

/// Inside the tank, with every fish at its real size.
class TankScreen extends StatefulWidget {
  const TankScreen({super.key, this.show});

  /// Catch whose card opens at the start.
  final String? show;
  @override
  State<TankScreen> createState() => _TankState();
}

class _TankState extends State<TankScreen> {
  BigTankGame? _game;
  final _moved = _Ping();
  String? _open;
  String _fish = '';

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final app = App.of(context), list = [for (final c in app.tank) (c.id, c.fish, c.cm)];
    var g = _game;
    if (g == null) {
      g = _game = BigTankGame(list)
        ..look = app.look
        ..onView = _moved.ping;
      Art.I.bigWater(app.look).then((im) {
        if (mounted) setState(() => _game!.water = im);
      });
      _show(widget.show);
    } else if ('$list' != _fish) {
      // keep every fish that did not change exactly where it is
      final fresh = SwimWorld.of(BigTankGame.tankW, BigTankGame.tankH, list).fish, was = {for (final f in g.world.fish) f.id: f};
      g.world.fish = [
        for (final f in fresh)
          if (was[f.id] case final o? when o.art == f.art && o.k == f.k)
            o
          else if (was[f.id] case final o?)
            f
              ..x = o.x
              ..y = o.y
          else
            f,
      ];
      _show(_open);
    }
    _fish = '$list';
    g.pixelRatio = MediaQuery.devicePixelRatioOf(context);
    g.barHeight = MediaQuery.paddingOf(context).top + 60;
  }

  void _show(String? id) {
    final f = _game!.world.fish.where((f) => f.id == id).firstOrNull;
    _open = f?.id;
    _game!
      ..followed = f
      ..whole = f == null && _game!.whole;
  }

  @override
  void dispose() {
    _moved.dispose();
    super.dispose();
  }

  void _tap(Offset at) {
    final g = _game!, p = g.toTank(at), hit = g.world.hit(p.dx, p.dy);
    if (hit != null) {
      setState(() => _show(hit.id == _open ? null : hit.id));
    } else if (_open != null) {
      setState(() => _show(null));
    } else if (p.dy >= 0 && p.dy <= BigTankGame.tankH) {
      g.world.dropFood(p.dx);
    }
  }

  Future<void> _toCollection(Catch c) async {
    final app = App.read(context);
    setState(() => _show(null));
    try {
      await app.moveToCollection(c);
    } catch (_) {
      if (mounted) say(context, app.t('saveBad'), good: false);
      return;
    }
    if (!mounted) return;
    say(context, app.t('moved', {'f': app.fishName(c.fish)}), action: app.t('undo'), onAction: () {
      if (!app.tankFull) app.putBack(c);
    });
  }

  @override
  Widget build(BuildContext context) {
    final app = App.of(context), g = _game!, card = _open == null ? null : app.byId(_open!), pad = MediaQuery.paddingOf(context);
    final mid = Color.fromARGB(255, Art.I.lights[app.look.light]!.water[1].$1.round(), Art.I.lights[app.look.light]!.water[1].$2.round(), Art.I.lights[app.look.light]!.water[1].$3.round());
    return PopScope(
      canPop: card == null,
      onPopInvokedWithResult: (done, _) {
        if (!done) setState(() => _show(null));
      },
      child: Scaffold(
        backgroundColor: C.bar,
        resizeToAvoidBottomInset: false,
        body: DecoratedBox(
          decoration: BoxDecoration(
            gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, stops: const [0, .75], colors: [Color.lerp(C.bar, mid, .45)!, C.bar]),
          ),
          child: Stack(
            children: [
              Positioned.fill(
                child: GestureDetector(
                  behavior: HitTestBehavior.opaque,
                  onTapUp: (d) => _tap(d.localPosition),
                  onHorizontalDragUpdate: (d) {
                    if (_open != null) setState(() => _show(null));
                    g.pan(d.delta.dx);
                  },
                  child: GameWidget(game: g),
                ),
              ),
              Positioned(
                left: 0,
                right: 0,
                top: 0,
                height: 150,
                child: IgnorePointer(
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, stops: const [0, .55, 1], colors: [C.bar.withValues(alpha: .82), C.bar.withValues(alpha: .5), C.bar.withValues(alpha: 0)]),
                    ),
                  ),
                ),
              ),
              Positioned(
                left: 10,
                right: 16,
                top: pad.top + 4,
                child: Row(
                  children: [
                    IconBtn('back', app.t('back'), color: C.bar, onTap: () => Navigator.pop(context)),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(app.t('inside'), style: title(24, Colors.white)),
                          const SizedBox(height: 2),
                          Text(app.t('fish', {'n': app.tank.length, 'm': app.maxFish}), style: type(16, weight: 500, color: const Color(0xFFD3E6F2))),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              Positioned(
                left: 16,
                right: 16,
                bottom: pad.bottom + 90,
                child: IgnorePointer(
                  child: ListenableBuilder(
                    listenable: _moved,
                    builder: (_, _) => Row(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        _Scale(g),
                        CustomPaint(size: const Size(126, 56), painter: _Map(g)),
                      ],
                    ),
                  ),
                ),
              ),
              Positioned(
                left: 16,
                right: 16,
                bottom: pad.bottom + 18,
                child: Row(
                  children: [
                    Expanded(
                      child: Btn(app.t('feedNow'), icon: 'feed', onTap: app.tank.isEmpty ? null : () => g.world.dropFood(g.camX + g.viewWidth / 2)),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Btn(app.t(g.whole ? 'closer' : 'whole'), icon: 'tank', kind: Kind.sheet, onTap: () => setState(() => g.whole = !g.whole)),
                    ),
                  ],
                ),
              ),
              if (card != null)
                Align(
                  alignment: Alignment.bottomCenter,
                  child: _Measured(
                    onHeight: (h) => g.cardHeight = h,
                    child: CatchCard(key: ValueKey(card.id), card, onClose: () => setState(() => _show(null)), onMove: () => _toCollection(card)),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}

class _Ping extends ChangeNotifier {
  bool _gone = false;
  void ping() {
    if (!_gone) notifyListeners();
  }

  @override
  void dispose() {
    _gone = true;
    super.dispose();
  }
}

class _Scale extends StatelessWidget {
  const _Scale(this.g);
  final BigTankGame g;
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.fromLTRB(10, 6, 10, 9),
    decoration: BoxDecoration(color: C.bar, borderRadius: BorderRadius.circular(10)),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        Text(g.whole ? '1 m' : '50 cm', style: tape(22)),
        const SizedBox(height: 3),
        Container(
          height: 8,
          width: (g.whole ? 200 : 100) * g.zoom,
          decoration: const BoxDecoration(
            border: Border(
              left: BorderSide(color: C.board, width: 3),
              right: BorderSide(color: C.board, width: 3),
              bottom: BorderSide(color: C.board, width: 3),
            ),
          ),
        ),
      ],
    ),
  );
}

class _Map extends CustomPainter {
  _Map(this.g);
  final BigTankGame g;
  static ui.Picture? _pic;
  static ui.Image? _for;
  @override
  void paint(Canvas c, Size s) {
    final all = RRect.fromRectAndRadius(Offset.zero & s, const Radius.circular(10)), k = s.width / BigTankGame.tankW;
    if (_for != g.water) {
      final r = ui.PictureRecorder();
      BigTankGame.paintTank(Canvas(r), g.water, g.look);
      _pic = r.endRecording();
      _for = g.water;
    }
    c
      ..save()
      ..clipRRect(all)
      ..drawColor(const Color(0xFF1D5A8A), BlendMode.src)
      ..save()
      ..scale(k, s.height / BigTankGame.tankH);
    if (_pic != null) c.drawPicture(_pic!);
    c
      ..restore()
      ..restore()
      ..drawRRect(
        all.deflate(1),
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2
          ..color = C.bar,
      );
    if (g.zoom == 0) return;
    c.drawRRect(
      RRect.fromRectAndRadius(Rect.fromLTWH(g.camX * k, 0, (g.viewWidth * k).clamp(0, s.width - g.camX * k), s.height).deflate(1), const Radius.circular(7)),
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2
        ..color = Colors.white,
    );
  }

  @override
  bool shouldRepaint(_Map o) => true;
}

/// Tells how tall its child is, so the view can keep the fish above the card.
class _Measured extends StatefulWidget {
  const _Measured({required this.child, required this.onHeight});
  final Widget child;
  final ValueChanged<double> onHeight;
  @override
  State<_Measured> createState() => _MeasuredState();
}

class _MeasuredState extends State<_Measured> {
  void _tell() => WidgetsBinding.instance.addPostFrameCallback((_) {
    if (mounted) widget.onHeight(context.size?.height ?? 0);
  });
  @override
  Widget build(BuildContext context) {
    _tell();
    return NotificationListener<SizeChangedLayoutNotification>(
      onNotification: (_) {
        _tell();
        return true;
      },
      child: SizeChangedLayoutNotifier(child: widget.child),
    );
  }
}
