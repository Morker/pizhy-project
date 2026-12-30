import 'package:flame/game.dart';
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../art/art.dart';
import '../art/room_look.dart';
import '../art/tank_games.dart';
import '../core/look.dart';
import '../data/app_state.dart';
import '../data/cloud.dart';
import '../data/device.dart' as device;
import '../data/store.dart';
import 'edit_screen.dart' show Foot;
import 'policy_screen.dart';

/// A finished room, so people see what theirs could become.
const _shown = RoomLook(wall: 'kelong', floor: 'deck', stand: 'perahu', tank: 'arch', light: 'aurora', lamp: 'pelita', corner: 'rods', inside: ['weed', 'house', 'sampan']);
const _fish = [('w1', 'toman', 92), ('w2', 'siakap_merah', 60), ('w3', 'siakap', 84), ('w4', 'peacock_bass', 48)];

enum _Step { hello, age, name, young }

/// Google sign-in, then for a new person a date of birth and a name.
class WelcomeScreen extends StatefulWidget {
  const WelcomeScreen({super.key});
  @override
  State<WelcomeScreen> createState() => _WelcomeState();
}

class _WelcomeState extends State<WelcomeScreen> {
  final _game = RoomGame(), _name = TextEditingController(), _nonce = Store.newId();
  _Step _step = _Step.hello;
  String _ticket = '', _wrong = '', _bad = '';
  bool _busy = false;
  int? _d, _m, _y;
  int _tries = 0;

  @override
  void initState() {
    super.initState();
    _game.setFish([for (final f in _fish) f], _shown.tank);
    Art.I.room(_shown).then((p) {
      if (mounted) setState(() => _game.pictures = p);
    });
    _name.addListener(() => setState(() => _bad = ''));
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _game.pixelRatio = MediaQuery.devicePixelRatioOf(context);
  }

  @override
  void dispose() {
    _name.dispose();
    super.dispose();
  }

  /// Runs [job] and shows what went wrong, if anything.
  Future<void> _do(Future<void> Function(AppState app) job) async {
    if (_busy) return;
    final app = App.read(context);
    setState(() {
      _busy = true;
      _wrong = _bad = '';
    });
    try {
      await job(app);
    } on NoSignal {
      _wrong = 'needSignal';
    } on Refused catch (e) {
      switch (e.code) {
        case 'too_young':
          _step = _Step.young;
        case 'name_taken':
          _bad = 'nameUsed';
        case 'bad_name':
          _bad = 'nameBad';
        case 'bad_date':
          _wrong = 'bornBad';
        default:
          _wrong = 'signBad';
          _step = _Step.hello;
      }
    } catch (e, at) {
      FlutterError.reportError(FlutterErrorDetails(exception: e, stack: at));
      _wrong = 'signBad';
    }
    if (_step == _Step.young) _d = _m = _y = null;
    if (mounted) setState(() => _busy = false);
  }

  void _signedByGoogle(String token) => _do((app) async {
    final t = await app.signIn(token, _nonce);
    if (t == null) return; // the room opens by itself
    _ticket = t;
    _step = app.tooYoung ? _Step.young : _Step.age;
  });

  DateTime get _today => DateTime.now().toUtc().add(const Duration(hours: 8));
  bool get _real {
    if (_d == null || _m == null || _y == null) return false;
    final t = DateTime.utc(_y!, _m!, _d!);
    return t.month == _m && !t.isAfter(_today);
  }

  String get _birth => '$_y-${'$_m'.padLeft(2, '0')}-${'$_d'.padLeft(2, '0')}';
  void _aged() => _do((app) async {
    await app.checkAge(_ticket, _birth);
    _step = _Step.name;
  });
  void _named() => _do((app) => app.signUp(_ticket, _birth, _name.text));

  String get _nameWrong {
    final v = _name.text;
    if (v.isEmpty) return '';
    return v.length < 3 || v.length > 20 ? 'nameShort' : (RegExp(r'[^A-Za-z0-9._]').hasMatch(v) ? 'nameBad' : _bad);
  }

  @override
  Widget build(BuildContext context) => PopScope(
    canPop: _step == _Step.hello,
    onPopInvokedWithResult: (done, _) {
      if (!done && !_busy) setState(() => _step = _step == _Step.name ? _Step.age : _Step.hello);
    },
    child: _step == _Step.hello ? _hello(context) : _page(context),
  );

  Widget _hello(BuildContext context) {
    final app = App.of(context), pad = MediaQuery.paddingOf(context);
    return Scaffold(
      backgroundColor: C.bar,
      body: Stack(
        children: [
          Positioned.fill(child: ExcludeSemantics(child: IgnorePointer(child: GameWidget(game: _game)))),
          Positioned(top: pad.top + 6, right: 16, width: 264, child: Seg(const {0: 'English', 1: 'Bahasa Melayu'}, app.lang, app.setLang)),
          Align(
            alignment: Alignment.bottomCenter,
            child: Container(
              width: double.infinity,
              padding: EdgeInsets.fromLTRB(24, 70, 24, 18 + pad.bottom),
              decoration: const BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0x00051A2E), Color(0xF0051A2E), C.bar], stops: [0, .32, 1])),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text('Pizhy', style: title(50, Colors.white)),
                  const SizedBox(height: 4),
                  Text(app.t('tagline'), textAlign: TextAlign.center, style: type(19, weight: 550, color: C.ink)),
                  const SizedBox(height: 18),
                  if (_wrong.isNotEmpty) ...[Semantics(liveRegion: true, child: Text(app.t(_wrong), textAlign: TextAlign.center, style: type(17, weight: 600, color: C.red))), const SizedBox(height: 12)],
                  // above the button, so it is read before signing in
                  Press(
                    label: app.t('agreeP') + app.t('agreeL'),
                    onTap: () => PolicyScreen.open(context),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(vertical: 10),
                      child: Text.rich(TextSpan(text: app.t('agreeP'), children: [TextSpan(text: app.t('agreeL'), style: type(16, weight: 700, color: C.deep, height: 1.35))]), textAlign: TextAlign.center, style: type(16, color: C.ink, height: 1.35)),
                    ),
                  ),
                  const SizedBox(height: 4),
                  SizedBox(
                    height: 48,
                    child: _busy
                        ? const Center(child: SizedBox.square(dimension: 28, child: CircularProgressIndicator(color: C.deep, strokeWidth: 3)))
                        : device.googleButton(key: ValueKey('${app.lang} $_tries ${app.googleClient}'), client: app.googleClient!, nonce: _nonce, lang: app.lang == 1 ? 'ms' : 'en', onToken: _signedByGoogle, onFail: () => setState(() => _wrong = 'needSignal')),
                  ),
                  if (_wrong == 'needSignal' && !_busy)
                    Btn(
                      app.t('retry'),
                      kind: Kind.text,
                      onTap: () => setState(() {
                        _wrong = '';
                        _tries++;
                      }),
                    ),
                  const SizedBox(height: 14),
                  Text(app.t('signP'), textAlign: TextAlign.center, style: type(15.5, color: C.muted, height: 1.35)),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _page(BuildContext context) {
    final app = App.of(context), young = _step == _Step.young, age = _step == _Step.age, asks = type(17, color: C.muted, height: 1.4);
    final wrong = age ? (_d != null && _m != null && _y != null && !_real ? 'bornBad' : _wrong) : (_nameWrong.isEmpty ? _wrong : _nameWrong), ready = age ? _real : _name.text.isNotEmpty && _nameWrong.isEmpty;
    return Scaffold(
      body: Column(
        children: [
          if (young) SizedBox(height: MediaQuery.paddingOf(context).top + 40) else Bar('', backLabel: app.t('stepBack'), onBack: _busy ? null : () => setState(() => _step = age ? _Step.hello : _Step.age)),
          Expanded(
            child: ListView(
              padding: const EdgeInsets.fromLTRB(24, 8, 24, 24),
              children: [
                Text(app.t(young ? 'youngT' : (age ? 'bornT' : 'pickName')), style: title()),
                const SizedBox(height: 8),
                Text(app.t(young ? 'youngP' : (age ? 'bornP' : 'pickNameP')), style: asks),
                const SizedBox(height: 22),
                if (age) _born(app),
                if (_step == _Step.name) NameField(_name, label: app.t('nameHint')),
                if (!young && wrong.isNotEmpty) Padding(padding: const EdgeInsets.only(top: 12), child: Semantics(liveRegion: true, child: Text(app.t(wrong, {'p': _name.text}), style: type(17, weight: 600, color: C.red)))),
              ],
            ),
          ),
          Foot(
            child: young
                ? Btn(app.t('toStart'), kind: Kind.soft, onTap: () => setState(() => _step = _Step.hello))
                : Btn(app.t(_busy ? 'oneSec' : (age ? 'next' : 'toRoom')), onTap: _busy || !ready ? null : (age ? _aged : _named)),
          ),
        ],
      ),
    );
  }

  Widget _born(AppState app) {
    Widget pick(String word, int? value, List<(int, String)> l, void Function(int?) set) => Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(app.t(word), style: type(16, weight: 600)),
        const SizedBox(height: 6),
        Container(
          height: 54,
          padding: const EdgeInsets.symmetric(horizontal: 12),
          decoration: BoxDecoration(color: C.track, borderRadius: BorderRadius.circular(14), border: Border.all(color: C.line, width: 2)),
          child: DropdownButtonHideUnderline(
            child: DropdownButton<int>(
              isExpanded: true,
              value: value,
              dropdownColor: C.track,
              menuMaxHeight: 360,
              style: type(18, weight: 600, color: C.ink),
              iconEnabledColor: C.deep,
              hint: Text(app.t(word), style: type(17, color: C.muted), overflow: TextOverflow.ellipsis),
              items: [for (final (v, t) in l) DropdownMenuItem(value: v, child: Text(t, overflow: TextOverflow.ellipsis))],
              onChanged: (v) => setState(() {
                _wrong = '';
                set(v);
              }),
            ),
          ),
        ),
      ],
    );
    final months = app.t('months').split(' ');
    return Column(
      children: [
        Row(
          children: [
            Expanded(flex: 4, child: pick('day', _d, [for (var i = 1; i <= 31; i++) (i, '$i')], (v) => _d = v)),
            const SizedBox(width: 10),
            Expanded(flex: 7, child: pick('month', _m, [for (final (i, t) in months.indexed) (i + 1, t)], (v) => _m = v)),
          ],
        ),
        const SizedBox(height: 14),
        pick('year', _y, [for (var i = 0; i < 100; i++) (_today.year - i, '${_today.year - i}')], (v) => _y = v),
      ],
    );
  }
}

/// Where a user name is typed: no capitals or corrections by the keyboard.
class NameField extends StatelessWidget {
  const NameField(this.text, {super.key, required this.label});
  final TextEditingController text;
  final String label;
  @override
  Widget build(BuildContext context) {
    OutlineInputBorder edge(Color c) => OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: BorderSide(color: c, width: 2));
    return TextField(
      controller: text,
      autofocus: true,
      autocorrect: false,
      enableSuggestions: false,
      inputFormatters: [LengthLimitingTextInputFormatter(24)],
      style: type(20, weight: 650, color: C.ink),
      decoration: InputDecoration(filled: true, fillColor: C.track, hintText: label, hintStyle: type(17, color: C.muted), contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16), enabledBorder: edge(C.line), focusedBorder: edge(C.deep)),
    );
  }
}
