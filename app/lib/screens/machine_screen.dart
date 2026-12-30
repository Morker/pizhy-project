import 'dart:math';
import 'dart:ui' as ui;

import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../art/art.dart';
import '../core/bits.dart';
import '../core/look.dart';
import '../core/room_items.dart';
import '../data/app_state.dart';
import '../data/progress.dart';
import 'account_box.dart';
import 'arrange_screen.dart';
import 'care.dart';

Future<void> openMachine(BuildContext context) => Navigator.push(context, MaterialPageRoute<void>(builder: (_) => const MachineScreen()));

/// What is drawn on the machine. Places are in its own 390 x 500 units.
class _Show {
  const _Show({this.turn = 0, this.shake = 0, this.token, this.cap});
  final double turn, shake;
  final Offset? token;
  final _Cap? cap;
}

class _Cap {
  const _Cap(this.level, {this.y = 440, this.d = 88, this.turn = .3, this.gap = 0, this.inside = false});
  final Level level;
  final double y, d, turn, gap;
  double get x => 195;
  final bool inside;
}

/// Token in, turn the handle, open the capsule. What comes out is saved before anything moves, so leaving loses nothing.
class MachineScreen extends StatefulWidget {
  const MachineScreen({super.key});
  @override
  State<MachineScreen> createState() => _MachineState();
}

class _MachineState extends State<MachineScreen> with SingleTickerProviderStateMixin {
  static const _knob = Offset(195, 300), _out = Offset(195, 382), _slot = Offset(257, 268), _full = pi * 2;
  late final _anim = AnimationController(vsync: this);
  final _show = ValueNotifier(const _Show());
  void Function(double)? _step;
  bool _busy = false, _ready = false;
  double _turned = 0;
  double? _angle;

  @override
  void initState() {
    super.initState();
    _anim.addListener(() => _step?.call(_anim.value));
    Future.wait([
      for (final n in ['cap_body', 'cap_glass', 'cap_knob', 'cap_handle', 'cap_token', for (final l in Level.values) for (final d in [34, 88]) for (final h in ['top', 'low']) 'cap_${l.name}_${d}_$h']) Art.I.image(n),
    ]).then((_) {
      if (!mounted) return;
      setState(() => _ready = true);
      _rest();
    });
  }

  @override
  void dispose() {
    _anim.dispose();
    _show.dispose();
    super.dispose();
  }

  Progress get _p => App.read(context).progress;
  void _rest() => _show.value = _Show(cap: _p.capsule == Capsule.out ? _Cap(prizeById(_p.capsulePrize)!.level!) : null);

  Future<void> _tween(int ms, void Function(double) step) async {
    _step = step;
    if (MediaQuery.disableAnimationsOf(context)) {
      step(1);
    } else {
      _anim.duration = Duration(milliseconds: ms);
      await _anim.forward(from: 0).orCancel.catchError((_) {});
    }
    _step = null;
  }

  Future<void> _work(Future<void> Function(AppState) job) async {
    if (_busy) return;
    setState(() => _busy = true);
    final app = App.read(context);
    try {
      await job(app);
    } catch (e) {
      if (mounted) {
        _turned = 0;
        _rest();
        say(context, app.t(whyNot(e)), good: false);
      }
    }
    if (mounted) setState(() => _busy = false);
  }

  Future<void> _tokenIn() => _work((app) async {
    await app.putToken();
    if (!mounted) return;
    await _tween(650, (k) {
      final q = 1 - pow(1 - k, 3).toDouble();
      _show.value = k < 1 ? _Show(token: Offset.lerp(const Offset(330, 470), _slot, q)) : const _Show();
    });
    _turned = 0;
    HapticFeedback.lightImpact();
  });

  Future<void> _turnAll() => _work((app) async {
    final from = _turned;
    await _tween(900, (k) {
      _turned = from + (_full - from) * (k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k));
      _show.value = _Show(turn: _turned);
    });
    await _fall(app);
  });

  Future<void> _fall(AppState app) async {
    final lv = (await app.turnHandle()).level!;
    if (!mounted) return;
    await _tween(1500, (k) {
      final t = k * 1.5;
      if (t < .5) {
        _show.value = _Show(turn: _full, shake: t + .01);
      } else if (t < .72) {
        final q = (t - .5) / .22;
        _show.value = _Show(turn: _full, cap: _Cap(lv, y: _out.dy - 34 + 26 * q * q, d: 34, inside: true, turn: q));
      } else {
        final q = min(1.0, (t - .72) / .7), drop = min(1.0, q / .42), hop = q > .42 ? sin((q - .42) / .58 * pi * 2).abs() * 34 * (1 - q) * 1.4 : 0.0;
        _show.value = _Show(turn: _full, cap: _Cap(lv, y: _out.dy - 8 + (440 - _out.dy + 8) * drop * drop - hop, d: 34 + 54 * drop, turn: 1 + q * 5.583));
      }
    });
    _turned = 0;
    if (!mounted) return;
    HapticFeedback.mediumImpact();
    _rest();
  }

  Future<void> _open() async {
    ({RoomItem prize, bool repeat})? got;
    await _work((app) async {
      final lv = prizeById(app.progress.capsulePrize)!.level!;
      await _tween(620, (k) => _show.value = _Show(cap: k < .35 ? _Cap(lv, turn: .3 + sin(k * 50) * .12) : _Cap(lv, gap: (k - .35) / .65 * 130)));
      try {
        got = await app.openCapsule();
      } finally {
        if (mounted) _rest();
      }
    });
    if (got == null || !mounted) return;
    final what = await showPrize(context, got!.prize, repeat: got!.repeat, fresh: true);
    if (!mounted) return;
    if (what == 'again') _tokenIn();
    if (what == 'list') _prizes();
  }

  void _prizes() => Navigator.push(context, MaterialPageRoute<void>(builder: (_) => const Narrow(PrizesScreen())));

  // ---------- turning the handle with a finger ----------
  double _at(Offset p) => atan2(p.dy - _knob.dy, p.dx - _knob.dx);
  void _down(Offset p) => _angle = !_busy && _p.capsule == Capsule.tokenIn && (p - _knob).distance < 62 ? _at(p) : null;
  void _drag(Offset p) {
    final was = _angle;
    if (was == null || _busy) return;
    final a = _at(p);
    var d = a - was;
    if (d > pi) d -= _full;
    if (d < -pi) d += _full;
    _angle = a;
    final old = _turned;
    _turned = max(0, _turned + d);
    if ((old / .8).floor() != (_turned / .8).floor()) HapticFeedback.selectionClick();
    _show.value = _Show(turn: _turned);
    if (_turned > 5.9) {
      _angle = null;
      _work(_fall);
    }
  }

  void _up() {
    if (_angle == null) return;
    _angle = null;
    final from = _turned;
    _tween(250, (k) {
      _turned = from * (1 - k);
      _show.value = _Show(turn: _turned);
    });
  }

  @override
  Widget build(BuildContext context) {
    final app = App.of(context), p = app.progress, wide = isWide(context), done = p.careDone(app.today);
    final (String head, String sub, Widget? button) = !_ready || _busy
        ? (app.t('gWait'), '', Btn(app.t('gWait'), onTap: null))
        : p.capsule == Capsule.tokenIn
        ? (app.t('gTurn'), app.t('gTurnP'), Btn(app.t('gTurn'), onTap: _turnAll))
        : p.capsule == Capsule.out
        ? (app.t('gOpenP'), '', Btn(app.t('gOpen'), onTap: _open))
        : app.machineEmpty
        ? (app.t('gAllGot'), app.t('gAllGotP'), null)
        : p.tokens == 0
        ? (app.t('gNo'), done ? app.t('gNoDone') : '', done ? null : Btn(app.t('gNoGo'), onTap: () => careSheet(context, machine: false)))
        : (app.t('gIdle'), app.t('gHave', {'n': p.tokens}), Btn(app.t('gIn'), onTap: _tokenIn));
    final bar = Padding(
      padding: EdgeInsets.fromLTRB(12, MediaQuery.paddingOf(context).top + 6, 16, 6),
      child: Row(
        children: [
          IconBtn('back', app.t('gOut'), onTap: () => Navigator.pop(context)),
          const SizedBox(width: 4),
          Expanded(child: Semantics(header: true, child: Text(app.t('gMach'), style: type(22, weight: 700, height: 1.1)))),
          Pill(icon: const Token(), text: '${p.tokens}', label: app.t('gTokOnly', {'n': p.tokens})),
        ],
      ),
    );
    final stage = DecoratedBox(
      decoration: const BoxDecoration(gradient: RadialGradient(radius: .62, colors: [Color(0xFF1C5583), Color(0x001C5583)])),
      child: Center(
        child: AspectRatio(
          aspectRatio: 390 / 500,
          child: LayoutBuilder(
            builder: (_, box) {
              Offset at(Offset l) => l * (390 / box.maxWidth);
              return Semantics(
                image: true,
                label: app.t('gMach'),
                child: GestureDetector(
                  behavior: HitTestBehavior.opaque,
                  excludeFromSemantics: true,
                  onTapUp: (d) {
                    if (!_busy && p.capsule == Capsule.out && (at(d.localPosition) - const Offset(195, 440)).distance < 60) _open();
                  },
                  onPanDown: (d) => _down(at(d.localPosition)),
                  onPanUpdate: (d) => _drag(at(d.localPosition)),
                  onPanEnd: (_) => _up(),
                  onPanCancel: _up,
                  child: _ready ? CustomPaint(size: Size.infinite, painter: _MachinePainter(_show)) : const SizedBox.expand(),
                ),
              );
            },
          ),
        ),
      ),
    );
    final foot = Padding(
      padding: EdgeInsets.fromLTRB(24, 6, 24, 14 + MediaQuery.paddingOf(context).bottom),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(liveRegion: true, child: Text(head, textAlign: TextAlign.center, style: title(24))),
          const SizedBox(height: 4),
          Text(sub, textAlign: TextAlign.center, style: type(17, color: C.muted)),
          const SizedBox(height: 12),
          ?button,
          const SizedBox(height: 4),
          Btn(app.t('gList'), kind: Kind.text, onTap: _busy ? null : _prizes),
        ],
      ),
    );
    return Scaffold(
      body: wide
          ? Row(
              children: [
                Expanded(child: stage),
                Expanded(child: Column(children: [bar, Expanded(child: Center(child: SingleChildScrollView(child: foot)))])),
              ],
            )
          : Column(children: [bar, Expanded(child: stage), foot]),
    );
  }
}

class _MachinePainter extends CustomPainter {
  _MachinePainter(this.show) : super(repaint: show);
  final ValueNotifier<_Show> show;
  static final _sharp = Paint()..filterQuality = FilterQuality.none;

  /// The balls behind the glass: place, colour and angle. Always the same, as in the design.
  static final _balls = () {
    const l = [Level.common, Level.rare, Level.common, Level.epic, Level.common, Level.rare, Level.common, Level.legend, Level.rare, Level.common];
    final r = Random(12), out = <(double, double, Level, double)>[];
    for (var j = 0; j < 5; j++) {
      for (var i = 0; i < 5 - j % 2; i++) {
        if (j == 4 && i.isOdd) continue;
        out.add((128 + i * 33.5 + (j % 2) * 16.5 + (r.nextDouble() - .5) * 3, 206 - j * 28 + (r.nextDouble() - .5) * 3, l[(i * 3 + j * 4) % 10], r.nextDouble() * 6.28));
      }
    }
    return out;
  }();

  static void _pic(Canvas c, String name, Rect to) {
    final ui.Image im = Art.I.ready(name);
    c.drawImageRect(im, Rect.fromLTWH(0, 0, im.width * 1.0, im.height * 1.0), to, _sharp);
  }

  static void _capsule(Canvas c, Level lv, double x, double y, double d, double turn, double gap, int size) {
    for (final top in [false, true]) {
      c
        ..save()
        ..translate(x, y)
        ..rotate(turn);
      if (gap > 0) {
        c
          ..translate((top ? -1 : 1) * gap * .35, (top ? -1.5 : .55) * gap)
          ..rotate((top ? -1 : .5) * gap * .012);
      }
      _pic(c, 'cap_${lv.name}_${size}_${top ? 'top' : 'low'}', Rect.fromLTWH(-d / 2, -d / 2, d, d));
      c.restore();
    }
  }

  @override
  void paint(Canvas c, Size s) {
    final o = show.value, sh = o.shake, all = const Rect.fromLTWH(0, 0, 390, 500);
    c.scale(s.width / 390);
    if (sh > 0) c.translate((sin(sh * 40) * 2).roundToDouble(), 0);
    _pic(c, 'cap_body', all);
    for (final (i, (x, y, lv, a)) in _balls.indexed) {
      _capsule(c, lv, x + (sh > 0 ? sin(sh * 21 + i) * 3 : 0), y - (sh > 0 ? sin(sh * 17 + i * 1.7).abs() * 9 : 0), 34, a + (sh > 0 ? sh * (i.isOdd ? 2 : -2) : 0), 0, 34);
    }
    _pic(c, 'cap_glass', all);
    const knob = Rect.fromLTWH(163, 267, 64, 64);
    _pic(c, 'cap_knob', knob);
    c
      ..save()
      ..translate(195, 299)
      ..rotate(o.turn);
    _pic(c, 'cap_handle', const Rect.fromLTWH(-32, -32, 64, 64));
    c.restore();
    if (o.token case final t?) _pic(c, 'cap_token', Rect.fromCenter(center: t, width: 32, height: 32));
    final k = o.cap;
    if (k == null) return;
    if (k.inside) {
      c
        ..save()
        ..clipRect(const Rect.fromLTWH(160, 358, 70, 45));
    } else {
      c.drawOval(Rect.fromCenter(center: Offset(k.x, 486), width: k.d * .84, height: k.d * .16), Paint()..color = const Color(0x66020C18));
    }
    if (k.gap > 0) {
      c
        ..save()
        ..translate(k.x, k.y);
      final p = Paint()..color = levelMetal[k.level]!.withValues(alpha: max(0, .75 - k.gap / 160));
      for (var i = 0; i < 12; i++) {
        c
          ..rotate(pi / 6)
          ..drawRect(Rect.fromLTWH(-3, -40 - k.gap, 6, 14 + k.gap * .4), p);
      }
      c.restore();
    }
    _capsule(c, k.level, k.x, k.y, k.d, k.turn, k.gap, k.d < 60 ? 34 : 88);
    if (k.inside) c.restore();
  }

  @override
  bool shouldRepaint(_MachinePainter o) => false;
}

/// One prize, big. Gives back 'again', 'list' or null. [fresh]: it just came out of the machine.
Future<String?> showPrize(BuildContext context, RoomItem i, {bool repeat = false, bool fresh = false}) => openPanel<String>(context, (c) {
  final app = App.of(c), p = app.progress, own = p.won.contains(i.id), need = Rules.swap[i.level]!, swap = !own && p.repeats >= need, again = fresh && p.tokens > 0 && !app.machineEmpty, muted = type(17, color: C.muted, height: 1.4);
  final place = app.t('gGoes', {'c': roomGroups[i.group]![app.lang]});
  final buttons = [
    if (own && !repeat) Btn(app.t(i.group == 'inside' ? 'gPutTank' : 'gPutRoom'), onTap: () => putPrize(context, c, i)),
    if (swap)
      Btn(app.t('gSwapGo'), onTap: () async {
        try {
          await app.swapRepeats(i);
        } catch (e) {
          if (c.mounted) say(c, app.t(whyNot(e)), good: false);
        }
      }),
    if (again) Btn(app.t('gAgain'), kind: repeat ? Kind.main : Kind.soft, onTap: () => Navigator.pop(c, 'again')),
    if (repeat) Btn(app.t('gList'), kind: again ? Kind.text : Kind.soft, onTap: () => Navigator.pop(c, 'list')),
    Btn(app.t(fresh && !repeat ? 'gKeep' : 'close'), kind: Kind.text, onTap: () => Navigator.pop(c)),
  ];
  return [
    Center(
      child: Container(
        width: 236,
        height: 184,
        padding: const EdgeInsets.all(5),
        decoration: BoxDecoration(color: levelMetal[i.level], borderRadius: BorderRadius.circular(24)),
        child: ClipRRect(borderRadius: BorderRadius.circular(19), child: ItemPic(i)),
      ),
    ),
    const SizedBox(height: 16),
    Text(i.name(app.lang), textAlign: TextAlign.center, style: title()),
    const SizedBox(height: 3),
    Center(child: LevelWord(i.level!)),
    const SizedBox(height: 8),
    Text(
      repeat
          ? '${app.t('gRep')}. ${app.t('gRepP')}'
          : own
          ? place
          : swap
          ? '${app.t('gSwapT')} ${app.t('gSwapP', {'n': need, 'm': p.repeats})}'
          : app.t('gSwapNo', {'n': need, 'm': p.repeats}),
      textAlign: TextAlign.center,
      style: muted,
    ),
    if (repeat) ...[const SizedBox(height: 14), _Repeats(p.repeats)],
    const SizedBox(height: 18),
    for (final (n, b) in buttons.indexed) ...[if (n > 0) const SizedBox(height: 8), b],
  ];
});

class _Repeats extends StatelessWidget {
  const _Repeats(this.n);
  final int n;
  @override
  Widget build(BuildContext context) => Gain(icon: const Token(old: true), text: n == 1 ? App.of(context).t('gReps1') : App.of(context).t('gReps', {'n': n}));
}

/// Puts a prize in the room or the tank at once, with a way back.
Future<void> putPrize(BuildContext context, BuildContext panel, RoomItem i) async {
  final app = App.read(context), before = app.look, nav = Navigator.of(context), tank = i.group == 'inside';
  try {
    if (!before.has(i.group, i.id)) await app.setLook(before.withItem(i.group, i.id));
  } catch (_) {
    if (panel.mounted) say(panel, app.t('saveBad'), good: false);
    return;
  }
  nav.popUntil((r) => r.isFirst);
  if (!nav.mounted) return;
  final hidden = app.look.wall == 'kelong' && (i.group == 'window' || i.group == 'picture');
  say(
    nav.context,
    hidden ? app.t('gHid') : app.t(tank ? 'gPlacedT' : 'gPlaced', {'n': i.name(app.lang)}),
    action: app.t('undo'),
    onAction: () {
      nav.popUntil((r) => r.isFirst);
      app.setLook(before.withSpots(app.look.spots));
    },
  );
  if (tank) nav.push(MaterialPageRoute<void>(builder: (_) => ArrangeScreen(look: app.look, start: i.id)));
}

/// Every prize, the chances, and what is still to win.
class PrizesScreen extends StatelessWidget {
  const PrizesScreen({super.key});
  @override
  Widget build(BuildContext context) {
    final app = App.of(context), p = app.progress, got = prizes.where((i) => p.won.contains(i.id)).length, muted = type(17, color: C.muted, height: 1.4);
    return Scaffold(
      body: Column(
        children: [
          Bar(app.t('gList'), backLabel: app.t('gBack'), onBack: () => Navigator.pop(context)),
          Expanded(
            child: ListView(
              padding: EdgeInsets.fromLTRB(24, 0, 24, 24 + MediaQuery.paddingOf(context).bottom),
              children: [
                Wrap(
                  alignment: WrapAlignment.spaceBetween,
                  crossAxisAlignment: WrapCrossAlignment.end,
                  children: [
                    Text(app.t('gSet'), style: title(22)),
                    Text(app.t('gSetP', {'n': got, 'm': prizes.length}), style: type(16, color: C.muted)),
                  ],
                ),
                if (p.repeats > 0) ...[const SizedBox(height: 12), _Repeats(p.repeats)],
                for (final l in Level.values.reversed) ...[
                  Padding(
                    padding: const EdgeInsets.only(top: 20, bottom: 10),
                    child: Row(
                      children: [
                        LevelWord(l, size: 19),
                        const Spacer(),
                        Text(app.t('gPct', {'n': Rules.chance[l]!}), style: type(16, weight: 600, color: C.muted)),
                      ],
                    ),
                  ),
                  LayoutBuilder(
                    builder: (_, box) {
                      final n = box.maxWidth > 500 ? 5 : 3, w = ((box.maxWidth - 10 * (n - 1)) / n).floorToDouble();
                      return Wrap(spacing: 10, runSpacing: 14, children: [for (final i in prizes.where((i) => i.level == l)) SizedBox(width: w, child: _tile(context, app, i))]);
                    },
                  ),
                ],
                const SizedBox(height: 24),
                const Divider(color: C.line, height: 1),
                const SizedBox(height: 14),
                Text(app.t('gFair2', {'n': Rules.sure, 'k': max(1, Rules.sure - p.sinceRare)}), style: muted),
                const SizedBox(height: 12),
                Text(app.t('gFair3'), style: muted),
                const SizedBox(height: 12),
                Text(app.t('gFair1'), style: muted),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _tile(BuildContext context, AppState app, RoomItem i) {
    final own = app.progress.won.contains(i.id);
    return Press(
      onTap: () => showPrize(context, i),
      radius: 15,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            height: 82,
            width: double.infinity,
            foregroundDecoration: BoxDecoration(borderRadius: BorderRadius.circular(15), border: Border.all(color: own ? levelMetal[i.level]! : C.line, width: 2)),
            child: ClipRRect(borderRadius: BorderRadius.circular(15), child: Opacity(opacity: own ? 1 : .72, child: ItemPic(i))),
          ),
          const SizedBox(height: 6),
          Text(i.name(app.lang), style: type(16, weight: 650, height: 1.15)),
          Text(own ? app.t('gYours') : app.t('gSwapN', {'n': Rules.swap[i.level]!}), style: type(14.5, weight: own ? 650 : 400, color: own ? C.leaf : C.muted)),
        ],
      ),
    );
  }
}
