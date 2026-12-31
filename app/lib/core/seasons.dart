/// A time of the year with its own Premium items. Whoever has Premium in that time gets them, for good.
class Season {
  const Season(this.id, this.en, this.ms, this.times);
  final String id, en, ms;

  /// First and last day of each year's season, in Malaysia.
  final List<(String, String)> times;
  String name(int lang) => lang == 0 ? en : ms;

  /// The season of now, or else the next one. Null after the last known year.
  (int, int)? at(int today) {
    for (final (a, b) in times) {
      if (seasonDay(b) >= today) return (seasonDay(a), seasonDay(b));
    }
    return null;
  }

  bool on(int today) => switch (at(today)) {
    (final from, _) => from <= today,
    null => false,
  };
}

/// Number of a day, counted the same way as dayOf in progress.dart.
int seasonDay(String d) => DateTime.parse('${d}T00:00:00Z').millisecondsSinceEpoch ~/ 86400000;

/// Festivals move every year, so new years must be added here. Chinese New Year starts 3 weeks before and ends on
/// the 15th day; Hari Raya starts 3 weeks before and lasts all of Syawal; Deepavali has 3 weeks before and 1 after.
const seasons = [
  Season('monsoon', 'Monsoon', 'Musim tengkujuh', [('2026-11-15', '2027-01-15'), ('2027-11-15', '2028-01-15'), ('2028-11-15', '2029-01-15')]),
  Season('cny', 'Chinese New Year', 'Tahun Baru Cina', [('2027-01-16', '2027-02-20'), ('2028-01-05', '2028-02-09'), ('2029-01-23', '2029-02-27')]),
  Season('raya', 'Hari Raya', 'Hari Raya', [('2027-02-17', '2027-04-09'), ('2028-02-05', '2028-03-27'), ('2029-01-24', '2029-03-16')]),
  Season('merdeka', 'Merdeka', 'Merdeka', [('2027-08-16', '2027-09-16'), ('2028-08-16', '2028-09-16'), ('2029-08-16', '2029-09-16')]),
  Season('deepavali', 'Deepavali', 'Deepavali', [('2027-10-07', '2027-11-04'), ('2028-09-26', '2028-10-24'), ('2029-10-15', '2029-11-12')]),
];
Season seasonById(String id) => seasons.firstWhere((s) => s.id == id);

/// The one that is on, or else the next to come.
Season seasonNow(int today) => ([...seasons.where((s) => s.at(today) != null)]..sort((a, b) => a.at(today)!.$1 - b.at(today)!.$1)).firstOrNull ?? seasons.first;
