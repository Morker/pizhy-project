import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:pizhy/core/look.dart';

void main() {
  testWidgets('a message on screen does not block the button under it', (t) async {
    var taps = 0;
    late BuildContext context;
    await t.pumpWidget(
      MaterialApp(
        home: Builder(
          builder: (c) {
            context = c;
            return GestureDetector(behavior: HitTestBehavior.opaque, onTap: () => taps++, child: const SizedBox.expand());
          },
        ),
      ),
    );
    say(context, 'Changes saved');
    await t.pump(const Duration(milliseconds: 300));
    await t.tapAt(t.getCenter(find.text('Changes saved')));
    expect(taps, 1);
    await t.pumpAndSettle(const Duration(seconds: 10));
  });
}
