import 'dart:math' as math;
import 'dart:ui' show PointerDeviceKind;

import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import 'art/art.dart';
import 'core/look.dart';
import 'core/words.dart';
import 'data/app_state.dart';
import 'data/cloud.dart';
import 'data/device.dart' as device;
import 'data/store.dart';
import 'data/test_room.dart';
import 'screens/policy_screen.dart';
import 'screens/room_screen.dart';
import 'screens/welcome_screen.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setSystemUIOverlayStyle(SystemUiOverlayStyle.light);
  runApp(const PizhyApp());
}

class PizhyApp extends StatefulWidget {
  const PizhyApp({super.key, this.state});

  /// Ready-made state, for the tests.
  final AppState? state;
  @override
  State<PizhyApp> createState() => _PizhyState();
}

class _PizhyState extends State<PizhyApp> with WidgetsBindingObserver {
  AppState? _state;
  bool _bad = false, _switching = false;

  /// The address with ?privacy at the end opens the policy, for people without the app and for Google.
  bool _policy = Uri.base.queryParameters.containsKey('privacy');
  AppState? _own, _test;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    device.whenOnline(() => _own?.soon(0));
    _open();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  /// Back in the app: get what another phone did, and send what is waiting.
  @override
  void didChangeAppLifecycleState(AppLifecycleState s) {
    if (s == AppLifecycleState.resumed) _own?.soon(0);
  }

  Future<void> _open() async {
    if (_bad) setState(() => _bad = false);
    try {
      final art = Art.load(), s = widget.state ?? AppState(await Store.open(device.deviceDatabase()), phoneLanguage: device.deviceLanguage, cloud: Cloud(Uri.base));
      if (widget.state == null) {
        await s.load();
        await s.findServer();
      }
      await art;
      _own = s..onSwitch = _switch;
      if (mounted) setState(() => _state = s);
    } catch (e, at) {
      FlutterError.reportError(FlutterErrorDetails(exception: e, stack: at));
      if (mounted) setState(() => _bad = true);
    }
  }

  /// Between the user's own room and the test room. The app always starts in the own room.
  Future<void> _switch(bool test) async {
    if (_switching) return;
    _switching = true;
    try {
      if (test && _test == null) {
        final s = AppState(await Store.open(device.deviceDatabase(), testDatabase), phoneLanguage: device.deviceLanguage, test: true);
        await s.load();
        _test = s
          ..lang = _own!.lang
          ..onSwitch = _switch;
      }
      if (test) await _test!.testGreen();
      if (mounted) setState(() => _state = test ? _test : _own);
    } catch (e, at) {
      FlutterError.reportError(FlutterErrorDetails(exception: e, stack: at));
    } finally {
      _switching = false;
    }
  }

  @override
  Widget build(BuildContext context) {
    final s = _state, l = device.deviceLanguage == 'ms' ? 1 : 0;
    MaterialApp app() => MaterialApp(
      // the other room, and signing in or out, start at their own first screen
      key: ValueKey((s?.test ?? false, s?.needSignIn ?? false, _policy)),
      title: 'Pizhy',
      debugShowCheckedModeBanner: false,
      locale: const [Locale('en', 'GB'), Locale('ms')][s?.lang ?? l],
      supportedLocales: const [Locale('en', 'GB'), Locale('ms')],
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      theme: pizhyTheme,
      // lists can also be dragged with a mouse
      scrollBehavior: const MaterialScrollBehavior().copyWith(dragDevices: PointerDeviceKind.values.toSet()),
      builder: (c, child) => Frame(state: s, child: child!),
      home: s != null && _policy
          ? PolicyScreen(onBack: () => setState(() => _policy = false))
          : s != null
          ? (s.needSignIn ? const WelcomeScreen() : const HomeScreen())
          : Scaffold(
              backgroundColor: C.bar,
              body: _bad
                  ? Center(
                      child: Padding(
                        padding: const EdgeInsets.all(24),
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            Text(words['startBad']![l], style: title()),
                            const SizedBox(height: 10),
                            Text(words['startBadP']![l], style: type(17, color: C.muted)),
                            const SizedBox(height: 22),
                            Btn(words['retry']![l], onTap: _open),
                          ],
                        ),
                      ),
                    )
                  : const SizedBox(),
            ),
    );
    return s == null ? app() : App(state: s, child: ListenableBuilder(listenable: s, builder: (_, _) => app()));
  }
}

/// Gives the app its shape: upright like a phone, also on a computer, or on its side.
class Frame extends StatelessWidget {
  const Frame({super.key, required this.child, this.state});
  final AppState? state;
  final Widget child;
  @override
  Widget build(BuildContext context) => ColoredBox(
    color: C.bar,
    child: LayoutBuilder(
      builder: (c, box) {
        final s = state, w = box.maxWidth, h = box.maxHeight, phoneOnSide = w >= 560 && w > h * 1.2 && h < 560;
        if (s != null && s.phoneOnSide != phoneOnSide) {
          // turning the phone itself takes over from the button
          s.phoneOnSide = phoneOnSide;
          if (phoneOnSide && s.sideways) WidgetsBinding.instance.addPostFrameCallback((_) => s.setSideways(false));
        }
        final upright = s?.upright ?? false, side = (s?.sideways ?? false) && !upright;
        final (turns, size) = phoneOnSide
            ? (upright ? 3 : 0, upright ? Size(math.min(h, 520), w) : Size(w, h))
            : !side
            ? (0, Size(math.min(w, 520), h))
            : w >= 700
            ? (0, Size(math.min(w, 900), math.min(h, 430)))
            : (1, Size(h, math.min(w, 520)));
        final m = MediaQuery.of(c), p = m.padding;
        final pad = switch (turns) {
          1 => EdgeInsets.fromLTRB(p.top, p.right, p.bottom, p.left),
          3 => EdgeInsets.fromLTRB(p.bottom, p.left, p.top, p.right),
          _ => p,
        };
        return Center(
          child: RotatedBox(
            quarterTurns: turns,
            child: SizedBox.fromSize(
              size: size,
              child: MediaQuery(
                data: m.copyWith(size: size, padding: _pad(pad), textScaler: m.textScaler.clamp(maxScaleFactor: 1.3)),
                child: ClipRect(child: child),
              ),
            ),
          ),
        );
      },
    ),
  );
}

/// Screens without a status bar still need some air at the top.
EdgeInsets _pad(EdgeInsets p) => p.top < 10 ? p.copyWith(top: 10) : p;
