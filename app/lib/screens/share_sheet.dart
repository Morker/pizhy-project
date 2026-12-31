import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flame/game.dart';
import 'package:material_ui/material_ui.dart';

import '../art/art.dart';
import '../art/tank_games.dart';
import '../core/bits.dart';
import '../core/look.dart';
import '../data/app_state.dart';
import '../data/device.dart' as device;

/// The room in a frame with the Pizhy name under it, as a PNG. The tank is always clean and the fish in full colour,
/// and it never says where a fish was caught.
Future<Uint8List> roomPicture(AppState app, {required bool story}) async {
  const w = 1080.0, edge = 20.0, foot = 250.0;
  final h = story ? 1920.0 : 1350.0, top = story ? 10.0 : 96.0, view = h - edge - foot;
  final game = RoomGame()
    ..pixelRatio = 1
    ..onGameResize(Vector2(1040, Art.sceneH * 2))
    ..setFish([for (final c in app.tank) (c.id, c.fish, c.cm)], app.look.tank)
    ..still = true
    ..pictures = await Art.I.room(app.look);
  final r = ui.PictureRecorder(), c = Canvas(r);
  c
    ..drawColor(C.bar, BlendMode.src)
    ..save()
    ..clipRRect(RRect.fromRectAndRadius(Rect.fromLTWH(edge, edge, w - 2 * edge, view), const Radius.circular(36)))
    ..translate(edge, edge - top * 2);
  game.render(c);
  c.restore();
  void text(String s, double x, double y, TextStyle style, {bool right = false, double max = 560}) {
    final p = TextPainter(text: TextSpan(text: s, style: style), textDirection: TextDirection.ltr, maxLines: 1)..layout();
    final k = p.width > max ? max / p.width : 1.0;
    c
      ..save()
      ..translate(right ? x - p.width * k : x, y - p.computeDistanceToActualBaseline(TextBaseline.alphabetic) * k)
      ..scale(k);
    p.paint(c, Offset.zero);
    c.restore();
    p.dispose();
  }

  final y = h - foot, n = app.all.length;
  text('Pizhy', 56, y + 126, type(118, weight: 800, color: Colors.white, height: 1));
  text(app.t('tagline'), 58, y + 190, type(36, weight: 500, color: C.muted, height: 1), max: 960);
  text(app.t(app.test ? 'testRoom' : 'sRoomMine'), w - 58, y + 88, type(42, weight: 700, color: Colors.white, height: 1), right: true);
  if (n > 0 && !app.test) text(app.t('sFish', {'n': n}), w - 58, y + 134, type(34, weight: 500, color: C.deep, height: 1), right: true);
  final pic = r.endRecording(), im = await pic.toImage(w.toInt(), h.toInt()), data = await im.toByteData(format: ui.ImageByteFormat.png);
  pic.dispose();
  im.dispose();
  return data!.buffer.asUint8List();
}

Future<void> openShare(BuildContext context) => openPanel(context, (_) => [const _Share()]);

class _Share extends StatefulWidget {
  const _Share();
  @override
  State<_Share> createState() => _ShareState();
}

class _ShareState extends State<_Share> {
  bool _story = false, _started = false;
  final _made = <bool, Uint8List>{};

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_started) return;
    _started = true;
    _make();
  }

  Future<void> _make() async {
    final s = _story, app = App.read(context);
    if (_made[s] != null) return;
    try {
      final b = await roomPicture(app, story: s);
      if (mounted) setState(() => _made[s] = b);
    } catch (_) {
      if (mounted) say(context, app.t('sBad'), good: false);
    }
  }

  String get _name => 'pizhy-${_story ? 'story' : 'post'}.png';

  void _save(String word) {
    final app = App.read(context);
    device.savePicture(_made[_story]!, _name);
    say(context, app.t(word));
    Navigator.pop(context);
  }

  Future<void> _share() async {
    final app = App.read(context), r = await device.sharePicture(_made[_story]!, _name, app.t(app.tank.isEmpty ? 'sTextNew' : 'sText'));
    if (!mounted) return;
    if (r == device.Shared.noMenu) _save('sNoMenu');
    if (r == device.Shared.done) Navigator.pop(context);
  }

  @override
  Widget build(BuildContext context) {
    final app = App.of(context), b = _made[_story], h = isWide(context) ? 200.0 : (MediaQuery.sizeOf(context).height * .4).clamp(180.0, 380.0);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(app.t('shareT'), style: title()),
        const SizedBox(height: 14),
        SizedBox(
          height: h,
          child: Center(
            child: AspectRatio(
              aspectRatio: _story ? 1080 / 1920 : 1080 / 1350,
              child: ClipRRect(
                borderRadius: BorderRadius.circular(14),
                child: b == null ? const ColoredBox(color: C.track) : Image.memory(b, fit: BoxFit.cover, gaplessPlayback: true, filterQuality: FilterQuality.medium, semanticLabel: app.t('sAlt')),
              ),
            ),
          ),
        ),
        const SizedBox(height: 16),
        Seg({false: app.t('sPost'), true: app.t('sStory')}, _story, (v) {
          setState(() => _story = v);
          _make();
        }),
        const SizedBox(height: 16),
        Btn(app.t('share'), icon: 'share', onTap: b == null ? null : _share),
        const SizedBox(height: 10),
        Row(
          children: [
            Expanded(child: Btn(app.t('sSave'), kind: Kind.soft, onTap: b == null ? null : () => _save('sSaved'))),
            const SizedBox(width: 10),
            Expanded(child: Btn(app.t('close'), kind: Kind.text, onTap: () => Navigator.pop(context))),
          ],
        ),
      ],
    );
  }
}
