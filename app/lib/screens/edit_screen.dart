import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../core/fish.dart';
import '../core/look.dart';
import '../data/app_state.dart';
import '../data/catch.dart';
import 'catch_card.dart';
import 'pick_fish.dart';

const baits = ['prawn', 'lure', 'squid'], methods = ['casting', 'jig', 'troll', 'bottom'];

/// Opens the details of a catch. True when the catch was deleted.
Future<bool> openEditor(BuildContext context, Catch c) async => await Navigator.push(context, MaterialPageRoute<bool>(fullscreenDialog: true, builder: (_) => Narrow(EditScreen(c)))) ?? false;

/// Reads a weight typed with a dot or a comma. Null when it is not a weight above 0.
double? readKg(String s) {
  final v = double.tryParse(s.trim().replaceAll(',', '.'));
  return v != null && v > 0 && v < 10000 ? v : null;
}

/// A draft that only touches the catch on Save.
class EditScreen extends StatefulWidget {
  const EditScreen(this.c, {super.key});
  final Catch c;
  @override
  State<EditScreen> createState() => _EditState();
}

class _EditState extends State<EditScreen> {
  late String _fish = widget.c.fish, _fate = widget.c.fate, _bait = widget.c.bait, _method = widget.c.method;
  late bool _baitOther = _bait.isNotEmpty && !baits.contains(_bait), _methodOther = _method.isNotEmpty && !methods.contains(_method), _hide = widget.c.hideBait;
  late SeePlace _see = widget.c.see;
  late DateTime _day = widget.c.caughtAt;
  late final _cm = _field('${widget.c.cm}'), _kg = _field(widget.c.kg == null ? '' : kgText(widget.c.kg!)), _place = _field(widget.c.place), _notes = _field(widget.c.notes);
  late final _baitText = _field(_baitOther ? _bait : ''), _methodText = _field(_methodOther ? _method : '');
  bool _saving = false;

  TextEditingController _field(String s) => TextEditingController(text: s)..addListener(() => setState(() {}));

  @override
  void dispose() {
    for (final f in [_cm, _kg, _place, _notes, _baitText, _methodText]) {
      f.dispose();
    }
    super.dispose();
  }

  String? get _wrong {
    final cm = int.tryParse(_cm.text) ?? 0;
    if (cm < 1 || cm > AppState.maxCm) return 'lenBad';
    if (_kg.text.trim().isNotEmpty && readKg(_kg.text) == null) return 'kgBad';
    return _day.isAfter(DateTime.now()) ? 'dayBad' : null;
  }

  Catch get _draft {
    final bait = _baitOther ? _baitText.text.trim() : _bait, now = App.read(context).byId(widget.c.id) ?? widget.c;
    return now.copyWith(
      fish: _fish,
      cm: int.tryParse(_cm.text) ?? 0,
      kg: () => readKg(_kg.text),
      bait: bait,
      hideBait: _hide && bait.isNotEmpty,
      method: _methodOther ? _methodText.text.trim() : _method,
      place: _place.text.trim(),
      see: _see,
      caughtAt: _day,
      fate: _fate,
      notes: _notes.text.trim(),
    );
  }

  bool get _changed {
    final a = _draft.toRow(), b = (App.read(context).byId(widget.c.id) ?? widget.c).toRow();
    return a.keys.any((k) => a[k] != b[k]) || (_wrong != null && _cm.text != '${widget.c.cm}') || (_kg.text.trim().isNotEmpty && readKg(_kg.text) == null);
  }

  Future<void> _try(Future<void> Function(AppState) job, String done, bool deleted) async {
    final app = App.read(context);
    setState(() => _saving = true);
    try {
      await job(app);
    } catch (_) {
      if (!mounted) return;
      setState(() => _saving = false);
      say(context, app.t('saveBad'), good: false);
      return;
    }
    if (!mounted) return;
    say(context, app.t(done));
    Navigator.pop(context, deleted);
  }

  Future<void> _back() async {
    final app = App.read(context);
    if (!_changed || await ask(context, title: app.t('disT'), text: app.t('disP'), no: app.t('disNo'), yes: app.t('disB'))) {
      if (mounted) Navigator.pop(context, false);
    }
  }

  Future<void> _delete() async {
    final app = App.read(context);
    if (await ask(context, title: app.t('delT'), text: app.t('delP1'), no: app.t('delNo'), yes: app.t('del'), danger: true) && mounted) {
      await _try((a) => a.delete(widget.c), 'deleted', true);
    }
  }

  Future<void> _pickDay() async {
    final now = DateTime.now(), d = await showDatePicker(context: context, initialDate: _day.isAfter(now) ? now : _day, firstDate: DateTime(1950), lastDate: now);
    if (d == null) return;
    final t = DateTime(d.year, d.month, d.day, _day.hour, _day.minute);
    setState(() => _day = t.isAfter(now) ? now : t);
  }

  @override
  Widget build(BuildContext context) {
    final app = App.of(context), wrong = _wrong, bait = _baitOther ? _baitText.text.trim() : _bait;
    Widget part(String word, Widget child) => Padding(
      padding: const EdgeInsets.only(top: 18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(app.t(word), style: type(18, weight: 700)),
          const SizedBox(height: 9),
          child,
        ],
      ),
    );
    Widget chips(List<String> l, String value, bool other, void Function(String, bool) pick) => Wrap(
      spacing: 8,
      runSpacing: 8,
      children: [
        for (final i in [...l, 'other']) _Chip(app.t(i), on: i == 'other' ? other : !other && value == i, onTap: () => i == 'other' ? pick('', !other) : pick(value == i ? '' : i, false)),
      ],
    );
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (done, _) {
        if (!done && !_saving) _back();
      },
      child: Scaffold(
        body: Column(
          children: [
            Bar(app.t('edit'), backLabel: app.t('cardBack'), onBack: _back),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(24, 0, 24, 16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(app.t('fishName'), style: type(18, weight: 700)),
                    const SizedBox(height: 9),
                    Press(
                      color: C.track,
                      border: const BorderSide(color: C.line, width: 2),
                      onTap: () async {
                        final f = await Navigator.push(context, MaterialPageRoute<String>(builder: (_) => const PickFishPage()));
                        if (f != null) setState(() => _fish = f);
                      },
                      child: Padding(
                        padding: const EdgeInsets.fromLTRB(8, 8, 14, 8),
                        child: Row(
                          children: [
                            Container(
                              width: 96,
                              height: 52,
                              alignment: Alignment.center,
                              decoration: BoxDecoration(color: C.stage, borderRadius: BorderRadius.circular(11)),
                              child: FishPic(artOf(_fish), 80),
                            ),
                            const SizedBox(width: 14),
                            Expanded(child: Text(app.fishName(_fish), style: type(18, weight: 700))),
                            Text(app.t('change'), style: type(16, weight: 700, color: C.deep)),
                          ],
                        ),
                      ),
                    ),
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Expanded(child: part('length', Field(_cm, label: app.t('length'), unit: 'cm', style: tape(38), number: true, max: 3))),
                        const SizedBox(width: 12),
                        Expanded(child: part('weight', Field(_kg, label: app.t('weight'), unit: 'kg', style: type(22, weight: 700, color: C.ink), number: true, decimal: true, max: 7))),
                      ],
                    ),
                    if (wrong != null)
                      Padding(
                        padding: const EdgeInsets.only(top: 12),
                        child: Semantics(liveRegion: true, child: Text(app.t(wrong), style: type(17, weight: 600, color: C.red))),
                      ),
                    part('bait', chips(baits, _bait, _baitOther, (v, o) => setState(() {
                      _bait = v;
                      _baitOther = o;
                    }))),
                    if (_baitOther) ...[const SizedBox(height: 10), Field(_baitText, label: app.t('otherBait'), max: 40)],
                    if (bait.isNotEmpty) ...[
                      const SizedBox(height: 8),
                      Align(
                        alignment: Alignment.centerLeft,
                        child: _Chip(app.t('hideBait'), on: _hide, icon: 'eye', onTap: () => setState(() => _hide = !_hide)),
                      ),
                    ],
                    part('method', chips(methods, _method, _methodOther, (v, o) => setState(() {
                      _method = v;
                      _methodOther = o;
                    }))),
                    if (_methodOther) ...[const SizedBox(height: 10), Field(_methodText, label: app.t('otherMethod'), max: 40)],
                    part('place', Field(_place, label: app.t('placeP'), max: 60)),
                    if (_place.text.trim().isNotEmpty) ...[
                      part('where', Seg({for (final s in SeePlace.values) s: app.t(s.name)}, _see, (v) => setState(() => _see = v))),
                      const SizedBox(height: 8),
                      Text(app.t('soloP'), style: type(16, color: C.muted, height: 1.35)),
                    ],
                    part(
                      'date',
                      Press(
                        color: C.track,
                        radius: 14,
                        border: const BorderSide(color: C.line, width: 2),
                        onTap: _pickDay,
                        child: Container(
                          constraints: const BoxConstraints(minHeight: 52),
                          padding: const EdgeInsets.symmetric(horizontal: 14),
                          alignment: Alignment.centerLeft,
                          child: Text(dayText(_day, app.lang)),
                        ),
                      ),
                    ),
                    part('fate', Seg({'kept': app.t('kept'), 'released': app.t('released')}, _fate, (v) => setState(() => _fate = _fate == v ? '' : v))),
                    part('notes', Field(_notes, label: app.t('notesP'), max: 200, lines: 3)),
                    const SizedBox(height: 18),
                    Btn(app.t('del'), kind: Kind.danger, onTap: _saving ? null : _delete),
                  ],
                ),
              ),
            ),
            Foot(child: Btn(app.t('save'), onTap: _saving || wrong != null || !_changed ? null : () => _try((a) => a.update(_draft), 'saved', false))),
          ],
        ),
      ),
    );
  }
}

class _Chip extends StatelessWidget {
  const _Chip(this.text, {required this.on, required this.onTap, this.icon});
  final String text;
  final String? icon;
  final bool on;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Press(
    onTap: onTap,
    selected: on,
    radius: 14,
    color: on ? C.deep : C.track,
    border: BorderSide(color: on ? C.deep : C.line, width: 2),
    child: Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (icon != null) ...[Ico(icon!, size: 20, color: on ? C.on : C.ink), const SizedBox(width: 8)],
          Flexible(child: Text(text, style: type(17, weight: 600, color: on ? C.on : C.ink))),
        ],
      ),
    ),
  );
}

/// The bar at the bottom of a page that holds its main button.
class Foot extends StatelessWidget {
  const Foot({super.key, required this.child});
  final Widget child;
  @override
  Widget build(BuildContext context) => Container(
    width: double.infinity,
    padding: EdgeInsets.fromLTRB(24, 12, 24, 16 + MediaQuery.paddingOf(context).bottom),
    decoration: const BoxDecoration(
      color: C.paper,
      border: Border(top: BorderSide(color: C.line)),
    ),
    child: child,
  );
}

class Field extends StatelessWidget {
  const Field(this.text, {super.key, required this.label, this.unit, this.style, this.number = false, this.decimal = false, this.max = 60, this.lines = 1, this.icon});
  final TextEditingController text;
  final String label;
  final String? unit, icon;
  final TextStyle? style;
  final bool number, decimal;
  final int max, lines;
  @override
  Widget build(BuildContext context) {
    OutlineInputBorder edge(Color c) => OutlineInputBorder(
      borderRadius: BorderRadius.circular(14),
      borderSide: BorderSide(color: c, width: 2),
    );
    return TextField(
      controller: text,
      minLines: lines,
      maxLines: lines,
      keyboardType: number ? TextInputType.numberWithOptions(decimal: decimal) : (lines > 1 ? TextInputType.multiline : TextInputType.text),
      textCapitalization: number || icon != null ? TextCapitalization.none : TextCapitalization.sentences,
      inputFormatters: [LengthLimitingTextInputFormatter(max), if (number) FilteringTextInputFormatter.allow(RegExp(decimal ? '[0-9.,]' : '[0-9]'))],
      style: style ?? type(17, color: C.ink),
      decoration: InputDecoration(
        filled: true,
        fillColor: C.track,
        hintText: number ? null : label,
        hintStyle: type(17, color: C.muted),
        contentPadding: EdgeInsets.symmetric(horizontal: 14, vertical: number ? 10 : 14),
        constraints: BoxConstraints(minHeight: number ? 62 : 52),
        suffixIcon: unit == null
            ? null
            : Padding(
                padding: const EdgeInsets.only(right: 14),
                child: Text(unit!, style: type(17, weight: 600, color: C.muted)),
              ),
        suffixIconConstraints: const BoxConstraints(),
        prefixIcon: icon == null ? null : Padding(padding: const EdgeInsets.only(left: 14, right: 10), child: Ico(icon!, color: C.muted)),
        prefixIconConstraints: const BoxConstraints(),
        enabledBorder: edge(C.line),
        focusedBorder: edge(C.deep),
      ),
    );
  }
}
