import 'dart:typed_data';

import 'package:material_ui/material_ui.dart';

import '../core/fish.dart';
import '../core/look.dart';
import '../data/app_state.dart';
import '../data/catch.dart';
import 'edit_screen.dart';

const _months = [
  ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'],
];
const _long = [
  ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'],
];
String dayText(DateTime d, int lang, {bool year = true}) => '${d.day} ${_months[lang][d.month - 1]}${year ? ' ${d.year}' : ''}';
String monthText(DateTime d, int lang) => '${_long[lang][d.month - 1]} ${d.year}';
String kgText(double kg) => kg == kg.roundToDouble() ? '${kg.round()}' : '$kg';

/// The user's photo of a catch.
class CatchPhoto extends StatefulWidget {
  const CatchPhoto(this.c, {super.key, this.fit = BoxFit.cover});
  final Catch c;
  final BoxFit fit;
  @override
  State<CatchPhoto> createState() => _CatchPhotoState();
}

class _CatchPhotoState extends State<CatchPhoto> {
  late final _photo = App.read(context).store.photo(widget.c.photo);
  @override
  Widget build(BuildContext context) {
    final app = App.of(context);
    final gone = Container(
      color: C.track,
      alignment: Alignment.center,
      child: Text(app.t('photoGone'), style: type(16, weight: 600, color: C.muted)),
    );
    return FutureBuilder(
      future: _photo,
      builder: (_, s) => switch (s) {
        AsyncSnapshot(data: final b?) => PhotoView(b, fit: widget.fit, label: app.t('photoOf'), broken: gone),
        AsyncSnapshot(connectionState: ConnectionState.done) => gone,
        _ => const ColoredBox(color: C.track, child: SizedBox.expand()),
      },
    );
  }
}

/// A photo that fills its box.
class PhotoView extends StatelessWidget {
  const PhotoView(this.bytes, {super.key, this.fit = BoxFit.cover, this.label, this.broken = const SizedBox()});
  final Uint8List bytes;
  final BoxFit fit;
  final String? label;
  final Widget broken;
  @override
  Widget build(BuildContext context) => Image.memory(
    bytes,
    fit: fit,
    width: double.infinity,
    height: double.infinity,
    gaplessPlayback: true,
    filterQuality: FilterQuality.medium,
    semanticLabel: label,
    errorBuilder: (_, _, _) => broken,
  );
}

/// Everything about one catch.
class CatchCard extends StatelessWidget {
  const CatchCard(this.c, {super.key, required this.onClose, this.onMove, this.onPutIn, this.onSee});
  final Catch c;
  final VoidCallback onClose;
  final VoidCallback? onMove, onPutIn, onSee;

  @override
  Widget build(BuildContext context) {
    final app = App.of(context), f = fishById(c.fish), has = c.kg != null || c.bait.isNotEmpty || c.place.isNotEmpty;
    Widget small(String icon, String s) => Row(
      children: [
        if (icon.isNotEmpty) ...[Ico(icon, size: 15, color: C.muted), const SizedBox(width: 5)],
        Flexible(child: Text(s, style: type(14, weight: 500, color: C.muted))),
      ],
    );
    final facts = [
      ('date', dayText(c.caughtAt, app.lang), null),
      if (c.kg != null) ('weight', '${kgText(c.kg!)} kg', null),
      if (c.bait.isNotEmpty) ('bait', app.said(c.bait), c.hideBait ? small('eye', app.t('onlyYou')) : null),
      if (c.method.isNotEmpty) ('method', app.said(c.method), null),
      if (c.place.isNotEmpty) ('place', c.place, c.see == SeePlace.nobody ? small('eye', app.t('onlyYou')) : null),
      if (c.fate.isNotEmpty) ('fate', app.t(c.fate), null),
    ];
    Widget cell((String, String, Widget?) e) => Container(
      padding: const EdgeInsets.only(top: 7, bottom: 8),
      decoration: const BoxDecoration(border: Border(top: BorderSide(color: C.line))),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(app.t(e.$1), style: type(15, color: C.muted, height: 1.2)),
          Text(e.$2, style: type(17, weight: 650, height: 1.25)),
          ?e.$3,
        ],
      ),
    );
    final wide = isWide(context), size = MediaQuery.sizeOf(context);
    return ConstrainedBox(
      constraints: wide ? BoxConstraints(maxWidth: 340, maxHeight: size.height) : BoxConstraints(maxHeight: size.height * .72),
      child: Panel(
        padding: const EdgeInsets.fromLTRB(20, 16, 20, 18),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Flexible(
              child: SingleChildScrollView(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    ClipRRect(
                      borderRadius: BorderRadius.circular(16),
                      child: SizedBox(
                        height: wide ? 110 : 150,
                        child: Stack(
                          children: [
                            Positioned.fill(
                              child: GestureDetector(
                                onTap: () => Navigator.push(context, MaterialPageRoute<void>(builder: (_) => _FullPhoto(c))),
                                child: CatchPhoto(c),
                              ),
                            ),
                            Positioned(right: 6, top: 6, child: IconBtn('x', app.t('cardClose'), color: C.bar, onTap: onClose)),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 14),
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(app.fishName(c.fish), style: title(29)),
                              if (f != null && f.en != f.ms) Text(f.en, style: type(17, color: C.muted)),
                            ],
                          ),
                        ),
                        Text.rich(
                          TextSpan(
                            text: '${c.cm}',
                            style: tape(60, height: .9),
                            children: [TextSpan(text: ' cm', style: tape(24, weight: 700))],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Row(
                      children: [
                        Ico('wait', size: 19, color: C.muted),
                        const SizedBox(width: 6),
                        Flexible(child: Text(app.t(c.fromCamera ? 'photoWait' : 'photoWaitG'), style: type(16, weight: 600, color: C.muted))),
                      ],
                    ),
                    const SizedBox(height: 12),
                    for (var i = 0; i < facts.length; i += 2)
                      IntrinsicHeight(
                        child: Row(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            Expanded(child: cell(facts[i])),
                            const SizedBox(width: 20),
                            Expanded(child: i + 1 < facts.length ? cell(facts[i + 1]) : const SizedBox()),
                          ],
                        ),
                      ),
                    if (c.notes.isNotEmpty)
                      Container(
                        padding: const EdgeInsets.symmetric(vertical: 8),
                        decoration: const BoxDecoration(border: Border(top: BorderSide(color: C.line))),
                        child: Text(c.notes),
                      ),
                    if (!has) Text(app.t('noDetails'), style: type(17, color: C.muted)),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  flex: 20,
                  child: Btn(
                    app.t(has ? 'edit' : 'addD'),
                    kind: Kind.soft,
                    height: 50,
                    size: 17,
                    onTap: () async {
                      if (await openEditor(context, c)) onClose();
                    },
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  flex: 27,
                  child: onMove != null
                      ? Btn(app.t('move'), kind: Kind.soft, height: 50, size: 17, onTap: onMove)
                      : onSee != null
                      ? Btn(app.t('seeIn'), kind: Kind.soft, height: 50, size: 17, onTap: onSee)
                      : Btn(app.t('putIn'), height: 50, size: 17, onTap: onPutIn),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _FullPhoto extends StatelessWidget {
  const _FullPhoto(this.c);
  final Catch c;
  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: C.bar,
    body: Stack(
      children: [
        Positioned.fill(
          child: InteractiveViewer(
            maxScale: 5,
            child: CatchPhoto(c, fit: BoxFit.contain),
          ),
        ),
        Positioned(
          left: 12,
          top: MediaQuery.paddingOf(context).top + 6,
          child: IconBtn('x', App.of(context).t('close'), color: C.bar, onTap: () => Navigator.pop(context)),
        ),
      ],
    ),
  );
}
