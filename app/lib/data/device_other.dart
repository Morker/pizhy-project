import 'dart:typed_data';

import 'package:idb_shim/idb_client_memory.dart';

/// Stand-ins used by the tests. The Android version comes after the web app is approved.
IdbFactory deviceDatabase() => newIdbFactoryMemory();
Future<Uint8List> shrinkPhoto(Uint8List photo) async => photo;
Future<void> askToKeepData() async {}
bool get installed => true;
bool get canInstall => false;
bool get isApple => false;
Future<void> install() async {}
String get deviceLanguage => 'en';
