import 'package:material_ui/material_ui.dart';

import '../core/fish.dart';
import '../core/look.dart';
import '../data/app_state.dart';
import '../data/catch.dart';
import 'edit_screen.dart';

/// The tank is full: choose which fish moves to the collection.
class SwapTank extends StatefulWidget {
  const SwapTank({super.key, required this.fish, required this.onBack, required this.onSwap, this.onCollection, this.busy = false});
  final String fish;
  final VoidCallback onBack;
  final ValueChanged<Catch> onSwap;
  final VoidCallback? onCollection;
  final bool busy;
  @override
  State<SwapTank> createState() => _SwapState();
}

class _SwapState extends State<SwapTank> {
  String? _out;
  @override
  Widget build(BuildContext context) {
    final app = App.of(context), v = {'f': app.fishIn(widget.fish)}, tank = app.tank, out = tank.where((c) => c.id == _out).firstOrNull;
    Widget cell(Catch c) {
      final art = artOf(c.fish), on = c.id == _out;
      return Press(
        radius: 20,
        selected: on,
        color: on ? C.bar : Colors.transparent,
        border: BorderSide(color: on ? C.deep : Colors.transparent, width: 3),
        onTap: () => setState(() => _out = c.id),
        child: Container(
          constraints: const BoxConstraints(minHeight: 104),
          padding: const EdgeInsets.fromLTRB(10, 14, 10, 10),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.end,
            children: [
              FishPic(art, (art.w * c.cm / art.cm).clamp(20, 140)),
              const SizedBox(height: 6),
              Text('${app.fishName(c.fish)}, ${c.cm} cm', textAlign: TextAlign.center, style: type(16, weight: 600, color: Colors.white, height: 1.2)),
            ],
          ),
        ),
      );
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Bar(app.t('c.fullT'), backLabel: app.t('c.back'), onBack: widget.onBack),
        Padding(
          padding: const EdgeInsets.fromLTRB(24, 0, 24, 14),
          child: Text(app.t('c.fullP', v), style: type(17, color: C.muted, height: 1.4)),
        ),
        Expanded(
          child: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(24, 0, 24, 16),
            child: DecoratedBox(
              decoration: BoxDecoration(color: C.stage, borderRadius: BorderRadius.circular(20)),
              child: Column(
                children: [
                  for (var i = 0; i < tank.length; i += 2)
                    IntrinsicHeight(
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          Expanded(child: cell(tank[i])),
                          Expanded(child: i + 1 < tank.length ? cell(tank[i + 1]) : const SizedBox()),
                        ],
                      ),
                    ),
                ],
              ),
            ),
          ),
        ),
        Foot(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Btn(out == null ? app.t('c.pickOne') : app.t('c.swap', v), onTap: out == null || widget.busy ? null : () => widget.onSwap(out)),
              if (widget.onCollection != null) Btn(app.t('c.toBook', v), kind: Kind.text, onTap: widget.busy ? null : widget.onCollection),
            ],
          ),
        ),
      ],
    );
  }
}
