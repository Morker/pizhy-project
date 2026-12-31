import 'package:flame/game.dart';
import 'package:material_ui/material_ui.dart';

import '../art/art.dart';
import '../art/room_look.dart';
import '../art/tank_games.dart';
import '../core/bits.dart';
import '../core/look.dart';
import '../core/room_items.dart';
import '../core/seasons.dart';
import '../data/app_state.dart';
import 'account_box.dart';
import 'arrange_screen.dart';
import 'premium_screen.dart';

/// Decorate and store in one: tapping an item shows it in the room at once, coins are used only on "Buy".
class DecorateScreen extends StatefulWidget {
  const DecorateScreen({super.key, this.group = 'tank'});
  final String group;
  @override
  State<DecorateScreen> createState() => _DecorateState();
}

class _DecorateState extends State<DecorateScreen> {
  final _game = RoomGame();
  late String _group = widget.group;

  /// The room on screen, with things that are only being tried on.
  RoomLook? _try;
  String _drawn = '', _fish = '';
  bool _busy = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final app = App.of(context);
    _game.pixelRatio = MediaQuery.devicePixelRatioOf(context);
    _game.still = MediaQuery.disableAnimationsOf(context);
    _try = (_try ?? app.look).withSpots(app.look.spots);
    _draw();
  }

  void _draw() {
    final app = App.read(context), wanted = _try!, look = '${wanted.toJson()}', list = [for (final c in app.tank) (c.id, c.fish, c.cm)], fish = '$list ${wanted.tank}';
    if (look == _drawn) return;
    _drawn = look;
    Art.I.room(wanted).then((p) {
      // only the newest choice is shown; fish and glass change together
      if (!mounted || look != _drawn) return;
      setState(() {
        if (fish != _fish) _game.setFish(list, wanted.tank);
        _fish = fish;
        _game.pictures = p;
      });
    });
  }

  /// Things on show that the user does not have.
  List<RoomItem> _fresh(AppState app) => [
    for (final l in roomItems.values)
      for (final i in l)
        if (_try!.has(i.group, i.id) && !app.progress.owns(i)) i,
  ];

  /// The room on screen without what is not owned. [bought] counts as owned.
  RoomLook _own(AppState app, [List<RoomItem> bought = const []]) {
    var l = _try!;
    for (final i in _fresh(app)) {
      if (!bought.contains(i)) l = l.withItem(i.group, i.group == 'inside' ? i.id : app.look.toJson()[i.group] as String);
    }
    return l;
  }

  Future<void> _save(Future<void> Function(AppState) work) async {
    final app = App.read(context);
    setState(() => _busy = true);
    try {
      await work(app);
    } catch (e) {
      if (mounted) say(context, app.t(whyNot(e)), good: false);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  void _pick(RoomItem i) {
    final app = App.read(context), on = _try!.has(i.group, i.id);
    if (on && i.group != 'inside') {
      if (app.progress.owns(i)) return;
      _try = _try!.withItem(i.group, app.look.toJson()[i.group] as String); // tapped again: back to the own one
    } else {
      _try = _try!.withItem(i.group, i.id);
    }
    setState(_draw);
    final own = _own(app);
    if ('${own.toJson()}' != '${app.look.toJson()}') _save((app) => app.setLook(own));
  }

  Future<bool> _buy() async {
    final app = App.read(context), l = _fresh(app).where((i) => !i.premium).toList(), look = _own(app, l);
    var ok = false;
    await _save((app) async {
      await app.buy(l, look);
      ok = true;
    });
    if (ok && mounted) say(context, l.length > 1 ? app.t('boughtN', {'n': l.length}) : app.t('bought', {'n': l.single.name(app.lang)}));
    return ok;
  }

  int _cost(List<RoomItem> l) => l.fold(0, (s, i) => s + i.price);

  /// Everything being tried on, to buy or remove. [leaving]: the user pressed Done with things not bought.
  Future<void> _list({bool leaving = false}) async {
    final what = await openPanel<String>(context, (c) => [
      StatefulBuilder(
        builder: (c, redraw) {
          final app = App.of(c), f = _fresh(app), cost = _cost(f), have = app.progress.coins, can = cost > 0 && cost <= have;
          return Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(app.t(leaving ? 'leaveT' : 'list'), style: title()),
              if (leaving || cost > have) ...[const SizedBox(height: 6), Text(leaving ? app.t('leaveP') : '${app.t('short', {'c': cost - have})}.', style: type(17, color: C.muted, height: 1.35))],
              const SizedBox(height: 8),
              for (final i in f)
                line(
                  Row(
                    children: [
                      ClipRRect(borderRadius: BorderRadius.circular(9), child: SizedBox(width: 62, height: 46, child: ItemPic(i))),
                      const SizedBox(width: 12),
                      Expanded(child: Text(i.name(app.lang), style: type(17, weight: 600))),
                    ],
                  ),
                  Row(
                    children: [
                      if (!i.premium) ...[const Coin(size: 17), const SizedBox(width: 5)],
                      Text(i.premium ? app.t('prem') : '${i.price}', style: type(16.5, weight: 650)),
                      if (!leaving)
                        IconBtn('x', app.t('remove', {'n': i.name(app.lang)}), onTap: () {
                          _pick(i);
                          if (_fresh(app).isEmpty) {
                            Navigator.pop(c);
                          } else {
                            redraw(() {});
                          }
                        }),
                    ],
                  ),
                ),
              const SizedBox(height: 18),
              if (can) ...[Btn(app.t('buy', {'c': cost}), icon: 'coin', onTap: () => Navigator.pop(c, 'buy')), const SizedBox(height: 10)],
              Btn(app.t('keep'), kind: can ? Kind.soft : Kind.main, onTap: () => Navigator.pop(c)),
              if (leaving) ...[const SizedBox(height: 6), Btn(app.t('leaveB'), kind: Kind.text, onTap: () => Navigator.pop(c, 'leave'))],
            ],
          );
        },
      ),
    ]);
    if (!mounted) return;
    if (what == 'buy' && await _buy() && leaving && mounted) Navigator.pop(context);
    if (what == 'leave' && mounted) Navigator.pop(context);
  }

  void _done() => _fresh(App.read(context)).isEmpty ? Navigator.pop(context) : _list(leaving: true);

  /// Tapping a thing in the room opens its kind.
  void _tapRoom(Offset p) {
    final g = _game, s = _try!, t = Art.I.tanks[s.tank]!, sw = Art.I.standWidth(s.tank) / 2, x = (p.dx - g.left) / g.scale, y = p.dy / g.scale, open = s.wall == 'kelong';
    bool at(double a, double b, double c, double d) => x > a && x < b && y > c && y < d;
    const cx = Art.cx, top = Art.top;
    final l = cx - t.w / 2, up = top - t.h;
    setState(() => _group = s.corner.isNotEmpty && at(Art.cornerX, Art.cornerX + 98, 440, 650)
        ? 'corner'
        : s.lamp.isNotEmpty && at(Art.lampX - 36, Art.lampX + 28, 300, 610)
        ? 'lamp'
        : at(l, l + t.w, up - 26, up + 8)
        ? 'light'
        : at(l, l + t.w, up, top)
        ? (y > top - 50 ? 'inside' : 'tank')
        : at(cx - sw, cx + sw, top, 614)
        ? 'stand'
        : !open && at(Art.pictureAt.dx, Art.pictureAt.dx + 124, Art.pictureAt.dy - 4, Art.pictureAt.dy + 128)
        ? 'picture'
        : !open && at(Art.windowAt.dx, Art.windowAt.dx + 120, Art.windowAt.dy - 6, Art.windowAt.dy + 126)
        ? 'window'
        : s.rug.isNotEmpty && at(cx - 160, cx + 160, 612, 690)
        ? 'rug'
        : y > 560
        ? 'floor'
        : 'wall');
  }

  Future<void> _arrange() => Navigator.push(context, MaterialPageRoute<void>(builder: (_) => ArrangeScreen(look: _try!)));

  @override
  Widget build(BuildContext context) {
    final app = App.of(context), f = _fresh(app), pad = MediaQuery.paddingOf(context), hidden = _try!.wall == 'kelong' && (_group == 'window' || _group == 'picture');
    final need = _cost(f) - app.progress.coins;
    return PopScope(
      canPop: f.isEmpty,
      onPopInvokedWithResult: (done, _) {
        if (!done) _list(leaving: true);
      },
      child: Scaffold(
        backgroundColor: C.bar,
        body: LayoutBuilder(
          builder: (context, box) {
            final wide = box.maxWidth > box.maxHeight, tray = wide ? 330.0 : (292.0 * MediaQuery.textScalerOf(context).scale(1).clamp(1, 1.16) + pad.bottom), w = wide ? box.maxWidth - tray : box.maxWidth, view = wide ? box.maxHeight : box.maxHeight - tray + 24;
            final k = w / Art.sceneW, tall = Art.sceneH * k > view ? Art.sceneH * k : view, high = const {'wall', 'window', 'picture'}.contains(_group);
            // walls and pictures hang high, everything else stands low
            final y = ((high ? 60 * k : 720 * k - view)).clamp(0.0, tall - view);
            _game.onGameResize(Vector2(w, tall));
            return Stack(
              children: [
                Positioned(
                  left: 0,
                  top: 0,
                  width: w,
                  height: view,
                  child: ClipRect(
                    child: Stack(
                      children: [
                        AnimatedPositioned(
                          duration: const Duration(milliseconds: 260),
                          curve: Curves.easeOut,
                          left: 0,
                          right: 0,
                          top: -y,
                          height: tall,
                          child: GestureDetector(excludeFromSemantics: true, onTapUp: (d) => _tapRoom(d.localPosition), child: GameWidget(game: _game)),
                        ),
                      ],
                    ),
                  ),
                ),
                Positioned(
                  left: 16,
                  top: pad.top + 4,
                  width: w - 32,
                  child: Row(
                    children: [
                      CoinPill(need: need > 0 ? need : 0),
                      const Spacer(),
                      SizedBox(
                        width: 104,
                        child: Btn(app.t('done'), height: 46, size: 17, onTap: _done),
                      ),
                    ],
                  ),
                ),
                Positioned(
                  right: 0,
                  bottom: 0,
                  top: wide ? 0 : null,
                  width: wide ? tray : box.maxWidth,
                  height: wide ? null : tray,
                  child: Material(
                    color: C.sheet,
                    clipBehavior: Clip.antiAlias,
                    borderRadius: wide ? const BorderRadius.horizontal(left: Radius.circular(24)) : const BorderRadius.vertical(top: Radius.circular(24)),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        _Groups(_group, {for (final i in f) i.group}, (g) => setState(() => _group = g)),
                        Expanded(
                          child: hidden
                              ? Padding(padding: const EdgeInsets.all(20), child: Text(app.t('open'), style: type(17, color: C.muted, height: 1.4)))
                              : _items(app, wide),
                        ),
                        _bar(app, f, need, pad.bottom),
                      ],
                    ),
                  ),
                ),
              ],
            );
          },
        ),
      ),
    );
  }

  Widget _items(AppState app, bool wide) {
    final l = [for (final i in roomItems[_group]!) if (!i.prize || app.progress.owns(i)) i];
    Widget tile(RoomItem i) => _Tile(i, on: _try!.has(i.group, i.id), owned: app.progress.owns(i), onTap: _busy ? null : () => _pick(i));
    if (wide) {
      return GridView.count(key: ValueKey(_group), crossAxisCount: 2, mainAxisSpacing: 12, crossAxisSpacing: 10, childAspectRatio: .98, padding: const EdgeInsets.fromLTRB(16, 12, 16, 12), children: [for (final i in l) tile(i)]);
    }
    return ListView.separated(
      key: ValueKey(_group),
      scrollDirection: Axis.horizontal,
      padding: const EdgeInsets.fromLTRB(20, 12, 20, 4),
      itemCount: l.length,
      separatorBuilder: (_, _) => const SizedBox(width: 10),
      itemBuilder: (_, n) => SizedBox(width: 118, child: tile(l[n])),
    );
  }

  Widget _bar(AppState app, List<RoomItem> f, int need, double bottom) {
    final pay = f.where((i) => !i.premium).toList(), cost = _cost(pay), name = type(18, weight: 700), small = type(16, color: C.muted, height: 1.2);
    Widget text;
    Widget? button;
    if (f.isEmpty) {
      final show = _group == 'tank' ? Art.I.tanks[_try!.tank]!.show : 10;
      text = Text(show < 10 ? app.t('shows', {'n': show}) : app.t(_group == 'inside' ? 'arrTip' : 'tip'), style: small);
      if (_group == 'inside' && _try!.inside.isNotEmpty) button = Btn(app.t('arrGo'), icon: 'move', height: 52, size: 17, onTap: _arrange);
    } else {
      final short = pay.isNotEmpty && need > 0, main = pay.length > 1 ? app.t('two', {'n': pay.length}) : (pay.isEmpty ? f.last : pay.single).name(app.lang);
      text = Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(main, maxLines: 1, overflow: TextOverflow.ellipsis, style: name),
          if (short) Text(app.t('short', {'c': need}), style: small.copyWith(color: C.red, fontWeight: FontWeight.w600)),
          if (f.length > 1)
            Press(
              onTap: _list,
              radius: 6,
              child: Padding(padding: const EdgeInsets.symmetric(vertical: 3), child: Text(app.t('seeRm'), style: type(16, weight: 650, color: C.deep, height: 1.2))),
            )
          else if (!short)
            Text(pay.isEmpty && f.last.season != null ? seasonText(app, seasonById(f.last.season!), short: true) : app.t(pay.isEmpty ? 'premNote' : 'trying'), style: small),
        ],
      );
      button = pay.isEmpty
          ? Btn(app.t('see'), height: 52, size: 17, onTap: () => PremiumScreen.open(context))
          : short
          ? Btn(app.t('get'), height: 52, size: 17, onTap: () => coinSheet(context, need: need))
          : Btn(app.t('buy', {'c': cost}), icon: 'coin', height: 52, size: 17, onTap: _busy ? null : _buy);
    }
    return Container(
      constraints: BoxConstraints(minHeight: 80 + bottom),
      padding: EdgeInsets.fromLTRB(20, 10, 16, 12 + bottom),
      decoration: const BoxDecoration(border: Border(top: BorderSide(color: C.line))),
      child: Row(children: [Expanded(child: text), if (button != null) ...[const SizedBox(width: 12), Flexible(child: button)]]),
    );
  }
}

/// The kinds of items. A dot marks a kind with something being tried on.
class _Groups extends StatelessWidget {
  const _Groups(this.group, this.marked, this.onPick);
  final String group;
  final Set<String> marked;
  final ValueChanged<String> onPick;
  @override
  Widget build(BuildContext context) {
    final app = App.of(context);
    return DecoratedBox(
      decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: C.line))),
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.fromLTRB(10, 4, 10, 0),
        child: Row(
          children: [
            for (final g in roomGroups.entries)
              Builder(
                key: ValueKey(g.key),
                builder: (c) {
                  final on = g.key == group;
                  if (on) {
                    WidgetsBinding.instance.addPostFrameCallback((_) {
                      if (c.mounted) Scrollable.ensureVisible(c, alignment: .5, duration: const Duration(milliseconds: 200));
                    });
                  }
                  return Press(
                    onTap: () => onPick(g.key),
                    selected: on,
                    radius: 10,
                    child: Container(
                      constraints: const BoxConstraints(minHeight: 48),
                      margin: const EdgeInsets.symmetric(horizontal: 10),
                      alignment: Alignment.center,
                      decoration: BoxDecoration(border: Border(bottom: BorderSide(width: 3, color: on ? C.deep : Colors.transparent))),
                      child: Row(
                        children: [
                          Text(g.value[app.lang], style: type(17, weight: 650, color: on ? C.ink : C.muted, height: 1.2)),
                          if (marked.contains(g.key)) Container(width: 7, height: 7, margin: const EdgeInsets.only(left: 5), decoration: const BoxDecoration(color: C.deep, shape: BoxShape.circle)),
                        ],
                      ),
                    ),
                  );
                },
              ),
          ],
        ),
      ),
    );
  }
}

class _Tile extends StatelessWidget {
  const _Tile(this.item, {required this.on, required this.owned, required this.onTap});
  final RoomItem item;
  final bool on, owned;
  final VoidCallback? onTap;
  @override
  Widget build(BuildContext context) {
    final app = App.of(context), small = type(15, weight: 600, color: C.muted, height: 1.25);
    return Press(
      onTap: onTap,
      selected: on,
      radius: 14,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            child: Container(
              width: double.infinity,
              constraints: const BoxConstraints(maxHeight: 100),
              foregroundDecoration: BoxDecoration(borderRadius: BorderRadius.circular(14), border: on ? Border.all(color: C.deep, width: 3) : null),
              child: ClipRRect(
                borderRadius: BorderRadius.circular(14),
                child: Stack(
                  fit: StackFit.expand,
                  children: [
                    ItemPic(item),
                    if (item.live)
                      Positioned(
                        left: 7,
                        top: 7,
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 1),
                          decoration: BoxDecoration(color: const Color(0xE6051A2E), borderRadius: BorderRadius.circular(6)),
                          child: Text(app.t('live'), textScaler: TextScaler.noScaling, style: type(13.5, weight: 700, color: C.ink)),
                        ),
                      ),
                  ],
                ),
              ),
            ),
          ),
          const SizedBox(height: 6),
          Text(item.name(app.lang), maxLines: 1, overflow: TextOverflow.ellipsis, style: type(16, weight: 650, height: 1.15)),
          if (item.id.isEmpty)
            Text('', style: small)
          else if (owned)
            Row(children: [if (on) ...[const Ico('check', size: 15, color: C.leaf), const SizedBox(width: 4)], Flexible(child: Text(app.t('owned'), maxLines: 1, overflow: TextOverflow.ellipsis, style: on ? small.copyWith(color: C.leaf) : small))])
          else if (item.premium)
            Text(item.season == null ? app.t('prem') : seasonById(item.season!).name(app.lang), maxLines: 1, overflow: TextOverflow.ellipsis, style: small)
          else
            Row(children: [const Coin(size: 15), const SizedBox(width: 5), Text('${item.price}', style: small)]),
        ],
      ),
    );
  }
}
