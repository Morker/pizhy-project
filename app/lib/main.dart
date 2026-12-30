import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import 'art/art.dart';
import 'core/look.dart';
import 'core/words.dart';
import 'data/app_state.dart';
import 'data/device.dart' as device;
import 'data/store.dart';
import 'screens/room_screen.dart';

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

class _PizhyState extends State<PizhyApp> {
  AppState? _state;
  bool _bad = false;

  @override
  void initState() {
    super.initState();
    _open();
  }

  Future<void> _open() async {
    if (_bad) setState(() => _bad = false);
    try {
      final art = Art.load(), s = widget.state ?? AppState(await Store.open(device.deviceDatabase()), phoneLanguage: device.deviceLanguage);
      if (widget.state == null) await s.load();
      await art;
      if (mounted) setState(() => _state = s);
    } catch (e, at) {
      FlutterError.reportError(FlutterErrorDetails(exception: e, stack: at));
      if (mounted) setState(() => _bad = true);
    }
  }

  @override
  Widget build(BuildContext context) {
    final s = _state, l = device.deviceLanguage == 'ms' ? 1 : 0;
    MaterialApp app() => MaterialApp(
      title: 'Pizhy',
      debugShowCheckedModeBanner: false,
      locale: const [Locale('en', 'GB'), Locale('ms')][s?.lang ?? l],
      supportedLocales: const [Locale('en', 'GB'), Locale('ms')],
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      theme: pizhyTheme,
      builder: (c, child) => ColoredBox(
        color: C.bar,
        // on a computer the app keeps the width of a phone
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 520),
            child: LayoutBuilder(
              builder: (c, box) => MediaQuery(
                data: MediaQuery.of(c).copyWith(size: box.biggest, padding: _pad(MediaQuery.paddingOf(c)), textScaler: MediaQuery.textScalerOf(c).clamp(maxScaleFactor: 1.3)),
                child: ClipRect(child: child),
              ),
            ),
          ),
        ),
      ),
      home: s != null
          ? const HomeScreen()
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

/// Screens without a status bar still need some air at the top.
EdgeInsets _pad(EdgeInsets p) => p.top < 10 ? p.copyWith(top: 10) : p;
