import 'dart:math' show min, max;

import 'package:material_ui/material_ui.dart';

import '../data/app_state.dart';
import '../data/progress.dart';
import 'look.dart';
import 'room_items.dart';

/// Colours of the four levels, for words. The level is always written too.
const levelColors = {Level.common: Color(0xFFC3D3DF), Level.rare: Color(0xFF8FBDFF), Level.epic: Color(0xFFCBABFF), Level.legend: Color(0xFFFFAB73)};
const levelMetal = {Level.common: Color(0xFF9FB4C4), Level.rare: Color(0xFF4A90F5), Level.epic: Color(0xFFA06BF5), Level.legend: Color(0xFFFF8A3D)};

class LevelWord extends StatelessWidget {
  const LevelWord(this.level, {super.key, this.size = 18});
  final Level level;
  final double size;
  @override
  Widget build(BuildContext context) => Text(App.of(context).t('lvl_${level.name}'), style: type(size, weight: 700, color: levelColors[level]));
}

class Coin extends StatelessWidget {
  const Coin({super.key, this.size = 20});
  final double size;
  @override
  Widget build(BuildContext context) => Ico('coin', size: size, color: C.deep);
}

/// The pink square token. [old] is the grey one, for repeats.
class Token extends StatelessWidget {
  const Token({super.key, this.size = 22, this.old = false});
  final double size;
  final bool old;
  @override
  Widget build(BuildContext context) => CustomPaint(size: Size.square(size), painter: _TokenPainter(old));
}

class _TokenPainter extends CustomPainter {
  const _TokenPainter(this.old);
  final bool old;
  @override
  void paint(Canvas c, Size s) {
    final k = s.width / 20, dark = Paint()
      ..color = old ? const Color(0xFF1A374F) : const Color(0xFF5E1840)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2;
    c
      ..scale(k)
      ..drawRRect(RRect.fromRectAndRadius(const Rect.fromLTWH(1, 1, 18, 18), const Radius.circular(5.5)), Paint()..color = old ? const Color(0xFF9FB4C4) : const Color(0xFFFF9CCF))
      ..drawCircle(const Offset(10, 10), 5, dark)
      ..drawLine(const Offset(5, 10), const Offset(15, 10), dark);
  }

  @override
  bool shouldRepaint(_TokenPainter o) => o.old != old;
}

/// A small dark button with a picture and a number.
class Pill extends StatelessWidget {
  const Pill({super.key, required this.icon, required this.text, this.label, this.onTap, this.height = 46});
  final Widget icon;
  final String text;
  final String? label;
  final VoidCallback? onTap;
  final double height;
  @override
  Widget build(BuildContext context) {
    final inside = Container(
      constraints: BoxConstraints(minHeight: height),
      padding: const EdgeInsets.fromLTRB(11, 6, 14, 6),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          icon,
          const SizedBox(width: 7),
          Text(text, style: type(17, weight: 700, color: C.ink, height: 1.15)),
        ],
      ),
    );
    if (onTap != null) return Press(onTap: onTap, label: label, color: C.bar, radius: 15, child: inside);
    return Semantics(label: label, excludeSemantics: label != null, child: DecoratedBox(decoration: BoxDecoration(color: C.bar, borderRadius: BorderRadius.circular(15)), child: inside));
  }
}

class CoinPill extends StatelessWidget {
  const CoinPill({super.key, this.need = 0});

  /// Coins missing for what is being tried on.
  final int need;
  @override
  Widget build(BuildContext context) {
    final app = App.of(context);
    return Pill(icon: const Coin(), text: '${app.progress.coins}', label: app.t('coinsNow', {'c': app.progress.coins}), onTap: () => coinSheet(context, need: need));
  }
}

/// What was earned, on a dark strip.
class Gain extends StatelessWidget {
  const Gain({super.key, required this.icon, required this.text, this.note = ''});
  final Widget icon;
  final String text, note;
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 13),
    decoration: BoxDecoration(color: C.bar, borderRadius: BorderRadius.circular(14)),
    child: Row(
      children: [
        icon,
        const SizedBox(width: 9),
        Expanded(child: Text(text, style: type(18, weight: 700, color: C.ink))),
        if (note.isNotEmpty) ...[const SizedBox(width: 8), Flexible(child: Text(note, textAlign: TextAlign.end, style: type(16, color: C.muted)))],
      ],
    ),
  );
}

/// Picture of an item in the shop.
class ItemPic extends StatelessWidget {
  const ItemPic(this.item, {super.key});
  final RoomItem item;
  @override
  Widget build(BuildContext context) => item.id.isEmpty
      ? const ColoredBox(color: C.track, child: Center(child: Ico('none', size: 30, color: C.muted)))
      : Image.asset('assets/art/shop_${item.group}_${item.id}.png', fit: BoxFit.cover, gaplessPlayback: true, excludeFromSemantics: true);
}

/// A panel from the bottom that scrolls when it is taller than the phone.
Future<T?> openPanel<T>(BuildContext context, List<Widget> Function(BuildContext) children) => showModalBottomSheet<T>(
  context: context,
  backgroundColor: Colors.transparent,
  isScrollControlled: true,
  barrierColor: const Color(0xA8020D18),
  constraints: const BoxConstraints(maxWidth: 520),
  builder: (c) => ConstrainedBox(
    constraints: BoxConstraints(maxHeight: MediaQuery.sizeOf(c).height - MediaQuery.paddingOf(c).top - 12),
    child: Panel(
      child: SingleChildScrollView(
        child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: children(c)),
      ),
    ),
  ),
);

Widget line(Widget left, Widget right) => Container(
  constraints: const BoxConstraints(minHeight: 54),
  padding: const EdgeInsets.symmetric(vertical: 8),
  decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: C.line))),
  child: Row(children: [Expanded(child: left), const SizedBox(width: 10), right]),
);

/// How to get coins. Only ways that already work are listed.
Future<void> coinSheet(BuildContext context, {int need = 0}) => openPanel(context, (c) {
  final app = App.of(c), pays = [for (final b in app.badges) if (b.coins > 0) b.coins];
  Widget way(String word, String n, [String note = '']) => line(
    Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(app.t(word), style: type(17, weight: 600)),
        if (note.isNotEmpty) Text(note, style: type(15, color: C.muted)),
      ],
    ),
    Row(
      children: [
        const Coin(size: 18),
        const SizedBox(width: 5),
        Text('+$n', style: type(17, weight: 700)),
      ],
    ),
  );
  return [
    Text(app.t('getT'), style: title()),
    const SizedBox(height: 6),
    Text(need > 0 ? '${app.t('short', {'c': need})}.' : app.t('coinsNow', {'c': app.progress.coins}), style: type(17, color: C.muted)),
    const SizedBox(height: 8),
    way('e1', '${Rules.catchCoins}', app.t('dayMax', {'n': Rules.catchesADay})),
    way('e3', '${pays.reduce(min)}–${pays.reduce(max)}'),
    const SizedBox(height: 12),
    if (!app.signedIn) Text(app.t('coinHere'), style: type(15.5, color: C.muted, height: 1.35)),
    const SizedBox(height: 16),
    Btn(app.t('close'), kind: Kind.soft, onTap: () => Navigator.pop(c)),
  ];
});

Future<void> premiumSheet(BuildContext context) => openPanel(context, (c) {
  final app = App.of(c);
  return [
    Text(app.t('premT'), style: title()),
    const SizedBox(height: 8),
    Text(app.t('premSoon'), style: type(17, color: C.muted, height: 1.4)),
    const SizedBox(height: 18),
    Btn(app.t('close'), kind: Kind.soft, onTap: () => Navigator.pop(c)),
  ];
});
