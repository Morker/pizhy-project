import 'package:flame/game.dart';
import 'package:material_ui/material_ui.dart';

import '../art/art.dart';
import '../art/tank_games.dart';
import '../core/look.dart';
import '../data/app_state.dart';
import 'catch_flow.dart';
import 'collection_screen.dart';
import 'settings_screen.dart';
import 'tank_screen.dart';

/// Home: the room and the collection, with the bar at the bottom.
class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});
  @override
  State<HomeScreen> createState() => _HomeState();
}

class _HomeState extends State<HomeScreen> {
  int _tab = 0;

  Future<void> _snap() async {
    final to = await openCatchFlow(context);
    if (mounted && to != null) setState(() => _tab = to);
  }

  @override
  Widget build(BuildContext context) {
    final app = App.of(context);
    Widget tab(int i, String icon, String word) => Press(
      onTap: () => setState(() => _tab = i),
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
                    child: RoomView(active: _tab == 0, onSnap: _snap),
                  ),
                  CollectionView(onSnap: _snap, onSeeTank: () => setState(() => _tab = 0)),
                ],
              ),
            ),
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
  const RoomView({super.key, required this.active, required this.onSnap});
  final bool active;
  final VoidCallback onSnap;
  @override
  State<RoomView> createState() => _RoomState();
}

class _RoomState extends State<RoomView> {
  final _game = RoomGame();
  String _look = '', _fish = '';

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final app = App.of(context), look = '${app.look.toJson()}', list = [for (final c in app.tank) (c.id, c.fish, c.cm)], fish = '$list ${app.look.tank}';
    _game.pixelRatio = MediaQuery.devicePixelRatioOf(context);
    if (fish != _fish) {
      _fish = fish;
      _game.setFish(list, app.look.tank);
    }
    if (look != _look) {
      _look = look;
      final wanted = app.look;
      Art.I.room(wanted).then((p) {
        if (mounted && look == _look) setState(() => _game.pictures = p);
      });
    }
  }

  @override
  void didUpdateWidget(RoomView old) {
    super.didUpdateWidget(old);
    _run(widget.active);
  }

  void _run(bool on) => _game.paused = !on;

  Future<void> _inside() async {
    _run(false);
    await openTank(context);
    if (mounted) _run(widget.active);
  }

  @override
  Widget build(BuildContext context) {
    final app = App.of(context), n = app.tank.length;
    return LayoutBuilder(
      builder: (context, box) {
        // the picture runs a little behind the bottom bar, as in the design
        final h = box.maxHeight + 84;
        _game.onGameResize(Vector2(box.maxWidth, h));
        final glass = _game.tankRect(app.look.tank);
        return ClipRect(
          child: Stack(
            children: [
              Positioned(left: 0, right: 0, top: 0, height: h, child: GameWidget(game: _game)),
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
              Positioned.fromRect(
                rect: glass,
                child: Semantics(
                  button: true,
                  label: app.t('dive'),
                  child: GestureDetector(behavior: HitTestBehavior.opaque, onTap: _inside),
                ),
              ),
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
                top: MediaQuery.paddingOf(context).top + 4,
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(app.t('room'), style: title(24, Colors.white)),
                          const SizedBox(height: 2),
                          Text(app.t('fish', {'n': n, 'm': app.maxFish}), style: type(16, weight: 500, color: const Color(0xFFD3E6F2))),
                        ],
                      ),
                    ),
                    IconBtn('cog', app.t('setT'), color: C.bar, onTap: () => Navigator.push(context, MaterialPageRoute<void>(builder: (_) => const SettingsScreen()))),
                  ],
                ),
              ),
              Positioned(
                left: 16,
                right: 16,
                bottom: 16,
                child: n == 0
                    ? Btn(app.t('logfirst'), icon: 'cam', onTap: widget.onSnap)
                    : Row(
                        children: [
                          Expanded(
                            child: Btn(app.t('feedNow'), icon: 'feed', kind: Kind.sheet, onTap: () => _game.world?.dropFood(_game.world!.w / 2)),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Btn(app.t('enter'), icon: 'tank', kind: Kind.sheet, onTap: _inside),
                          ),
                        ],
                      ),
              ),
            ],
          ),
        );
      },
    );
  }
}
