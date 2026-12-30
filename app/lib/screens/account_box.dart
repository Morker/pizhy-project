import 'package:material_ui/material_ui.dart';

import '../core/bits.dart';
import '../core/look.dart';
import '../data/app_state.dart';
import '../data/cloud.dart';
import 'welcome_screen.dart';

/// What went wrong, in words: no signal, or something else.
String whyNot(Object e) => e is NoSignal ? 'needSignal' : 'saveBad';

/// Name and what is saved online, at the top of the settings.
class AccountBox extends StatelessWidget {
  const AccountBox({super.key});
  @override
  Widget build(BuildContext context) {
    final app = App.of(context), n = app.unsent;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(app.userName, style: type(24, weight: 750, color: C.ink)),
        const SizedBox(height: 4),
        Text(n == 0 ? app.t('allSaved') : app.t('unsent', {'n': n}), style: type(16, color: n == 0 ? C.leaf : C.muted, weight: 600, height: 1.35)),
        const SizedBox(height: 10),
        Btn(app.t('nameCh'), kind: Kind.soft, onTap: () => openPanel<void>(context, (_) => [const _Rename()])),
      ],
    );
  }
}

class _Rename extends StatefulWidget {
  const _Rename();
  @override
  State<_Rename> createState() => _RenameState();
}

class _RenameState extends State<_Rename> {
  late final _name = TextEditingController(text: App.read(context).userName)..addListener(() => setState(() => _bad = ''));
  String _bad = '';
  bool _busy = false;
  @override
  void dispose() {
    _name.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    final app = App.read(context);
    setState(() => _busy = true);
    try {
      await app.rename(_name.text);
      if (mounted) Navigator.pop(context);
      return;
    } on Refused catch (e) {
      _bad = switch (e.code) {
        'name_taken' => 'nameUsed',
        'bad_name' => 'nameBad',
        _ => 'saveBad',
      };
    } catch (e) {
      _bad = whyNot(e);
    }
    if (mounted) setState(() => _busy = false);
  }

  @override
  Widget build(BuildContext context) {
    final app = App.of(context), v = _name.text, wrong = v.length < 3 || v.length > 20 ? 'nameShort' : (RegExp(r'[^A-Za-z0-9._]').hasMatch(v) ? 'nameBad' : _bad);
    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(app.t('nameCh'), style: title()),
          const SizedBox(height: 8),
          Text(app.t('nameP'), style: type(17, color: C.muted, height: 1.4)),
          const SizedBox(height: 14),
          NameField(_name, label: app.t('nameHint')),
          if (wrong.isNotEmpty) Padding(padding: const EdgeInsets.only(top: 10), child: Text(app.t(wrong, {'p': v}), style: type(17, weight: 600, color: C.red))),
          const SizedBox(height: 18),
          Btn(app.t('nameSave'), onTap: _busy || wrong.isNotEmpty || v == app.userName ? null : _save),
          const SizedBox(height: 6),
          Btn(app.t('cancel'), kind: Kind.text, onTap: () => Navigator.pop(context)),
        ],
      ),
    );
  }
}

/// Sign out and delete account, at the bottom of the settings.
class LeaveBox extends StatefulWidget {
  const LeaveBox({super.key});
  @override
  State<LeaveBox> createState() => _LeaveState();
}

class _LeaveState extends State<LeaveBox> {
  bool _busy = false;

  Future<void> _out() async {
    final app = App.read(context);
    if (!await ask(context, title: app.t('outT'), text: app.t('outP'), no: app.t('stay'), yes: app.t('outR')) || !mounted) return;
    await _do(app.signOut, 'outWait');
  }

  Future<void> _delete() async {
    final app = App.read(context);
    var sure = false;
    final go = await openPanel<bool>(context, (c) {
      Widget dot(String t) => Padding(padding: const EdgeInsets.only(top: 6), child: Text('•  $t', style: type(17, height: 1.35)));
      return [
        StatefulBuilder(
          builder: (c, redraw) => Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(app.t('delH'), style: title()),
              const SizedBox(height: 8),
              Text(app.t('delLead'), style: type(17, color: C.muted, height: 1.4)),
              dot(app.t('delMine', {'n': app.all.length})),
              dot(app.t('delB')),
              dot(app.t('delC', {'c': app.progress.coins})),
              dot(app.t('delName')),
              const SizedBox(height: 14),
              CheckboxListTile(value: sure, onChanged: (v) => redraw(() => sure = v ?? false), title: Text(app.t('delOk'), style: type(17, weight: 600)), controlAffinity: ListTileControlAffinity.leading, contentPadding: EdgeInsets.zero, activeColor: C.deep, checkColor: C.on),
              const SizedBox(height: 14),
              Btn(app.t('delStay'), onTap: () => Navigator.pop(c, false)),
              const SizedBox(height: 10),
              Btn(app.t('delGo'), kind: Kind.danger, onTap: sure ? () => Navigator.pop(c, true) : null),
            ],
          ),
        ),
      ];
    });
    if (go == true && mounted) await _do(app.deleteAccount, 'needSignal');
  }

  Future<void> _do(Future<void> Function() job, String noSignal) async {
    final app = App.read(context);
    setState(() => _busy = true);
    try {
      await job(); // the welcome opens by itself
    } catch (e) {
      if (mounted) say(context, app.t(e is NoSignal ? noSignal : 'saveBad'), good: false);
    }
    if (mounted) setState(() => _busy = false);
  }

  @override
  Widget build(BuildContext context) {
    final app = App.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const SizedBox(height: 14),
        Btn(app.t(_busy ? 'oneSec' : 'outR'), kind: Kind.soft, onTap: _busy ? null : _out),
        const SizedBox(height: 8),
        Btn(app.t('delR'), kind: Kind.text, onTap: _busy ? null : _delete),
      ],
    );
  }
}
