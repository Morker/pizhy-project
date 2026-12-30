/// The fish list. Names come from docs/product-plan.md and still need checking against a source.
/// Ids are saved with every catch: never change or reuse one.
class Fish {
  const Fish(this.id, this.ms, this.en, this.water, [this.art, this.also = '']);
  final String id, ms, en;

  /// f = freshwater, b = brackish, s = sea. Some live in two.
  final String water;
  final FishArt? art;

  /// Other names people may search for.
  final String also;
  bool get drawn => art != null;
  bool get sea => water.contains('s');
}

/// An approved drawing. [cm] is the real length it stands for (2 px = 1 cm).
class FishArt {
  const FishArt(this.file, this.w, this.h, this.cm, [this.swim]);
  final String file;
  final double w, h, cm;

  /// Body and fin layers for swimming. Null: the fish only drifts (toman, until its layers are made).
  final String? swim;
}

const siakapArt = FishArt('fish_siakap', 142, 55, 70, 'swim_siakap');
const merahArt = FishArt('fish_siakapmerah', 122, 63, 60, 'swim_merah');
const peacockArt = FishArt('fish_peacock', 122, 46, 60, 'swim_peacock');
const tomanArt = FishArt('fish_toman', 142, 43, 70);

/// Used for every fish that is not drawn yet, and for an unknown fish.
const plainArt = FishArt('', 120, 44, 60);

const unknownId = 'unknown';

const fishList = <Fish>[
  Fish('siakap', 'Siakap', 'Barramundi', 'b', siakapArt),
  Fish('siakap_merah', 'Siakap merah', 'Mangrove jack', 'b', merahArt),
  Fish('peacock_bass', 'Peacock bass', 'Peacock bass', 'f', peacockArt),
  Fish('toman', 'Toman', 'Giant snakehead', 'f', tomanArt),
  Fish('alu_alu', 'Alu-alu', 'Barracuda', 's'),
  Fish('arapaima', 'Arapaima', 'Arapaima', 'f'),
  Fish('aya', 'Aya', 'Longtail tuna', 's'),
  Fish('baung', 'Baung', 'Bagrid catfish', 'f'),
  Fish('bawal_air_tawar', 'Bawal air tawar', 'Pacu', 'f'),
  Fish('bawal', 'Bawal putih / hitam', 'Silver / black pomfret', 's'),
  Fish('belida', 'Belida', 'Clown knifefish', 'f'),
  Fish('bulan_bulan', 'Bulan-bulan', 'Tarpon', 'b'),
  Fish('cupak', 'Cupak / GT', 'Giant trevally', 's'),
  Fish('duri', 'Duri / belukang', 'Sea catfish', 'b'),
  Fish('gelama', 'Gelama', 'Croaker', 'b'),
  Fish('haruan', 'Haruan', 'Striped snakehead', 'f'),
  Fish('ikan_merah', 'Ikan merah', 'Red snapper', 's'),
  Fish('jelawat', 'Jelawat', 'Sultan fish', 'f'),
  Fish('jenahak', 'Jenahak', 'Golden snapper', 'b'),
  Fish('kalui', 'Kalui', 'Giant gourami', 'f'),
  Fish('kelah', 'Kelah', 'Malaysian mahseer', 'f'),
  Fish('keli', 'Keli', 'Walking catfish', 'f'),
  Fish('kembung', 'Kembung', 'Indian mackerel', 's'),
  Fish('kerapu', 'Kerapu', 'Grouper', 'bs'),
  Fish('kerisi', 'Kerisi', 'Threadfin bream', 's'),
  Fish('ketambak', 'Ketambak', 'Emperor', 's'),
  Fish('kitang', 'Kitang', 'Spotted scat', 'b'),
  Fish('kurau', 'Kurau', 'Fourfinger threadfin', 's'),
  Fish('lampam_jawa', 'Lampam jawa', 'Silver barb', 'f'),
  Fish('lampam_sungai', 'Lampam sungai', 'Tinfoil barb', 'f'),
  Fish('layaran', 'Layaran', 'Sailfish', 's'),
  Fish('pari', 'Pari', 'Stingray', 's'),
  Fish('patin', 'Patin', 'Pangasius catfish', 'f'),
  Fish('puyu', 'Puyu', 'Climbing perch', 'f'),
  Fish('red_tail_catfish', 'Red-tail catfish', 'Red-tail catfish', 'f'),
  Fish('sebarau', 'Sebarau', 'Hampala barb', 'f'),
  Fish('selar', 'Selar', 'Scad', 's'),
  Fish('sembilang', 'Sembilang', 'Eel-tailed catfish', 'b'),
  Fish('senangin', 'Senangin', 'Threadfin', 'b'),
  Fish('talang', 'Talang', 'Queenfish', 's'),
  Fish('tenggiri', 'Tenggiri', 'Spanish mackerel', 's'),
  Fish('tengas', 'Tengas', 'Tengas mahseer', 'f'),
  Fish('tilapia', 'Tilapia', 'Tilapia', 'f'),
  Fish('tongkol', 'Tongkol', 'Kawakawa', 's'),
  Fish('yu', 'Yu', 'Shark', 's', null, 'jerung'),
];

final _byId = {for (final f in fishList) f.id: f};
Fish? fishById(String id) => _byId[id];
FishArt artOf(String id) => _byId[id]?.art ?? plainArt;

/// Fish the user should be asked to let go. The full protected list is still open in the plan.
const releaseFirst = {'kelah'};

List<Fish> searchFish(String text, [String water = '']) {
  final q = text.trim().toLowerCase();
  return [
    for (final f in fishList)
      if ((water.isEmpty || f.water.contains(water)) && (q.isEmpty || '${f.ms} ${f.en} ${f.also}'.toLowerCase().contains(q))) f,
  ];
}

/// Tank scale: 2 px per cm, never under 32 px or over 600 px.
double tankWidth(int cm) => (cm * 2).clamp(32, 600).toDouble();
