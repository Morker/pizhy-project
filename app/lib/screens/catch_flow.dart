import 'dart:async';
import 'dart:math';

import 'package:camera/camera.dart';
import 'package:flame/game.dart' hide Matrix4;
import 'package:flutter/services.dart';
import 'package:image_picker/image_picker.dart';
import 'package:material_ui/material_ui.dart';

import '../art/swim.dart';
import '../core/fish.dart';
import '../core/look.dart';
import '../data/app_state.dart';
import '../data/catch.dart';
import '../data/device.dart' as device;
import '../data/photo_date.dart';
import 'catch_card.dart';
import 'edit_screen.dart';
import 'pick_fish.dart';
import 'swap_tank.dart';

/// Photo, fish, length, done. Gives the tab to show after: 0 room, 1 collection, null when nothing was added.
Future<int?> openCatchFlow(BuildContext context) => Navigator.push(context, MaterialPageRoute<int>(fullscreenDialog: true, builder: (_) => const CatchFlow()));

enum _Step { photo, fish, length, full, done }

class CatchFlow extends StatefulWidget {
  const CatchFlow({super.key, this.photo});

  /// Starts with this photo already taken (used by the tests).
  final Uint8List? photo;
  @override
  State<CatchFlow> createState() => _FlowState();
}

class _FlowState extends State<CatchFlow> {
  late NewCatch? _new = widget.photo == null ? null : NewCatch(photo: widget.photo!, fromCamera: true, caughtAt: DateTime.now());
  late _Step _step = _new == null ? _Step.photo : _Step.fish;
  Catch? _added;
  bool _busy = false;

  Future<void> _photo(XFile f, bool camera) async {
    final app = App.read(context);
    setState(() => _busy = true);
    try {
      final raw = await f.readAsBytes(), small = await device.shrinkPhoto(raw), now = DateTime.now(), taken = camera ? null : photoDate(raw);
      if (!mounted) return;
      setState(() {
        _new = NewCatch(photo: small, fromCamera: camera, caughtAt: taken != null && taken.isBefore(now) ? taken : now);
        _step = _Step.fish;
      });
    } catch (_) {
      if (mounted) say(context, app.t('c.photoBad'), good: false);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _add({Catch? moveOut, bool toCollection = false}) async {
    final app = App.read(context);
    if (_busy) return;
    if (app.tankFull && moveOut == null && !toCollection) {
      setState(() => _step = _Step.full);
      return;
    }
    setState(() => _busy = true);
    try {
      final c = await app.add(_new!, moveOut: moveOut, toCollection: toCollection);
      unawaited(device.askToKeepData());
      if (mounted) {
        setState(() {
          _added = c;
          _step = _Step.done;
        });
      }
    } catch (_) {
      if (mounted) say(context, app.t('saveBad'), good: false);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  void _back() => switch (_step) {
    _Step.photo => Navigator.pop(context),
    _Step.fish => setState(() => _step = _Step.photo),
    _Step.length => setState(() => _step = _Step.fish),
    _Step.full => setState(() => _step = _Step.length),
    _Step.done => Navigator.pop(context, _added!.inTank ? 0 : 1),
  };

  @override
  Widget build(BuildContext context) => PopScope(
    canPop: _step == _Step.photo,
    onPopInvokedWithResult: (done, _) {
      if (!done && !_busy) _back();
    },
    child: Scaffold(
      body: switch (_step) {
        _Step.photo => TakePhoto(onClose: _back, onPhoto: _photo, busy: _busy),
        _Step.fish => PickFish(
          photo: PhotoView(_new!.photo),
          onBack: _back,
          onPick: (f) => setState(() {
            _new!.fish = f;
            _step = _Step.length;
          }),
        ),
        _Step.length => Measure(_new!, onBack: _back, onAdd: _busy ? null : _add),
        _Step.full => SwapTank(
          fish: _new!.fish,
          busy: _busy,
          onBack: _back,
          onSwap: (c) => _add(moveOut: c),
          onCollection: () => _add(toCollection: true),
        ),
        _Step.done => Added(_added!, onDone: _back),
      },
    ),
  );
}

// ---------- camera ----------
class TakePhoto extends StatefulWidget {
  const TakePhoto({super.key, required this.onClose, required this.onPhoto, required this.busy});
  final VoidCallback onClose;
  final void Function(XFile, bool camera) onPhoto;
  final bool busy;
  @override
  State<TakePhoto> createState() => _TakeState();
}

class _TakeState extends State<TakePhoto> with WidgetsBindingObserver {
  CameraController? _cam;
  String? _problem;
  bool _flash = false, _canFlash = true, _shooting = false, _choosing = false;
  int _try = 0;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _start();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _try++;
    _cam?.dispose();
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState s) {
    if (s == AppLifecycleState.hidden || s == AppLifecycleState.paused) {
      _try++;
      final c = _cam;
      setState(() => _cam = null);
      c?.dispose();
    } else if (s == AppLifecycleState.resumed && _cam == null && _problem == null) {
      _start();
    }
  }

  Future<void> _start() async {
    final turn = ++_try;
    setState(() => _problem = null);
    CameraController? c;
    try {
      final all = await availableCameras();
      if (all.isEmpty) throw CameraException('none', null);
      c = CameraController(all.where((x) => x.lensDirection == CameraLensDirection.back).firstOrNull ?? all.first, ResolutionPreset.veryHigh, enableAudio: false);
      await c.initialize();
      if (!mounted || turn != _try) {
        await c.dispose();
        return;
      }
      setState(() => _cam = c);
    } catch (e) {
      unawaited(c?.dispose());
      if (!mounted || turn != _try) return;
      final code = e is CameraException ? e.code.toLowerCase() : '';
      setState(() => _problem = code.contains('denied') || code.contains('notallowed') || code.contains('permission') ? 'denied' : 'failed');
    }
  }

  Future<void> _shoot() async {
    final c = _cam;
    if (c == null || _shooting || widget.busy) return;
    setState(() => _shooting = true);
    try {
      final f = await c.takePicture();
      if (mounted) widget.onPhoto(f, true);
    } catch (_) {
      if (mounted) say(context, App.read(context).t('c.photoBad'), good: false);
    } finally {
      if (mounted) setState(() => _shooting = false);
    }
  }

  Future<void> _gallery() async {
    if (_choosing || widget.busy) return;
    _choosing = true;
    try {
      final f = await ImagePicker().pickImage(source: ImageSource.gallery);
      if (f != null && mounted) widget.onPhoto(f, false);
    } catch (_) {
      if (mounted) say(context, App.read(context).t('c.photoBad'), good: false);
    } finally {
      _choosing = false;
    }
  }

  Future<void> _light() async {
    try {
      await _cam?.setFlashMode(_flash ? FlashMode.off : FlashMode.torch);
      setState(() => _flash = !_flash);
    } catch (_) {
      setState(() => _canFlash = false); // this camera has no light
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = App.of(context), cam = _cam, pad = MediaQuery.paddingOf(context);
    if (_problem case final p?) {
      final denied = p == 'denied';
      return Column(
        children: [
          Expanded(
            child: ColoredBox(
              color: C.stage,
              child: Stack(
                children: [
                  const Center(child: Ico('cam', size: 76, color: Colors.white)),
                  Positioned(left: 12, top: pad.top + 6, child: IconBtn('x', app.t('c.close'), onTap: widget.onClose, color: C.bar)),
                ],
              ),
            ),
          ),
          Panel(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(app.t(denied ? 'c.deniedT' : 'c.noCamT'), style: title(29)),
                const SizedBox(height: 10),
                Text(app.t(denied ? 'c.blockedP' : 'c.noCamP'), style: type(17, color: C.muted, height: 1.4)),
                const SizedBox(height: 22),
                Btn(app.t('c.gallery'), onTap: widget.busy ? null : _gallery),
                const SizedBox(height: 10),
                Btn(app.t('retry'), kind: Kind.soft, onTap: _start),
              ],
            ),
          ),
        ],
      );
    }
    return ColoredBox(
      color: C.bar,
      child: Column(
        children: [
          SizedBox(height: pad.top),
          Row(
            children: [
              const SizedBox(width: 8),
              IconBtn('x', app.t('c.close'), onTap: widget.onClose, fg: Colors.white),
              Expanded(
                child: Text(app.t('c.logCatch'), textAlign: TextAlign.center, style: type(19, weight: 700, color: Colors.white)),
              ),
              if (_canFlash && cam != null) IconBtn('flash', app.t(_flash ? 'c.flashOn' : 'c.flash'), onTap: _light, fg: _flash ? C.board : Colors.white) else const SizedBox(width: 48),
              const SizedBox(width: 8),
            ],
          ),
          Expanded(
            child: ClipRect(
              child: Stack(
                fit: StackFit.expand,
                children: [
                  if (cam == null)
                    const Center(child: CircularProgressIndicator(color: C.deep))
                  else
                    LayoutBuilder(
                      builder: (_, box) {
                        // the plugin gives the size lying down on phones; the browser gives it as it is
                        final s = cam.value.previewSize!, r = cam.value.aspectRatio, up = box.maxHeight > box.maxWidth, a = s.width >= s.height && up && _turns ? 1 / r : r;
                        return FittedBox(
                          fit: BoxFit.cover,
                          child: SizedBox(width: 1000, height: 1000 / a, child: cam.buildPreview()),
                        );
                      },
                    ),
                  IgnorePointer(child: CustomPaint(painter: _Guide())),
                  Positioned(
                    left: 24,
                    right: 24,
                    bottom: 18,
                    child: Center(
                      child: DecoratedBox(
                        decoration: BoxDecoration(color: C.bar.withValues(alpha: .72), borderRadius: BorderRadius.circular(12)),
                        child: Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                          child: Text(app.t('c.camTip'), textAlign: TextAlign.center, style: type(18, weight: 650, color: Colors.white)),
                        ),
                      ),
                    ),
                  ),
                  if (widget.busy || _shooting) const ColoredBox(color: Color(0x99051A2E), child: Center(child: CircularProgressIndicator(color: C.deep))),
                ],
              ),
            ),
          ),
          Padding(
            padding: EdgeInsets.fromLTRB(36, 22, 36, 22 + pad.bottom),
            child: Column(
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    IconBtn('gallery', app.t('c.gallery'), size: 56, radius: 28, fg: Colors.white, color: Color.lerp(C.bar, Colors.white, .2)!, onTap: _gallery),
                    Press(
                      label: app.t('c.shutter'),
                      radius: 42,
                      border: const BorderSide(color: Colors.white, width: 5),
                      onTap: cam == null || widget.busy ? null : _shoot,
                      child: SizedBox.square(
                        dimension: 84,
                        child: Center(
                          child: Container(
                            width: 64,
                            height: 64,
                            decoration: BoxDecoration(color: cam == null ? C.muted : Colors.white, shape: BoxShape.circle),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 56),
                  ],
                ),
                const SizedBox(height: 18),
                Text(app.t(app.signedIn ? 'c.online' : 'c.stays'), textAlign: TextAlign.center, style: type(16, color: const Color(0xFFC5DCEA))),
              ],
            ),
          ),
        ],
      ),
    );
  }

  static const _turns = !bool.fromEnvironment('dart.library.js_interop');
}

/// The corners the fish should fit between.
class _Guide extends CustomPainter {
  @override
  void paint(Canvas c, Size s) {
    final w = min(s.width - 20, 420.0), h = w * .46, r = Rect.fromCenter(center: Offset(s.width / 2, s.height * .46), width: w, height: h), p = Path();
    for (final (x, y, dx, dy) in [(r.left, r.top, 1.0, 1.0), (r.right, r.top, -1.0, 1.0), (r.right, r.bottom, -1.0, -1.0), (r.left, r.bottom, 1.0, -1.0)]) {
      p
        ..moveTo(x, y + dy * 28)
        ..lineTo(x, y + dy * 12)
        ..quadraticBezierTo(x, y, x + dx * 12, y)
        ..lineTo(x + dx * 34, y);
    }
    for (final (color, width) in [(Colors.white, 8.0), (C.bar, 4.0)]) {
      c.drawPath(
        p,
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeCap = StrokeCap.round
          ..strokeWidth = width
          ..color = color,
      );
    }
  }

  @override
  bool shouldRepaint(_Guide o) => false;
}

// ---------- the measuring board ----------
class Measure extends StatefulWidget {
  const Measure(this.draft, {super.key, required this.onBack, required this.onAdd});
  final NewCatch draft;
  final VoidCallback onBack;
  final VoidCallback? onAdd;
  @override
  State<Measure> createState() => _MeasureState();
}

class _MeasureState extends State<Measure> {
  late final _cm = TextEditingController(text: widget.draft.cm == 0 ? '' : '${widget.draft.cm}')..addListener(_typed), _kg = TextEditingController(text: widget.draft.kg == null ? '' : kgText(widget.draft.kg!))..addListener(_typed);
  double _from = 0;
  int _start = 0;

  int get _len => int.tryParse(_cm.text) ?? 0;
  bool get _kgBad => _kg.text.trim().isNotEmpty && readKg(_kg.text) == null;

  void _typed() => setState(() {
    widget.draft
      ..cm = _len
      ..kg = readKg(_kg.text);
  });

  void _set(int v) {
    final s = '${v.clamp(1, AppState.maxCm)}';
    if (s != _cm.text) _cm.value = TextEditingValue(text: s, selection: TextSelection.collapsed(offset: s.length));
  }

  @override
  void dispose() {
    _cm.dispose();
    _kg.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final app = App.of(context), id = widget.draft.fish, fish = fishById(id), art = artOf(id), len = _len, bad = len > AppState.maxCm, let = releaseFirst.contains(id);
    Widget note(String icon, String text, Color color) => Padding(
      padding: const EdgeInsets.fromLTRB(24, 14, 24, 0),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Ico(icon, color: color),
          const SizedBox(width: 12),
          Expanded(child: Text(text, style: type(17, weight: color == C.leaf ? 600 : 400, color: color, height: 1.35))),
        ],
      ),
    );
    return Column(
      children: [
        Expanded(
          child: SingleChildScrollView(
            child: Column(
              children: [
                LayoutBuilder(
                  builder: (_, box) {
                    // the fish grows on a fixed tape until it fills the board; then the tape zooms out
                    final w = box.maxWidth, show = min(AppState.maxCm, len == 0 ? 50 : len), pc = min((w - 106) / 70, (w - 78) / show), fw = show * pc, h = MediaQuery.viewInsetsOf(context).bottom > 0 ? 270.0 : 380.0, top = MediaQuery.paddingOf(context).top;
                    return Container(
                      height: h + top,
                      color: C.stage,
                      child: Stack(
                        children: [
                          Positioned(left: 12, top: top + 6, child: IconBtn('back', app.t('c.back'), onTap: widget.onBack, fg: Colors.white)),
                          Positioned(
                            left: 24,
                            right: 24,
                            top: top + 58,
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(app.fishName(id), style: title(29, Colors.white)),
                                if (fish != null && fish.en != fish.ms) Text(fish.en, style: type(17, color: const Color(0xFFE3F1F9))),
                              ],
                            ),
                          ),
                          Positioned(
                            left: 24,
                            bottom: 98,
                            child: Opacity(opacity: len == 0 ? .35 : 1, child: FishPic(art, fw, left: true)),
                          ),
                          Positioned(left: 0, right: 0, bottom: 0, height: 92, child: CustomPaint(painter: _Tape(pc))),
                          Positioned(
                            left: 24 + fw - 28,
                            bottom: 0,
                            width: 56,
                            height: 226,
                            child: Semantics(
                              slider: true,
                              label: app.t('c.length'),
                              value: '$len cm',
                              increasedValue: '${min(600, show + 1)} cm',
                              decreasedValue: '${max(1, show - 1)} cm',
                              onIncrease: () => _set(show + 1),
                              onDecrease: () => _set(show - 1),
                              child: GestureDetector(
                                behavior: HitTestBehavior.opaque,
                                onHorizontalDragStart: (d) {
                                  _from = d.globalPosition.dx;
                                  _start = show;
                                },
                                onHorizontalDragUpdate: (d) {
                                  // scale at the start of the drag, so the tail does not run away from the finger
                                  final k = min((w - 106) / 70, (w - 78) / _start);
                                  _set((_start + (d.globalPosition.dx - _from) / k).round());
                                },
                                child: CustomPaint(painter: _Handle()),
                              ),
                            ),
                          ),
                        ],
                      ),
                    );
                  },
                ),
                Padding(
                  padding: const EdgeInsets.fromLTRB(24, 16, 24, 0),
                  child: Row(
                    children: [
                      IconBtn('minus', app.t('c.shorter'), size: 60, radius: 18, color: C.shallow, onTap: () => _set((len == 0 ? 50 : len) - 1)),
                      Expanded(
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.center,
                          crossAxisAlignment: CrossAxisAlignment.baseline,
                          textBaseline: TextBaseline.alphabetic,
                          children: [
                            IntrinsicWidth(
                              child: Semantics(
                                label: app.t('c.length'),
                                child: TextField(
                                  controller: _cm,
                                  keyboardType: TextInputType.number,
                                  textAlign: TextAlign.center,
                                  inputFormatters: [FilteringTextInputFormatter.digitsOnly, LengthLimitingTextInputFormatter(3)],
                                  style: tape(108, color: C.ink),
                                  decoration: InputDecoration.collapsed(hintText: '0', hintStyle: tape(108, color: C.muted.withValues(alpha: .55))),
                                ),
                              ),
                            ),
                            const SizedBox(width: 8),
                            Text('cm', style: tape(32, weight: 700, color: C.ink)),
                          ],
                        ),
                      ),
                      IconBtn('plus', app.t('c.longer'), size: 60, radius: 18, color: C.shallow, onTap: () => _set((len == 0 ? 50 : len) + 1)),
                    ],
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.fromLTRB(24, 4, 24, 0),
                  child: Semantics(
                    liveRegion: true,
                    child: Text(app.t(bad ? 'c.tooLong' : len == 0 ? 'c.need' : 'c.drag'), textAlign: TextAlign.center, style: type(17, color: bad ? C.red : C.muted)),
                  ),
                ),
                if (let) note('water', app.t('c.release'), C.leaf),
                if (fish != null && !fish.drawn) note('info', app.t('c.plain', {'f': fish.ms}), C.ink),
                Container(
                  margin: const EdgeInsets.fromLTRB(24, 16, 24, 16),
                  padding: const EdgeInsets.symmetric(vertical: 7),
                  decoration: const BoxDecoration(border: Border.symmetric(horizontal: BorderSide(color: C.line))),
                  child: Row(
                    children: [
                      Expanded(
                        child: Text.rich(
                          TextSpan(
                            text: '${app.t('c.weight')} ',
                            style: type(17, weight: 600),
                            children: [TextSpan(text: app.t('c.optional'), style: type(16, color: C.muted))],
                          ),
                        ),
                      ),
                      SizedBox(width: 128, child: Field(_kg, label: app.t('c.weight'), unit: 'kg', number: true, decimal: true, max: 7, style: type(18, weight: 600, color: C.ink))),
                    ],
                  ),
                ),
                if (_kgBad)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 16),
                    child: Text(app.t('kgBad'), style: type(17, weight: 600, color: C.red)),
                  ),
              ],
            ),
          ),
        ),
        Foot(child: Btn(app.t(widget.onAdd == null ? 'c.adding' : 'c.add'), onTap: len == 0 || bad || _kgBad ? null : widget.onAdd)),
      ],
    );
  }
}

class _Tape extends CustomPainter {
  _Tape(this.pc);
  final double pc;
  @override
  void paint(Canvas c, Size s) {
    c.drawRect(Offset.zero & s, Paint()..color = C.board);
    final big = [10, 20, 50, 100].firstWhere((b) => b * pc >= 36, orElse: () => 100), small = big ~/ 10, ink = Paint()..color = C.bar;
    for (var n = 0; 24 + n * small * pc < s.width; n++) {
      final x = 24 + n * small * pc, h = n % 10 == 0 ? 40.0 : (n % 5 == 0 ? 28.0 : 16.0), w = h > 30 ? 2.5 : 1.5;
      c.drawRect(Rect.fromLTWH(x - w / 2, 0, w, h), ink);
      if (n % 10 != 0 || x > s.width - 16) continue;
      final t = TextPainter(text: TextSpan(text: '${n * small}', style: tape(25, weight: 700, color: C.bar)), textDirection: TextDirection.ltr)..layout();
      t.paint(c, Offset(x - t.width / 2, 46));
      t.dispose();
    }
  }

  @override
  bool shouldRepaint(_Tape o) => o.pc != pc;
}

class _Handle extends CustomPainter {
  @override
  void paint(Canvas c, Size s) {
    c
      ..drawRect(Rect.fromLTRB(26.5, 28, 29.5, s.height - 50), Paint()..color = C.bar)
      ..drawCircle(const Offset(28, 28), 14, Paint()..color = Colors.white)
      ..drawCircle(const Offset(28, 28), 11, Paint()..color = C.bar);
  }

  @override
  bool shouldRepaint(_Handle o) => false;
}

// ---------- done ----------
class _AddedGame extends Game {
  _AddedGame(this.c);
  final Catch c;
  SwimWorld? world;
  double ratio = 3;
  @override
  Color backgroundColor() => const Color(0x00000000);
  @override
  void onGameResize(Vector2 size) {
    super.onGameResize(size);
    if (size.x > 0 && size.y > 0 && world == null) world = SwimWorld(size.x, size.y, [Swimmer.make(c.id, c.fish, min(c.cm, 110), 60, size.y * .55, cruise: 30)]);
  }

  @override
  void update(double dt) => world?.step(min(.04, dt));
  @override
  void render(Canvas canvas) => world?.draw(canvas, ratio);
}

class Added extends StatefulWidget {
  const Added(this.c, {super.key, required this.onDone});
  final Catch c;
  final VoidCallback onDone;
  @override
  State<Added> createState() => _AddedState();
}

class _AddedState extends State<Added> {
  late final _game = _AddedGame(widget.c);
  @override
  Widget build(BuildContext context) {
    final app = App.of(context), c = app.byId(widget.c.id) ?? widget.c, v = {'f': app.fishIn(c.fish), 'F': app.fishName(c.fish)};
    _game.ratio = MediaQuery.devicePixelRatioOf(context);
    Widget fact(String icon, String text, Color color) => Container(
      padding: const EdgeInsets.symmetric(vertical: 12),
      decoration: const BoxDecoration(border: Border(top: BorderSide(color: C.line))),
      child: Row(
        children: [
          Ico(icon, size: 26, color: color),
          const SizedBox(width: 12),
          Expanded(child: Text(text, style: type(17, weight: 600, color: color, height: 1.35))),
        ],
      ),
    );
    return ColoredBox(
      color: const Color(0xFF164A7C),
      child: Column(
        children: [
          Expanded(
            child: DecoratedBox(
              decoration: const BoxDecoration(
                gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xFF5CB7D8), Color(0xFF2A7BAE), Color(0xFF164A7C)]),
              ),
              child: Stack(
                children: [
                  Positioned.fill(child: GameWidget(game: _game)),
                  Positioned(
                    left: 24,
                    top: MediaQuery.paddingOf(context).top + 14,
                    child: DecoratedBox(
                      decoration: BoxDecoration(color: C.bar, borderRadius: BorderRadius.circular(12)),
                      child: Padding(
                        padding: const EdgeInsets.fromLTRB(12, 6, 12, 7),
                        child: Text('${app.fishName(c.fish)}, ${c.cm} cm', style: type(16, weight: 700, color: Colors.white)),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
          Panel(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              mainAxisSize: MainAxisSize.min,
              children: [
                Semantics(liveRegion: true, child: Text(c.inTank ? app.t('c.added', v) : app.t('inBook', {'f': app.fishName(c.fish)}), style: title(29))),
                const SizedBox(height: 16),
                fact('ok', app.t('c.safe'), C.leaf),
                if (app.lastCoins > 0) fact('coin', app.t('c.coins', {'n': app.lastCoins}), const Color(0xFFFFB35C)),
                fact('wait', app.t('c.notChecked'), C.ink),
                if (c.fish == unknownId) fact('info', app.t('c.unknownNote'), C.ink),
                const SizedBox(height: 10),
                Btn(app.t(c.inTank ? 'c.seeTank' : 'c.seeBook'), onTap: widget.onDone),
                const SizedBox(height: 6),
                Btn(
                  app.t('c.addDetails'),
                  kind: Kind.text,
                  onTap: () async {
                    if (await openEditor(context, c)) widget.onDone();
                  },
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
