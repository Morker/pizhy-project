import 'package:material_ui/material_ui.dart';

import '../core/look.dart';
import '../data/app_state.dart';
import '../data/catch.dart';
import '../data/device.dart' as device;
import '../data/progress.dart';
import 'account_box.dart';
import 'policy_screen.dart';
import 'premium_screen.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});
  @override
  State<SettingsScreen> createState() => _SettingsState();
}

class _SettingsState extends State<SettingsScreen> {
  int _taps = 0;

  /// Seven taps on the title offer the test room.
  Future<void> _title() async {
    final app = App.read(context);
    if (app.test || app.onSwitch == null || ++_taps < 7) return;
    _taps = 0;
    if (await ask(context, title: app.t('testT'), text: app.t('testP'), no: app.t('cancel'), yes: app.t('testGo'))) app.onSwitch!(true);
  }

  @override
  Widget build(BuildContext context) {
    final app = App.of(context);
    Widget head(String word) => Padding(
      padding: const EdgeInsets.only(top: 24, bottom: 8),
      child: Text(app.t(word), style: type(21, weight: 700, color: C.ink)),
    );
    Widget box(String word, List<Widget> l) => Container(
      padding: const EdgeInsets.only(top: 12, bottom: 14),
      decoration: const BoxDecoration(border: Border(top: BorderSide(color: C.line))),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(app.t(word), style: type(18, weight: 650)),
          const SizedBox(height: 9),
          ...l,
        ],
      ),
    );
    final small = type(16, color: C.muted, height: 1.35), see = {SeePlace.nobody: 'dNobody', SeePlace.state: 'dState', SeePlace.area: 'dArea', SeePlace.exact: 'dExact'}[app.placeSee]!;
    return Scaffold(
      body: Column(
        children: [
          GestureDetector(
            behavior: HitTestBehavior.opaque,
            excludeFromSemantics: true,
            onTap: _title,
            child: Bar(app.t('setT'), backLabel: app.t('back'), onBack: () => Navigator.pop(context)),
          ),
          Expanded(
            child: ListView(
              padding: EdgeInsets.fromLTRB(24, 0, 24, 24 + MediaQuery.paddingOf(context).bottom),
              children: [
                if (app.test)
                  box('testRoom', [
                    Text(app.t('testIn'), style: small),
                    const SizedBox(height: 10),
                    Btn(app.t('testOut'), kind: Kind.soft, onTap: () => app.onSwitch?.call(false)),
                  ]),
                if (app.signedIn) ...[
                  head('sAcc'),
                  Container(
                    padding: const EdgeInsets.only(top: 12, bottom: 14),
                    decoration: const BoxDecoration(border: Border(top: BorderSide(color: C.line))),
                    child: const AccountBox(),
                  ),
                ],
                box('prem', [
                  Text(app.progress.premium ? app.t('premOn', {'d': dateText(app, dayOf(DateTime.fromMillisecondsSinceEpoch(app.progress.premiumUntil!)))}) : app.t('premRow'), style: small),
                  const SizedBox(height: 10),
                  Btn(app.t('see'), kind: Kind.soft, onTap: () => PremiumScreen.open(context)),
                ]),
                head('sApp'),
                box('langT', [Seg(const {0: 'English', 1: 'Bahasa Melayu'}, app.lang, app.setLang)]),
                if (!device.installed)
                  box('instT', [
                    Text(app.t('instP'), style: small),
                    const SizedBox(height: 8),
                    if (device.canInstall) Btn(app.t('instT'), kind: Kind.soft, onTap: device.install) else Text(app.t(device.isApple ? 'instA' : 'instM')),
                  ]),
                head('sPriv'),
                box('placeT', [
                  Seg({for (final s in SeePlace.values) s: app.t(s.name)}, app.placeSee, app.setPlaceSee),
                  const SizedBox(height: 9),
                  Text(app.t(see)),
                  Text('${app.t('placeN')} ${app.t('soloP')}', style: small),
                ]),
                box('dataT', [Text(app.t(app.signedIn ? 'dataOn' : 'dataP'), style: small)]),
                if (app.signedIn) ...[Btn(app.t('policy'), kind: Kind.soft, onTap: () => PolicyScreen.open(context)), const LeaveBox()],
              ],
            ),
          ),
        ],
      ),
    );
  }
}
