import 'dart:async';

import 'package:flame/game.dart';
import 'package:material_ui/material_ui.dart';

import '../art/art.dart';
import '../art/rub.dart';
import '../art/tank_games.dart';
import '../core/bits.dart';
import '../core/look.dart';
import '../data/app_state.dart';
import 'badges.dart';
import 'care.dart';
import 'catch_flow.dart';
import 'collection_screen.dart';
import 'decorate_screen.dart';
import 'machine_screen.dart';
import 'premium_screen.dart';
import 'settings_screen.dart';
import 'share_sheet.dart';
import 'tank_screen.dart';

/// Home: the room and the collection, with the bar at the bottom.
class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});
  @override
  State<HomeScreen> createState() => _HomeState();
}

class _HomeState extends State<HomeScreen> with WidgetsBindingObserver {
  int _tab = 0;
  final _room = GlobalKey<RoomState>(), _book = GlobalKey<CollectionState>();
  late final Timer _clock;
  int? _day;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _clock = Timer.periodic(const Duration(seconds: 30), (_) => _newDay());
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _day ??= App.of(context).today;
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState s) {
    if (s == AppLifecycleState.resumed) _newDay();
  }

  /// The day changed while the app was open: the jobs are due again.
  void _newDay() {
    final app = App.read(context);
    if (app.today == _day) return;
    _day = app.today;
    app.refresh();
    _room.currentState?.greet();
  }

  @override
  void dispose() {
    _clock.cancel();
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  Future<void> _snap() async {
    final app = App.read(context)..setUpright(true);
    final to = await openCatchFlow(context);
    app.setUpright(false);
    if (!mounted) return;
    if (to != null) setState(() => _tab = to);
    _room.currentState?.soon();
  }

  void _toBadges() {
    setState(() => _tab = 1);
    _book.currentState?.showBadges();
  }

  @override
  Widget build(BuildContext context) {
    final app = App.of(context);
    Widget tab(int i, String icon, String word) => Press(
      onTap: () {
        setState(() => _tab = i);
        if (i == 0) _room.currentState?.soon();
      },
      selected: _tab == i,
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 6),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Ico(icon, color: _tab == i ? C.deep : C.muted),
            const SizedBox(height: 3),
            Text(app.t(word), style: type(14, weight: 600, color: _tab == i ? C.deep : C.muted)),
          ],
        ),
      ),
    );
    return PopScope(
      canPop: _tab == 0,
      onPopInvokedWithResult: (done, _) {
        if (!done) setState(() => _tab = 0);
      },
      child: Scaffold(
        backgroundColor: C.bar,
        body: Column(
          children: [
            Expanded(
              child: IndexedStack(
                index: _tab,
                children: [
                  TickerMode(
                    enabled: _tab == 0,
                    child: RoomView(key: _room, active: _tab == 0, onSnap: _snap, onBadges: _toBadges),
                  ),
                  Narrow(CollectionView(key: _book, onSnap: _snap, onSeeTank: () => setState(() => _tab = 0), onClean: () {
                    setState(() => _tab = 0);
                    _room.currentState?.startClean();
                  })),
                ],
              ),
            ),
            // a room on its side keeps the whole screen
            if (!isWide(context) || _tab != 0)
              Container(
                color: C.bar,
                padding: EdgeInsets.fromLTRB(8, 8, 8, MediaQuery.paddingOf(context).bottom + 8),
                child: Row(
                  children: [
                    Expanded(child: tab(0, 'room', 'roomtab')),
                    IconBtn('cam', app.t('snap'), onTap: _snap, color: C.deep, fg: C.on, size: 58, radius: 20),
                    Expanded(child: tab(1, 'book', 'book')),
                  ],
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class RoomView extends StatefulWidget {
  const RoomView({super.key, required this.active, required this.onSnap, required this.onBadges});
  final bool active;
  final VoidCallback onSnap, onBadges;
  @override
  State<RoomView> createState() => RoomState();
}

class RoomState extends State<RoomView> with SingleTickerProviderStateMixin {
  final _game = RoomGame();
  late final _sweep = AnimationController(vsync: this, duration: const Duration(milliseconds: 1300))..addListener(_sweeping);
  String _look = '', _fish = '', _film = '';
  bool _greeted = false, _cleaning = false, _glint = false, _telling = false;
  double _swept = 0;
  final _done = ValueNotifier(0.0);
  Timer? _badge;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final app = App.of(context), wide = isWide(context), look = '${app.look.toJson()} $wide', list = [for (final c in app.tank) (c.id, c.fish, c.cm)], fish = '$list ${app.look.tank}';
    _game.pixelRatio = MediaQuery.devicePixelRatioOf(context);
    _game.still = MediaQuery.disableAnimationsOf(context);
    _game.paleTo = app.pale * 1.0;
    if (fish != _fish) {
      _fish = fish;
      _game.setFish(list, app.look.tank);
    }
    if (look != _look) {
      _look = look;
      final wanted = app.look;
      Art.I.room(wanted, wide: wide).then((p) {
        if (!mounted || look != _look) return;
        setState(() {
          _game
            ..wide = wide
            ..pictures = p;
        });
      });
    }
    _dirt(app);
    if (!_greeted) {
      _greeted = true;
      Timer(const Duration(milliseconds: 700), greet);
    }
    soon();
  }

  void _dirt(AppState app) {
    final film = '${app.dirt} ${app.look.tank}';
    if (_cleaning || film == _film) return;
    _film = film;
    Art.I.dirt(app.dirt, app.look.tank).then((im) {
      if (mounted && film == _film && !_cleaning) _game.film = im;
    });
  }

  bool get _here => mounted && widget.active && !_cleaning && (ModalRoute.of(context)?.isCurrent ?? true);

  void greet() {
    if (!_here) return;
    if (welcomeBack(App.read(context)) case final s?) say(context, s);
  }

  /// Tells about new badges, once the room is quiet.
  void soon() {
    _badge?.cancel();
    final app = App.read(context);
    if (app.badgesDue.isEmpty && !app.premiumDue) return;
    _badge = Timer(const Duration(milliseconds: 1100), () async {
      if (!_here || _telling) return;
      _telling = true;
      try {
        final l = await app.takeBadges();
        if (l.isNotEmpty && mounted && await tellBadges(context, l)) return widget.onBadges();
        if (!_here || !app.premiumDue) return;
        final g = await app.takePremium();
        if ((g.coins > 0 || g.items.isNotEmpty) && mounted) await tellPremium(context, g);
      } catch (_) {
        // not saved, so it comes again next time
      } finally {
        _telling = false;
      }
    });
  }

  @override
  void didUpdateWidget(RoomView oldWidget) {
    super.didUpdateWidget(oldWidget);
    _run(widget.active);
  }

  @override
  void dispose() {
    _badge?.cancel();
    _sweep.dispose();
    _done.dispose();
    super.dispose();
  }

  void _run(bool on) => _game.paused = !on;

  Future<void> _go(Future<void> Function() open) async {
    _run(false);
    await open();
    if (!mounted) return;
    _run(widget.active);
    soon();
  }

  Future<void> _inside() async {
    var clean = false;
    await _go(() async => clean = await openTank(context));
    if (clean) startClean();
  }

  void _feed() => feedFish(context, () => _game.world?.dropFood(_game.world!.w / 2));
  void _machine() => _go(() => openMachine(context));

  // ---------- cleaning ----------
  Future<void> startClean() async {
    final app = App.read(context);
    if (_cleaning) return;
    if (!app.cleanDue) return say(context, app.t(app.tank.isEmpty ? 'first' : 'gCleanYet'));
    setState(() => _cleaning = true);
    _done.value = 0;
    final r = await Rub.start(app.look.tank, app.dirt);
    if (!mounted || !_cleaning) return;
    setState(() {
      _game
        ..rub = r
        ..near = true
        ..filmFade = 1
        ..fading = false;
    });
  }

  void _stopClean() {
    _sweep.stop();
    _game
      ..rub = null
      ..near = false
      ..fading = false
      ..filmFade = 1;
    setState(() => _cleaning = _glint = false);
    _film = '';
    _dirt(App.read(context));
    soon();
  }

  void _wipe(double x, double y) {
    final r = _game.rub;
    if (r == null || _glint) return;
    r.wipe(x, y);
    _done.value = (r.done / Rub.enough).clamp(0, 1);
    if (r.clean) _wiped();
  }

  void _wipeAt(Offset p) {
    if (_sweep.isAnimating) return;
    final s = _game.toScene(p), t = Art.I.tanks[App.read(context).look.tank]!;
    _wipe(s.dx - _game.cx + t.w / 2, s.dy - Art.top + t.h);
  }

  void _sweeping() {
    final r = _game.rub;
    if (r == null) return;
    final rows = (r.h / 44).ceil();
    for (; _swept < _sweep.value; _swept += .01) {
      final q = _swept * rows, n = q.floor().clamp(0, rows - 1), f = q - n;
      _wipe(n.isOdd ? r.w * (1 - f) : r.w * f, (n + .5) * r.h / rows);
      if (_glint) return;
    }
    if (_sweep.isCompleted) _wiped();
  }

  Future<void> _wiped() async {
    if (_glint) return;
    _sweep.stop();
    _done.value = 1;
    setState(() => _glint = true);
    _game.fading = true;
    final app = App.read(context);
    try {
      final all = await Future.wait([app.clean(), Future<void>.delayed(const Duration(milliseconds: 750))]), g = all.first as dynamic;
      if (!mounted) return;
      _game.film = null;
      _stopClean();
      say(context, app.t('gCleaned'));
      tellDay(context, (tokens: g.tokens as int, streak: g.streak as int), const Duration(milliseconds: 1500));
    } catch (_) {
      if (!mounted) return;
      _stopClean();
      say(context, app.t('saveBad'), good: false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = App.of(context), n = app.tank.length, wide = isWide(context), pad = MediaQuery.paddingOf(context);
    return PopScope(
      canPop: !_cleaning,
      onPopInvokedWithResult: (done, _) {
        if (!done && !_glint) _stopClean();
      },
      child: LayoutBuilder(
        builder: (context, box) {
          // upright, the picture runs a little behind the bottom bar, as in the design
          final h = box.maxHeight + (wide ? 0 : 84);
          _game.onGameResize(Vector2(box.maxWidth, h));
          final glass = _game.tankRect(app.look.tank), g = _game;
          // a place in the room, for things that can be tapped
          Rect at(double x0, double y0, double x1, double y1) => Rect.fromLTRB(g.left + x0 * g.scale, g.up + y0 * g.scale, g.left + x1 * g.scale, g.up + y1 * g.scale);
          Widget spot(Rect r, String label, VoidCallback onTap) => Positioned.fromRect(
            rect: r,
            child: Semantics(button: true, label: label, child: GestureDetector(behavior: HitTestBehavior.opaque, onTap: onTap)),
          );
          final kx = wide ? 852.0 : Art.cornerX, lx = wide ? 395.0 : Art.lampX;
          return ClipRect(
            child: Stack(
              children: [
                Positioned(left: 0, right: 0, top: 0, height: h, child: GameWidget(game: _game)),
                const Positioned(left: 0, right: 0, top: 0, height: 150, child: TopShade()),
                if (_cleaning)
                  ..._wipeView(app, glass, wide, pad)
                else ...[
                  if (app.look.lamp.isNotEmpty) spot(at(lx - 40, 300, lx + 28, 450), app.t(app.look.lampOn ? 'lampOff' : 'lampOnW'), () => app.setLook(app.look.withLamp(!app.look.lampOn))),
                  if (app.look.corner == 'gacha') spot(at(kx, 470, kx + 98, 650), app.t('gMach'), _machine),
                  spot(glass, app.t('dive'), _inside),
                  if (n == 0)
                    Positioned.fromRect(
                      rect: glass.deflate(24),
                      child: IgnorePointer(
                        child: Center(
                          child: Text(
                            app.t('first'),
                            textAlign: TextAlign.center,
                            style: type(18, weight: 650, color: Colors.white, height: 1.2).copyWith(shadows: const [Shadow(color: Color(0xCC051A2E), blurRadius: 6, offset: Offset(0, 1))]),
                          ),
                        ),
                      ),
                    ),
                  Positioned(
                    left: 24,
                    right: 16,
                    top: pad.top + 4,
                    child: Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(app.t(app.test ? 'testRoom' : 'room'), style: title(24, Colors.white)),
                              const SizedBox(height: 2),
                              Text(app.t('fish', {'n': n, 'm': app.maxFish}), style: type(16, weight: 500, color: const Color(0xFFD3E6F2))),
                            ],
                          ),
                        ),
                        const CoinPill(),
                        const SizedBox(width: 8),
                        IconBtn('cog', app.t('setT'), color: C.bar, onTap: () => _go(() => Navigator.push(context, MaterialPageRoute<void>(builder: (_) => const Narrow(SettingsScreen()))))),
                      ],
                    ),
                  ),
                  Positioned(left: 16, right: 16, bottom: wide ? 14 + pad.bottom : 16, child: wide ? _sideBar(app, box.maxWidth) : _bar(app)),
                ],
              ],
            ),
          );
        },
      ),
    );
  }

  List<Widget> _pills(AppState app) => [
    Pill(
      icon: const Ico('flame', size: 22, color: C.deep),
      text: app.streak > 0 ? daysText(app, app.streak) : app.t('gStart'),
      onTap: () => careSheet(context, onClean: startClean, onFeed: _feed),
    ),
    const SizedBox(width: 8),
    Pill(icon: const Token(), text: '${app.progress.tokens}', label: app.t('gTokN', {'n': app.progress.tokens}), onTap: _machine),
  ];
  Future<void> _share() => _go(() => openShare(context));

  Widget _dock(AppState app, {double height = 64}) {
    final clean = app.cleanDue, feed = app.feedDue;
    Widget b(String icon, String word, bool due, bool main, VoidCallback onTap) => Expanded(
      child: Press(
        onTap: onTap,
        color: main ? C.deep : C.sheet,
        radius: 17,
        child: Container(
          constraints: BoxConstraints(minHeight: height),
          padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 5),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Stack(
                clipBehavior: Clip.none,
                children: [
                  Ico(icon, size: height < 60 ? 21 : 24, color: main ? C.on : C.ink),
                  if (due) Positioned(right: -12, top: -1, child: Container(width: 9, height: 9, decoration: BoxDecoration(color: main ? C.on : C.deep, shape: BoxShape.circle))),
                ],
              ),
              const SizedBox(height: 3),
              FittedBox(fit: BoxFit.scaleDown, child: Text(app.t(word), style: type(15, weight: 700, color: main ? C.on : C.ink, height: 1.1))),
            ],
          ),
        ),
      ),
    );
    return Row(
      children: [
        if (app.tank.isNotEmpty) ...[
          b('wipe', 'gClean', clean, clean, startClean),
          const SizedBox(width: 8),
          b('feed', 'feed', feed, feed && !clean, _feed),
          const SizedBox(width: 8),
        ],
        b('brush', 'decorate', false, app.tank.isNotEmpty && !clean && !feed, () => _go(() => Navigator.push(context, MaterialPageRoute<void>(builder: (_) => const DecorateScreen())))),
        // a phone that is really on its side turns back by being turned
        if (!app.phoneOnSide) ...[
          const SizedBox(width: 8),
          Press(
            onTap: () => app.setSideways(!app.sideways),
            label: app.t(app.sideways ? 'turnUp' : 'turnWide'),
            color: C.sheet,
            radius: 17,
            child: SizedBox(width: 54, height: height, child: const Center(child: Ico('turn', color: C.deep))),
          ),
        ],
      ],
    );
  }

  Widget _bar(AppState app) => Column(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    mainAxisSize: MainAxisSize.min,
    children: [
      Row(
        children: [
          Expanded(child: FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: Row(mainAxisSize: MainAxisSize.min, children: _pills(app)))),
          const SizedBox(width: 8),
          Pill(icon: const Ico('share', size: 21, color: C.deep), text: app.t('share'), onTap: _share),
        ],
      ),
      const SizedBox(height: 10),
      if (app.tank.isEmpty) ...[Btn(app.t('logfirst'), icon: 'cam', onTap: widget.onSnap), const SizedBox(height: 10)],
      _dock(app),
    ],
  );

  Widget _sideBar(AppState app, double width) => Row(
    children: [
      Expanded(child: FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: Row(children: _pills(app)))),
      const SizedBox(width: 8),
      if (width < 800) IconBtn('share', app.t('share'), color: C.bar, onTap: _share) else Pill(icon: const Ico('share', size: 21, color: C.deep), text: app.t('share'), onTap: _share),
      const SizedBox(width: 10),
      if (app.tank.isEmpty) ...[SizedBox(width: 200, child: Btn(app.t('logfirst'), icon: 'cam', height: 54, size: 16.5, onTap: widget.onSnap)), const SizedBox(width: 8)],
      SizedBox(width: app.tank.isEmpty ? 180 : (width * .47).clamp(250, 400), child: _dock(app, height: 54)),
    ],
  );

  List<Widget> _wipeView(AppState app, Rect glass, bool wide, EdgeInsets pad) {
    final buttons = [
      Btn(app.t('gLater'), kind: Kind.sheet, height: wide ? 48 : 56, size: wide ? 16 : 18, onTap: _glint ? null : _stopClean),
      Btn(app.t('gCleanAll'), icon: 'wipe', height: wide ? 48 : 56, size: wide ? 16 : 18, onTap: _glint || _game.rub == null ? null : () {
        if (_sweep.isAnimating) return;
        _game.rub?.lift();
        _swept = 0;
        MediaQuery.disableAnimationsOf(context) ? _wiped() : _sweep.forward(from: 0);
      }),
    ];
    final line = ValueListenableBuilder(
      valueListenable: _done,
      builder: (_, v, _) => ClipRRect(borderRadius: BorderRadius.circular(5), child: LinearProgressIndicator(value: v, minHeight: 9, color: C.deep, backgroundColor: C.bar, semanticsLabel: app.t('gCleanT'))),
    );
    return [
      Positioned.fill(
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          excludeFromSemantics: true,
          onPanDown: (d) {
            _game.rub?.lift();
            _wipeAt(d.localPosition);
          },
          onPanUpdate: (d) => _wipeAt(d.localPosition),
          onPanEnd: (_) => _game.rub?.lift(),
        ),
      ),
      if (_glint) Positioned.fromRect(rect: glass, child: const IgnorePointer(child: _Glints())),
      Positioned(
        left: 24,
        right: 24,
        top: pad.top + 4,
        child: IgnorePointer(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(app.t('gCleanT'), style: title(24, Colors.white)),
              const SizedBox(height: 2),
              Text(app.t('gCleanP'), style: type(16, weight: 500, color: const Color(0xFFD3E6F2))),
              if (!wide) ...[const SizedBox(height: 12), line],
            ],
          ),
        ),
      ),
      if (wide) Positioned(right: 24, top: pad.top + 20, width: 220, child: IgnorePointer(child: line)),
      if (wide)
        Positioned(right: 16, bottom: 14 + pad.bottom, width: 200, child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [buttons[1], const SizedBox(height: 10), buttons[0]]))
      else
        Positioned(left: 16, right: 16, bottom: 16, child: Row(children: [Expanded(flex: 2, child: buttons[0]), const SizedBox(width: 10), Expanded(flex: 3, child: buttons[1])])),
    ];
  }
}

/// Little sparkles on clean glass.
class _Glints extends StatelessWidget {
  const _Glints();
  static const _at = [(28, 30), (64, 18), (46, 62), (80, 56), (16, 74)];
  @override
  Widget build(BuildContext context) => MediaQuery.disableAnimationsOf(context)
      ? const SizedBox()
      : TweenAnimationBuilder(
          tween: Tween(begin: 0.0, end: 1.0),
          duration: const Duration(milliseconds: 1000),
          builder: (_, t, _) => CustomPaint(painter: _GlintPainter(t)),
        );
}

class _GlintPainter extends CustomPainter {
  const _GlintPainter(this.t);
  final double t;
  @override
  void paint(Canvas c, Size s) {
    for (final (i, (x, y)) in _Glints._at.indexed) {
      final k = ((t - i * .08) / .66).clamp(0.0, 1.0), r = 14 * (k < .45 ? k / .45 : (1 - k) / .55);
      if (r <= 0) continue;
      final o = Offset(s.width * x / 100, s.height * y / 100), q = r * .16;
      c.drawPath(Path()..addPolygon([o + Offset(0, -r), o + Offset(q, -q), o + Offset(r, 0), o + Offset(q, q), o + Offset(0, r), o + Offset(-q, q), o + Offset(-r, 0), o + Offset(-q, -q)], true), Paint()..color = const Color(0xFFE8F8FF));
    }
  }

  @override
  bool shouldRepaint(_GlintPainter o) => o.t != t;
}
