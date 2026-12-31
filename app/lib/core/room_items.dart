/// How rare a prize or a medal is.
enum Level { common, rare, epic, legend }

/// One thing for the room, with the name and price of the approved design. The id '' means nothing there.
class RoomItem {
  const RoomItem(this.group, this.id, this.en, this.ms, {this.price = 0, this.premium = false, this.live = false, this.level});
  final String group, id, en, ms;

  /// In coins. 0 is free for everyone, unless it is a prize or comes with Premium.
  final int price;
  final bool premium;

  /// It moves. These are the big things to save coins for.
  final bool live;

  /// Set for prizes of the capsule machine: they cannot be bought.
  final Level? level;
  bool get prize => level != null;
  bool get free => price == 0 && !premium && !prize;
  String get key => '$group:$id';
  String name(int lang) => lang == 0 ? en : ms;
}

/// Kinds of items, in the order of the shop: [English, Bahasa Melayu].
const roomGroups = <String, List<String>>{
  'tank': ['Aquarium', 'Akuarium'],
  'stand': ['Table', 'Meja'],
  'light': ['Light', 'Lampu tangki'],
  'inside': ['In the tank', 'Dalam tangki'],
  'wall': ['Wall', 'Dinding'],
  'floor': ['Floor', 'Lantai'],
  'window': ['Window', 'Tingkap'],
  'picture': ['Picture', 'Gambar'],
  'lamp': ['Lamp', 'Lampu bilik'],
  'corner': ['Corner', 'Sudut'],
  'rug': ['Rug', 'Permaidani'],
};

const roomItems = <String, List<RoomItem>>{
  'tank': [
    RoomItem('tank', 'standard', 'Classic', 'Klasik'),
    RoomItem('tank', 'bowl', 'Fish bowl', 'Balang ikan', price: 250),
    RoomItem('tank', 'cube', 'Cube', 'Kiub', price: 350),
    RoomItem('tank', 'long', 'Long and low', 'Panjang rendah', price: 450),
    RoomItem('tank', 'bow', 'Curved front', 'Muka lengkung', price: 600),
    RoomItem('tank', 'arch', 'Brass arch', 'Gerbang', premium: true),
  ],
  'stand': [
    RoomItem('stand', 'table', 'Timber table', 'Meja kayu'),
    RoomItem('stand', 'rack', 'Steel rack', 'Rak besi', price: 120),
    RoomItem('stand', 'drums', 'Oil drums', 'Tong dram', price: 220),
    RoomItem('stand', 'cabinet', 'Teak cabinet', 'Kabinet jati', price: 350),
    RoomItem('stand', 'marble', 'Marble table', 'Meja marmar', price: 450),
    RoomItem('stand', 'perahu', 'Perahu', 'Perahu', price: 700),
  ],
  'light': [
    RoomItem('light', 'soft', 'Soft white', 'Putih lembut'),
    RoomItem('light', 'blue', 'Bright blue', 'Biru terang', price: 120),
    RoomItem('light', 'sunset', 'Sunset', 'Senja', price: 150),
    RoomItem('light', 'moon', 'Moonlight', 'Cahaya bulan', price: 150),
    RoomItem('light', 'pink', 'Plant pink', 'Merah jambu', price: 180),
    RoomItem('light', 'aurora', 'Two colours', 'Dua warna', premium: true),
  ],
  'inside': [
    RoomItem('inside', 'weed', 'Seaweed', 'Rumpai'),
    RoomItem('inside', 'rock', 'River rocks', 'Batu sungai'),
    RoomItem('inside', 'pinkcoral', 'Pink coral', 'Karang merah', price: 100),
    RoomItem('inside', 'orangecoral', 'Orange coral', 'Karang oren', price: 100),
    RoomItem('inside', 'sampan', 'Sampan', 'Sampan', price: 300),
    RoomItem('inside', 'house', 'Kampung house', 'Rumah kampung', price: 600),
    RoomItem('inside', 'marbles', 'Marbles', 'Guli', level: Level.common),
    RoomItem('inside', 'conch', 'Conch shell', 'Siput laut', level: Level.common),
    RoomItem('inside', 'tempayan', 'Clay jar', 'Tempayan', level: Level.common),
    RoomItem('inside', 'anchor', 'Old anchor', 'Sauh lama', level: Level.rare),
    RoomItem('inside', 'congkak', 'Congkak', 'Congkak', level: Level.rare),
    RoomItem('inside', 'phonebox', 'Phone box', 'Pondok telefon', level: Level.epic),
    RoomItem('inside', 'lighthouse', 'Lighthouse', 'Rumah api', level: Level.legend),
  ],
  'wall': [
    RoomItem('wall', 'paint', 'Blue paint', 'Cat biru'),
    RoomItem('wall', 'brick', 'Red brick', 'Bata merah', price: 400),
    RoomItem('wall', 'plank', 'Kampung planks', 'Papan kampung', price: 450),
    RoomItem('wall', 'bamboo', 'Woven bamboo', 'Anyaman buluh', price: 500),
    RoomItem('wall', 'kopitiam', 'Kopitiam tiles', 'Jubin kopitiam', price: 600),
    RoomItem('wall', 'batik', 'Batik', 'Batik', price: 700),
    RoomItem('wall', 'waterfall', 'Waterfall', 'Air terjun', price: 3000, live: true),
    RoomItem('wall', 'kelong', 'Kelong at dusk', 'Kelong senja', premium: true),
    RoomItem('wall', 'fireflies', 'Firefly river', 'Sungai kelip-kelip', level: Level.legend),
  ],
  'floor': [
    RoomItem('floor', 'cement', 'Cement', 'Simen'),
    RoomItem('floor', 'board', 'Wood boards', 'Papan kayu', price: 400),
    RoomItem('floor', 'terrazzo', 'Terrazzo', 'Terazo', price: 450),
    RoomItem('floor', 'deck', 'Jetty deck', 'Lantai jeti', price: 450),
    RoomItem('floor', 'peranakan', 'Peranakan tiles', 'Jubin Peranakan', price: 600),
  ],
  'window': [
    RoomItem('window', '', 'Nothing', 'Kosong'),
    RoomItem('window', 'night', 'Night sky', 'Langit malam'),
    RoomItem('window', 'sea', 'Kelong view', 'Kelong', price: 150),
    RoomItem('window', 'sawah', 'Paddy field', 'Sawah padi', price: 150),
    RoomItem('window', 'city', 'City lights', 'Lampu kota', price: 200),
    RoomItem('window', 'boats', 'Fishing boats', 'Bot nelayan', price: 1200, live: true),
    RoomItem('window', 'train', 'City train', 'Tren kota', price: 1500, live: true),
    RoomItem('window', 'fireworks', 'Fireworks', 'Bunga api', price: 2000, live: true),
    RoomItem('window', 'rain', 'Rainy evening', 'Petang hujan', level: Level.epic),
  ],
  'picture': [
    RoomItem('picture', '', 'Nothing', 'Kosong'),
    RoomItem('picture', 'calendar', 'Calendar', 'Kalendar'),
    RoomItem('picture', 'clock', 'Wall clock', 'Jam dinding', price: 80),
    RoomItem('picture', 'photo', 'Your catch', 'Foto ikan anda', price: 100),
    RoomItem('picture', 'wau', 'Wau bulan', 'Wau bulan', price: 150),
    RoomItem('picture', 'floats', 'Float board', 'Papan pelampung', level: Level.rare),
  ],
  'lamp': [
    RoomItem('lamp', '', 'Nothing', 'Kosong'),
    RoomItem('lamp', 'floorlamp', 'Floor lamp', 'Lampu berdiri', price: 100),
    RoomItem('lamp', 'pelita', 'Bamboo torches', 'Pelita buluh', price: 120),
    RoomItem('lamp', 'rattan', 'Rattan lamp', 'Lampu rotan', price: 150),
    RoomItem('lamp', 'lantern', 'Lanterns', 'Tanglung', level: Level.rare),
    RoomItem('lamp', 'traffic', 'Traffic light', 'Lampu isyarat', level: Level.epic),
  ],
  'corner': [
    RoomItem('corner', '', 'Nothing', 'Kosong'),
    RoomItem('corner', 'snake', 'Snake plant', 'Lidah jin', price: 60),
    RoomItem('corner', 'cooler', 'Ice box', 'Kotak ais', price: 80),
    RoomItem('corner', 'monstera', 'Monstera', 'Monstera', price: 100),
    RoomItem('corner', 'rods', 'Fishing rods', 'Joran', price: 150),
    RoomItem('corner', 'gacha', 'Gachapon', 'Gachapon'),
    RoomItem('corner', 'stool', 'Plastic stool', 'Bangku plastik', level: Level.common),
    RoomItem('corner', 'fan', 'Standing fan', 'Kipas berdiri', level: Level.rare),
    RoomItem('corner', 'arcade', 'Arcade machine', 'Mesin arked', level: Level.epic),
  ],
  'rug': [
    RoomItem('rug', '', 'Nothing', 'Kosong'),
    RoomItem('rug', 'round', 'Round rug', 'Bulat', price: 80),
    RoomItem('rug', 'mengkuang', 'Mengkuang mat', 'Tikar', price: 100),
    RoomItem('rug', 'batikrug', 'Batik rug', 'Batik', price: 150),
    RoomItem('rug', 'dam', 'Dam haji mat', 'Tikar dam haji', level: Level.common),
  ],
};

RoomItem roomItem(String group, String id) => roomItems[group]!.firstWhere((i) => i.id == id);
final prizes = [
  for (final l in roomItems.values)
    for (final i in l)
      if (i.prize) i,
];
RoomItem? prizeById(String id) => prizes.where((p) => p.id == id).firstOrNull;
