import 'dart:async';
import 'dart:convert';
import 'dart:typed_data';

import 'package:http/http.dart' as http;

/// The server could not be reached, or is too busy. Nothing is lost: try again later.
class NoSignal implements Exception {}

/// The server said no. [code] says why, such as name_taken.
class Refused implements Exception {
  const Refused(this.code, [this.status = 200]);
  final String code;
  final int status;
  @override
  String toString() => 'Refused: $code';
}

/// Talks to the Pizhy server (server/src/api.js). It does not know or care which database is behind it.
class Cloud {
  Cloud(this.base, [http.Client? client]) : _http = client ?? http.Client();

  /// The address that has /api under it.
  final Uri base;
  final http.Client _http;

  Future<http.Response> _send(String method, String what, {Object? body, String? key, int seconds = 25}) async {
    try {
      final q = http.Request(method, base.resolve('/api/$what'));
      if (key != null) q.headers['authorization'] = 'Bearer $key';
      if (body is Uint8List) {
        q.headers['content-type'] = 'image/jpeg';
        q.bodyBytes = body;
      } else if (body != null) {
        q.headers['content-type'] = 'application/json';
        q.body = jsonEncode(body);
      }
      final r = await http.Response.fromStream(await _http.send(q)).timeout(Duration(seconds: seconds));
      if (r.statusCode >= 500 || r.statusCode == 429) throw NoSignal();
      return r;
    } on http.ClientException {
      throw NoSignal();
    } on TimeoutException {
      throw NoSignal();
    }
  }

  Map<String, dynamic> _read(http.Response r) {
    Object? v;
    try {
      v = jsonDecode(utf8.decode(r.bodyBytes));
    } on FormatException {
      throw NoSignal(); // not our server, such as a Wi-Fi sign-in page
    }
    if (v is! Map<String, dynamic>) throw NoSignal();
    if (r.statusCode != 200) throw Refused(v['error'] as String? ?? 'unknown', r.statusCode);
    return v;
  }

  Future<Map<String, dynamic>> post(String what, Map<String, Object?> body, {String? key}) async => _read(await _send('POST', what, body: body, key: key));

  /// The number Google knows Pizhy by. Null: there is no server at this address.
  Future<String?> googleClient() async {
    try {
      return _read(await _send('GET', 'config', seconds: 4))['google'] as String?;
    } on NoSignal {
      return null;
    } on Refused {
      return null;
    }
  }

  Future<void> putPhoto(String id, Uint8List photo, String key) async => _read(await _send('PUT', 'photos/$id', body: photo, key: key, seconds: 90));
  Future<Uint8List> getPhoto(String id, String key) async {
    final r = await _send('GET', 'photos/$id', key: key, seconds: 60);
    if (r.statusCode != 200 || r.headers['content-type'] != 'image/jpeg') _read(r);
    return r.bodyBytes;
  }
}
