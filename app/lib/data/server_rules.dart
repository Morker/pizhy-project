import '../core/fish.dart';
import '../core/room_items.dart';
import '../core/seasons.dart';
import 'catch.dart';
import 'progress.dart';

/// Everything the server must know the same way as the app. tool/export_rules.dart writes it to server/src/game.json.
Map<String, Object?> serverRules() => {
  'rules': {
    'catchCoins': Rules.catchCoins,
    'catchesADay': Rules.catchesADay,
    'daily': Rules.daily,
    'weekly': Rules.weekly,
    'waits': Rules.waits,
    'sure': Rules.sure,
    'chance': {for (final e in Rules.chance.entries) e.key.name: e.value},
    'swap': {for (final e in Rules.swap.entries) e.key.name: e.value},
    'maxCm': 600,
    'freeFish': Rules.freeFish,
    'premiumFish': Rules.premiumFish,
    'premiumCoins': Rules.premiumCoins,
  },
  'levels': [for (final l in Level.values) l.name],
  'items': [
    for (final l in roomItems.values)
      for (final i in l) {'group': i.group, 'id': i.id, 'price': i.price, 'premium': i.premium, 'level': i.level?.name, 'season': i.season},
  ],
  'seasons': {
    for (final s in seasons) s.id: [for (final (a, b) in s.times) [a, b]],
  },
  'fish': {for (final f in fishList) f.id: f.water},
  'releaseFirst': [...releaseFirst],
  'badges': {for (final b in badgesOf(const [])) b.id: {'need': b.need, 'coins': b.coins}},
  'see': [for (final s in SeePlace.values) s.name],
};
