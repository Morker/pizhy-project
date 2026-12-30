import 'package:flutter/gestures.dart';
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../core/look.dart';
import '../data/app_state.dart';
import '../data/device.dart' as device;

/// The privacy policy, from assets/policy. Reads only what those files use: headings, lists, two-column tables,
/// **bold** and [links](address).
class PolicyScreen extends StatefulWidget {
  const PolicyScreen({super.key, this.onBack});

  /// Instead of going back to the screen before.
  final VoidCallback? onBack;
  static void open(BuildContext context) => Navigator.push(context, MaterialPageRoute<void>(builder: (_) => const PolicyScreen()));
  @override
  State<PolicyScreen> createState() => _PolicyState();
}

class _PolicyState extends State<PolicyScreen> {
  static const _files = ['en', 'ms'];
  final _links = <TapGestureRecognizer>[];
  late int _lang = App.read(context).lang;
  List<String>? _lines;

  @override
  void initState() {
    super.initState();
    _read(_lang);
  }

  @override
  void dispose() {
    _drop();
    super.dispose();
  }

  void _drop() {
    for (final l in _links) {
      l.dispose();
    }
    _links.clear();
  }

  Future<void> _read(int lang) async {
    final t = await rootBundle.loadString('assets/policy/${_files[lang]}.md');
    if (mounted) {
      setState(() {
        _lang = lang;
        _lines = t.split(RegExp(r'\r?\n'));
      });
    }
  }

  TextSpan _span(String s, TextStyle style) {
    final parts = <InlineSpan>[];
    var from = 0;
    for (final m in RegExp(r'\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)').allMatches(s)) {
      parts.add(TextSpan(text: s.substring(from, m.start)));
      from = m.end;
      if (m[1] case final bold?) {
        parts.add(TextSpan(text: bold, style: type(style.fontSize!, weight: 700, color: C.ink, height: style.height!)));
      } else {
        final to = m[3]!, other = _files.indexWhere((f) => to == '$f.md');
        final tap = TapGestureRecognizer()..onTap = () => other < 0 ? device.openPage(to) : _read(other);
        _links.add(tap);
        parts.add(TextSpan(text: m[2], recognizer: tap, style: type(style.fontSize!, weight: 650, color: C.deep, height: style.height!)));
      }
    }
    parts.add(TextSpan(text: s.substring(from)));
    return TextSpan(style: style, children: parts);
  }

  List<Widget> _body(List<String> lines) {
    _drop();
    final text = type(17, color: C.ink, height: 1.45), small = type(16, color: C.muted, height: 1.4), out = <Widget>[];
    Widget gap(double top, Widget w) => Padding(padding: EdgeInsets.only(top: top), child: w);
    for (var i = 0; i < lines.length; i++) {
      final l = lines[i].trim();
      if (l.isEmpty) continue;
      if (l.startsWith('# ')) {
        out.add(Semantics(header: true, child: Text(l.substring(2), style: title())));
      } else if (l.startsWith('## ')) {
        out.add(gap(28, Semantics(header: true, child: Text(l.substring(3), style: title(22)))));
      } else if (l.startsWith('- ')) {
        out.add(gap(8, Row(crossAxisAlignment: CrossAxisAlignment.start, children: [Text('•  ', style: text), Expanded(child: Text.rich(_span(l.substring(2), text)))])));
      } else if (l.startsWith('|')) {
        // the line of dashes marks the row above it as the table's headings, which a phone has no room for
        if (l.startsWith('| ---') || (i + 1 < lines.length && lines[i + 1].startsWith('| ---'))) continue;
        final cells = l.split('|').map((c) => c.trim()).where((c) => c.isNotEmpty).toList();
        out.add(
          Container(
            margin: const EdgeInsets.only(top: 10),
            padding: const EdgeInsets.only(top: 10),
            decoration: const BoxDecoration(border: Border(top: BorderSide(color: C.line))),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text.rich(_span(cells.first, type(17, weight: 650, color: C.ink, height: 1.35))),
                for (final c in cells.skip(1)) gap(3, Text.rich(_span(c, small))),
              ],
            ),
          ),
        );
      } else {
        out.add(gap(12, Text.rich(_span(l, text))));
      }
    }
    return out;
  }

  @override
  Widget build(BuildContext context) {
    final app = App.of(context), lines = _lines;
    return PopScope(
      canPop: widget.onBack == null,
      onPopInvokedWithResult: (done, _) {
        if (!done) widget.onBack?.call();
      },
      child: Scaffold(
        body: Column(
          children: [
            Bar(app.t('policy'), backLabel: app.t('stepBack'), onBack: widget.onBack ?? () => Navigator.pop(context)),
            Padding(padding: const EdgeInsets.fromLTRB(24, 0, 24, 8), child: Seg(const {0: 'English', 1: 'Bahasa Melayu'}, _lang, _read)),
            Expanded(
              child: lines == null
                  ? const SizedBox()
                  // a new list per language, so it starts at the top
                  : SelectionArea(
                      key: ValueKey(_lang),
                      child: SingleChildScrollView(
                        padding: EdgeInsets.fromLTRB(24, 12, 24, 32 + MediaQuery.paddingOf(context).bottom),
                        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: _body(lines)),
                      ),
                    ),
            ),
          ],
        ),
      ),
    );
  }
}
