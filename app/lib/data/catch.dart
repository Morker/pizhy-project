/// Result of the photo check. Until the check exists, every catch stays on [waiting].
enum PhotoCheck { waiting, matched, kept, unnamed }

/// Who will be able to see the place once other people can visit.
enum SeePlace { nobody, state, area, exact }

class Catch {
  const Catch({
    required this.id,
    required this.fish,
    required this.cm,
    required this.photo,
    required this.fromCamera,
    required this.caughtAt,
    required this.addedAt,
    this.inTank = false,
    this.tankPlace = 0,
    this.kg,
    this.bait = '',
    this.hideBait = false,
    this.method = '',
    this.place = '',
    this.see = SeePlace.area,
    this.fate = '',
    this.notes = '',
    this.check = PhotoCheck.waiting,
    this.photoHash = '',
  });

  final String id, fish, photo;
  final int cm;
  final bool fromCamera;
  final DateTime caughtAt, addedAt;
  final bool inTank;

  /// Newest place is highest; the room shows the newest first.
  final int tankPlace;
  final double? kg;

  /// A listed word (prawn, lure...) or what the user typed.
  final String bait, method;
  final bool hideBait;
  final String place;
  final SeePlace see;

  /// '', 'kept' or 'released'.
  final String fate;
  final String notes;
  final PhotoCheck check;
  final String photoHash;

  bool get verified => check == PhotoCheck.matched && fromCamera;

  Catch copyWith({String? fish, int? cm, DateTime? caughtAt, bool? inTank, int? tankPlace, double? Function()? kg, String? bait, bool? hideBait, String? method, String? place, SeePlace? see, String? fate, String? notes, PhotoCheck? check}) => Catch(
    id: id,
    photo: photo,
    photoHash: photoHash,
    fromCamera: fromCamera,
    addedAt: addedAt,
    fish: fish ?? this.fish,
    cm: cm ?? this.cm,
    caughtAt: caughtAt ?? this.caughtAt,
    inTank: inTank ?? this.inTank,
    tankPlace: tankPlace ?? this.tankPlace,
    kg: kg == null ? this.kg : kg(),
    bait: bait ?? this.bait,
    hideBait: hideBait ?? this.hideBait,
    method: method ?? this.method,
    place: place ?? this.place,
    see: see ?? this.see,
    fate: fate ?? this.fate,
    notes: notes ?? this.notes,
    check: check ?? this.check,
  );

  Map<String, Object?> toRow() => {
    'id': id,
    'fish': fish,
    'cm': cm,
    'photo': photo,
    'photo_hash': photoHash,
    'from_camera': fromCamera ? 1 : 0,
    'caught_at': caughtAt.millisecondsSinceEpoch,
    'added_at': addedAt.millisecondsSinceEpoch,
    'in_tank': inTank ? 1 : 0,
    'tank_place': tankPlace,
    'kg': kg,
    'bait': bait,
    'hide_bait': hideBait ? 1 : 0,
    'method': method,
    'place': place,
    'see': see.name,
    'fate': fate,
    'notes': notes,
    'photo_check': check.name,
  };

  static Catch fromRow(Map<String, Object?> r) => Catch(
    id: r['id'] as String,
    fish: r['fish'] as String,
    cm: r['cm'] as int,
    photo: r['photo'] as String,
    photoHash: r['photo_hash'] as String,
    fromCamera: r['from_camera'] == 1,
    caughtAt: DateTime.fromMillisecondsSinceEpoch(r['caught_at'] as int),
    addedAt: DateTime.fromMillisecondsSinceEpoch(r['added_at'] as int),
    inTank: r['in_tank'] == 1,
    tankPlace: r['tank_place'] as int,
    kg: (r['kg'] as num?)?.toDouble(),
    bait: r['bait'] as String,
    hideBait: r['hide_bait'] == 1,
    method: r['method'] as String,
    place: r['place'] as String,
    see: SeePlace.values.asNameMap()[r['see']] ?? SeePlace.nobody,
    fate: r['fate'] as String,
    notes: r['notes'] as String,
    check: PhotoCheck.values.asNameMap()[r['photo_check']] ?? PhotoCheck.waiting,
  );
}
