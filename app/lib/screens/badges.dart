import 'package:material_ui/material_ui.dart';

import '../core/bits.dart';
import '../core/fish.dart';
import '../core/look.dart';
import '../data/app_state.dart';
import '../data/progress.dart';

class Medal extends StatelessWidget {
  const Medal(this.id, this.size, {super.key, this.off = false});
  final String id;
  final double size;
  final bool off;
  @override
  Widget build(BuildContext context) => Image.asset('assets/art/medal_$id${off ? '_off' : ''}.png', width: size, height: size, filterQuality: FilterQuality.medium, gaplessPlayback: true, excludeFromSemantics: true);
}

String farText(AppState app, BadgeState b) => '${app.t('ofN', {'n': b.have > b.need ? b.need : b.have, 'm': b.need})}${b.unit}';

class _Line extends StatelessWidget {
  const _Line(this.b);
  final BadgeState b;
  @override
  Widget build(BuildContext context) => ClipRRect(
    borderRadius: BorderRadius.circular(4),
    child: LinearProgressIndicator(value: (b.have / b.need).clamp(0, 1).toDouble(), minHeight: 7, color: C.deep, backgroundColor: C.track),
  );
}

class _Earned extends StatelessWidget {
  const _Earned();
  @override
  Widget build(BuildContext context) => Row(
    mainAxisSize: MainAxisSize.min,
    children: [const Ico('check', size: 17, color: C.leaf), const SizedBox(width: 4), Flexible(child: Text(App.of(context).t('earned'), style: type(16, weight: 650, color: C.leaf)))],
  );
}

class _New extends StatelessWidget {
  const _New();
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
    decoration: BoxDecoration(color: C.deep, borderRadius: BorderRadius.circular(7)),
    child: Text(App.of(context).t('bTag'), style: type(14, weight: 700, color: C.on)),
  );
}

/// The badges page of the collection: new ones first, then the nearest to be earned.
class BadgeList extends StatelessWidget {
  const BadgeList({super.key});
  @override
  Widget build(BuildContext context) {
    final app = App.of(context), all = app.badges, had = app.progress.badges;
    bool got(BadgeState b) => had.contains(b.id);
    bool fresh(BadgeState b) => app.newBadges.contains(b.id);
    final list = [...all.where(fresh), ...all.where((b) => !got(b)).toList()..sort((a, b) => (b.have / b.need).compareTo(a.have / a.need)), ...all.where((b) => got(b) && !fresh(b))];
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
      children: [
        Text(app.t('earnedN', {'n': all.where(got).length, 'm': all.length}), style: type(18, weight: 700)),
        const SizedBox(height: 8),
        for (final b in list)
          DecoratedBox(
            decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: C.line))),
            child: Press(
              radius: 12,
              onTap: () => _big(context, b),
              child: Padding(
                padding: const EdgeInsets.symmetric(vertical: 12),
                child: Row(
                  children: [
                    Medal(b.id, 66, off: !got(b)),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Wrap(spacing: 8, crossAxisAlignment: WrapCrossAlignment.center, children: [Text(b.name(app.lang), style: type(18, weight: 700, height: 1.2)), if (fresh(b)) const _New()]),
                          const SizedBox(height: 2),
                          Wrap(spacing: 10, children: [LevelWord(b.level, size: 16), if (got(b)) const _Earned() else Text(farText(app, b), style: type(16, color: C.muted))]),
                          if (!got(b)) ...[const SizedBox(height: 7), _Line(b)],
                        ],
                      ),
                    ),
                    if (b.coins > 0) ...[const SizedBox(width: 12), const Coin(size: 17), const SizedBox(width: 4), Text('+${b.coins}', style: type(16, weight: 700))],
                  ],
                ),
              ),
            ),
          ),
      ],
    );
  }

  Future<void> _big(BuildContext context, BadgeState b) => openPanel(context, (c) {
    final app = App.of(c), got = app.progress.badges.contains(b.id);
    return [
      Center(child: Medal(b.id, 190, off: !got)),
      const SizedBox(height: 14),
      Text(b.name(app.lang), textAlign: TextAlign.center, style: title()),
      const SizedBox(height: 3),
      Center(child: LevelWord(b.level)),
      const SizedBox(height: 8),
      Center(child: got ? const _Earned() : Text(farText(app, b), style: type(17, color: C.muted))),
      if (!got) ...[const SizedBox(height: 10), _Line(b)],
      const SizedBox(height: 16),
      if (b.care) Text(app.t('bCare', {'n': b.need}), textAlign: TextAlign.center, style: type(17, color: C.muted, height: 1.4)) else Gain(icon: const Coin(), text: '+${app.t('bCoins', {'c': b.coins})}', note: app.t(b.verifiedOnly ? 'bVer' : 'bAny')),
      const SizedBox(height: 18),
      Btn(app.t('close'), onTap: () => Navigator.pop(c)),
    ];
  });
}

/// Tells about new badges. True when the user wants to see them all.
Future<bool> tellBadges(BuildContext context, List<BadgeState> l) async => await openPanel<bool>(context, (c) {
  final app = App.of(c), sum = l.fold(0, (s, b) => s + b.coins), one = l.length == 1, last = l.any((b) => b.care) ? null : app.all.firstOrNull;
  final top = [...l]..sort((a, b) => b.level.index != a.level.index ? b.level.index - a.level.index : b.coins - a.coins);
  final fish = last == null ? const <String, Object>{} : {'f': app.fishIn(last.fish), 'c': last.cm};
  return [
    Center(
      child: SizedBox(
        width: 260,
        height: last == null ? 196 : 214,
        child: Stack(
          alignment: Alignment.topCenter,
          children: [
            Medal(top.first.id, 196),
            if (last != null) Positioned(bottom: 0, child: FishPic(artOf(last.fish), 170)),
          ],
        ),
      ),
    ),
    const SizedBox(height: 12),
    Text(one ? l.first.name(app.lang) : app.t('bMany', {'n': l.length}), textAlign: TextAlign.center, style: title()),
    if (one) ...[const SizedBox(height: 3), Center(child: LevelWord(l.first.level))],
    if (one && l.first.care) ...[const SizedBox(height: 6), Text(app.t('bCared', {'n': l.first.need}), textAlign: TextAlign.center, style: type(17, color: C.muted, height: 1.4))],
    if (last != null) ...[const SizedBox(height: 6), Text(app.t(one ? 'bNew' : 'bWith', fish), textAlign: TextAlign.center, style: type(17, color: C.muted, height: 1.4))],
    if (!one)
      for (final b in l)
        line(
          Row(
            children: [
              Medal(b.id, 46),
              const SizedBox(width: 12),
              Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(b.name(app.lang), style: type(17, weight: 650, height: 1.2)), LevelWord(b.level, size: 15)])),
            ],
          ),
          b.coins == 0 ? const SizedBox() : Row(children: [const Coin(size: 17), const SizedBox(width: 4), Text('+${b.coins}', style: type(16.5, weight: 700))]),
        ),
    if (sum > 0) ...[const SizedBox(height: 16), Gain(icon: const Coin(), text: '+${app.t('bCoins', {'c': sum})}', note: app.t('bNow', {'c': app.progress.coins}))],
    if (l.any((b) => b.id == 'days7')) ...[
      const SizedBox(height: 16),
      Gain(icon: const Token(), text: '+${app.t('gTok', {'n': Rules.daily + Rules.weekly})}', note: app.t('gNow', {'n': app.progress.tokens})),
    ],
    const SizedBox(height: 18),
    Btn(app.t('done'), onTap: () => Navigator.pop(c)),
    const SizedBox(height: 6),
    Btn(app.t('bAll'), kind: Kind.text, onTap: () => Navigator.pop(c, true)),
  ];
}) ?? false;
