import 'dart:async';

import 'package:material_ui/material_ui.dart';

import '../core/bits.dart';
import '../core/look.dart';
import '../data/app_state.dart';
import '../data/progress.dart';
import 'badges.dart';
import 'machine_screen.dart';

String daysText(AppState app, int n) => n == 1 ? app.t('gDay1') : app.t('gDays', {'n': n});
String tokensText(AppState app, int n) => n == 1 ? '1 token' : app.t('gTok', {'n': n});

/// Drops food and, once a day, does the feeding job. Works from the room and from inside the tank.
Future<void> feedFish(BuildContext context, VoidCallback drop) async {
  drop();
  final app = App.read(context);
  if (!app.feedDue) return;
  final CareGain g;
  try {
    g = await app.feed();
  } catch (_) {
    if (context.mounted) say(context, app.t('saveBad'), good: false);
    return;
  }
  if (!context.mounted) return;
  say(context, '${app.t('fed')}.');
  tellDay(context, g, const Duration(milliseconds: 2200));
}

/// Both jobs done: tells the day and the tokens, a little later.
void tellDay(BuildContext context, CareGain g, Duration wait) {
  if (g.tokens == 0) return;
  Timer(wait, () {
    if (!context.mounted) return;
    final app = App.read(context);
    if (g.tokens > Rules.daily && g.streak == 7 && app.newBadges.contains('days7')) return; // the badge tells it
    if (g.tokens > Rules.daily) {
      _fullWeek(context, g);
    } else {
      say(context, '${app.t('gToday', {'n': g.streak})}: +${tokensText(app, g.tokens)}', action: app.t('gUse'), onAction: () => openMachine(context));
    }
  });
}

Future<void> _fullWeek(BuildContext context, CareGain g) => openPanel(context, (c) {
  final app = App.of(c);
  return [
    const Row(mainAxisAlignment: MainAxisAlignment.center, children: [Token(size: 54), SizedBox(width: 12), Padding(padding: EdgeInsets.only(bottom: 14), child: Token(size: 54)), SizedBox(width: 12), Token(size: 54)]),
    const SizedBox(height: 14),
    Text(app.t('gFull'), textAlign: TextAlign.center, style: title()),
    const SizedBox(height: 6),
    Text(app.t('gFullP', {'n': g.streak}), textAlign: TextAlign.center, style: type(17, color: C.muted, height: 1.4)),
    const SizedBox(height: 14),
    Gain(icon: const Token(), text: '+${tokensText(app, g.tokens)}', note: app.t('gNow', {'n': app.progress.tokens})),
    const SizedBox(height: 18),
    Btn(app.t('gMach'), onTap: () {
      Navigator.pop(c);
      openMachine(context);
    }),
    const SizedBox(height: 6),
    Btn(app.t('close'), kind: Kind.text, onTap: () => Navigator.pop(c)),
  ];
});

/// Today's jobs, the week and how the streak works. [onClean] and [onFeed] start the job.
Future<void> careSheet(BuildContext context, {VoidCallback? onClean, VoidCallback? onFeed, bool machine = true}) => openPanel(context, (c) {
  final app = App.of(c), p = app.progress, n = app.streak, done = p.careDone(app.today), clean = app.cleanDue, feed = app.feedDue;
  final badge = app.badges.where((b) => b.care && !p.badges.contains(b.id)).firstOrNull;
  final in7 = n % 7 != 0 ? n % 7 : (n > 0 && done ? 7 : 0), none = app.tank.isEmpty;
  Widget job(String icon, String word, bool due, String go, VoidCallback? onTap) => Container(
    constraints: const BoxConstraints(minHeight: 58),
    decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: C.line))),
    child: Row(
      children: [
        Ico(icon, color: C.deep),
        const SizedBox(width: 12),
        Expanded(child: Text(app.t(word), style: type(17, weight: 600))),
        const SizedBox(width: 8),
        if (!due) ...[
          if (!none) ...[const Ico('check', size: 18, color: C.leaf), const SizedBox(width: 5), Text(app.t('gDone'), style: type(16, weight: 650, color: C.leaf))],
        ] else if (onTap != null)
          SizedBox(width: 104, child: Btn(app.t(go), height: 44, size: 16.5, onTap: () {
            Navigator.pop(c);
            onTap();
          })),
      ],
    ),
  );
  return [
    Text(n > 1 ? app.t('gRow', {'n': n}) : app.t('gRow$n'), style: title()),
    const SizedBox(height: 6),
    Text(app.t(none ? 'first' : clean && feed ? 'gBoth' : clean ? 'gOnlyClean' : feed ? 'gOnlyFeed' : 'gAll'), style: type(17, color: C.muted, height: 1.35)),
    const SizedBox(height: 16),
    ExcludeSemantics(
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          for (var i = 1; i <= 7; i++)
            Container(
              width: 38,
              height: 38,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: i <= in7 ? C.deep : C.track,
                border: i == in7 + 1 && !done ? Border.all(color: C.deep, width: 2) : null,
              ),
              child: i <= in7
                  ? const Ico('check', size: 19, color: C.on)
                  : i == 7
                  ? const Token(size: 19)
                  : Text('$i', textScaler: TextScaler.noScaling, style: type(16, weight: 700, color: i == in7 + 1 && !done ? C.ink : C.muted)),
            ),
        ],
      ),
    ),
    const SizedBox(height: 10),
    Text(app.t('gWeek', {'n': Rules.weekly}), style: type(16, color: C.muted)),
    const SizedBox(height: 4),
    job('wipe', 'gJobClean', clean, 'gGoClean', onClean),
    job('feed', 'gJobFeed', feed, 'gGoFeed', onFeed),
    const SizedBox(height: 14),
    Gain(icon: const Token(), text: done ? app.t('gGot') : app.t('gEarn', {'n': Rules.daily}), note: app.t('gHave', {'n': p.tokens})),
    if (badge != null) ...[
      const SizedBox(height: 12),
      Row(
        children: [
          Medal(badge.id, 46, off: true),
          const SizedBox(width: 12),
          Expanded(child: Text(app.t('gBadge', {'b': badge.name(app.lang)}), style: type(17, weight: 600))),
          const SizedBox(width: 8),
          Text(farText(app, badge), style: type(16, color: C.muted)),
        ],
      ),
    ],
    const SizedBox(height: 12),
    Text(app.t('gKind', {'n': Rules.waits}), style: type(16, color: C.muted, height: 1.35)),
    const SizedBox(height: 16),
    if (machine) ...[
      Btn(app.t('gMach'), kind: Kind.soft, onTap: () {
        Navigator.pop(c);
        openMachine(context);
      }),
      const SizedBox(height: 6),
    ],
    Btn(app.t('close'), kind: machine ? Kind.text : Kind.soft, onTap: () => Navigator.pop(c)),
  ];
});

/// What to say to someone who missed days. Null when there is nothing to say.
String? welcomeBack(AppState app) {
  final p = app.progress, missed = p.missed(app.today), n = app.streak;
  if (app.tank.isEmpty || missed == 0 || p.streak < 2) return null;
  return missed <= Rules.waits ? app.t('gWaited', {'n': n}) : n > 0 ? app.t('gFell', {'n': n}) : app.t('gFell0');
}
