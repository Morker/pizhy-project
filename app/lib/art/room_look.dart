/// Which item stands in each place of the room. '' means nothing there.
class RoomLook {
  const RoomLook({this.wall = 'paint', this.floor = 'cement', this.stand = 'table', this.tank = 'standard', this.light = 'soft', this.window = '', this.picture = '', this.lamp = '', this.corner = '', this.rug = '', this.inside = const [], this.spots = const {}, this.lampOn = true});
  final String wall, floor, stand, tank, light, window, picture, lamp, corner, rug;
  final List<String> inside;

  /// Moved decorations: id -> list of [place along the tank 0-900, depth 352-394, flipped 0 or 1].
  final Map<String, List<List<num>>> spots;
  final bool lampOn;

  Map<String, dynamic> toJson() => {'wall': wall, 'floor': floor, 'stand': stand, 'tank': tank, 'light': light, 'window': window, 'picture': picture, 'lamp': lamp, 'corner': corner, 'rug': rug, 'inside': inside, 'spots': spots, 'lampOn': lampOn};

  /// The same room with another item in one place. In the tank it is put in, or taken out when it is there.
  RoomLook withItem(String group, String id) => RoomLook.fromJson({
    ...toJson(),
    group: group == 'inside' ? (inside.contains(id) ? [...inside.where((x) => x != id)] : [...inside, id]) : id,
  });
  bool has(String group, String id) => group == 'inside' ? inside.contains(id) : toJson()[group] == id;
  RoomLook withSpots(Map<String, List<List<num>>> spots) => RoomLook.fromJson({...toJson(), 'spots': spots});
  RoomLook withLamp(bool on) => RoomLook.fromJson({...toJson(), 'lampOn': on});

  factory RoomLook.fromJson(Map<String, dynamic> j) {
    const d = RoomLook();
    String s(String k, String v) => j[k] as String? ?? v;
    return RoomLook(
      wall: s('wall', d.wall),
      floor: s('floor', d.floor),
      stand: s('stand', d.stand),
      tank: s('tank', d.tank),
      light: s('light', d.light),
      window: s('window', ''),
      picture: s('picture', ''),
      lamp: s('lamp', ''),
      corner: s('corner', ''),
      rug: s('rug', ''),
      inside: [...?(j['inside'] as List?)?.cast<String>()],
      spots: {
        for (final e in (j['spots'] as Map<String, dynamic>? ?? {}).entries)
          e.key: [
            for (final p in e.value as List) [...(p as List).cast<num>()],
          ],
      },
      lampOn: j['lampOn'] as bool? ?? true,
    );
  }
}
