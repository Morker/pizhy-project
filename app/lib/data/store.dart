import 'dart:math';
import 'dart:typed_data';

import 'package:crypto/crypto.dart';
import 'package:idb_shim/idb.dart';

import 'catch.dart';

/// Everything saved on the device, in the browser's own database: catches, their photos and the settings.
class Store {
  Store._(this._db);
  final Database _db;

  static const _catches = 'catches', _photos = 'photos', _settings = 'settings';

  static Future<Store> open(IdbFactory factory, [String name = 'pizhy']) async => Store._(
    await factory.open(
      name,
      version: 1,
      onUpgradeNeeded: (e) {
        for (final s in [_catches, _photos, _settings]) {
          e.database.createObjectStore(s);
        }
      },
    ),
  );

  static String newId() {
    final r = Random.secure();
    return List.generate(16, (_) => r.nextInt(256).toRadixString(16).padLeft(2, '0')).join();
  }

  static String hash(Uint8List photo) => sha256.convert(photo).toString();

  /// Newest first.
  Future<List<Catch>> catches() async {
    final t = _db.transaction(_catches, idbModeReadOnly), rows = await t.objectStore(_catches).getAll();
    await t.completed;
    return [for (final r in rows) Catch.fromRow((r as Map).cast<String, Object?>())]..sort((a, b) => b.addedAt.compareTo(a.addedAt));
  }

  Future<Uint8List?> photo(String name) async {
    final t = _db.transaction(_photos, idbModeReadOnly), v = await t.objectStore(_photos).getObject(name);
    await t.completed;
    return switch (v) {
      final Uint8List b => b,
      final List<Object?> l => Uint8List.fromList(l.cast<int>()),
      _ => null,
    };
  }

  /// Saves several changes together, with new [photos] and [settings] by name, and deletes [gone]: all of it, or nothing.
  Future<void> save(Iterable<Catch> changed, {Iterable<Catch> gone = const [], Map<String, Uint8List> photos = const {}, Map<String, String> settings = const {}}) async {
    final t = _db.transactionList([_catches, _photos, _settings], idbModeReadWrite);
    await Future.wait([
      for (final p in photos.entries) t.objectStore(_photos).put(p.value, p.key),
      for (final c in changed) t.objectStore(_catches).put(c.toRow(), c.id),
      for (final s in settings.entries) t.objectStore(_settings).put(s.value, s.key),
      for (final c in gone) ...[t.objectStore(_catches).delete(c.id), t.objectStore(_photos).delete(c.photo)],
    ]);
    await t.completed;
  }

  /// Deletes everything and starts with [settings].
  Future<void> clear(Map<String, String> settings) async {
    final t = _db.transactionList([_catches, _photos, _settings], idbModeReadWrite);
    await Future.wait([for (final s in [_catches, _photos, _settings]) t.objectStore(s).clear()]);
    await Future.wait([for (final s in settings.entries) t.objectStore(_settings).put(s.value, s.key)]);
    await t.completed;
  }

  Future<Map<String, String>> settings() async {
    final t = _db.transaction(_settings, idbModeReadOnly), s = t.objectStore(_settings), keys = await s.getAllKeys(), values = await s.getAll();
    await t.completed;
    return {for (final (i, k) in keys.indexed) k as String: values[i] as String};
  }

  Future<void> setSetting(String name, String value) async {
    final t = _db.transaction(_settings, idbModeReadWrite);
    await t.objectStore(_settings).put(value, name);
    await t.completed;
  }

  void close() => _db.close();
}
