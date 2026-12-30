import 'package:material_ui/material_ui.dart';

import '../core/look.dart';
import '../data/app_state.dart';
import '../data/catch.dart';
import '../data/device.dart' as device;

class SettingsScreen extends StatelessWidget {
  const SettingsScreen({super.key});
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
          Bar(app.t('setT'), backLabel: app.t('back'), onBack: () => Navigator.pop(context)),
          Expanded(
            child: ListView(
              padding: EdgeInsets.fromLTRB(24, 0, 24, 24 + MediaQuery.paddingOf(context).bottom),
              children: [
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
                box('dataT', [Text(app.t('dataP'), style: small)]),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
