// Writes the items, prices, prizes, fish and coin rules for the server, so both always use the same numbers.
// Run inside app/ after changing any of them: dart run tool/export_rules.dart
import 'dart:convert';
import 'dart:io';

import 'package:pizhy/data/server_rules.dart';

void main() {
  File('../server/src/game.json').writeAsStringSync('${const JsonEncoder.withIndent(' ').convert(serverRules())}\n');
  stdout.writeln('written: server/src/game.json');
}
