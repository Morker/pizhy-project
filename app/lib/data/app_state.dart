import 'dart:convert';
import 'dart:typed_data';

import 'package:flutter/widgets.dart';

import '../art/room_look.dart';
import '../core/fish.dart';
import '../core/words.dart';
import 'catch.dart';
import 'store.dart';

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
  AppState(this.store, {String phoneLanguage = 'en'}) : lang = phoneLanguage == 'ms' ? 1 : 0;
  final Store store;

  static const freeFish = 10, maxCm = 600;

  /// 0 English, 1 Bahasa Melayu.
  int lang;
  SeePlace placeSee = SeePlace.area;
  RoomLook look = const RoomLook();
  List<Catch> _all = [];

  int get maxFish => freeFish;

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
    _all = await store.catches();
    notifyListeners();
  }

  // ---------- words ----------
  String t(String key, [Map<String, Object> v = const {}]) {
    var s = words[key]![lang];
    v.forEach((k, x) => s = s.replaceAll('{$k}', '$x'));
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
    await store.setSetting('place_see', v.name);
  }

  // ---------- catches ----------
  int get _nextPlace => _all.fold(0, (m, c) => c.tankPlace > m ? c.tankPlace : m) + 1;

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
      addedAt: DateTime.now(),
      inTank: !toCollection && (moveOut != null || !tankFull),
      tankPlace: _nextPlace,
      see: placeSee,
      fate: releaseFirst.contains(n.fish) ? 'released' : '',
    );
    await _save([c, if (moveOut != null) byId(moveOut.id)!.copyWith(inTank: false)], photos: {photo: n.photo});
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

  Future<void> delete(Catch c) async {
    await store.delete(c);
    _all = [..._all]..removeWhere((x) => x.id == c.id);
    notifyListeners();
  }

  /// The database first, the screen after: what is shown is always what is saved.
  Future<void> _save(List<Catch> changed, {Map<String, Uint8List> photos = const {}}) async {
    await store.save(changed, photos: photos);
    final ids = {for (final c in changed) c.id};
    _all = [..._all.where((c) => !ids.contains(c.id)), ...changed]..sort((a, b) => b.addedAt.compareTo(a.addedAt));
    notifyListeners();
  }
}

/// Gives every screen the app state: `final app = App.of(context);`
class App extends InheritedNotifier<AppState> {
  const App({super.key, required AppState state, required super.child}) : super(notifier: state);
  static AppState of(BuildContext c) => c.dependOnInheritedWidgetOfExactType<App>()!.notifier!;
  static AppState read(BuildContext c) => c.getInheritedWidgetOfExactType<App>()!.notifier!;
}
