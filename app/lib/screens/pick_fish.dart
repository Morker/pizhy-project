import 'package:material_ui/material_ui.dart';

import '../core/fish.dart';
import '../core/look.dart';
import '../data/app_state.dart';
import 'edit_screen.dart';

/// Choose a fish by name. Pops with the fish id.
class PickFishPage extends StatelessWidget {
  const PickFishPage({super.key});
  @override
  Widget build(BuildContext context) => Scaffold(
    body: PickFish(onBack: () => Navigator.pop(context), onPick: (f) => Navigator.pop(context, f)),
  );
}

class PickFish extends StatefulWidget {
  const PickFish({super.key, required this.onBack, required this.onPick, this.photo});
  final VoidCallback onBack;
  final ValueChanged<String> onPick;
  final Widget? photo;
  @override
  State<PickFish> createState() => _PickState();
}

class _PickState extends State<PickFish> {
  late final _text = TextEditingController()..addListener(() => setState(() {}));
  String _water = '';

  @override
  void dispose() {
    _text.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final app = App.of(context), hits = searchFish(_text.text, _water), typing = MediaQuery.viewInsetsOf(context).bottom > 0;
    return Column(
      children: [
        Bar(app.t('c.which'), backLabel: app.t('c.back'), onBack: widget.onBack),
        if (widget.photo != null && !typing)
          Padding(
            padding: const EdgeInsets.fromLTRB(24, 0, 24, 14),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(20),
              child: SizedBox(height: 132, width: double.infinity, child: widget.photo),
            ),
          ),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 24),
          child: Field(_text, label: app.t('c.search'), icon: 'search'),
        ),
        Container(
          margin: const EdgeInsets.only(top: 4),
          width: double.infinity,
          decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: C.line))),
          child: SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 14),
            child: Row(
              children: [
                for (final (k, word) in const [('', 'c.all'), ('f', 'c.fresh'), ('b', 'c.brackish'), ('s', 'c.sea')])
                  Press(
                    radius: 0,
                    selected: _water == k,
                    onTap: () => setState(() => _water = k),
                    child: Container(
                      constraints: const BoxConstraints(minHeight: 48),
                      margin: const EdgeInsets.symmetric(horizontal: 10),
                      alignment: Alignment.center,
                      decoration: BoxDecoration(border: Border(bottom: BorderSide(color: _water == k ? C.deep : Colors.transparent, width: 3))),
                      child: Text(app.t(word), style: type(17, weight: 600, color: _water == k ? C.ink : C.muted)),
                    ),
                  ),
              ],
            ),
          ),
        ),
        Expanded(
          child: hits.isEmpty
              ? SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(24, 34, 24, 24),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Text(app.t('c.noneT', {'q': _text.text.trim()}), style: title(23)),
                      const SizedBox(height: 8),
                      Text(app.t('c.noneP'), style: type(17, color: C.muted, height: 1.4)),
                    ],
                  ),
                )
              : ListView.builder(
                  padding: const EdgeInsets.symmetric(horizontal: 24),
                  itemCount: hits.length,
                  itemBuilder: (_, i) {
                    final f = hits[i];
                    return Press(
                      radius: 0,
                      onTap: () => widget.onPick(f.id),
                      child: Container(
                        constraints: const BoxConstraints(minHeight: 78),
                        decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: C.line))),
                        child: Row(
                          children: [
                            Container(
                              width: 92,
                              height: 58,
                              alignment: Alignment.center,
                              decoration: BoxDecoration(color: C.stage, borderRadius: BorderRadius.circular(12)),
                              child: FishPic(f.art ?? plainArt, 80),
                            ),
                            const SizedBox(width: 16),
                            Expanded(
                              child: Column(
                                mainAxisAlignment: MainAxisAlignment.center,
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(f.ms, style: type(20, weight: 700, height: 1.15)),
                                  if (f.en != f.ms) Text(f.en, style: type(16, color: C.muted)),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
        ),
        Foot(child: Btn(app.t('c.dontKnow'), kind: Kind.soft, onTap: () => widget.onPick(unknownId))),
      ],
    );
  }
}
