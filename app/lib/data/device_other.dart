import 'dart:typed_data';

import 'package:flutter/widgets.dart';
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

void openPage(String url) => openedPage = url;
String? openedPage;
void whenOnline(void Function() f) {}

enum Shared { done, cancelled, noMenu }

Future<Shared> sharePicture(Uint8List png, String name, String text) async => Shared.done;
void savePicture(Uint8List png, String name) {}

/// The tests give the Google token here.
String Function(String nonce)? testToken;
Widget googleButton({Key? key, required String client, required String nonce, required String lang, required void Function(String token) onToken, required void Function() onFail}) => GestureDetector(
  key: key,
  onTap: () => testToken == null ? onFail() : onToken(testToken!(nonce)),
  child: const Text('Google', textDirection: TextDirection.ltr),
);
