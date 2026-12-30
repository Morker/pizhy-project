import 'dart:typed_data';

/// The date and time a photo was taken, from its EXIF data. Null when the photo does not say.
DateTime? photoDate(Uint8List b) {
  if (b.length < 4 || b[0] != 0xFF || b[1] != 0xD8) return null;
  var i = 2;
  while (i + 4 < b.length && b[i] == 0xFF) {
    final kind = b[i + 1], size = b[i + 2] << 8 | b[i + 3];
    if (kind == 0xDA || size < 2) return null;
    if (kind == 0xE1 && i + 10 < b.length && String.fromCharCodes(b, i + 4, i + 8) == 'Exif') {
      final end = (i + 2 + size).clamp(0, b.length);
      try {
        return _tiff(Uint8List.sublistView(b, i + 10, end));
      } on RangeError {
        return null;
      }
    }
    i += 2 + size;
  }
  return null;
}

DateTime? _tiff(Uint8List b) {
  final d = ByteData.sublistView(b), e = b[0] == 0x49 ? Endian.little : Endian.big;
  final first = d.getUint32(4, e);
  int? find(int dir, int tag) {
    for (var i = 0, n = d.getUint16(dir, e); i < n; i++) {
      final at = dir + 2 + i * 12;
      if (d.getUint16(at, e) == tag) return d.getUint32(at + 8, e);
    }
    return null;
  }

  final exif = find(first, 0x8769), at = (exif == null ? null : find(exif, 0x9003)) ?? find(first, 0x0132);
  if (at == null) return null;
  final m = RegExp(r'^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)').firstMatch(String.fromCharCodes(b, at, at + 19));
  if (m == null) return null;
  final v = [for (var i = 1; i < 7; i++) int.parse(m[i]!)];
  final t = DateTime(v[0], v[1], v[2], v[3], v[4], v[5]);
  return v[0] < 1990 || t.month != v[1] || t.day != v[2] ? null : t;
}
