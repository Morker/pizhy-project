import 'dart:js_interop';
import 'dart:typed_data';

import 'package:idb_shim/idb_browser.dart';
import 'package:web/web.dart' as web;

IdbFactory deviceDatabase() => idbFactoryBrowser;

/// Makes a photo at most 2000 px long, turned the right way up. Redrawing it also removes hidden data such as the
/// GPS place. Throws when the browser cannot read the photo.
Future<Uint8List> shrinkPhoto(Uint8List photo) async {
  final im = await web.window.createImageBitmap(web.Blob([photo.toJS].toJS)).toDart;
  final long = im.width > im.height ? im.width : im.height, k = long > 2000 ? 2000 / long : 1.0;
  final c = web.OffscreenCanvas((im.width * k).round(), (im.height * k).round());
  final g = c.getContext('2d') as web.OffscreenCanvasRenderingContext2D
    ..imageSmoothingQuality = 'high'
    ..drawImage(im, 0, 0, c.width, c.height);
  im.close();
  assert(g.canvas == c);
  final out = await c.convertToBlob(web.ImageEncodeOptions(type: 'image/jpeg', quality: .88)).toDart;
  return (await out.arrayBuffer().toDart).toDart.asUint8List();
}

/// Asks the browser not to clear the catches when space runs low.
Future<void> askToKeepData() async {
  try {
    await web.window.navigator.storage.persist().toDart;
  } catch (_) {
    // older browsers cannot promise this
  }
}

bool get installed => web.window.matchMedia('(display-mode: standalone)').matches || _standalone == true;
bool get canInstall => _prompt != null;
bool get isApple => RegExp('iPhone|iPad').hasMatch(web.window.navigator.userAgent) || (web.window.navigator.userAgent.contains('Macintosh') && web.window.navigator.maxTouchPoints > 1);
Future<void> install() async => _install();
String get deviceLanguage => web.window.navigator.language.split('-').first;

@JS('navigator.standalone')
external bool? get _standalone;
@JS('pizhyPrompt')
external JSObject? get _prompt;
@JS('pizhyInstall')
external void _install();
