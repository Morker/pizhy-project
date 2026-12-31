import 'dart:async';
import 'dart:convert';
import 'dart:math';
import 'dart:typed_data';

import 'package:flutter/widgets.dart';

import '../art/room_look.dart';
import '../core/fish.dart';
import '../core/room_items.dart';
import '../core/words.dart';
import 'catch.dart';
import 'cloud.dart';
import 'progress.dart';
import 'store.dart';
import 'test_room.dart';

part 'online.dart';

/// A catch being logged. Only photo, fish and length are needed.
class NewCatch {
  NewCatch({required this.photo, required this.fromCamera, required this.caughtAt});
  final Uint8List photo;
  final bool fromCamera;
  final DateTime caughtAt;
  String fish = '';
  int cm = 0;
  double? kg;
}

class AppState extends ChangeNotifier {
  AppState(this.store, {String phoneLanguage = 'en', this.now = DateTime.now, this.test = false, this.cloud}) : lang = phoneLanguage == 'ms' ? 1 : 0;
  final Store store;

  /// The server. Null in the test room, which is never saved online. See online.dart for everything about it.
  final Cloud? cloud;
  String? googleClient;
  Session? _session;
  String _user = '';
  DateTime? _young;
  int _rev = 0, _wait = 15;
  List<Map<String, Object?>> _queue = [];
  Set<String> _photosUp = {};
  final _asks = <String, Map<String, Object?>>{};
  Future<void> _net = Future.value();
  Timer? _timer;

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  /// This is the test room, see test_room.dart.
  final bool test;

  /// Opens the test room (true) or the user's own room.
  void Function(bool test)? onSwitch;

  /// The clock, so the tests can move it.
  DateTime Function() now;

  static const maxCm = 600;

  /// 0 English, 1 Bahasa Melayu.
  int lang;
  SeePlace placeSee = SeePlace.area;
  RoomLook look = const RoomLook();
  Progress progress = Progress();
  int get today => dayOf(now());
  List<Catch> _all = [];

  int get maxFish => progress.premium ? Rules.premiumFish : Rules.freeFish;

  /// The fish of the collection page. The test room has only the finished ones.
  List<Fish> get kinds => test ? testFish : fishList;

  /// The user turned the app on its side with the button; [phoneOnSide]: the phone itself is turned.
  bool sideways = false, phoneOnSide = false;

  /// The camera is upright only, so a room on its side turns back while a catch is logged.
  bool upright = false;
  void setSideways(bool v) {
    sideways = v;
    notifyListeners();
  }

  void setUpright(bool v) {
    if (upright == v) return;
    upright = v;
    notifyListeners();
  }

  /// Draws everything again, for a new day.
  void refresh() => notifyListeners();

  /// Every catch, newest first.
  List<Catch> get all => _all;

  /// In the tank, newest first.
  List<Catch> get tank => _all.where((c) => c.inTank).toList()..sort((a, b) => b.tankPlace - a.tankPlace);
  bool get tankFull => _all.where((c) => c.inTank).length >= maxFish;
  Catch? byId(String id) => _all.where((c) => c.id == id).firstOrNull;

  Future<void> load() async {
    final s = await store.settings();
    lang = int.tryParse(s['lang'] ?? '') ?? lang;
    placeSee = SeePlace.values.asNameMap()[s['place_see']] ?? placeSee;
    if (s['look'] case final l?) look = RoomLook.fromJson(jsonDecode(l) as Map<String, dynamic>);
    if (s['progress'] case final p?) progress = Progress.fromJson(jsonDecode(p) as Map<String, dynamic>);
    if (test && s['progress'] == null) await _fillTest();
    _all = await store.catches();
    _readOnline(s);
    // catches from before daily care existed: the care starts today
    if (_all.isNotEmpty && progress.startDay == null) await _change((p) => p.startDay = today);
    notifyListeners();
  }

  Future<void> _fillTest() async {
    progress = await fillTestRoom(store, now());
    await store.setSetting('progress', jsonEncode(progress.toJson()));
  }

  /// The test room has every prize, but its machine keeps working.
  bool get machineEmpty => !test && progress.hasAllPrizes;

  // ---------- words ----------
  String t(String key, [Map<String, Object> v = const {}]) {
    var s = words[key]![lang];
    v.forEach((k, x) => s = s.replaceAll('{$k}', '$x'));
    if (lang == 0) s = s.replaceAllMapped(RegExp(r'(^|\D)1 (token|coin)s\b'), (m) => '${m[1]}1 ${m[2]}');
    return s;
  }

  /// A listed word, or what the user typed.
  String said(String v) => words.containsKey(v) ? t(v) : v;
  String fishName(String id) => fishById(id)?.ms ?? t('unknownFish');

  /// Inside a sentence the name starts with a small letter.
  String fishIn(String id) {
    final n = fishName(id);
    return n[0].toLowerCase() + n.substring(1);
  }

  Future<void> setLang(int v) async {
    lang = v;
    notifyListeners();
    await store.setSetting('lang', '$v');
  }

  Future<void> setPlaceSee(SeePlace v) async {
    placeSee = v;
    notifyListeners();
    await _change((_) {}, settings: {'place_see': v.name}, act: () => _act('settings', {'placeSee': v.name}));
  }

  // ---------- coins, care and prizes ----------
  Future<void> _last = Future.value();

  /// One change at a time, on a copy: when saving fails, nothing has changed. [look] and [changed] are saved with it.
  Future<T> _change<T>(T Function(Progress p) work, {RoomLook Function()? look, List<Catch> Function()? changed, Catch? gone, Map<String, Uint8List> photos = const {}, Map<String, String> settings = const {}, Map<String, Object?> Function()? act}) {
    final done = _last.then((_) async {
      final p = Progress.fromJson(progress.toJson()), r = work(p), l = look?.call(), c = changed?.call() ?? const <Catch>[];
      final q = [..._queue, if (signedIn && act != null) act()], up = signedIn && photos.isNotEmpty ? {..._photosUp, c.first.id} : _photosUp;
      await store.save(c, gone: [?gone], photos: photos, settings: {...settings, 'progress': jsonEncode(p.toJson()), if (l != null) 'look': jsonEncode(l.toJson()), if (signedIn) ...{'queue': jsonEncode(q), 'photos_up': jsonEncode([...up])}});
      _queue = q;
      _photosUp = up;
      progress = p;
      if (l != null) this.look = l;
      _keep(c);
      if (gone != null) _drop([gone]);
      notifyListeners();
      if (act != null) soon();
      return r;
    });
    _last = done.then((_) {}, onError: (_) {});
    return done;
  }

  /// Shows a room. Only things the user has can stay in it.
  Future<void> setLook(RoomLook v) => _change((p) {
    for (final g in roomGroups.keys) {
      for (final i in roomItems[g]!) {
        if (v.has(g, i.id) && !p.owns(i)) throw StateError('${i.key} is not owned');
      }
    }
  }, look: () => v, act: () => _act('look', {'look': v.toJson()}));

  /// Pays for [items] and shows [v], together.
  Future<void> buy(List<RoomItem> items, RoomLook v) => signedIn ? _ask('buy', {'items': [for (final i in items) i.key], 'look': v.toJson()}) : _change((p) {
    final sum = items.fold(0, (s, i) => s + i.price);
    if (items.isEmpty || items.any((i) => i.price <= 0 || i.premium || i.prize || p.owns(i))) throw StateError('Not for sale');
    if (sum > p.coins) throw StateError('Not enough coins');
    p
      ..coins -= sum
      ..owned.addAll(items.map((i) => i.key));
    for (final g in roomGroups.keys) {
      if (roomItems[g]!.any((i) => v.has(g, i.id) && !p.owns(i))) throw StateError('Not owned');
    }
  }, look: () => v);

  bool get _care => tank.isNotEmpty;
  bool get cleanDue => _care && progress.cleanDue(today);
  bool get feedDue => _care && progress.feedDue(today);
  int get dirt => _care ? progress.dirt(today) : 0;
  int get pale => _care ? progress.pale(today) : 0;
  int get streak => progress.streakNow(today);

  Future<CareGain> feed() async {
    if (!feedDue) return (tokens: 0, streak: streak);
    return _change((p) {
      if (!p.feedDue(today)) return (tokens: 0, streak: p.streakNow(today));
      p.fedDay = today;
      final t = p.finishDay(today);
      return (tokens: t, streak: p.streakNow(today));
    }, act: () => _act('feed'));
  }

  Future<CareGain> clean() async {
    if (!cleanDue) return (tokens: 0, streak: streak);
    return _change((p) {
      p.cleanDay = today;
      final t = p.finishDay(today);
      return (tokens: t, streak: p.streakNow(today));
    }, act: () => _act('clean'));
  }

  // ---------- Premium ----------
  int? _askedPremium;

  /// The month's coins or a season's items are waiting. The server is asked at most once a day.
  bool get premiumDue {
    if (_askedPremium == today) return false;
    final g = Progress.fromJson(progress.toJson()).takePremium(now().millisecondsSinceEpoch);
    return g.coins > 0 || g.items.isNotEmpty;
  }

  /// Takes what Premium gives. With an account the server decides what that is.
  Future<PremiumGain> takePremium() async {
    if (!signedIn) return _change((p) => p.takePremium(now().millisecondsSinceEpoch));
    final r = await _ask('premium');
    _askedPremium = today;
    return (coins: r['coins'] as int, items: [for (final k in r['items'] as List) ?itemByKey(k as String)]);
  }

  /// The tank of the test room is as green as it gets each time the room opens, so cleaning can be tried at any time.
  Future<void> testGreen() {
    if (!test) throw StateError('Only in the test room');
    return _change((p) => p.cleanDay = today - 3);
  }

  /// The test room can switch Premium on and off.
  Future<void> testPremium(bool on) {
    if (!test) throw StateError('Only in the test room');
    final ms = now().millisecondsSinceEpoch, after = Progress.fromJson(progress.toJson());
    void work(Progress p) {
      if (on) return p.addPremium(1, ms);
      p
        ..premium = false
        ..premiumStart = p.premiumUntil = null;
      p.owned.removeWhere((k) => itemByKey(k)?.premium ?? false);
    }

    work(after);
    var l = look;
    for (final g in roomGroups.keys) {
      for (final i in roomItems[g]!) {
        if (l.has(g, i.id) && !after.owns(i)) l = l.withItem(g, g == 'inside' ? i.id : roomItems[g]!.first.id);
      }
    }
    return _change(work, look: () => l);
  }

  static final _chance = Random.secure();

  /// Uses one token. Token and capsule are saved, so leaving halfway loses nothing.
  Future<void> putToken() => signedIn ? _ask('token') : _change((p) {
    if (p.capsule != Capsule.none || p.tokens < 1 || machineEmpty) throw StateError('No token can go in');
    p
      ..tokens -= 1
      ..capsule = Capsule.tokenIn;
  });

  Future<RoomItem> turnHandle() async => signedIn ? prizeById((await _ask('turn'))['prize'] as String)! : await _change((p) {
    if (p.capsule != Capsule.tokenIn) throw StateError('No token in the machine');
    final i = p.draw(_chance.nextDouble(), _chance.nextDouble());
    p
      ..capsule = Capsule.out
      ..capsulePrize = i.id
      ..sinceRare = i.level!.index >= Level.epic.index ? 0 : p.sinceRare + 1;
    return i;
  });

  /// Opens the capsule. [repeat] is true when the user already had this prize.
  Future<({RoomItem prize, bool repeat})> openCapsule() async {
    if (!signedIn) return _openHere();
    final r = await _ask('open');
    return (prize: prizeById(r['prize'] as String)!, repeat: r['repeat'] as bool);
  }

  Future<({RoomItem prize, bool repeat})> _openHere() => _change((p) {
    if (p.capsule != Capsule.out) throw StateError('No capsule');
    final i = prizeById(p.capsulePrize)!, again = !p.won.add(i.id);
    if (again) p.repeats++;
    p
      ..capsule = Capsule.none
      ..capsulePrize = '';
    return (prize: i, repeat: again);
  });

  Future<void> swapRepeats(RoomItem i) => signedIn ? _ask('swap', {'prize': i.id}) : _change((p) {
    final n = Rules.swap[i.level]!;
    if (p.repeats < n || !p.won.add(i.id)) throw StateError('Cannot swap');
    p.repeats -= n;
  });

  List<BadgeState> get badges => badgesOf(_all, streak: streak);

  /// Reached but not told yet.
  List<BadgeState> get badgesDue => [for (final b in badges) if (b.reached && !progress.badges.contains(b.id)) b];

  /// Badges told since the app was opened, to mark them as new.
  final newBadges = <String>{};

  /// Pays each new badge once and gives them back, to be told.
  Future<List<BadgeState>> takeBadges() async {
    if (badgesDue.isEmpty) return const [];
    final told = await _change((p) {
      final l = [for (final b in badges) if (b.reached && p.badges.add(b.id)) b];
      p.coins += l.fold(0, (s, b) => s + b.coins);
      return l;
    }, act: () => _act('badges'));
    newBadges.addAll(told.map((b) => b.id));
    return told;
  }

  // ---------- catches ----------
  int get _nextPlace => _all.fold(0, (m, c) => c.tankPlace > m ? c.tankPlace : m) + 1;

  /// Coins the newest catch gave: 0 after the first few of a day.
  int lastCoins = 0;

  /// Saves a new catch. In a full tank, [moveOut] names the fish that makes room; without it the catch goes to the
  /// collection only. Nothing leaves the tank unless the user picked it.
  Future<Catch> add(NewCatch n, {Catch? moveOut, bool toCollection = false}) async {
    if (n.fish != unknownId && fishById(n.fish) == null) throw ArgumentError('Unknown fish id ${n.fish}');
    if (n.cm < 1 || n.cm > maxCm) throw ArgumentError('Length must be 1 to $maxCm cm');
    if (moveOut != null && byId(moveOut.id)?.inTank != true) throw StateError('That fish is not in the tank');
    final id = Store.newId(), photo = '$id.jpg';
    final c = Catch(
      id: id,
      fish: n.fish,
      cm: n.cm,
      kg: n.kg,
      photo: photo,
      photoHash: Store.hash(n.photo),
      fromCamera: n.fromCamera,
      caughtAt: n.caughtAt,
      addedAt: now(),
      inTank: !toCollection && (moveOut != null || !tankFull),
      tankPlace: _nextPlace,
      see: placeSee,
      fate: releaseFirst.contains(n.fish) ? 'released' : '',
    );
    final rows = [c, if (moveOut != null) byId(moveOut.id)!.copyWith(inTank: false)];
    lastCoins = await _change((p) {
      p.startDay ??= today;
      if (p.catchDay != today) {
        p
          ..catchDay = today
          ..catchesPaid = 0;
      }
      if (p.catchesPaid >= Rules.catchesADay) return 0;
      p
        ..catchesPaid += 1
        ..coins += Rules.catchCoins;
      return Rules.catchCoins;
    }, changed: () => rows, photos: {photo: n.photo}, act: () => _act('catch', Online._rows(rows)));
    return c;
  }

  Future<void> update(Catch c) {
    if (byId(c.id) == null) throw StateError('That catch was deleted');
    return _save([c]);
  }

  Future<void> moveToCollection(Catch c) => _save([byId(c.id)!.copyWith(inTank: false)]);

  /// Undo of [moveToCollection]: back to the same place.
  Future<void> putBack(Catch c) => _save([byId(c.id)!.copyWith(inTank: true)]);

  Future<void> putInTank(Catch c, {Catch? moveOut}) {
    if (tankFull && moveOut == null) throw StateError('The tank is full');
    return _save([byId(c.id)!.copyWith(inTank: true, tankPlace: _nextPlace), if (moveOut != null) byId(moveOut.id)!.copyWith(inTank: false)]);
  }

  Future<void> delete(Catch c) => _change((_) {}, gone: c, act: () => _act('delete', {'catch': c.id}));

  /// The database first, the screen after: what is shown is always what is saved.
  Future<void> _save(List<Catch> changed) => _change((_) {}, changed: () => changed, act: () => _act('catch', Online._rows(changed)));

  void _drop(List<Catch> gone) {
    if (gone.isEmpty) return;
    final ids = {for (final c in gone) c.id};
    _all = [..._all]..removeWhere((c) => ids.contains(c.id));
  }

  void _keep(List<Catch> changed) {
    if (changed.isEmpty) return;
    final ids = {for (final c in changed) c.id};
    _all = [..._all.where((c) => !ids.contains(c.id)), ...changed]..sort((a, b) => b.addedAt.compareTo(a.addedAt));
  }
}

/// Gives every screen the app state: `final app = App.of(context);`
class App extends InheritedNotifier<AppState> {
  const App({super.key, required AppState state, required super.child}) : super(notifier: state);
  static AppState of(BuildContext c) => c.dependOnInheritedWidgetOfExactType<App>()!.notifier!;
  static AppState read(BuildContext c) => c.getInheritedWidgetOfExactType<App>()!.notifier!;
}
