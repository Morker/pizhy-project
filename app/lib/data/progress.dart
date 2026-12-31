import 'dart:math';

import '../core/fish.dart';
import '../core/room_items.dart';
import '../core/seasons.dart';
import 'catch.dart';

/// Every number of the coins, the daily care and the capsule machine, in one place.
abstract final class Rules {
  static const catchCoins = 20, catchesADay = 5;

  /// Places in the tank, and the coins of each month of Premium.
  static const freeFish = 10, premiumFish = 30, premiumCoins = 300;

  /// Tokens for a day with both jobs done, and the extra ones on every 7th day in a row.
  static const daily = 1, weekly = 2;

  /// Missed days before the streak moves.
  static const waits = 3;

  /// At least one Epic or Legendary in this many capsules.
  static const sure = 15;
  static const chance = {Level.common: 60, Level.rare: 28, Level.epic: 10, Level.legend: 2};

  /// Repeats needed to choose a prize.
  static const swap = {Level.common: 3, Level.rare: 5, Level.epic: 10, Level.legend: 20};
}

/// Number of the day. It changes at midnight in Malaysia, wherever the phone is.
int dayOf(DateTime t) => (t.toUtc().millisecondsSinceEpoch + 8 * 3600000) ~/ 86400000;

/// The same time of day some months later, in Malaysia. The 31st becomes the last day of a shorter month.
int addMonths(int ms, int n) {
  const my = 8 * 3600000, day = 86400000;
  final d = DateTime.fromMillisecondsSinceEpoch(ms + my, isUtc: true), last = DateTime.utc(d.year, d.month + n + 1, 0).day;
  return DateTime.utc(d.year, d.month + n, min(d.day, last)).millisecondsSinceEpoch + (ms + my) % day - my;
}

enum Capsule { none, tokenIn, out }

/// What the user has earned and done. Saved on this device; a server takes over once sign-in exists.
class Progress {
  Progress();
  int coins = 0, tokens = 0, streak = 0;

  /// Bought items, as "group:id".
  Set<String> owned = {};

  /// Won prizes, by id, and prizes that came up again.
  Set<String> won = {};
  int repeats = 0;

  /// Capsules since the last Epic or Legendary.
  int sinceRare = 0;
  Capsule capsule = Capsule.none;
  String capsulePrize = '';

  /// Days on which something was last done, see [dayOf]. Null: never.
  /// The tank starts clean and the fish in full colour on [startDay], the day of the first catch.
  int? startDay, cleanDay, fedDay, doneDay, catchDay;
  int catchesPaid = 0;

  /// Badges already told and paid.
  Set<String> badges = {};

  /// Premium is on. The server decides; without an account only the test room can have it.
  bool premium = false;

  /// This stretch of Premium in milliseconds, how many months it has, and for how many the coins were given.
  int? premiumStart, premiumUntil;
  int premiumMonths = 0, premiumPaid = 0;

  /// More months: added to a stretch that runs, or a new one from [now].
  void addPremium(int months, int now) {
    if (premiumUntil == null || now >= premiumUntil!) {
      takePremium(now);
      premiumStart = now;
      premiumMonths = premiumPaid = 0;
    }
    premiumMonths += months;
    premiumUntil = addMonths(premiumStart!, premiumMonths);
    premium = true;
  }

  /// What Premium gives up to [now] and was not given yet: the coins of each month that began, and the items of each
  /// season it was on in. Nothing is lost by not opening the app.
  PremiumGain takePremium(int now) {
    if (premiumStart == null) return (coins: 0, items: const []);
    final end = min(now, premiumUntil! - 1), items = <RoomItem>[];
    var c = 0;
    while (addMonths(premiumStart!, premiumPaid) <= end) {
      premiumPaid++;
      c += Rules.premiumCoins;
    }
    coins += c;
    int day(int ms) => dayOf(DateTime.fromMillisecondsSinceEpoch(ms));
    for (final s in seasons) {
      if (!s.times.any((t) => seasonDay(t.$1) <= day(end) && seasonDay(t.$2) >= day(premiumStart!))) continue;
      for (final l in roomItems.values) {
        items.addAll(l.where((i) => i.season == s.id && owned.add(i.key)));
      }
    }
    return (coins: c, items: items);
  }

  Map<String, dynamic> toJson() => {
    'premium': premium,
    'premiumStart': premiumStart,
    'premiumUntil': premiumUntil,
    'premiumMonths': premiumMonths,
    'premiumPaid': premiumPaid,
    'coins': coins,
    'tokens': tokens,
    'streak': streak,
    'owned': [...owned],
    'won': [...won],
    'repeats': repeats,
    'sinceRare': sinceRare,
    'capsule': capsule.name,
    'capsulePrize': capsulePrize,
    'startDay': startDay,
    'cleanDay': cleanDay,
    'fedDay': fedDay,
    'doneDay': doneDay,
    'catchDay': catchDay,
    'catchesPaid': catchesPaid,
    'badges': [...badges],
  };

  factory Progress.fromJson(Map<String, dynamic> j) {
    int n(String k) => j[k] as int? ?? 0;
    Set<String> set(String k) => {...?(j[k] as List?)?.cast<String>()};
    return Progress()
      ..coins = n('coins')
      ..tokens = n('tokens')
      ..streak = n('streak')
      ..owned = set('owned')
      ..won = set('won')
      ..repeats = n('repeats')
      ..sinceRare = n('sinceRare')
      ..capsule = Capsule.values.asNameMap()[j['capsule']] ?? Capsule.none
      ..capsulePrize = j['capsulePrize'] as String? ?? ''
      ..startDay = j['startDay'] as int?
      ..cleanDay = j['cleanDay'] as int?
      ..fedDay = j['fedDay'] as int?
      ..doneDay = j['doneDay'] as int?
      ..catchDay = j['catchDay'] as int?
      ..catchesPaid = n('catchesPaid')
      ..premium = j['premium'] as bool? ?? false
      ..premiumStart = j['premiumStart'] as int?
      ..premiumUntil = j['premiumUntil'] as int?
      ..premiumMonths = n('premiumMonths')
      ..premiumPaid = n('premiumPaid')
      ..badges = set('badges');
  }

  bool owns(RoomItem i) => i.id.isEmpty || i.free || (i.prize ? won.contains(i.id) : owned.contains(i.key) || (premium && i.premium && i.season == null));

  // ---------- daily care ----------
  static int _since(int? day, int today) => day == null ? 0 : max(0, today - day);

  /// 0 clean to 3 very green.
  int dirt(int today) => min(3, _since(cleanDay ?? startDay, today));

  /// 0 full colour to 3 very pale.
  int pale(int today) => min(3, _since(fedDay ?? startDay, today));
  bool cleanDue(int today) => dirt(today) > 0;
  bool feedDue(int today) => fedDay == null || fedDay! < today;
  bool careDone(int today) => doneDay != null && doneDay! >= today;

  /// Whole days without both jobs, today not counted.
  int missed(int today) => doneDay == null ? 0 : max(0, today - doneDay! - 1);

  /// The streak waits for a few missed days, then goes back to the last full week.
  int streakNow(int today) => missed(today) > Rules.waits ? streak ~/ 7 * 7 : streak;

  /// Counts the day when both jobs are done. Gives the tokens earned.
  int finishDay(int today) {
    if (careDone(today) || cleanDue(today) || feedDue(today)) return 0;
    streak = streakNow(today) + 1;
    doneDay = today;
    final n = Rules.daily + (streak % 7 == 0 ? Rules.weekly : 0);
    tokens += n;
    return n;
  }

  // ---------- capsule machine ----------
  bool get hasAllPrizes => prizes.every((p) => won.contains(p.id));

  /// Which prize comes out. [level] and [pick] are chance, from 0 up to 1.
  RoomItem draw(double level, double pick) {
    Level lv;
    if (sinceRare >= Rules.sure - 1) {
      const e = Rules.chance;
      lv = level < e[Level.legend]! / (e[Level.legend]! + e[Level.epic]!) ? Level.legend : Level.epic;
    } else {
      var sum = 0;
      lv = Level.values.firstWhere((l) => (sum += Rules.chance[l]!) > level * 100);
    }
    final l = prizes.where((p) => p.level == lv).toList();
    return l[(pick * l.length).floor()];
  }
}

typedef PremiumGain = ({int coins, List<RoomItem> items});

/// What a care job gave. Care never gives coins: only tokens and the streak badges.
typedef CareGain = ({int tokens, int streak});

class BadgeState {
  const BadgeState(this.id, this.en, this.ms, this.have, this.need, this.coins, this.level, {this.unit = '', this.verifiedOnly = false, this.care = false});
  final String id, en, ms, unit;
  final int have, need, coins;
  final Level level;
  final bool verifiedOnly;

  /// Earned by cleaning and feeding many days in a row. It gives no coins.
  final bool care;
  bool get reached => have >= need;
  String name(int lang) => lang == 0 ? en : ms;
}

/// All badges with how far the user is. Fish and length badges count verified catches only.
/// [streak] is the days in a row with both care jobs done.
List<BadgeState> badgesOf(List<Catch> all, {int streak = 0}) {
  final n = all.length, sure = all.where((c) => c.verified && c.fish != unknownId), kinds = {for (final c in sure) c.fish}, long = sure.fold(0, (m, c) => max(m, c.cm));
  final sea = kinds.where((k) => fishById(k)?.sea ?? false).length;
  return [
    BadgeState('first', 'First catch', 'Tangkapan pertama', n, 1, 20, Level.common),
    BadgeState('toman', 'First toman', 'Toman pertama', kinds.contains('toman') ? 1 : 0, 1, 30, Level.common, verifiedOnly: true),
    BadgeState('n10', '10 catches', '10 tangkapan', n, 10, 50, Level.common),
    BadgeState('free5', '5 fish let go', '5 ikan dilepaskan', all.where((c) => c.fate == 'released').length, 5, 50, Level.rare),
    BadgeState('cm80', 'A fish of 80 cm', 'Ikan 80 cm', long, 80, 50, Level.rare, unit: ' cm', verifiedOnly: true),
    BadgeState('kinds5', '5 kinds of fish', '5 jenis ikan', kinds.length, 5, 50, Level.rare, verifiedOnly: true),
    BadgeState('n25', '25 catches', '25 tangkapan', n, 25, 100, Level.epic),
    BadgeState('sea10', '10 kinds of sea fish', '10 jenis ikan laut', sea, 10, 150, Level.legend, verifiedOnly: true),
    BadgeState('days7', '7 days of care', '7 hari menjaga ikan', streak, 7, 0, Level.common, care: true),
    BadgeState('days30', '30 days of care', '30 hari menjaga ikan', streak, 30, 0, Level.epic, care: true),
    BadgeState('days100', '100 days of care', '100 hari menjaga ikan', streak, 100, 0, Level.legend, care: true),
  ];
}
