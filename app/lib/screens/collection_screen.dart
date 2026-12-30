import 'dart:math';

import 'package:material_ui/material_ui.dart';

import '../core/fish.dart';
import '../core/look.dart';
import '../data/app_state.dart';
import '../data/catch.dart';
import 'badges.dart';
import 'catch_card.dart';
import 'swap_tank.dart';
import 'tank_screen.dart';

/// Every catch, and which fish are still to be caught.
class CollectionView extends StatefulWidget {
  const CollectionView({super.key, required this.onSnap, required this.onSeeTank, this.onClean});
  final VoidCallback onSnap, onSeeTank;
  final VoidCallback? onClean;
  @override
  State<CollectionView> createState() => CollectionState();
}

class CollectionState extends State<CollectionView> {
  /// 0 catches, 1 fish, 2 badges.
  int _tab = 0;
  bool _byLong = false;
  String _only = '';

  void showBadges() => setState(() => _tab = 2);

  Future<void> _see(String id) async {
    if (await openTank(context, show: id)) widget.onClean?.call();
  }

  Future<void> _open(Catch c) => showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    backgroundColor: Colors.transparent,
    barrierColor: const Color(0xA8020D18),
    builder: (sheet) {
      final now = App.of(sheet).byId(c.id);
      if (now == null) return const SizedBox();
      return CatchCard(
        now,
        onClose: () => Navigator.pop(sheet),
        onSee: now.inTank
            ? () {
                Navigator.pop(sheet);
                _see(now.id);
              }
            : null,
        onPutIn: () {
          Navigator.pop(sheet);
          _putIn(now);
        },
      );
    },
  );

  Future<void> _putIn(Catch c) async {
    final app = App.read(context);
    Catch? out;
    if (app.tankFull) {
      out = await Navigator.push(
        context,
        MaterialPageRoute<Catch>(
          builder: (p) => Scaffold(
            body: SwapTank(fish: c.fish, onBack: () => Navigator.pop(p), onSwap: (o) => Navigator.pop(p, o)),
          ),
        ),
      );
      if (out == null) return;
    }
    try {
      await app.putInTank(c, moveOut: out);
    } catch (_) {
      if (mounted) say(context, app.t('saveBad'), good: false);
      return;
    }
    if (mounted) say(context, app.t('nowIn', {'f': app.fishName(c.fish)}), action: app.t('seeIt'), onAction: () => _see(c.id));
  }

  @override
  Widget build(BuildContext context) {
    final app = App.of(context), all = app.all;
    if (_only.isNotEmpty && !all.any((c) => c.fish == _only)) _only = '';
    return ColoredBox(
      color: C.paper,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Bar(app.t('book')),
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 0, 20, 8),
            child: Seg({0: app.t('tCatch'), 1: app.t('tFish'), 2: app.t('tBadge')}, _tab, (v) => setState(() => _tab = v)),
          ),
          Expanded(child: _tab == 2 ? const BadgeList() : _tab == 1 ? _fish(app) : (all.isEmpty ? _none(app) : _catches(app))),
        ],
      ),
    );
  }

  Widget _none(AppState app) => SingleChildScrollView(
    padding: const EdgeInsets.fromLTRB(24, 40, 24, 24),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(app.t('bookNone'), style: type(19, color: C.muted, height: 1.4)),
        const SizedBox(height: 22),
        Btn(app.t('logfirst'), icon: 'cam', onTap: widget.onSnap),
      ],
    ),
  );

  /// Every fish lies nose to zero at one shared scale, like on a measuring board.
  Widget _catches(AppState app) {
    final list = [...app.all.where((c) => _only.isEmpty || c.fish == _only)]..sort((a, b) => _byLong ? b.cm - a.cm : b.caughtAt.compareTo(a.caughtAt));
    return LayoutBuilder(
      builder: (context, box) {
        final wide = min(300.0, box.maxWidth - 40 - 128), u = min(2.0, wide / app.all.map((c) => c.cm).reduce(max)), gap = u < .7 ? 100 : 50, rows = <Widget>[];
        var month = '';
        for (final c in list) {
          final m = monthText(c.caughtAt, app.lang);
          if (!_byLong && m != month) {
            month = m;
            rows.add(
              Padding(
                padding: const EdgeInsets.only(top: 14, bottom: 4),
                child: Text(m, style: type(17, weight: 700, color: C.muted)),
              ),
            );
          }
          rows.add(_row(app, c, wide, u, gap));
        }
        return Column(
          children: [
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20),
              child: Row(
                children: [
                  Expanded(
                    child: Align(
                      alignment: Alignment.centerLeft,
                      child: _only.isEmpty
                          ? Text(app.t('bookSum', {'n': app.all.length}), style: type(17, color: C.muted))
                          : Press(
                              color: C.shallow,
                              radius: 12,
                              label: app.t('showAll'),
                              onTap: () => setState(() => _only = ''),
                              child: Padding(
                                padding: const EdgeInsets.fromLTRB(14, 9, 10, 9),
                                child: Row(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    Flexible(child: Text(app.fishName(_only), style: type(17, weight: 650))),
                                    const SizedBox(width: 6),
                                    const Ico('x', size: 18),
                                  ],
                                ),
                              ),
                            ),
                    ),
                  ),
                  for (final (v, word) in const [(false, 'byNew'), (true, 'byLong')])
                    Press(
                      selected: _byLong == v,
                      onTap: () => setState(() => _byLong = v),
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 12),
                        child: Text(app.t(word), style: type(17, weight: 650, color: _byLong == v ? C.deep : C.muted)),
                      ),
                    ),
                ],
              ),
            ),
            Container(
              height: 24,
              margin: const EdgeInsets.symmetric(horizontal: 20),
              child: Stack(
                clipBehavior: Clip.none,
                children: [
                  for (var c = 0; c * u <= wide; c += gap)
                    Positioned(
                      left: c * u,
                      child: Text('$c', style: tape(18, weight: 700)),
                    ),
                ],
              ),
            ),
            Expanded(
              child: ListView.builder(padding: const EdgeInsets.fromLTRB(20, 0, 20, 24), itemCount: rows.length, itemBuilder: (_, i) => rows[i]),
            ),
          ],
        );
      },
    );
  }

  Widget _row(AppState app, Catch c, double wide, double u, int gap) {
    final art = artOf(c.fish), w = max(24.0, c.cm * u);
    return Press(
      radius: 12,
      onTap: () => _open(c),
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 8),
        child: Column(
          children: [
            Row(
              children: [
                ClipRRect(
                  borderRadius: BorderRadius.circular(12),
                  child: CustomPaint(
                    painter: _Board(gap * u),
                    child: Container(
                      width: wide,
                      padding: const EdgeInsets.symmetric(vertical: 8),
                      constraints: const BoxConstraints(minHeight: 52),
                      alignment: Alignment.centerLeft,
                      child: FishPic(art, w, left: true),
                    ),
                  ),
                ),
                Expanded(
                  child: FittedBox(
                    fit: BoxFit.scaleDown,
                    alignment: Alignment.centerRight,
                    child: Text.rich(
                      TextSpan(
                        text: '${c.cm}',
                        style: tape(44),
                        children: [TextSpan(text: ' cm', style: tape(20, weight: 700))],
                      ),
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 6),
            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(app.fishName(c.fish), style: type(18, weight: 700, height: 1.2)),
                      Text([dayText(c.caughtAt, app.lang, year: _byLong), if (c.place.isNotEmpty) c.place].join(', '), maxLines: 1, overflow: TextOverflow.ellipsis, style: type(16, color: C.muted)),
                    ],
                  ),
                ),
                if (c.inTank) ...[const Ico('tank', size: 19, color: C.muted), const SizedBox(width: 6), Text(app.t('inTank'), style: type(15, color: C.muted))],
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _fish(AppState app) {
    final by = <String, List<Catch>>{};
    for (final c in app.all) {
      by.putIfAbsent(c.fish, () => []).add(c);
    }
    final got = app.kinds.where((f) => by.containsKey(f.id)).toList();
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
      children: [
        Text(app.t('kindsOf', {'n': got.length, 'm': app.kinds.length}), style: type(18, weight: 700)),
        const SizedBox(height: 14),
        LayoutBuilder(
          builder: (_, box) => Wrap(
            spacing: 14,
            runSpacing: 18,
            children: [
              for (final f in got)
                SizedBox(
                  width: (box.maxWidth - 14) / 2,
                  child: Press(
                    onTap: () => setState(() {
                      _only = f.id;
                      _tab = 0;
                    }),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Container(
                          height: 92,
                          alignment: Alignment.center,
                          decoration: BoxDecoration(color: C.stage, borderRadius: BorderRadius.circular(16)),
                          child: FishPic(f.art ?? plainArt, 130),
                        ),
                        const SizedBox(height: 8),
                        Text(f.ms, style: type(18, weight: 700, height: 1.2)),
                        Text(app.t('times', {'n': by[f.id]!.length}), style: type(16, color: C.muted)),
                        Text.rich(
                          TextSpan(
                            text: '${app.t('longest')} ',
                            style: type(16, color: C.muted),
                            children: [TextSpan(text: '${by[f.id]!.map((c) => c.cm).reduce(max)} cm', style: type(16, weight: 700, color: C.board))],
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
            ],
          ),
        ),
        if (!app.test) ...[
          const SizedBox(height: 28),
          Text(app.t('toGo'), style: type(21, weight: 700)),
          for (final (water, word) in const [('f', 'fresh'), ('b', 'brack'), ('s', 'sea')]) ..._left(app, water, word, by),
        ],
      ],
    );
  }

  List<Widget> _left(AppState app, String water, String word, Map<String, List<Catch>> by) {
    // a fish of two waters is listed once, under the first
    final l = fishList.where((f) => f.water[0] == water && !by.containsKey(f.id)).toList();
    return [
      Padding(
        padding: const EdgeInsets.only(top: 16, bottom: 4),
        child: Row(
          children: [
            Expanded(child: Text(app.t(word), style: type(17, weight: 700))),
            Text(app.t('left', {'n': l.length}), style: type(17, weight: 500, color: C.muted)),
          ],
        ),
      ),
      for (final f in l)
        Container(
          constraints: const BoxConstraints(minHeight: 44),
          decoration: const BoxDecoration(border: Border(top: BorderSide(color: C.line))),
          child: Row(
            children: [
              Text(f.ms, style: type(17, weight: 650)),
              const SizedBox(width: 10),
              Expanded(child: Text(f.en == f.ms ? '' : f.en, style: type(17, color: C.muted))),
              if (f.art != null) FishPic(f.art!, 62, tint: Colors.white30),
            ],
          ),
        ),
    ];
  }
}

class _Board extends CustomPainter {
  _Board(this.step);
  final double step;
  @override
  void paint(Canvas c, Size s) {
    c.drawRect(Offset.zero & s, Paint()..color = C.stage);
    for (var x = step; x < s.width; x += step) {
      c.drawRect(Rect.fromLTWH(x - 1, 0, 1, s.height), Paint()..color = C.board.withValues(alpha: .6));
    }
  }

  @override
  bool shouldRepaint(_Board o) => o.step != step;
}
