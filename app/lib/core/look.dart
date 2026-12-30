import 'package:flutter_svg/flutter_svg.dart';
import 'package:material_ui/material_ui.dart';

import '../art/swim.dart';
import 'fish.dart';
import 'icons.dart';

/// Colours of the approved design. Yellow is only for measuring.
abstract final class C {
  static const ink = Color(0xFFE6F2FA), muted = Color(0xFFA8C6DA);
  static const bar = Color(0xFF051A2E), paper = Color(0xFF0A2845), sheet = Color(0xFF0E3557), stage = Color(0xFF2B6F9F), desk = Color(0xFF9CC0D4);
  static const deep = Color(0xFF6FCDF4), on = Color(0xFF051A2E), shallow = Color(0xFF1B5280), track = Color(0xFF071F37), line = Color(0xFF2A5A82);
  static const board = Color(0xFFFFC42E), leaf = Color(0xFF74E3AC), red = Color(0xFFFFA292);
}

TextStyle type(double size, {double weight = 400, Color? color, double height = 1.3, double spacing = 0, String family = 'Sofia Sans'}) => TextStyle(
  fontFamily: family,
  fontSize: size,
  color: color,
  height: height,
  letterSpacing: spacing,
  fontWeight: FontWeight.values[(weight / 100).round().clamp(1, 9) - 1],
  fontVariations: [FontVariation('wght', weight)],
);
TextStyle title([double size = 27, Color? color]) => type(size, weight: 750, height: 1.1, spacing: -.015 * size, color: color);

/// The tall narrow numbers on the measuring board.
TextStyle tape(double size, {double weight = 800, Color color = C.board, double height = 1}) =>
    type(size, weight: weight, color: color, height: height, family: 'Sofia Sans Extra Condensed');

final pizhyTheme = ThemeData(
  brightness: Brightness.dark,
  scaffoldBackgroundColor: C.paper,
  fontFamily: 'Sofia Sans',
  colorScheme: const ColorScheme.dark(primary: C.deep, onPrimary: C.on, surface: C.sheet, onSurface: C.ink, error: C.red),
  textTheme: TextTheme(bodyMedium: type(17, color: C.ink)),
  textSelectionTheme: const TextSelectionThemeData(cursorColor: C.deep, selectionHandleColor: C.deep, selectionColor: Color(0x556FCDF4)),
);

/// The phone lies on its side.
bool isWide(BuildContext c) {
  final s = MediaQuery.sizeOf(c);
  return s.width >= 560 && s.width > s.height * 1.2;
}

/// Keeps a page with text at a comfortable width when the phone lies on its side.
class Narrow extends StatelessWidget {
  const Narrow(this.child, {super.key});
  final Widget child;
  @override
  Widget build(BuildContext context) => ColoredBox(
    color: C.paper,
    child: Center(child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 620), child: child)),
  );
}

/// Makes white words readable at the top of a picture.
class TopShade extends StatelessWidget {
  const TopShade({super.key});
  @override
  Widget build(BuildContext context) => IgnorePointer(
    child: DecoratedBox(
      decoration: BoxDecoration(
        gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, stops: const [0, .55, 1], colors: [C.bar.withValues(alpha: .82), C.bar.withValues(alpha: .5), C.bar.withValues(alpha: 0)]),
      ),
    ),
  );
}

class Ico extends StatelessWidget {
  const Ico(this.name, {super.key, this.size = 24, this.color = C.ink});
  final String name;
  final double size;
  final Color color;
  @override
  Widget build(BuildContext context) => SvgPicture.string(
    icons[name]!.replaceAll('#ffffff', '#${(color.toARGB32() & 0xFFFFFF).toRadixString(16).padLeft(6, '0')}'),
    width: size,
    height: size,
    excludeFromSemantics: true,
  );
}

/// Anything that can be pressed: a round-cornered, coloured area that says what it is to a screen reader.
class Press extends StatelessWidget {
  const Press({super.key, required this.onTap, required this.child, this.label, this.color = Colors.transparent, this.radius = 16, this.selected, this.border});
  final VoidCallback? onTap;
  final Widget child;
  final String? label;
  final Color color;
  final double radius;
  final bool? selected;
  final BorderSide? border;
  ShapeBorder get _shape => RoundedRectangleBorder(borderRadius: BorderRadius.circular(radius), side: border ?? BorderSide.none);
  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    enabled: onTap != null,
    selected: selected,
    label: label,
    excludeSemantics: label != null,
    onTap: onTap,
    child: Material(
      color: color,
      // see-through ones must not cut the text that starts in their corner
      clipBehavior: color == Colors.transparent ? Clip.none : Clip.antiAlias,
      shape: _shape,
      child: InkWell(onTap: onTap, customBorder: _shape, excludeFromSemantics: true, child: child),
    ),
  );
}

enum Kind { main, soft, sheet, text, danger }

class Btn extends StatelessWidget {
  const Btn(this.text, {super.key, required this.onTap, this.kind = Kind.main, this.icon, this.height = 56, this.size = 18});
  final String text;
  final VoidCallback? onTap;
  final Kind kind;
  final String? icon;
  final double height, size;
  @override
  Widget build(BuildContext context) {
    final off = onTap == null;
    final (bg, fg) = switch (kind) {
      _ when off => (C.line, C.muted),
      Kind.main => (C.deep, C.on),
      Kind.soft => (C.shallow, C.ink),
      Kind.sheet => (C.sheet, C.ink),
      Kind.text => (Colors.transparent, C.deep),
      Kind.danger => (Colors.transparent, C.red),
    };
    return Press(
      onTap: onTap,
      color: bg,
      child: ConstrainedBox(
        constraints: BoxConstraints(minHeight: height),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              if (icon != null) ...[Ico(icon!, size: 22, color: fg), const SizedBox(width: 9)],
              Flexible(
                child: Text(
                  text,
                  textAlign: TextAlign.center,
                  style: type(size, weight: 700, color: fg, height: 1.2),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class IconBtn extends StatelessWidget {
  const IconBtn(this.icon, this.label, {super.key, required this.onTap, this.color = Colors.transparent, this.fg = C.ink, this.size = 48, this.radius = 14});
  final String icon, label;
  final VoidCallback? onTap;
  final Color color, fg;
  final double size, radius;
  @override
  Widget build(BuildContext context) => Press(
    onTap: onTap,
    label: label,
    color: color,
    radius: radius,
    child: SizedBox.square(
      dimension: size,
      child: Center(child: Ico(icon, color: fg)),
    ),
  );
}

/// Bar with a back button and a title, below the phone's own status bar.
class Bar extends StatelessWidget {
  const Bar(this.text, {super.key, this.onBack, this.backLabel = '', this.icon = 'back'});
  final String text, backLabel, icon;
  final VoidCallback? onBack;
  @override
  Widget build(BuildContext context) => Padding(
    padding: EdgeInsets.fromLTRB(12, MediaQuery.paddingOf(context).top + 6, 16, 8),
    child: Row(
      children: [
        if (onBack != null) ...[IconBtn(icon, backLabel, onTap: onBack), const SizedBox(width: 4)] else const SizedBox(width: 12, height: 48),
        Expanded(
          child: Semantics(header: true, child: Text(text, style: type(22, weight: 700, height: 1.1, spacing: -.2))),
        ),
      ],
    ),
  );
}

/// The dark panel at the bottom with round top corners.
class Panel extends StatelessWidget {
  const Panel({super.key, required this.child, this.padding = const EdgeInsets.fromLTRB(24, 26, 24, 24)});
  final Widget child;
  final EdgeInsets padding;
  @override
  Widget build(BuildContext context) => Material(
    color: C.sheet,
    borderRadius: const BorderRadius.vertical(top: Radius.circular(28)),
    child: Padding(
      padding: padding.copyWith(bottom: padding.bottom + MediaQuery.paddingOf(context).bottom),
      child: SizedBox(width: double.infinity, child: child),
    ),
  );
}

/// Buttons side by side, one chosen.
class Seg<T> extends StatelessWidget {
  const Seg(this.items, this.value, this.onPick, {super.key});
  final Map<T, String> items;
  final T value;
  final ValueChanged<T> onPick;
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.all(4),
    decoration: BoxDecoration(color: C.track, borderRadius: BorderRadius.circular(15)),
    child: Row(
      children: [
        for (final e in items.entries)
          Expanded(
            child: Press(
              onTap: () => onPick(e.key),
              selected: e.key == value,
              radius: 12,
              color: e.key == value ? C.deep : Colors.transparent,
              child: Container(
                constraints: const BoxConstraints(minHeight: 46),
                alignment: Alignment.center,
                child: Text(
                  e.value,
                  textAlign: TextAlign.center,
                  style: type(16.5, weight: 600, color: e.key == value ? C.on : C.ink, height: 1.15),
                ),
              ),
            ),
          ),
      ],
    ),
  );
}

/// A still picture of a fish, [width] wide, facing right or [left].
class FishPic extends StatelessWidget {
  const FishPic(this.art, this.width, {super.key, this.left = false, this.tint});
  final FishArt art;
  final double width;
  final bool left;
  final Color? tint;
  @override
  Widget build(BuildContext context) {
    final Widget p = CustomPaint(size: Size(width, width * art.h / art.w), painter: _FishPainter(art, left, MediaQuery.devicePixelRatioOf(context)));
    return tint == null ? p : ColorFiltered(colorFilter: ColorFilter.mode(tint!, BlendMode.srcIn), child: p);
  }
}

class _FishPainter extends CustomPainter {
  _FishPainter(this.art, this.left, this.ratio);
  final FishArt art;
  final bool left;
  final double ratio;
  @override
  void paint(Canvas c, Size s) {
    if (left) {
      c
        ..translate(s.width, 0)
        ..scale(-1, 1);
    }
    paintFish(c, art, Offset.zero & s, s.width / art.w * ratio);
  }

  @override
  bool shouldRepaint(_FishPainter o) => o.art != art || o.left != left || o.ratio != ratio;
}

/// Asks a question in a panel. True when the user pressed [yes].
Future<bool> ask(BuildContext context, {required String title, required String text, required String no, required String yes, bool danger = false}) async =>
    await showModalBottomSheet<bool>(
      context: context,
      backgroundColor: Colors.transparent,
      isScrollControlled: true,
      barrierColor: const Color(0xA8020D18),
      builder: (c) => Panel(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(title, style: _askTitle),
            const SizedBox(height: 8),
            Text(text, style: type(17, color: C.muted, height: 1.4)),
            const SizedBox(height: 18),
            Btn(no, onTap: () => Navigator.pop(c, false)),
            const SizedBox(height: 10),
            Btn(yes, kind: danger ? Kind.danger : Kind.soft, onTap: () => Navigator.pop(c, true)),
          ],
        ),
      ),
    ) ??
    false;
final _askTitle = title();

OverlayEntry? _note;

/// A short message near the top, with an optional button.
void say(BuildContext context, String text, {bool good = true, String? action, VoidCallback? onAction}) {
  _note?.remove();
  // a message can also be sent from the navigator itself, after its screens were closed
  final overlay = context is StatefulElement && context.state is NavigatorState ? (context.state as NavigatorState).overlay! : Overlay.of(context, rootOverlay: true);
  late final OverlayEntry e;
  void close() {
    if (_note != e) return;
    _note = null;
    e.remove();
  }

  _note = e = OverlayEntry(
    builder: (c) => Positioned(
      left: 16,
      right: 16,
      top: MediaQuery.paddingOf(c).top + 70,
      child: IgnorePointer(
        ignoring: action == null,
        child: Center(
          child: Semantics(
            liveRegion: true,
            child: Material(
              color: C.bar,
              borderRadius: BorderRadius.circular(14),
              child: Padding(
                padding: EdgeInsets.fromLTRB(16, action == null ? 11 : 0, action == null ? 18 : 4, action == null ? 11 : 0),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Ico(good ? 'check' : 'info', size: 20, color: good ? C.leaf : C.red),
                    const SizedBox(width: 9),
                    Flexible(
                      child: Text(text, style: type(17, weight: 650, color: Colors.white)),
                    ),
                    if (action != null)
                      Press(
                        onTap: () {
                          close();
                          onAction!();
                        },
                        child: Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 13),
                          child: Text(action, style: type(17, weight: 700, color: C.deep)),
                        ),
                      ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    ),
  );
  overlay.insert(e);
  Future.delayed(Duration(seconds: action == null ? 3 : 6), close);
}
