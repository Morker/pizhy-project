import 'dart:js_interop';
import 'dart:typed_data';

import 'package:flutter/widgets.dart';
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

@JS('pizhyGoogle')
external void _google(JSString client, JSString nonce, JSString lang, web.Element place, JSFunction onToken, JSFunction onFail);

/// Google's own sign-in button. index.html loads it only when it is needed.
Widget googleButton({Key? key, required String client, required String nonce, required String lang, required void Function(String token) onToken, required void Function() onFail}) => SizedBox(
  key: key,
  width: 320,
  height: 44,
  child: HtmlElementView.fromTagName(
    tagName: 'div',
    onElementCreated: (e) => _google(client.toJS, nonce.toJS, lang.toJS, e as web.Element, ((JSString t) => onToken(t.toDart)).toJS, onFail.toJS),
  ),
);

/// Opens another website beside Pizhy.
void openPage(String url) => web.window.open(url, '_blank', 'noopener');

/// Calls [f] when the phone has a connection again.
void whenOnline(void Function() f) => web.window.addEventListener('online', ((web.Event _) => f()).toJS);

enum Shared { done, cancelled, noMenu }

/// Opens the phone's own share menu with the picture. Browsers have it only on https pages.
Future<Shared> sharePicture(Uint8List png, String name, String text) async {
  try {
    final d = web.ShareData(files: [web.File([png.toJS].toJS, name, web.FilePropertyBag(type: 'image/png'))].toJS, text: text);
    if (!web.window.navigator.canShare(d)) return Shared.noMenu;
    await web.window.navigator.share(d).toDart;
    return Shared.done;
  } catch (e) {
    return '$e'.contains('AbortError') ? Shared.cancelled : Shared.noMenu;
  }
}

void savePicture(Uint8List png, String name) {
  final url = web.URL.createObjectURL(web.Blob([png.toJS].toJS, web.BlobPropertyBag(type: 'image/png')));
  web.HTMLAnchorElement()
    ..href = url
    ..download = name
    ..click();
  Future.delayed(const Duration(seconds: 20), () => web.URL.revokeObjectURL(url));
}
