import 'dart:convert';
import 'dart:io';

import 'package:flutter/gestures.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:idb_shim/idb_client_memory.dart';
import 'package:pizhy/art/art.dart';
import 'package:pizhy/data/app_state.dart';
import 'package:pizhy/data/cloud.dart';
import 'package:pizhy/data/device.dart' as device;
import 'package:pizhy/data/server_rules.dart';
import 'package:pizhy/data/store.dart';
import 'package:pizhy/main.dart';

/// A stand-in for the server: it keeps catches and does not count coins. The real one is tested in server/test.
class Fake {
  final done = <String, Map<String, Object?>>{}, catches = <String, Map<String, dynamic>>{}, photos = <String, Uint8List>{};
  var up = true, loseAnswer = false, coins = 0, tokens = 5, capsule = 'none', signedOut = false, young = false, user = 'u1';
  Future<void> Function()? during;
  late final client = MockClient((q) async {
    if (!up) throw http.ClientException('offline');
    final what = q.url.path.replaceFirst('/api/', ''), b = q.method == 'POST' ? jsonDecode(q.body) as Map<String, dynamic> : const <String, dynamic>{};
    http.Response say(Object v, [int code = 200]) => http.Response(jsonEncode(v), code, headers: {'content-type': 'application/json'});
    if (what == 'sign-up' && young) return say({'error': 'too_young'}, 403);
    if (what == 'config') return say({'google': 'client'});
    if (what == 'sign-in') return b['token'] == 'new' ? say({'ticket': 't'}) : say({'key': 'k', 'user': {'id': user, 'name': 'ali'}});
    if (signedOut) return say({'error': 'signed_out'}, 401);
    if (what.startsWith('photos/')) {
      final id = what.substring(7);
      if (q.method == 'PUT') photos[id] = q.bodyBytes;
      return q.method == 'PUT' ? say({}) : http.Response.bytes(photos[id]!, 200, headers: {'content-type': 'image/jpeg'});
    }
    if (what != 'sync') return say({});
    final results = <Object>[];
    for (final a in (b['actions'] as List).cast<Map<String, dynamic>>()) {
      results.add(done[a['id'] as String] ??= () {
        if (a['kind'] == 'catch') {
          for (final c in (a['rows'] as List).cast<Map<String, dynamic>>()) {
            catches[c['id'] as String] = {...c, for (final k in ['from_camera', 'in_tank', 'hide_bait']) k: c[k] == 1};
          }
        }
        if (a['kind'] == 'delete') catches[a['catch'] as String] = {'id': a['catch'], 'deleted': true};
        if (a['kind'] == 'token') {
          tokens--;
          capsule = 'tokenIn';
        }
        return <String, Object?>{'ok': true};
      }());
    }
    await during?.call();
    if (loseAnswer) {
      loseAnswer = false;
      throw http.ClientException('lost');
    }
    return say({'results': results, 'rev': done.length, 'name': 'ali', 'progress': {'coins': coins, 'tokens': tokens, 'capsule': capsule}, 'look': null, 'settings': <String, Object?>{}, 'catches': [...catches.values]});
  });
}

void main() {
  late IdbFactory phone;
  late Fake server;
  final opened = <AppState>{};
  Future<void> shut(AppState a) async {
    if (!opened.remove(a)) return;
    // let a sync that is under way finish first
    await a.sync().then((_) {}, onError: (_) {});
    a
      ..dispose()
      ..store.close();
  }

  tearDown(() async {
    for (final a in [...opened]) {
      await shut(a);
    }
  });
  setUp(() {
    phone = newIdbFactoryMemory();
    server = Fake();
  });
  Future<AppState> open([IdbFactory? on]) async {
    final a = AppState(await Store.open(on ?? phone), cloud: Cloud(Uri.parse('http://x/'), server.client));
    await a.load();
    await a.findServer();
    opened.add(a);
    return a;
  }

  NewCatch fish([int cm = 50]) => NewCatch(photo: Uint8List.fromList([1, 2, cm]), fromCamera: true, caughtAt: DateTime(2026, 12, 30))
    ..fish = 'siakap'
    ..cm = cm;

  test('without a server the app works on the phone alone', () async {
    server.up = false;
    final a = await open();
    await a.add(fish());
    expect((a.needSignIn, a.signedIn, a.unsent, a.all.length), (false, false, 0, 1));
  });

  test('signing in takes the old catches and photos along, and coins start fresh', () async {
    server.up = false;
    final a = await open();
    final c = await a.add(fish());
    expect(a.progress.coins, greaterThan(0));
    server.up = true;
    await a.findServer();
    expect(a.needSignIn, true);
    expect(await a.signIn('old', 'n'), null);
    expect((a.signedIn, a.unsent, a.progress.coins, server.catches.keys.single), (true, 0, 0, c.id));
    expect(server.photos[c.id], [1, 2, 50]);
    expect(server.done.length, 1);
    final b = await open(newIdbFactoryMemory());
    await b.signIn('old', 'n');
    expect(b.tank.single.id, c.id);
    expect(await b.photoOf(b.all.single), [1, 2, 50]);
  });

  test('with no signal everything waits, also after closing the app', () async {
    var a = await open();
    await a.signIn('old', 'n');
    server.up = false;
    final c = await a.add(fish());
    await a.feed();
    await expectLater(a.sync(), throwsA(isA<NoSignal>()));
    await expectLater(a.signOut(), throwsA(isA<NoSignal>()));
    expect((a.signedIn, a.unsent), (true, 3));
    await shut(a);
    a = await open();
    expect((a.signedIn, a.unsent, a.all.single.id), (true, 3, c.id));
    server.up = true;
    await a.sync();
    expect((a.unsent, server.catches.length, server.photos.length), (0, 1, 1));
  });

  test('a lost answer is not done twice, and changes made meanwhile are kept', () async {
    final a = await open();
    await a.signIn('old', 'n');
    server.loseAnswer = true;
    await expectLater(a.putToken(), throwsA(isA<NoSignal>()));
    await a.putToken();
    expect((server.tokens, a.progress.tokens), (4, 4));
    final c = await a.add(fish());
    var once = true;
    server.during = () async {
      if (!once) return;
      once = false;
      await a.update(a.byId(c.id)!.copyWith(notes: 'baru'));
    };
    await a.sync();
    expect((a.byId(c.id)!.notes, server.catches[c.id]!['notes'], a.unsent), ('baru', 'baru', 0));
    await a.delete(a.byId(c.id)!);
    await a.sync();
    expect((a.all.length, server.catches[c.id]!['deleted']), (0, true));
  });

  test('signed out elsewhere: nothing is lost for the same person, and nothing is shown to another', () async {
    final a = await open();
    await a.signIn('old', 'n');
    await a.add(fish());
    server.signedOut = true;
    await expectLater(a.sync(), throwsA(isA<Refused>()));
    expect((a.needSignIn, a.all.length), (true, 1));
    server.signedOut = false;
    await a.signIn('old', 'n');
    expect((a.unsent, server.catches.length), (0, 1));
    server
      ..signedOut = true
      ..catches.clear();
    await expectLater(a.sync(), throwsA(isA<Refused>()));
    server
      ..signedOut = false
      ..user = 'u2';
    await a.signIn('old', 'n');
    expect((a.all.length, server.catches.length), (0, 0));
  });

  testWidgets('welcome, age, name, settings and signing out fit a small phone with large text in Malay', (t) async {
    for (final (f, a) in [('Sofia Sans', 'SofiaSans'), ('Sofia Sans Extra Condensed', 'SofiaSansExtraCondensed')]) {
      await (FontLoader(f)..addFont(rootBundle.load('assets/fonts/$a.ttf'))).load();
    }
    t.view
      ..physicalSize = const Size(720, 1280)
      ..devicePixelRatio = 2;
    t.platformDispatcher.textScaleFactorTestValue = 1.3;
    addTearDown(t.view.reset);
    addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
    Future<void> settle([int n = 8]) async {
      for (var i = 0; i < n; i++) {
        await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 60)));
        await t.pump(const Duration(milliseconds: 200));
      }
    }

    Future<void> tap(String s) async {
      await t.tap(find.text(s).last);
      await settle();
    }

    final a = (await t.runAsync(() async {
      await Art.load();
      return await open()..lang = 1;
    }))!;
    opened.remove(a);
    device.testToken = (_) => 'new';
    await t.pumpWidget(PizhyApp(state: a));
    await settle();
    expect(find.text('Tangkapan anda, dalam akuarium sendiri'), findsOneWidget);
    // the policy: opens in the app's language, changes language, opens other sites, goes back
    await t.tap(find.bySemanticsLabel(RegExp('^Dengan log masuk, anda bersetuju')));
    await settle();
    expect((find.text('Dasar privasi Pizhy').evaluate().length, find.textContaining('**').evaluate().length, find.textContaining('](').evaluate().length), (1, 0, 0));
    for (var i = 0; i < 20; i++) {
      await t.drag(find.byType(SingleChildScrollView).last, const Offset(0, -900));
      await settle(1);
    }
    expect(find.textContaining('terpakai').hitTestable(), findsOneWidget);
    await tap('English');
    expect(find.text('Pizhy privacy policy').hitTestable(), findsOneWidget);
    for (final (words, then) in [('Google\'s own privacy policy', 'https://policies.google.com/privacy'), ('Bahasa Melayu', null)]) {
      for (final r in find.descendant(of: find.byType(SingleChildScrollView), matching: find.byType(RichText)).evaluate()) {
        (r.widget as RichText).text.visitChildren((s) {
          if (s is TextSpan && s.text == words) (s.recognizer as TapGestureRecognizer?)?.onTap!();
          return true;
        });
      }
      await settle();
      if (then != null) expect(device.openedPage, then);
    }
    expect(find.text('Dasar privasi Pizhy'), findsOneWidget);
    await t.tap(find.bySemanticsLabel('Kembali'));
    await settle();
    await tap('Google');
    expect(find.text('Tarikh lahir'), findsOneWidget);
    await t.tap(find.text('Hari').last);
    await settle();
    await tap('5');
    await t.tap(find.text('Bulan').last);
    await settle();
    await tap('Mac');
    await t.tap(find.text('Tahun').last);
    await settle();
    await tap('${DateTime.now().year - 1}');
    await tap('Seterusnya');
    await t.enterText(find.byType(EditableText), 'a b');
    await settle();
    expect(find.textContaining('Guna huruf'), findsOneWidget);
    // an existing account
    device.testToken = (_) => 'old';
    await t.tap(find.bySemanticsLabel('Kembali'));
    await settle();
    await t.tap(find.bySemanticsLabel('Kembali'));
    await settle();
    await tap('Google');
    expect((a.signedIn, find.text('Bilik saya').evaluate().length), (true, 1));
    await t.tap(find.bySemanticsLabel('Tetapan'));
    await settle();
    expect(find.text('Semuanya disimpan dalam talian'), findsOneWidget);
    await tap('Tukar nama');
    await tap('Batal');
    await t.drag(find.byType(ListView).last, const Offset(0, -900));
    await settle();
    await tap('Padam akaun');
    await tap('Kekalkan akaun saya');
    await tap('Log keluar');
    await tap('Log keluar');
    expect((a.signedIn, a.needSignIn), (false, true));
    await t.pump(const Duration(seconds: 8));
    await t.pumpWidget(const SizedBox());
    await t.pump(const Duration(seconds: 8));
  });

  test('a phone that turned someone away asks again after 30 days', () async {
    var day = DateTime(2027, 1, 1, 12);
    final a = await open();
    a.now = () => day;
    server.young = true;
    await expectLater(a.checkAge('t', '2010-01-01'), throwsA(isA<Refused>()));
    expect(a.tooYoung, true);
    await shut(a);
    final b = await open();
    b.now = () => day;
    day = DateTime(2027, 1, 31, 11);
    expect(b.tooYoung, true);
    day = DateTime(2027, 1, 31, 13);
    expect(b.tooYoung, false);
  });

  test('both policies have the same parts, and say the same age and days as the code', () {
    final [en, ms] = [for (final f in ['en', 'ms']) File('assets/policy/$f.md').readAsStringSync()];
    List<String> parts(String s) => [for (final l in LineSplitter.split(s)) RegExp(r'^(#+|-|\||\*\*)').stringMatch(l) ?? (l.isEmpty ? '' : 'text')];
    expect(parts(en), parts(ms));
    List<String> numbers(String s) => [for (final m in RegExp(r'\d+').allMatches(s)) m[0]!]..sort();
    expect(numbers(en), numbers(ms));
    final api = File('../server/src/api.js').readAsStringSync(), age = RegExp(r'MIN_AGE = (\d+)').firstMatch(api)![1];
    expect(en, contains('ages $age and up'));
    for (final m in RegExp(r"interval '(\d+) days'").allMatches(api)) {
      expect(en, contains('${m[1]} days'));
    }
  });

  test('the server has the same items, prices, fish and rules as the app', () {
    expect(jsonDecode(File('../server/src/game.json').readAsStringSync()), jsonDecode(jsonEncode(serverRules())), reason: 'run: dart run tool/export_rules.dart');
  });
}
