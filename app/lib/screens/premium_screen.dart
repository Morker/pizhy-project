import 'package:material_ui/material_ui.dart';

import '../core/bits.dart';
import '../core/look.dart';
import '../core/room_items.dart';
import '../core/seasons.dart';
import '../data/app_state.dart';
import '../data/progress.dart';
import 'account_box.dart';

/// "15 January", from the number of a day. The year is added when it is not this year.
String dateText(AppState app, int day) {
  final d = DateTime.fromMillisecondsSinceEpoch(day * 86400000, isUtc: true);
  return '${d.day} ${app.t('months').split(' ')[d.month - 1]}${d.year == app.now().toUtc().add(const Duration(hours: 8)).year ? '' : ' ${d.year}'}';
}

int _dayAt(int ms) => dayOf(DateTime.fromMillisecondsSinceEpoch(ms));

/// Says when the items of a season can be had: until its end when it is on, else from its start.
String seasonText(AppState app, Season s, {bool short = false}) {
  final at = s.at(app.today);
  if (at == null) return app.t('sLater');
  return s.on(app.today) ? app.t(short ? 'sUntil' : 'sNow', {'d': dateText(app, at.$2)}) : app.t(short ? 'sFrom' : 'sNext', {'d': dateText(app, at.$1)});
}

/// Everything about Premium on one page: what it gives, the seasons, and how it stands.
class PremiumScreen extends StatefulWidget {
  const PremiumScreen({super.key});
  static Future<void> open(BuildContext context) => Navigator.push(context, MaterialPageRoute<void>(builder: (_) => const Narrow(PremiumScreen())));
  @override
  State<PremiumScreen> createState() => _PremiumState();
}

class _PremiumState extends State<PremiumScreen> {
  bool _busy = false;

  /// Only in the test room: Premium on or off, to see both.
  Future<void> _test(bool on) async {
    setState(() => _busy = true);
    final app = App.read(context);
    try {
      await app.testPremium(on);
      if (on) {
        final g = await app.takePremium();
        if (mounted) await tellPremium(context, g);
      }
    } catch (e) {
      if (mounted) say(context, app.t(whyNot(e)), good: false);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = App.of(context), p = app.progress, now = seasonNow(app.today), muted = type(16.5, color: C.muted, height: 1.4);
    final rest = [...seasons.where((s) => s != now && s.at(app.today) != null)]..sort((a, b) => a.at(app.today)!.$1 - b.at(app.today)!.$1);
    final next = p.premium ? addMonths(p.premiumStart!, p.premiumPaid) : 0;
    Widget head(String word) => Padding(
      padding: const EdgeInsets.only(top: 26, bottom: 6),
      child: Semantics(header: true, child: Text(app.t(word), style: type(20, weight: 700))),
    );
    Widget gives(Widget icon, String text, String note) => Padding(
      padding: const EdgeInsets.symmetric(vertical: 9),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(width: 30, height: 26, child: Align(alignment: Alignment.centerLeft, child: icon)),
          const SizedBox(width: 10),
          Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(text, style: type(18, weight: 650, height: 1.3)), Text(note, style: muted)])),
        ],
      ),
    );
    Widget items(Season s) => Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        for (final (n, i) in seasonItems(s.id).indexed) ...[
          if (n > 0) const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                ClipRRect(borderRadius: BorderRadius.circular(14), child: AspectRatio(aspectRatio: 1.3, child: ItemPic(i))),
                const SizedBox(height: 7),
                Text(i.name(app.lang), style: type(16.5, weight: 650, height: 1.2)),
                if (p.owns(i)) Row(children: [const Ico('check', size: 15, color: C.leaf), const SizedBox(width: 4), Text(app.t('owned'), style: type(15, weight: 600, color: C.leaf))]),
              ],
            ),
          ),
        ],
      ],
    );
    return Scaffold(
      body: Column(
        children: [
          Bar(app.t('premT'), backLabel: app.t('goBack'), onBack: () => Navigator.pop(context)),
          Expanded(
            child: ListView(
              padding: EdgeInsets.fromLTRB(24, 4, 24, 28 + MediaQuery.paddingOf(context).bottom),
              children: [
                if (p.premium) ...[
                  Text(app.t('premOn', {'d': dateText(app, _dayAt(p.premiumUntil!))}), style: type(18, weight: 650, height: 1.35)),
                  if (next < p.premiumUntil!) Text(app.t('premCoin', {'d': dateText(app, _dayAt(next)), 'c': Rules.premiumCoins}), style: muted),
                ] else ...[
                  Text(app.t('premP'), style: type(18, weight: 650, height: 1.35)),
                  Text(app.t('premWait'), style: muted),
                ],
                const SizedBox(height: 12),
                gives(const Ico('fish', size: 24, color: C.deep), app.t('p1'), app.t('p1n')),
                gives(const Coin(size: 23), app.t('p3'), app.t('p3n')),
                gives(const Ico('room', size: 24, color: C.deep), app.t('p2'), [for (final l in roomItems.values) for (final i in l) if (i.premium && i.season == null) i.name(app.lang)].join(', ')),
                gives(const Ico('store', size: 24, color: C.deep), app.t('p4'), app.t('p4n')),
                head(now.on(app.today) ? 'seasonT' : 'seasonN'),
                Text('${now.name(app.lang)}. ${seasonText(app, now)}', style: muted),
                const SizedBox(height: 12),
                items(now),
                head('seasonR'),
                for (final s in rest)
                  Theme(
                    data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
                    child: DecoratedBox(
                      decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: C.line))),
                      child: ExpansionTile(
                        tilePadding: EdgeInsets.zero,
                        childrenPadding: const EdgeInsets.only(bottom: 16, top: 4),
                        iconColor: C.muted,
                        collapsedIconColor: C.muted,
                        title: Text(s.name(app.lang), style: type(17.5, weight: 650)),
                        subtitle: Text(seasonText(app, s), style: muted),
                        children: [items(s)],
                      ),
                    ),
                  ),
                head('premEnd'),
                Text(app.t('premEndP'), style: muted),
                if (app.test) ...[
                  head('testRoom'),
                  Text(app.t('premTest'), style: muted),
                  const SizedBox(height: 12),
                  Btn(app.t(p.premium ? 'premOff' : 'premTry'), kind: Kind.soft, onTap: _busy ? null : () => _test(!p.premium)),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// Tells what Premium just gave: the coins of the month and the items of the season.
Future<void> tellPremium(BuildContext context, PremiumGain g) => openPanel<void>(context, (c) {
  final app = App.of(c);
  return [
    Text(app.t('premGot'), style: title()),
    if (g.items.isNotEmpty) ...[
      const SizedBox(height: 6),
      Text(app.t('premGotP'), style: type(17, color: C.muted, height: 1.4)),
      const SizedBox(height: 8),
      for (final i in g.items)
        line(
          Row(
            children: [
              ClipRRect(borderRadius: BorderRadius.circular(9), child: SizedBox(width: 78, height: 60, child: ItemPic(i))),
              const SizedBox(width: 12),
              Expanded(child: Text(i.name(app.lang), style: type(17, weight: 650, height: 1.2))),
            ],
          ),
          Text(seasonById(i.season!).name(app.lang), style: type(15, color: C.muted)),
        ),
    ],
    if (g.coins > 0) ...[const SizedBox(height: 16), Gain(icon: const Coin(), text: '+${app.t('bCoins', {'c': g.coins})}', note: app.t('bNow', {'c': app.progress.coins}))],
    const SizedBox(height: 18),
    Btn(app.t('done'), onTap: () => Navigator.pop(c)),
  ];
});
