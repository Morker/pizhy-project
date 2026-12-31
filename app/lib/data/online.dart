part of 'app_state.dart';

/// Someone who is signed in on this phone.
typedef Session = ({String key, String user, String name});

/// Saving online. The phone's own database always comes first, so everything works with no signal. Each change is also
/// kept in a list (saved together with the change) and sent when there is signal. The server checks it, decides the
/// coins and prizes, and its answer replaces what the phone thought.
extension Online on AppState {
  bool get signedIn => _session != null;
  String get userName => _session?.name ?? '';

  /// Someone here was too young less than 30 days ago. After that this phone may ask again.
  bool get tooYoung => _young != null && now().difference(_young!).inDays < 30;

  /// A server exists and nobody is signed in here.
  bool get needSignIn => cloud != null && !signedIn && googleClient != null;

  /// Changes and photos not online yet.
  int get unsent => _queue.length + _photosUp.length;

  Map<String, Object?> _act(String kind, [Map<String, Object?> more = const {}]) => {'id': Store.newId(), 'kind': kind, 'at': now().millisecondsSinceEpoch, ...more};
  static Map<String, Object?> _rows(List<Catch> l) => {
    'rows': [for (final c in l) c.toRow()],
  };

  /// One at a time with every other change on this phone.
  Future<T> _alone<T>(Future<T> Function() work) {
    final r = _last.then((_) => work());
    _last = r.then((_) {}, onError: (_) {});
    return r;
  }

  /// One conversation with the server at a time.
  Future<T> _talk<T>(Future<T> Function() work) {
    final r = _net.then((_) => work());
    _net = r.then((_) {}, onError: (_) {});
    return r;
  }

  void _readOnline(Map<String, String> s) {
    if (cloud == null) return;
    if (s['session'] case final v? when v.isNotEmpty) {
      final j = jsonDecode(v) as Map<String, dynamic>;
      _session = (key: j['key'] as String, user: j['user'] as String, name: j['name'] as String);
    }
    _user = s['user'] ?? '';
    final young = int.tryParse(s['young'] ?? '');
    _young = young == null ? null : DateTime.fromMillisecondsSinceEpoch(young);
    googleClient = (s['google'] ?? '').isEmpty ? null : s['google'];
    _rev = int.tryParse(s['rev'] ?? '') ?? 0;
    _queue = [...(jsonDecode(s['queue'] ?? '[]') as List).cast<Map<String, dynamic>>()];
    _photosUp = {...(jsonDecode(s['photos_up'] ?? '[]') as List).cast<String>()};
  }

  /// Looks for the server when the app opens. Without one the app works on this phone only, as before.
  Future<void> findServer() async {
    final c = cloud;
    if (c == null) return;
    if (signedIn) return soon(0);
    final known = googleClient, asked = c.googleClient().then((v) async {
      if (v == null || v == googleClient) return;
      googleClient = v;
      await store.setSetting('google', v);
      refresh();
    });
    if (known == null) await asked;
  }

  // ---------- signing in ----------
  /// Null: signed in. Otherwise a ticket for a new person, who still has to give an age and a name.
  Future<String?> signIn(String token, String nonce) async {
    final r = await cloud!.post('sign-in', {'token': token, 'nonce': nonce});
    if (r['ticket'] case final String t) return t;
    await _enter(r);
    return null;
  }

  /// Checks the age only. The date is sent once and kept nowhere.
  Future<void> checkAge(String ticket, String birth) async {
    try {
      await cloud!.post('sign-up', {'ticket': ticket, 'birth': birth});
    } on Refused catch (e) {
      if (e.code == 'too_young') {
        _young = now();
        await store.setSetting('young', '${_young!.millisecondsSinceEpoch}');
      }
      rethrow;
    }
  }

  Future<void> signUp(String ticket, String birth, String name) async => _enter(await cloud!.post('sign-up', {'ticket': ticket, 'birth': birth, 'name': name}));

  Future<void> _enter(Map<String, dynamic> r) async {
    final u = r['user'] as Map<String, dynamic>, s = (key: r['key'] as String, user: u['id'] as String, name: u['name'] as String);
    await _alone(() async {
      if (_user.isNotEmpty && _user != s.user) await _forget();
      if (_user.isEmpty) {
        // catches from before the account go along; coins and items start fresh, because only the server may give them
        final old = [..._all]..sort((a, b) => a.inTank == b.inTank ? a.tankPlace - b.tankPlace : (a.inTank ? 1 : -1));
        final q = [for (final c in old) _act('catch', {..._rows([c]), 'old': true})], up = {for (final c in old) c.id}, p = Progress()..startDay = old.isEmpty ? null : today;
        await store.save(const [], settings: {'queue': jsonEncode(q), 'photos_up': jsonEncode([...up]), 'progress': jsonEncode(p.toJson()), 'look': jsonEncode(const RoomLook().toJson()), 'rev': '0', ..._saved(s)});
        _queue = q;
        _photosUp = up;
        progress = p;
        look = const RoomLook();
        newBadges.clear();
      } else {
        await store.save(const [], settings: _saved(s));
      }
      _session = s;
      _user = s.user;
    });
    try {
      await sync();
    } on NoSignal {
      soon();
    }
    refresh();
  }

  static Map<String, String> _saved(Session s) => {'session': jsonEncode({'key': s.key, 'user': s.user, 'name': s.name}), 'user': s.user};

  /// Empties this phone. Only the language and the way to the server stay.
  Future<void> _forget() async {
    await store.clear({'lang': '$lang', 'google': googleClient ?? ''});
    _session = null;
    _user = '';
    _all = [];
    _queue = [];
    _photosUp = {};
    _asks.clear();
    _askedPremium = null;
    _rev = 0;
    progress = Progress();
    look = const RoomLook();
    placeSee = SeePlace.area;
    newBadges.clear();
  }

  /// Sends what is left, then leaves. Throws [NoSignal] when something could not be sent, and stays signed in.
  Future<void> signOut() async {
    await sync();
    await _talk(() async {
      if (unsent > 0) throw NoSignal();
      if (_session case final s?) await cloud!.post('sign-out', {}, key: s.key);
      await _alone(_forget);
    });
    refresh();
  }

  Future<void> deleteAccount() async {
    await _talk(() async {
      await cloud!.post('delete-account', {'sure': true}, key: _session!.key);
      await _alone(_forget);
    });
    refresh();
  }

  Future<void> rename(String name) async {
    final s = _session!;
    await cloud!.post('name', {'name': name}, key: s.key);
    final n = (key: s.key, user: s.user, name: name);
    await store.save(const [], settings: _saved(n));
    _session = n;
    refresh();
  }

  // ---------- sending and getting ----------
  /// Syncs in a moment. When that fails it tries again by itself, later and later.
  void soon([int ms = 800]) {
    if (!signedIn) return;
    _timer?.cancel();
    _timer = Timer(Duration(milliseconds: ms), () async {
      try {
        await sync();
        _wait = 15;
      } on NoSignal {
        _wait = min(300, _wait * 2);
        soon(_wait * 1000);
      } on Refused catch (e) {
        debugPrint('$e');
      }
    });
  }

  Future<void> sync() => _talk(() async {
    if (!signedIn) return;
    await _flush();
    await _sendPhotos();
  });

  Future<void> _flush() async {
    do {
      await _exchange([..._queue.take(50)]);
    } while (_queue.isNotEmpty);
  }

  /// Something only the server may do: buying, and the capsule machine. Needs signal.
  Future<Map<String, dynamic>> _ask(String kind, [Map<String, Object?> more = const {}]) => _talk(() async {
    if (_queue.isNotEmpty) await _flush();
    // when an answer gets lost, asking again gives that same answer instead of doing it twice
    final k = jsonEncode([kind, more]), a = _asks[k] ??= _act(kind, more), r = (await _exchange([a])).single;
    _asks.remove(k);
    _wait = 15;
    if (unsent > 0) soon(0); // there is signal: photos can go too
    if (_queue.isNotEmpty) await _flush();
    if (r['ok'] != true) throw Refused(r['error'] as String? ?? 'unknown');
    return r;
  });

  Future<List<Map<String, dynamic>>> _exchange(List<Map<String, Object?>> actions) async {
    final s = _session;
    if (s == null) throw const Refused('signed_out', 401);
    final Map<String, dynamic> r;
    try {
      r = await cloud!.post('sync', {'since': _rev, 'actions': actions}, key: s.key);
    } on Refused catch (e) {
      if (e.status == 401) {
        // signed out elsewhere: everything stays on this phone until the same person signs in again
        await store.setSetting('session', '');
        _session = null;
        refresh();
      }
      rethrow;
    }
    await _alone(() => _adopt(r, {for (final a in actions) a['id']}));
    return (r['results'] as List).cast<Map<String, dynamic>>();
  }

  /// Takes over how things stand on the server, unless something newer still has to be sent.
  Future<void> _adopt(Map<String, dynamic> r, Set<Object?> sent) async {
    final q = [
      for (final a in _queue)
        if (!sent.contains(a['id'])) a,
    ];
    if (q.isNotEmpty) {
      await store.save(const [], settings: {'queue': jsonEncode(q)});
      _queue = q;
      return;
    }
    final p = Progress.fromJson(r['progress'] as Map<String, dynamic>), l = r['look'] == null ? const RoomLook() : RoomLook.fromJson(r['look'] as Map<String, dynamic>);
    final see = SeePlace.values.asNameMap()[(r['settings'] as Map)['placeSee']] ?? placeSee, rows = (r['catches'] as List).cast<Map<String, dynamic>>();
    final here = [
      for (final c in rows)
        if (c['deleted'] != true) Catch.fromRow({...c, 'photo': '${c['id']}.jpg', for (final k in const ['from_camera', 'in_tank', 'hide_bait']) k: c[k] == true ? 1 : 0}),
    ];
    final gone = [
      for (final c in rows)
        if (c['deleted'] == true) ?byId(c['id'] as String),
    ];
    final s = _session, n = s == null ? null : (key: s.key, user: s.user, name: r['name'] as String);
    await store.save(here, gone: gone, settings: {'queue': '[]', 'rev': '${r['rev']}', 'progress': jsonEncode(p.toJson()), 'look': jsonEncode(l.toJson()), 'place_see': see.name, if (n != null) ..._saved(n)});
    _queue = q;
    _rev = r['rev'] as int;
    progress = p;
    look = l;
    placeSee = see;
    if (n != null) _session = n;
    _keep(here);
    _drop(gone);
    refresh();
  }

  Future<void> _sendPhotos() async {
    for (final id in [..._photosUp]) {
      final s = _session, c = byId(id), photo = c == null ? null : await store.photo(c.photo);
      if (s == null) return;
      if (photo != null) {
        try {
          await cloud!.putPhoto(id, photo, s.key);
        } on Refused catch (e) {
          if (e.status == 401) rethrow;
          debugPrint('photo $id: $e'); // it stays on this phone
        }
      }
      await _alone(() async {
        final up = {..._photosUp}..remove(id);
        await store.setSetting('photos_up', jsonEncode([...up]));
        _photosUp = up;
      });
      refresh();
    }
  }

  /// The photo of a catch: from this phone, or else from the server, and then kept here.
  Future<Uint8List?> photoOf(Catch c) async {
    final here = await store.photo(c.photo), s = _session;
    if (here != null || s == null) return here;
    try {
      final b = await cloud!.getPhoto(c.id, s.key);
      if (Store.hash(b) != c.photoHash) return null;
      if (_session?.user == s.user) await store.save(const [], photos: {c.photo: b});
      return b;
    } on NoSignal {
      return null;
    } on Refused {
      return null;
    }
  }
}
