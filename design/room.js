/* Pizhy room: the working phone and the still frames use the same code. */
const PLAIN_FISH = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="88" viewBox="0 0 120 44"><path d="M4 8 L26 20 C44 6 82 2 116 22 C82 42 44 38 26 24 L4 36 L10 22 Z" fill="#8aa5b5"/></svg>');
const CLEAR = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
let lang = 0;
const W = {
  room: ['My room', 'Bilik saya'], fish: ['{n} of {m} fish', '{n} daripada {m} ikan'], feed: ['Feed fish', 'Beri makan'], decorate: ['Decorate', 'Hias'], done: ['Done', 'Selesai'],
  explore: ['Explore', 'Teroka'], book: ['Collection', 'Koleksi'], store: ['Store', 'Kedai'], roomtab: ['Room', 'Bilik'], snap: ['Log a catch', 'Rekod tangkapan'],
  first: ['Your aquarium is ready for its first fish', 'Akuarium anda sedia untuk ikan pertama'], logfirst: ['Log your first catch', 'Rekod tangkapan pertama'],
  decoT: ['Decorate', 'Hias bilik'], use: ['In use', 'Digunakan'], owned: ['Owned', 'Milik anda'], prem: ['Premium', 'Premium'], none: ['Nothing', 'Kosong'],
  tip: ['Tap anything in the room to change it', 'Tekan apa-apa dalam bilik untuk menukarnya'], trying: ['Trying it on', 'Sedang dicuba'], two: ['{n} new items', '{n} barang baru'], total: ['{c} coins together', '{c} syiling semuanya'],
  buy: ['Buy for {c}', 'Beli {c}'], short: ['You need {c} more coins', 'Perlu {c} syiling lagi'], get: ['Get coins', 'Dapatkan syiling'], premNote: ['Comes with Premium', 'Termasuk dalam Premium'], see: ['See Premium', 'Lihat Premium'],
  list: ['Trying on', 'Sedang dicuba'], remove: ['Remove {n}', 'Buang {n}'], seeRm: ['See or remove', 'Lihat atau buang'],
  bought: ['{n} is yours', '{n} kini milik anda'], boughtN: ['{n} items are yours', '{n} barang kini milik anda'], open: ['This background is open to the sea, so there is no wall to hang this on.', 'Latar ini terbuka ke laut, jadi tiada dinding untuk menggantungnya.'],
  shows: ['Shows {n} fish at a time. The rest stay inside.', 'Papar {n} ikan serentak. Yang lain kekal di dalam.'],
  leaveT: ['Leave without buying?', 'Keluar tanpa membeli?'], leaveP: ['These are only being tried on. Your room goes back to how it was.', 'Barang ini hanya dicuba. Bilik anda akan kembali seperti asal.'], leaveB: ['Leave without them', 'Keluar tanpanya'], keep: ['Keep decorating', 'Terus menghias'],
  getT: ['Get more coins', 'Dapatkan lagi syiling'], coinsNow: ['You have {c} coins.', 'Anda ada {c} syiling.'], e1: ['Log a catch', 'Rekod tangkapan'], e2: ['Verified catch', 'Tangkapan disahkan'], e3: ['Feed your fish, once a day', 'Beri ikan makan, sekali sehari'], packs: ['Buy a coin pack, from RM4.90', 'Beli pek syiling, dari RM4.90'], close: ['Close', 'Tutup'], more: ['{n} more', '{n} lagi'],
  premT: ['Pizhy Premium', 'Pizhy Premium'], premP: ['RM9.90 a month or RM79 a year', 'RM9.90 sebulan atau RM79 setahun'], p1: ['30 fish on show, not 10', '30 ikan dipamerkan, bukan 10'], p2: ['All Premium room items', 'Semua barang bilik Premium'], p3: ['300 coins every month', '300 syiling setiap bulan'], premB: ['Get Premium', 'Dapatkan Premium'],
  back: ['Back to the room', 'Kembali ke bilik'], inside: ['Inside the tank', 'Di dalam tangki'], whole: ['Whole tank', 'Lihat semua'], closer: ['Real size', 'Saiz sebenar'], dive: ['Go inside the tank', 'Masuk ke dalam tangki'], enter: ['Go inside', 'Masuk ke dalam'],
  verified: ['Verified, taken in Pizhy', 'Disahkan, diambil dalam Pizhy'], gallery: ['From the gallery, no badge', 'Dari galeri, tanpa lencana'], likes: ['{n} likes', '{n} suka'], photoOf: ['Your photo of this catch', 'Foto tangkapan ini'], cardBack: ['Back to the catch card', 'Kembali ke kad tangkapan'], cardClose: ['Close catch card', 'Tutup kad tangkapan'],
  weight: ['Weight', 'Berat'], bait: ['Bait', 'Umpan'], method: ['Method', 'Cara'], place: ['Place', 'Lokasi'], date: ['Caught', 'Tarikh'], fate: ['Kept or released', 'Simpan atau lepas'], onlyYou: ['Only you see this', 'Hanya anda nampak'],
  prawn: ['Live prawn', 'Udang hidup'], lure: ['Lure', 'Gewang'], squid: ['Squid', 'Sotong'], casting: ['Casting', 'Casting'], bottom: ['Bottom', 'Dasar'], kept: ['Kept', 'Disimpan'], released: ['Released', 'Dilepaskan'],
  noDetails: ['No bait, place or weight added yet.', 'Umpan, lokasi dan berat belum ditambah.'], addD: ['Add details', 'Tambah butiran'], edit: ['Edit details', 'Ubah butiran'], move: ['Move to collection', 'Pindah ke koleksi'], moved: ['{f} moved to your collection', '{f} dipindah ke koleksi'], undo: ['Undo', 'Batal'],
  jig: ['Jigging', 'Jigging'], troll: ['Trolling', 'Menunda'], other: ['Other', 'Lain-lain'], otherBait: ['Type the bait', 'Taip umpan'], otherMethod: ['Type the method', 'Taip cara'],
  fishName: ['Fish', 'Ikan'], length: ['Length', 'Panjang'], change: ['Change', 'Tukar'], notes: ['Notes', 'Nota'], notesP: ['Tide, weather, how it fought', 'Air pasang, cuaca, cara ia melawan'], placeP: ['River, lake or area', 'Sungai, tasik atau kawasan'],
  where: ['Who can see the place?', 'Siapa boleh lihat lokasi?'], nobody: ['Nobody', 'Tiada'], state: ['State', 'Negeri'], area: ['Area', 'Kawasan'], exact: ['Exact', 'Tepat'],
  whereN: ['Only you can see where you caught it.', 'Hanya anda boleh lihat lokasi tangkapan.'], whereS: ['Others see only the state.', 'Orang lain nampak negeri sahaja.'], whereP: ['Others see “{p}”. The exact spot stays with you.', 'Orang lain nampak “{p}”. Lokasi tepat hanya untuk anda.'], whereE: ['Everyone can see the exact spot on the map.', 'Semua orang boleh lihat lokasi tepat pada peta.'], onlyState: ['Others see only the state', 'Orang lain nampak negeri sahaja'],
  save: ['Save changes', 'Simpan perubahan'], saved: ['Changes saved', 'Perubahan disimpan'], lenBad: ['Length must be 1 to 600 cm.', 'Panjang mesti 1 hingga 600 cm.'], kgBad: ['Weight must be more than 0 kg.', 'Berat mesti lebih daripada 0 kg.'], dayBad: ['Pick a date up to today.', 'Pilih tarikh sehingga hari ini.'],
  recheck: ['Your photo will be checked again with the new name.', 'Foto anda akan disemak semula dengan nama baru.'], tagNote: ['This catch has {n} likes, so people will see it was edited.', 'Tangkapan ini ada {n} suka, jadi orang akan nampak ia telah diubah.'], checking: ['Checking the photo again', 'Foto sedang disemak semula'], edited: ['edited', 'diubah'],
  del: ['Delete catch', 'Padam tangkapan'], delT: ['Delete this catch?', 'Padam tangkapan ini?'], delP: ['It leaves your tank and collection, and its photo and likes are gone. This can’t be undone.', 'Ia dikeluarkan dari tangki dan koleksi, dan foto serta suka akan hilang. Ini tidak boleh dibatalkan.'], delNo: ['Keep it', 'Jangan padam'], deleted: ['Catch deleted', 'Tangkapan dipadam'],
  disT: ['Leave without saving?', 'Keluar tanpa menyimpan?'], disP: ['Your changes to this catch will be lost.', 'Perubahan pada tangkapan ini akan hilang.'], disB: ['Leave without saving', 'Keluar tanpa menyimpan'], disNo: ['Keep editing', 'Terus mengubah'],
  friendsT: ['Rooms you follow', 'Bilik yang anda ikut'], sum: ['{n} fish, {l} likes', '{n} ikan, {l} suka'], noFriends: ['You don’t follow anyone yet.', 'Anda belum mengikut sesiapa.'], visitTo: ['Visit {p}', 'Lawat {p}'],
  follow: ['Follow', 'Ikut'], following: ['Following', 'Mengikut'], followed: ['You follow {p}', 'Anda mengikut {p}'], unfollowed: ['You no longer follow {p}', 'Anda berhenti mengikut {p}'], theirTank: ['{p}’s tank', 'Tangki {p}'], backFriends: ['Back to Explore', 'Kembali ke Teroka'],
  fedThem: ['+1 for you and {p}', '+1 untuk anda dan {p}'], fedAgain: ['You already got today’s coin here', 'Syiling hari ini sudah diterima di sini'], fedYou: ['{p} fed your fish', '{p} beri ikan anda makan'], visit: ['Visit', 'Lawat'],
  like: ['Like this catch', 'Suka tangkapan ini'], liked: ['You like this', 'Anda suka ini'], theirPhoto: ['{p}’s photo', 'Foto {p}'], keepsB: ['{p} keeps the bait private.', '{p} merahsiakan umpan.'], keepsP: ['{p} keeps the place private.', '{p} merahsiakan lokasi.'], keepsBP: ['{p} keeps the bait and place private.', '{p} merahsiakan umpan dan lokasi.'], hideBait: ['Hide the bait from others', 'Sorok umpan daripada orang lain'],
  menu: ['More', 'Lagi'], unfollow: ['Stop following', 'Berhenti mengikut'], block: ['Block {p}', 'Sekat {p}'], blockT: ['Block {p}?', 'Sekat {p}?'], blockP: ['You won’t see each other’s rooms or catches. You can undo this in settings.', 'Anda berdua tidak akan nampak bilik dan tangkapan masing-masing. Boleh diubah dalam tetapan.'], blocked: ['{p} is blocked', '{p} disekat'], cancel: ['Cancel', 'Batal'],
  report: ['Report this catch', 'Lapor tangkapan ini'], reportT: ['What is wrong with this catch?', 'Apa masalah tangkapan ini?'], reportP: ['{p} won’t know who reported it.', '{p} tidak akan tahu siapa yang melapor.'], r1: ['Not their own photo', 'Bukan foto sendiri'], r2: ['Wrong fish or size', 'Ikan atau saiz salah'], r3: ['Rude or unsafe photo', 'Foto kasar atau tidak selamat'], reported: ['Report sent', 'Laporan dihantar'], reportedB: ['Reported', 'Dilaporkan'],
  turnWide: ['Turn sideways', 'Pusing melintang'], turnUp: ['Turn upright', 'Pusing menegak'],
  tCatch: ['Catches', 'Tangkapan'], tFish: ['Fish', 'Ikan'], tBadge: ['Badges', 'Lencana'], bookSum: ['{n} catches', '{n} tangkapan'], byNew: ['Newest', 'Terbaru'], byLong: ['Longest', 'Terpanjang'], showAll: ['Show every catch', 'Papar semua tangkapan'], inTank: ['In the tank', 'Dalam tangki'],
  bookNone: ['Every catch you log is kept here, even when it is not in your tank.', 'Setiap tangkapan yang direkod disimpan di sini, walaupun tiada dalam tangki.'], putIn: ['Put in the tank', 'Masuk ke tangki'], seeIn: ['See in the tank', 'Lihat dalam tangki'], nowIn: ['{f} is in your tank', '{f} kini dalam tangki'], seeIt: ['See it', 'Lihat'],
  fullT: ['Your tank is full', 'Tangki anda penuh'], fullP: ['Pick a fish to swap with {f}. It stays safe in your collection.', 'Pilih ikan untuk ditukar dengan {f}. Ia kekal selamat dalam koleksi.'], prem30: ['Keep 30 fish with Premium', 'Simpan 30 ikan dengan Premium'],
  kindsOf: ['{n} of {m} fish caught', '{n} daripada {m} ikan ditangkap'], times: ['{n} caught', '{n} ditangkap'], longest: ['longest', 'terpanjang'], toGo: ['Still to catch', 'Belum ditangkap'], fresh: ['Freshwater', 'Air tawar'], brack: ['Brackish water', 'Air payau'], sea: ['Sea', 'Laut'], left: ['{n} left', 'tinggal {n}'], ofN: ['{n} of {m}', '{n} daripada {m}'],
  earnedN: ['{n} of {m} badges earned', '{n} daripada {m} lencana diperoleh'], earned: ['Earned', 'Diperoleh'],
  exPop: ['Popular', 'Popular'], exFol: ['Following', 'Diikuti'], popT: ['Popular this week', 'Popular minggu ini'], popMore: ['More from this week', 'Lagi minggu ini'], newT: ['New anglers', 'Pemancing baru'], feedT: ['New catches', 'Tangkapan baru'],
  find: ['Find an angler or a fish', 'Cari pemancing atau ikan'], clear: ['Clear search', 'Kosongkan carian'], tryF: ['Search by fish', 'Cari ikut ikan'], anglers: ['Anglers', 'Pemancing'], nothing: ['Nothing found for “{q}”. Try an angler’s name or a fish.', 'Tiada hasil untuk “{q}”. Cuba nama pemancing atau ikan.'], noneYet: ['No one has shared a {f} yet.', 'Belum ada yang berkongsi {f}.'],
  seePop: ['See popular catches', 'Lihat tangkapan popular'], noFriendsP: ['Follow anglers to see their new catches here.', 'Ikut pemancing untuk lihat tangkapan baru mereka di sini.'], quiet7: ['No popular catches yet this week.', 'Belum ada tangkapan popular minggu ini.'], nFish: ['{n} fish', '{n} ikan'], visitR: ['Visit room', 'Lawat bilik'], likeS: ['Like', 'Suka'], likedS: ['Liked', 'Disukai'], likeN: ['Like, {n} so far', 'Suka, {n} setakat ini'], openCatch: ['{f}, {c} cm, by {p}', '{f}, {c} cm, oleh {p}'],
  news: ['Notifications', 'Pemberitahuan'], newsN: ['Notifications, {n} new', 'Pemberitahuan, {n} baru'], newsBack: ['Back to notifications', 'Kembali ke pemberitahuan'], nNew: ['New', 'Baru'], nOld: ['Earlier', 'Sebelum ini'], justNow: ['Just now', 'Baru sahaja'],
  nFollow: ['{p} follows you', '{p} mengikut anda'], nLike: ['{p} and {n} others liked your {f}', '{p} dan {n} lagi suka {f} anda'], nLike1: ['{p} liked your {f}', '{p} suka {f} anda'], nCatch: ['{p} caught a {f}, {c} cm', '{p} dapat {f}, {c} cm'], nFed: ['{p} fed your fish', '{p} beri ikan anda makan'], nNone: ['Likes, new followers and visits to your fish will show up here.', 'Suka, pengikut baru dan lawatan ke ikan anda akan muncul di sini.'], seeEx: ['Find anglers to follow', 'Cari pemancing untuk diikut'],
  alertsT: ['Phone alerts', 'Makluman telefon'], alertsP: ['Choose what can alert your phone. Everything still shows in your notifications.', 'Pilih apa yang boleh memaklumkan telefon anda. Semuanya masih muncul dalam pemberitahuan.'], aFollow: ['New followers', 'Pengikut baru'], aLike: ['Likes on your catches', 'Suka pada tangkapan anda'], aLikeP: ['Grouped, so one alert for many likes', 'Dikumpulkan, satu makluman untuk banyak suka'], aCatch: ['New catches from people you follow', 'Tangkapan baru orang yang anda ikut'], aFed: ['Someone fed your fish', 'Ada yang beri ikan anda makan'], aHungry: ['Reminder to feed and clean', 'Peringatan beri makan dan cuci'], aHungryP: ['Once a day at 6 pm, if they still need it', 'Sekali sehari pukul 6 petang, jika masih perlu'],
  offT: ['Alerts are off for Pizhy', 'Makluman Pizhy dimatikan'], offP: ['Your phone is blocking them. Turn them on in your phone’s settings.', 'Telefon anda menyekatnya. Hidupkan dalam tetapan telefon.'], offB: ['Open phone settings', 'Buka tetapan telefon'], lockDay: ['Wednesday, 30 December', 'Rabu, 30 Disember'], hungryN: ['Your fish are hungry', 'Ikan anda lapar'], hungryB: ['Feed them and clean the tank for a token', 'Beri makan dan cuci tangki untuk satu token'], coinsGot: ['+{n} coins', '+{n} syiling'],
  setT: ['Settings', 'Tetapan'], setBack: ['Back to settings', 'Kembali ke tetapan'], nameT: ['Your name in Pizhy', 'Nama anda dalam Pizhy'], nameP: ['Other anglers see this name.', 'Pemancing lain nampak nama ini.'], nameSave: ['Save name', 'Simpan nama'], nameDone: ['Your name is now {p}', 'Nama anda kini {p}'],
  nameShort: ['Use 3 to 20 characters.', 'Guna 3 hingga 20 aksara.'], nameBad: ['Use only letters, numbers, dots and underscores.', 'Guna huruf, nombor, titik dan garis bawah sahaja.'], nameUsed: ['{p} is taken. Try another name.', '{p} sudah digunakan. Cuba nama lain.'],
  langT: ['Language', 'Bahasa'], sApp: ['App', 'Aplikasi'], sPriv: ['Privacy', 'Privasi'], sHelp: ['Help', 'Bantuan'], sAcc: ['Account', 'Akaun'], premRow: ['30 fish on show and more', '30 ikan dipamerkan dan lagi'],
  placeT: ['Who sees your catch places', 'Siapa nampak lokasi tangkapan'], placeN: ['This is for new catches. You can change it on each one.', 'Ini untuk tangkapan baru. Boleh diubah pada setiap satu.'], dNobody: ['Only you see the place.', 'Hanya anda nampak lokasi.'], dState: ['Others see only the state, like Selangor.', 'Orang lain nampak negeri sahaja, contohnya Selangor.'], dArea: ['Others see the area, like Tasik Kenyir.', 'Orang lain nampak kawasan, contohnya Tasik Kenyir.'], dExact: ['Everyone sees the exact spot on the map.', 'Semua orang nampak lokasi tepat pada peta.'],
  blockedT: ['Blocked people', 'Orang yang disekat'], blockedP: ['You don’t see each other’s rooms or catches.', 'Anda berdua tidak nampak bilik dan tangkapan masing-masing.'], blockedNo: ['You haven’t blocked anyone.', 'Anda belum menyekat sesiapa.'], unblock: ['Unblock', 'Nyahsekat'], unblocked: ['{p} is unblocked', '{p} tidak lagi disekat'],
  helpR: ['Get help or report a problem', 'Dapatkan bantuan atau lapor masalah'], privR: ['Privacy policy', 'Dasar privasi'], termR: ['Terms of use', 'Terma penggunaan'],
  outR: ['Sign out', 'Log keluar'], outT: ['Sign out of Pizhy?', 'Log keluar dari Pizhy?'], outP: ['Your room, fish and coins are safe. Sign in with the same Google account to get back to them.', 'Bilik, ikan dan syiling anda selamat. Log masuk dengan akaun Google yang sama untuk kembali.'], stay: ['Stay signed in', 'Kekal log masuk'],
  delR: ['Delete account', 'Padam akaun'], delH: ['Delete your account?', 'Padam akaun anda?'], delLead: ['This removes everything from Pizhy for good:', 'Ini memadam semuanya daripada Pizhy selama-lamanya:'], delA: ['{n} catches, with their photos and likes', '{n} tangkapan, termasuk foto dan suka'], delB: ['Your room and everything you bought or won', 'Bilik anda dan semua yang dibeli atau dimenangi'], delC: ['{c} coins', '{c} syiling'], delD: ['Your name and followers', 'Nama dan pengikut anda'], delPrem: ['If you have Premium, cancel it in Google Play too. Deleting your account does not stop the payments.', 'Jika anda ada Premium, batalkan juga di Google Play. Memadam akaun tidak menghentikan bayaran.'],
  delOk: ['I understand this can’t be undone', 'Saya faham ini tidak boleh dibatalkan'], delGo: ['Delete my account', 'Padam akaun saya'], delStay: ['Keep my account', 'Kekalkan akaun saya'],
  tagline: ['Your catches, in your own aquarium', 'Tangkapan anda, dalam akuarium sendiri'], google: ['Sign in with Google', 'Log masuk dengan Google'], signedOut: ['You are signed out.', 'Anda sudah log keluar.'], gone: ['Your account and everything in it is deleted.', 'Akaun anda dan semua isinya sudah dipadam.'],
  agree: ['By signing in you accept the {t} and {p}.', 'Dengan log masuk, anda menerima {t} dan {p}.'], bornT: ['Date of birth', 'Tarikh lahir'], bornP: ['We only use this to check your age. Nobody else sees it.', 'Ini hanya untuk semak umur anda. Orang lain tidak nampak.'], day: ['Day', 'Hari'], month: ['Month', 'Bulan'], year: ['Year', 'Tahun'], next: ['Next', 'Seterusnya'], stepBack: ['Go back', 'Kembali'], bornBad: ['That date isn’t right. Check the day, month and year.', 'Tarikh itu tidak betul. Semak hari, bulan dan tahun.'],
  youngT: ['Pizhy is for ages 13 and up', 'Pizhy untuk umur 13 tahun ke atas'], youngP: ['You can’t make an account yet. Come back when you are 13. Your date of birth was not saved.', 'Anda belum boleh membuat akaun. Kembali apabila anda berumur 13 tahun. Tarikh lahir anda tidak disimpan.'], close1: ['Back to the start', 'Kembali ke mula'],
  pickName: ['Choose your name', 'Pilih nama anda'], pickNameP: ['Other anglers see this name. You can change it later in settings.', 'Pemancing lain nampak nama ini. Boleh diubah nanti dalam tetapan.'], toRoom: ['Go to my room', 'Pergi ke bilik saya'], hi: ['Welcome, {p}', 'Selamat datang, {p}'], nameHint: ['For example kaki_pancing', 'Contohnya kaki_pancing'],
  arr: ['Move decorations', 'Alih hiasan'], arrGo: ['Move them', 'Alihkan'], arrTip: ['Tap to add or remove', 'Tekan untuk tambah atau buang'], arrP: ['Drag them anywhere on the sand', 'Seret ke mana-mana atas pasir'], flip: ['Flip', 'Pusing'], arrDone: ['Your tank is saved', 'Tangki anda disimpan'], arrKey: ['{n}. Drag, or use the arrow keys', '{n}. Seret, atau guna kekunci anak panah'],
  bNew: ['New badge, earned with your {f}, {c} cm', 'Lencana baru, diperoleh dengan {f}, {c} cm'], bMany: ['{n} new badges', '{n} lencana baru'], bWith: ['Earned with your {f}, {c} cm', 'Diperoleh dengan {f}, {c} cm'], bCoins: ['{c} coins', '{c} syiling'], bNow: ['You now have {c}', 'Kini anda ada {c}'], bAll: ['See all badges', 'Lihat semua lencana'], bTag: ['New', 'Baru'], bVer: ['Verified catches only', 'Tangkapan disahkan sahaja'], nBadge: ['You earned a badge: {b}', 'Anda memperoleh lencana: {b}'],
  unknownFish: ['Unknown fish', 'Ikan tidak dikenali'], notKept: ['Not verified, may be another fish', 'Tidak disahkan, mungkin ikan lain'], notNamed: ['Not verified, no fish name yet', 'Tidak disahkan, belum dinamakan'], inBook: ['{f} is in your collection', '{f} kini dalam koleksi'], catching: ['Log a catch', 'Rekod tangkapan'],
  lvl_common: ['Common', 'Biasa'], lvl_rare: ['Rare', 'Jarang'], lvl_epic: ['Epic', 'Epik'], lvl_legend: ['Legendary', 'Lagenda'], bAny: ['Every catch counts', 'Semua tangkapan dikira'],
  share: ['Share', 'Kongsi'], shareT: ['Share your room', 'Kongsi bilik anda'], sPost: ['Post', 'Hantaran'], sStory: ['Story', 'Story'], sName: ['Show my name', 'Tunjuk nama saya'], sSave: ['Save picture', 'Simpan gambar'], sSaved: ['Picture saved', 'Gambar disimpan'], sNoMenu: ['No share menu here, so the picture was saved', 'Tiada menu kongsi di sini, jadi gambar disimpan'], sRoomOf: ['{p}’s room', 'Bilik {p}'], sRoomMine: ['My room', 'Bilik saya'], sFish: ['{n} fish caught', '{n} ikan ditangkap'], sText: ['My aquarium in Pizhy. I caught every fish in it. #Pizhy', 'Akuarium saya dalam Pizhy. Semua ikan ini saya tangkap sendiri. #Pizhy'], sTextNew: ['My new aquarium in Pizhy. Now to catch the first fish. #Pizhy', 'Akuarium baru saya dalam Pizhy. Tinggal cari ikan pertama. #Pizhy'], sAlt: ['Picture of your room with the Pizhy name', 'Gambar bilik anda dengan nama Pizhy'],
  notHere: ['Not part of this preview', 'Tiada dalam pratonton ini'], fed: ['Your fish are eating', 'Ikan anda sedang makan'],
};
const w = (k, v = {}) => W[k][lang].replace(/\{(\w)\}/g, (_, q) => v[q]);
const CATS = [['tank', 'Aquarium', 'Akuarium'], ['stand', 'Table', 'Meja'], ['light', 'Light', 'Lampu tangki'], ['inside', 'In the tank', 'Dalam tangki'], ['wall', 'Wall', 'Dinding'], ['floor', 'Floor', 'Lantai'], ['window', 'Window', 'Tingkap'], ['picture', 'Picture', 'Gambar'], ['lamp', 'Lamp', 'Lampu bilik'], ['corner', 'Corner', 'Sudut'], ['rug', 'Rug', 'Permaidani']];
/* id, English, Bahasa Melayu, price in coins (0 = free starter, 'P' = Premium) */
const ITEMS = {
  tank: [['standard', 'Classic', 'Klasik', 0], ['bowl', 'Fish bowl', 'Balang ikan', 250], ['cube', 'Cube', 'Kiub', 350], ['long', 'Long and low', 'Panjang rendah', 450], ['bow', 'Curved front', 'Muka lengkung', 600], ['arch', 'Brass arch', 'Gerbang', 'P']],
  stand: [['table', 'Timber table', 'Meja kayu', 0], ['rack', 'Steel rack', 'Rak besi', 120], ['drums', 'Oil drums', 'Tong dram', 220], ['cabinet', 'Teak cabinet', 'Kabinet jati', 350], ['marble', 'Marble table', 'Meja marmar', 450], ['perahu', 'Perahu', 'Perahu', 700]],
  light: [['soft', 'Soft white', 'Putih lembut', 0], ['blue', 'Bright blue', 'Biru terang', 120], ['sunset', 'Sunset', 'Senja', 150], ['moon', 'Moonlight', 'Cahaya bulan', 150], ['pink', 'Plant pink', 'Merah jambu', 180], ['aurora', 'Two colours', 'Dua warna', 'P']],
  inside: [['weed', 'Seaweed', 'Rumpai', 0], ['rock', 'River rocks', 'Batu sungai', 0], ['pinkcoral', 'Pink coral', 'Karang merah', 100], ['orangecoral', 'Orange coral', 'Karang oren', 100], ['sampan', 'Sampan', 'Sampan', 300], ['house', 'Kampung house', 'Rumah kampung', 600]],
  wall: [['paint', 'Blue paint', 'Cat biru', 0], ['brick', 'Red brick', 'Bata merah', 400], ['plank', 'Kampung planks', 'Papan kampung', 450], ['bamboo', 'Woven bamboo', 'Anyaman buluh', 500], ['kopitiam', 'Kopitiam tiles', 'Jubin kopitiam', 600], ['batik', 'Batik', 'Batik', 700], ['kelong', 'Kelong at dusk', 'Kelong senja', 'P']],
  floor: [['cement', 'Cement', 'Simen', 0], ['board', 'Wood boards', 'Papan kayu', 400], ['terrazzo', 'Terrazzo', 'Terazo', 450], ['deck', 'Jetty deck', 'Lantai jeti', 450], ['peranakan', 'Peranakan tiles', 'Jubin Peranakan', 600]],
  window: [['', '', '', 0], ['night', 'Night sky', 'Langit malam', 0], ['sea', 'Kelong view', 'Kelong', 150], ['sawah', 'Paddy field', 'Sawah padi', 150], ['city', 'City lights', 'Lampu kota', 200]],
  picture: [['', '', '', 0], ['calendar', 'Calendar', 'Kalendar', 0], ['clock', 'Wall clock', 'Jam dinding', 80], ['photo', 'Your catch', 'Foto ikan anda', 100], ['wau', 'Wau bulan', 'Wau bulan', 150]],
  lamp: [['', '', '', 0], ['floorlamp', 'Floor lamp', 'Lampu berdiri', 100], ['pelita', 'Bamboo torches', 'Pelita buluh', 120], ['rattan', 'Rattan lamp', 'Lampu rotan', 150]],
  corner: [['', '', '', 0], ['snake', 'Snake plant', 'Lidah jin', 60], ['cooler', 'Ice box', 'Kotak ais', 80], ['monstera', 'Monstera', 'Monstera', 100], ['rods', 'Fishing rods', 'Joran', 150]],
  rug: [['', '', '', 0], ['round', 'Round rug', 'Bulat', 80], ['mengkuang', 'Mengkuang mat', 'Tikar', 100], ['batikrug', 'Batik rug', 'Batik', 150]],
};
const item = (c, i) => { const q = ITEMS[c].find(x => x[0] === i); return { cat: c, id: i, name: q[1 + lang] || w('none'), price: q[3] } };
const START = { wall: 'paint', floor: 'cement', stand: 'table', tank: 'standard', light: 'soft', window: '', picture: '', lamp: '', corner: '', rug: '', inside: [] };
/* free for everyone, but not placed in the starter room */
Capsule.join(ITEMS, W); // capsule prizes: in Decorate only once they are yours
const FREE = Object.entries(ITEMS).flatMap(([c, l]) => l.filter(i => i[0] && i[3] === 0).map(i => c + i[0]));
/* kind, length in cm, catch details */
const FISH = [
  ['siakap', 70, { kg: 4.5, bait: 'prawn', method: 'casting', place: 'Kuala Selangor', day: '2026-11-29', fate: 'kept', likes: 124, ok: 1, photo: 'assets/catch-siakap.png' }],
  ['merah', 58, { kg: 3.1, bait: 'lure', method: 'casting', place: 'Sungai Merbok', day: '2026-12-06', fate: 'released', likes: 58, ok: 1 }],
  ['toman', 78, { kg: 5.2, bait: 'lure', method: 'casting', place: 'Tasik Kenyir', day: '2026-12-13', fate: 'released', likes: 211, ok: 1 }],
  ['peacock', 45, { kg: 1.6, bait: 'lure', method: 'casting', place: 'Tasik Raban', see: 'nobody', day: '2026-12-19', fate: 'kept', likes: 37, ok: 1 }],
  ['siakap', 52, { day: '2026-12-20', likes: 4 }],
  ['merah', 36, { kg: .8, bait: 'squid', method: 'bottom', place: 'Pulau Ketam', day: '2026-12-24', fate: 'kept', likes: 12, ok: 1 }],
  ['peacock', 55, { kg: 2.7, bait: 'lure', method: 'casting', place: 'Tasik Raban', day: '2026-12-27', fate: 'released', likes: 73, ok: 1 }],
];
/* caught, but not in the tank right now */
const STORED = [
  ['toman', 84, { kg: 6.6, bait: 'lure', method: 'casting', place: 'Tasik Kenyir', day: '2026-11-14', fate: 'released', likes: 96, ok: 1 }],
  ['siakap', 63, { kg: 3.4, bait: 'prawn', method: 'bottom', place: 'Kuala Selangor', day: '2026-11-08', fate: 'kept', likes: 31, ok: 1 }],
  ['merah', 44, { kg: 1.4, bait: 'squid', method: 'bottom', place: 'Pulau Ketam', day: '2026-11-07', fate: 'kept', likes: 17, ok: 1 }],
  ['peacock', 38, { kg: .9, bait: 'lure', method: 'casting', place: 'Tasik Raban', day: '2026-10-25', fate: 'released', likes: 8, ok: 1 }],
  ['toman', 61, { kg: 2.5, bait: 'lure', method: 'casting', place: 'Bukit Merah', day: '2026-10-17', fate: 'released', likes: 22 }],
  ['siakap', 47, { kg: 1.5, bait: 'prawn', method: 'casting', place: 'Sungai Merbok', day: '2026-10-11', fate: 'released', likes: 14, ok: 1 }],
  ['peacock', 50, { day: '2026-10-03', likes: 6 }],
];
/* what happened while you were away. who = a person in FRIENDS, mine = one of your catches, at = [who, their catch] */
const NEWS = [
  { t: 'Fed', who: 0, when: ['25 min ago', '25 minit lalu'], coin: 1, fresh: 1 },
  { t: 'Like', who: 3, n: 5, mine: ['peacock', 55], when: ['2 hours ago', '2 jam lalu'], coin: 5, fresh: 1 },
  { t: 'Follow', who: 4, when: ['4 hours ago', '4 jam lalu'], fresh: 1 },
  { t: 'Catch', at: [2, 0], when: ['28 Dec', '28 Dis'] },
  { t: 'Catch', at: [0, 0], when: ['27 Dec', '27 Dis'] },
  { t: 'Like', who: 1, n: 12, mine: ['toman', 78], when: ['27 Dec', '27 Dis'], coin: 12 },
  { t: 'Follow', who: 1, when: ['26 Dec', '26 Dis'] },
  { t: 'Catch', at: [1, 0], when: ['26 Dec', '26 Dis'] },
  { t: 'Like', who: 5, n: 1, mine: ['siakap', 52], when: ['22 Dec', '22 Dis'], coin: 1 },
];
/* the 45 fish in the product plan: Malay name, English name, our drawing if there is one */
const SPECIES = {
  fresh: [['Toman', 'Giant snakehead', 'toman'], ['Haruan', 'Striped snakehead'], ['Sebarau', 'Hampala barb'], ['Kelah', 'Malaysian mahseer'], ['Tengas', 'Tengas mahseer'], ['Baung', 'Bagrid catfish'], ['Patin', 'Pangasius catfish'], ['Keli', 'Walking catfish'], ['Lampam sungai', 'Tinfoil barb'], ['Lampam jawa', 'Silver barb'], ['Jelawat', 'Sultan fish'], ['Kalui', 'Giant gourami'], ['Tilapia', 'Red or black tilapia'], ['Puyu', 'Climbing perch'], ['Belida', 'Clown knifefish'], ['Peacock bass', '', 'peacock'], ['Bawal air tawar', 'Pacu'], ['Red-tail catfish', ''], ['Arapaima', '']],
  brack: [['Siakap', 'Barramundi', 'siakap'], ['Siakap merah', 'Mangrove jack', 'merah'], ['Jenahak', 'Golden snapper'], ['Kerapu', 'Grouper'], ['Senangin', 'Threadfin'], ['Gelama', 'Croaker'], ['Duri', 'Sea catfish'], ['Sembilang', 'Eel-tailed catfish'], ['Kitang', 'Spotted scat'], ['Bulan-bulan', 'Tarpon']],
  sea: [['Tenggiri', 'Spanish mackerel'], ['Talang', 'Queenfish'], ['Cupak', 'Trevally'], ['Aya', 'Longtail tuna'], ['Tongkol', 'Kawakawa'], ['Ikan merah', 'Red snapper'], ['Ketambak', 'Emperor'], ['Kerisi', 'Threadfin bream'], ['Kurau', 'Fourfinger threadfin'], ['Kembung', 'Indian mackerel'], ['Selar', 'Scad'], ['Bawal', 'Pomfret'], ['Alu-alu', 'Barracuda'], ['Layaran', 'Sailfish'], ['Yu', 'Shark'], ['Pari', 'Stingray']],
};
const ALLKINDS = Object.values(SPECIES).flat().length;
/* people the preview user can visit. Names and catches are made up. */
const FRIENDS = [
  { name: 'Ali_Pancing', follow: true, max: 30, use: { wall: 'kelong', floor: 'deck', stand: 'perahu', tank: 'arch', light: 'aurora', window: '', picture: '', lamp: 'pelita', corner: 'rods', rug: '', inside: ['weed', 'house', 'sampan'] }, fish: [
    ['toman', 92, { kg: 8.4, bait: 'lure', method: 'casting', place: 'Tasik Kenyir', day: '2026-12-27', fate: 'released', likes: 63, ok: 1 }], ['merah', 60, { kg: 3.4, bait: 'prawn', hb: '1', method: 'bottom', place: 'Kuala Rompin', see: 'nobody', day: '2026-12-21', fate: 'kept', likes: 28, ok: 1 }],
    ['siakap', 84, { kg: 7.6, bait: 'prawn', method: 'casting', place: 'Kuala Rompin', see: 'state', region: 'Pahang', day: '2026-12-20', fate: 'kept', likes: 117, ok: 1 }], ['peacock', 48, { kg: 1.9, bait: 'lure', method: 'casting', place: 'Tasik Raban', day: '2026-12-12', fate: 'released', likes: 31, ok: 1 }],
    ['siakap', 61, { day: '2026-11-30', likes: 9 }], ['toman', 66, { kg: 3.2, bait: 'lure', method: 'casting', place: 'Tasik Kenyir', day: '2026-11-22', fate: 'released', likes: 44, ok: 1 }], ['merah', 41, { kg: 1.1, bait: 'squid', method: 'bottom', place: 'Kuala Rompin', day: '2026-11-15', fate: 'kept', likes: 20, ok: 1 }], ['peacock', 39, { kg: 1, bait: 'lure', method: 'casting', place: 'Tasik Raban', day: '2026-11-08', fate: 'released', likes: 15, ok: 1 }]] },
  { name: 'mei_casts', follow: true, max: 10, use: { wall: 'kopitiam', floor: 'peranakan', stand: 'marble', tank: 'long', light: 'sunset', window: 'city', picture: 'clock', lamp: '', corner: 'cooler', rug: '', inside: ['weed', 'sampan', 'orangecoral'] }, fish: [
    ['peacock', 60, { kg: 3.6, bait: 'lure', method: 'casting', place: 'Putrajaya', day: '2026-12-26', fate: 'released', likes: 88, ok: 1 }], ['siakap', 55, { kg: 2.3, bait: 'prawn', method: 'bottom', place: 'Pulau Indah', day: '2026-12-19', fate: 'kept', likes: 26, ok: 1 }], ['peacock', 42, { kg: 1.2, bait: 'lure', hb: '1', method: 'casting', place: 'Putrajaya', day: '2026-12-05', fate: 'released', likes: 19, ok: 1 }], ['toman', 58, { kg: 2.2, bait: 'lure', method: 'casting', place: 'Bukit Merah', day: '2026-11-28', fate: 'released', likes: 34, ok: 1 }]] },
  { name: 'Rajan.Kayak', follow: true, max: 10, use: { wall: 'bamboo', floor: 'board', stand: 'drums', tank: 'bow', light: 'moon', window: 'sea', picture: 'wau', lamp: 'rattan', corner: 'monstera', rug: 'round', inside: ['weed', 'rock', 'pinkcoral'] }, fish: [
    ['merah', 63, { kg: 4, bait: 'squid', method: 'bottom', place: 'Pulau Pangkor', day: '2026-12-28', fate: 'kept', likes: 71, ok: 1 }], ['siakap', 73, { kg: 5.1, bait: 'lure', method: 'troll', place: 'Lumut', day: '2026-12-14', fate: 'released', likes: 52, ok: 1 }], ['merah', 47, { kg: 1.7, bait: 'squid', method: 'jig', place: 'Pulau Pangkor', day: '2026-12-02', fate: 'kept', likes: 18, ok: 1 }]] },
  { name: 'Wei_Jigging', max: 10, use: { wall: 'brick', floor: 'terrazzo', stand: 'cabinet', tank: 'long', light: 'blue', window: 'night', picture: 'photo', lamp: 'floorlamp', corner: 'snake', rug: '', inside: ['weed', 'house', 'orangecoral'] }, fish: [
    ['siakap', 88, { kg: 8.3, bait: 'lure', method: 'jig', place: 'Kuala Rompin', see: 'nobody', day: '2026-12-29', fate: 'released', likes: 94, ok: 1 }], ['merah', 55, { kg: 2.7, bait: 'prawn', method: 'jig', place: 'Pulau Tioman', day: '2026-12-25', fate: 'kept', likes: 40, ok: 1 }]] },
  { name: 'sitijoran', max: 10, isNew: 1, use: { ...{ wall: 'paint', floor: 'cement', stand: 'table', tank: 'standard', light: 'soft', window: 'night', picture: 'calendar', lamp: '', corner: '', rug: '' }, inside: ['weed'] }, fish: [
    ['peacock', 34, { kg: .7, bait: 'lure', method: 'casting', place: 'Tasik Raban', day: '2026-12-28', fate: 'released', likes: 11, ok: 1 }]] },
  { name: 'Faiz.Bekas', max: 10, isNew: 1, use: { wall: 'paint', floor: 'cement', stand: 'rack', tank: 'standard', light: 'sunset', window: '', picture: 'calendar', lamp: '', corner: 'cooler', rug: '', inside: ['rock', 'weed'] }, fish: [
    ['toman', 57, { kg: 2.1, bait: 'lure', method: 'casting', place: 'Bukit Merah', day: '2026-12-27', fate: 'released', likes: 16, ok: 1 }], ['siakap', 43, { day: '2026-12-26', likes: 5 }]] },
  { name: 'PakLongRod', max: 10, isNew: 1, use: { wall: 'paint', floor: 'cement', stand: 'table', tank: 'standard', light: 'moon', window: 'night', picture: '', lamp: 'pelita', corner: '', rug: '', inside: ['weed', 'rock', 'pinkcoral'] }, fish: [
    ['merah', 39, { kg: 1, bait: 'squid', method: 'bottom', place: 'Pulau Ketam', day: '2026-12-26', fate: 'kept', likes: 9, ok: 1 }]] },
];
const ENGLISH = { siakap: 'Barramundi', merah: 'Mangrove jack', peacock: '', toman: 'Giant snakehead' };
const NAMES = { siakap: 'Siakap', merah: 'Siakap merah', peacock: 'Peacock bass', toman: 'Toman' };

const I = (p, x = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${p}</svg>`;
const IC = {
  coin: '<svg class="coin" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M4.6 7.6 7.4 9.6C9 7.6 12.6 7 15.4 10 12.6 13 9 12.4 7.4 10.4L4.6 12.4 5.4 10Z" fill="currentColor"/></svg>',
  heart: I('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.600-7 10-7 10Z"/>'), eye: I('<path d="M3 3l18 18M10 6.200A9 9 0 0 1 21 12a13 13 0 0 1-2.500 3.200M6 7.500A13 13 0 0 0 3 12c2 4 5.200 6 9 6 1.400 0 2.700-.3 3.900-.8"/>'),
  dots: I('<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>'), flag: I('<path d="M6 21V4h11l-2 4 2 4H6"/>'), plus: I('<path d="M12 5v14M5 12h14"/>'),
  share: I('<circle cx="18" cy="5.500" r="2.500"/><circle cx="6" cy="12" r="2.500"/><circle cx="18" cy="18.500" r="2.500"/><path d="m8.300 10.800 7.400-4.100M8.300 13.200l7.400 4.100"/>'),
  medal: I('<circle cx="12" cy="14.500" r="6"/><path d="M9 9.300 6 3h4l2 4.500L14 3h4l-3 6.300M9.500 14.500l1.800 1.800 3.200-3.400"/>'),
  move: I('<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>'), flip: I('<path d="M12 3v18M9 7 3 17h6ZM15 7l6 10h-6Z"/>'),
  turn: I('<rect x="3" y="3" width="9" height="15" rx="2"/><path d="M15.5 12H19a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9M16 4a5 5 0 0 1 4.500 4.500M18.500 7.500l2 1.500 1.300-2.200"/>'),
  cog: I('<circle cx="12" cy="12" r="2.800"/><path d="M10.2 5.5L10.4 2.9L13.6 2.9L13.8 5.5L15.3 6.2L17.3 4.5L19.5 6.7L17.8 8.7L18.5 10.2L21.1 10.4L21.1 13.6L18.5 13.8L17.8 15.3L19.5 17.3L17.3 19.5L15.3 17.8L13.8 18.5L13.6 21.1L10.4 21.1L10.2 18.5L8.7 17.8L6.7 19.5L4.5 17.3L6.2 15.3L5.5 13.8L2.9 13.6L2.9 10.4L5.5 10.2L6.2 8.7L4.5 6.7L6.7 4.5L8.7 6.2Z"/>'), next: I('<path d="m9 5 7 7-7 7"/>'),
  bell: I('<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15ZM10 20.500h4"/>'), gear: I('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>'),
  fish: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 7.500 6.500 10.500C9 6.500 16.500 5.500 22 12 16.500 18.500 9 17.500 6.500 13.500L2 16.500 3.500 12Z" fill="currentColor"/></svg>',
  search: I('<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>'),
  x: I('<path d="m7 7 10 10M17 7 7 17"/>'), check: I('<path d="M5 12.5 10 17 19 7"/>'), lock: I('<path d="m4 8 4 4 4-7 4 7 4-4-2 10H6Z"/>'), back: I('<path d="M15 5 8 12l7 7"/>'), none: I('<circle cx="12" cy="12" r="8"/><path d="m6.5 17.5 11-11"/>'),
  feed: I('<circle cx="8" cy="6" r="1.6"/><circle cx="15" cy="8" r="1.6"/><circle cx="10" cy="12" r="1.6"/><path d="M5 18c3-2.5 6-2.5 8 0s4 2 6 0"/>'), brush: I('<path d="M4 20c3 0 5-1 5-3.5a2.5 2.5 0 0 0-5 0C4 18 4 19 4 20Z"/><path d="M9 15 19 4l1 1-9 12"/>'),
  room: I('<path d="M4 11 12 4l8 7v9H4Z"/><path d="M8 20v-6h8v6"/>'), explore: I('<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/>'), cam: I('<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4Z"/><circle cx="12" cy="13" r="3.5"/>'), book: I('<path d="M4 5h7v14H4ZM13 5h7v14h-7Z"/>'), store: I('<path d="M5 9h14l-1 11H6ZM9 9V7a3 3 0 0 1 6 0v2"/>'),
  net: '<svg width="18" height="17" viewBox="0 0 18 17"><path d="M17 1v15H1Z" fill="currentColor"/></svg>', tank: I('<path d="M3 6h18v12H3Z"/><path d="M7 12c2-2.5 5-2.5 7 0-2 2.5-5 2.5-7 0Zm7 0 2.5-2v4Z"/>'),
};
Object.assign(IC, Capsule.ICONS);
const thumbs = {};
function thumbInto(box, cat, id, st) { const k = cat + id + (cat === 'tank' ? st.light : ''); const put = () => { const s = thumbs[k], c = document.createElement('canvas'); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); box.replaceChildren(c) }; if (thumbs[k]) return put(); setTimeout(() => { thumbs[k] = thumbs[k] || RoomArt.thumb(cat, id, st); put() }) }

const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const said = v => W[v] ? w(v) : esc(v); // a listed word, or what the user typed
const SPR = { siakap: 'fish-siakap', merah: 'fish-siakapmerah', peacock: 'fish-peacock', toman: 'fish-toman' };
const SPR_IMG = Object.values(SPR).map(n => { const i = new Image(); i.src = `assets/${n}.png`; return i }); // loaded early so pictures never blink
const PLAIN_IMG = new Image(); PLAIN_IMG.src = PLAIN_FISH; const sprite = k => SPR[k] ? `assets/${SPR[k]}.png` : PLAIN_FISH, sprImg = k => SPR_IMG[Object.keys(SPR).indexOf(k)] || PLAIN_IMG;
/* a fish without a drawing gets its own kind, like "x:Kelah", and swims as a plain shape. Its name stays out of lists made from NAMES */
const kindKey = q => q[2] || 'x:' + q[0];
function plainKind(name) { const all = Object.values(SPECIES).flat(), q = all.find(q => q[0] === name) || all.find(q => name.startsWith(q[0] + ' ')), key = 'x:' + (q ? q[0] : name); if (!(key in NAMES)) Object.defineProperty(NAMES, key, { get: () => name === '?' ? w('unknownFish') : q ? q[0] : name }); return key }
const TODAY = '2026-12-30';

/* the whole room with its tank, 520 x 844 at size k. tank = the moving tank as it is now, to copy the fish from */
function wholeRoom(p, k = 1, tank) {
  const st = p.use, T = RoomArt.TANKS[st.tank], M = RoomArt.M, c = document.createElement('canvas'); c.width = 520 * k; c.height = 844 * k; const g = c.getContext('2d'); g.scale(k, k); g.imageSmoothingEnabled = false; const r = RoomArt.room(st), L = RoomArt.CX - T.w / 2, Y = RoomArt.TOP - T.h; g.drawImage(r, 0, 0, 520, 844); g.drawImage(RoomArt.tankBack(st), L - M, Y - M);
  const [ix, iy, iw, ih] = T.in, list = p.fish.slice(0, T.show), z = Math.min(.5, iw * .45 / (Math.max(1, ...list.map(f => f[1])) * 2)), names = Object.keys(SPR); g.imageSmoothingEnabled = true;
  if (tank) g.drawImage(tank, L + ix, Y + iy, iw, ih); else list.forEach(([k, cm], i) => { const im = sprImg(k), w1 = cm * 2 * z, h1 = w1 * im.naturalHeight / im.naturalWidth, px = L + ix + iw * [.24, .7, .5, .3, .78, .2, .55, .4][i % 8], py = Y + iy + ih * [.2, .3, .5, .56, .66, .78, .8, .36][i % 8]; g.save(); g.translate(px, py); g.scale(i % 2 ? -1 : 1, 1); g.drawImage(im, -w1 / 2, -h1 / 2, w1, h1); g.restore() });
  g.imageSmoothingEnabled = false; g.drawImage(RoomArt.tankFront(st), L - M, Y - M); if (r.front) { g.imageSmoothingEnabled = false; g.drawImage(r.front, 0, 0, 520, 844) }
  return c;
}
/* a picture to post: the room in a frame, with the Pizhy name under it. Never shows where a fish was caught */
const SHAPES = { post: [1080, 1350, 96], story: [1080, 1920, 10] };
async function sharePicture(room, shape, name, count) {
  const [W, H, top] = SHAPES[shape], B = 20, foot = 250, c = document.createElement('canvas'), g = c.getContext('2d'), h = H - B - foot; c.width = W; c.height = H;
  try { await Promise.all(['800 118px', '700 42px', '500 36px'].map(f => document.fonts.load(f + ' "Sofia Sans"'))) } catch {}
  g.fillStyle = '#051a2e'; g.fillRect(0, 0, W, H); g.save(); g.beginPath(); g.roundRect(B, B, W - 2 * B, h, 36); g.clip(); g.drawImage(room, 0, top * 2, 1040, h, B, B, 1040, h); g.restore();
  const say = (t, x, y, font, col, side = 'left', max = 520) => { g.font = font + ' "Sofia Sans", sans-serif'; g.fillStyle = col; g.textAlign = side; g.fillText(t, x, y, max) }, y = H - foot;
  say('Pizhy', 56, y + 126, '800 118px', '#ffffff'); say(w('tagline'), 58, y + 190, '500 36px', '#a8c6da', 'left', 960);
  say(name ? w('sRoomOf', { p: name }) : w('sRoomMine'), W - 58, y + 88, '700 42px', '#ffffff', 'right', 600); if (count) say(w('sFish', { n: count }), W - 58, y + 134, '500 34px', '#6fcdf4', 'right');
  return c;
}
function roomPicture(p, cv) {
  const c = wholeRoom(p); cv.width = 684; cv.height = 460; cv.getContext('2d').drawImage(c, 65, 232, 390, 262, 0, 0, 684, 460);
}

/* a catch in its owner's own tank, at real size: 2 px = 1 cm */
const waters = new WeakMap();
function catchPicture(p, row, cv) {
  if (!waters.has(p)) waters.set(p, RoomArt.inside(p.use)); const back = waters.get(p), W = 350, H = 196, i = p.fish.indexOf(row), im = sprImg(row[0]), g = cv.getContext('2d'); cv.width = W; cv.height = H; g.imageSmoothingEnabled = false;
  /* look at a different decoration for each catch, the biggest ones first */
  const spots = ['house', 'sampan', 'orangecoral', 'pinkcoral', 'rock', 'weed'].filter(d => p.use.inside.includes(d)).flatMap(d => ({ house: [608], sampan: [326], orangecoral: [560], pinkcoral: [205], rock: [84, 500], weed: [412, 715] }[d])), X = spots.length ? spots[i % spots.length] : 300;
  g.drawImage(back, X, 281, W / 2, H / 2, 0, 0, W, H); const fw = Math.min(W * .92, Math.max(32, row[1] * 2)), fh = fw * im.naturalHeight / im.naturalWidth; g.translate(X === 608 ? Math.max(fw / 2 + 6, 104) : W / 2 + (i % 2 ? 14 : -14), 66); g.scale(i % 2 ? -1 : 1, 1); g.drawImage(im, -fw / 2, -fh / 2, fw, fh);
}

function App(el, init = {}) {
  const S = { coins: 480, max: 10, fish: FISH, stored: STORED, name: 'joran_kl', placeSee: 'area', up: '', news: NEWS, alerts: { Follow: 1, Like: 1, Catch: 1, Fed: 1, Hungry: 0 }, back: '', exTab: 'pop', q: '', tab: 'catch', sort: 'new', kind: '', view: 'home', cat: 'tank', use: { ...START }, own: [], tryOn: {}, sheet: null, toast: '', lampOn: true, camX: 520, whole: false, fed: false, ...init };
  const still = init.still; el.classList.toggle('still', !!still);
  const owned = new Set([...S.own, ...FREE]); Object.entries(START).forEach(([c, v]) => [].concat(v).forEach(i => owned.add(c + i)));
  Object.entries(S.use).forEach(([c, v]) => [].concat(v).forEach(i => owned.add(c + i)));
  const has = (c, i) => i === '' || owned.has(c + i) || (S.premium && item(c, i).price === 'P');
  const look = () => ({ ...S.use, ...S.tryOn, lampOn: S.lampOn });
  /* things being tried on that are not owned yet */
  const fresh = () => Object.entries(S.tryOn).flatMap(([c, v]) => [].concat(v).filter(i => !has(c, i)).map(i => item(c, i)));
  const cost = l => l.reduce((a, i) => a + (i.price === 'P' ? 0 : i.price), 0);

  /* visiting: the same screens, showing someone else's room and fish */
  const friends = S.friends || clone(FRIENDS); let mine = null;
  const likes = p => p.fish.reduce((a, f) => a + (f[2].likes || 0), 0);
  function enter(i) { const p = friends[i]; if (!mine) mine = { use: S.use, fish: S.fish, max: S.max, tryOn: S.tryOn, lampOn: S.lampOn }; S.visit = p; Object.assign(S, { use: p.use, fish: p.fish, max: p.max, tryOn: {}, lampOn: true, whole: false }); swimKey = '' }
  function leave() { if (mine) Object.assign(S, mine); mine = null; S.visit = null; S.whole = false; swimKey = '' }

  el.innerHTML = `<div class="scene"><canvas class="roomcv" width="260" height="422"></canvas><canvas class="tb"></canvas><canvas class="sw"></canvas><canvas class="tf"></canvas><canvas class="roomcv ck" width="260" height="422"></canvas><button class="glass"></button></div><div class="ui"></div>`;
  const $ = s => el.querySelector(s), scene = $('.scene'), ui = $('.ui'); let roomKey = '', tankKey = '', swimKey = '', swim = null, big = null, food = [], raf = 0, tapped = null, cam = null, dead = false; if (typeof S.visit === 'number') enter(S.visit);

  /* fish on show: same shrink for every fish, so big and small stay true to each other */
  function makeSwim(cv, ww, hh, list, zoom) {
    const f = list.map(([kind, cm, info], i) => { const nat = kind === 'siakap' || kind === 'toman' ? 70 : 60, n = list.length, right = i % 2; const o = { info, row: list[i], kind, k: Math.max(16, Math.min(300, cm)) / nat, cm, x: ww * [.24, .7, .5, .3, .78, .2, .55, .4, .85, .62][i % 10], y: hh * [.2, .3, .5, .56, .68, .8, .8, .36, .16, .12][i % 10], th: right ? Math.PI : 0, cruise: 18 + (i * 7) % 11 }; if (kind.startsWith('x:')) Object.assign(o, { kind: 'plain', own: kind }); if (kind === 'toman') Object.assign(o, { src: 'assets/fish-toman.png', w: 142, h: 43 }); return o });
    const t = SwimTank(cv, { w: ww, h: hh, zoom: zoom / Math.min(2, devicePixelRatio || 1), bg: CLEAR, fish: f }); t.w = ww; t.h = hh; t.S = zoom; t.cv = cv; t.fish.forEach(q => { if (q.own) q.kind = q.own }); return t;
  }
  /* sharing the room */
  let shot = null, shotFile = null, shotUrl = '';
  function openShare() {
    // a tank that has not painted a frame yet (just turned, or the app was in the background) would give an empty picture
    const cv = !still && swim && $('.sw'), t = cv && cv.width && cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data.some((v, i) => i % 4 === 3 && v) ? cv : null; shot = wholeRoom({ use: { ...S.use, lampOn: S.lampOn }, fish: S.fish }, 2, t || undefined); S.shape ||= 'post'; S.shareName ??= true;
    pop(`<h2>${w('shareT')}</h2><div class="sharepic"><img alt="${w('sAlt')}"></div><div class="shareset"><div class="seg">${[['post', 'sPost'], ['story', 'sStory']].map(([k, l]) => `<button data-shape="${k}" aria-pressed="${S.shape === k}">${w(l)}</button>`).join('')}</div><div class="aset"><button role="switch" data-a="shareName" aria-checked="${S.shareName}"><span>${w('sName')}</span><i></i></button></div></div><div class="stack"><button class="btn main" data-a="sendShare" disabled>${IC.share}${w('share')}</button><div class="two"><button class="btn soft" data-a="saveShare" disabled>${w('sSave')}</button><button class="btn text" data-a="unpop">${w('close')}</button></div></div>`); ui.querySelector('.pops').classList.add('sharepop'); drawShare();
  }
  let shotN = 0; async function drawShare() {
    const n = ++shotN, c = await sharePicture(shot, S.shape, S.shareName ? S.name : '', S.fish.length + (S.stored || []).length), b = await new Promise(r => c.toBlob(r, 'image/png')); if (n !== shotN || dead) return; const box = ui.querySelector('.sharepic img'); if (!box) return;
    URL.revokeObjectURL(shotUrl); shotUrl = URL.createObjectURL(b); shotFile = new File([b], `pizhy-${S.shape}.png`, { type: 'image/png' }); box.src = shotUrl; ui.querySelectorAll('.sharepop [disabled]').forEach(q => q.disabled = false);
  }
  const saveShot = m => { const a = document.createElement('a'); a.href = shotUrl; a.download = shotFile.name; a.click(); pop(''); quiet(IC.check + w(m), 4000) };
  /* the phone's own share menu, where people choose Instagram, WhatsApp, TikTok and so on */
  async function sendShare() {
    const d = { files: [shotFile], text: w(S.fish.length ? 'sText' : 'sTextNew') }; if (!navigator.canShare?.(d)) return saveShot('sNoMenu');
    try { await navigator.share(d); pop('') } catch (e) { if (e.name !== 'AbortError') saveShot('sNoMenu') }
  }
  /* logging a catch: the catch screens open over the room, and come back with the new fish */
  let taking = null;
  function openCatch() {
    if (taking || still) return; const side = !!S.land; if (side) turn(false); pop(''); S.sheet = null; ui.querySelector('.toast')?.remove();
    const f = document.createElement('iframe'); f.className = 'catchframe'; f.title = w('catching'); f.src = 'catch-in-room.html'; taking = { f, side }; ui.inert = scene.inert = true; el.append(f);
    f.onload = () => { f.contentWindow.openCatch({ lang, see: S.placeSee, max: S.max, tank: S.fish.map(r => ({ name: NAMES[r[0]], cm: r[1], w: r[1] * 2, src: sprite(r[0]) })), done: landed, close: () => shutCatch() }); f.classList.add('ready'); f.focus() };
  }
  function shutCatch() { const { f, side } = taking; taking = null; f.remove(); ui.inert = scene.inert = false; if (side || sideways.matches) turn(true) }
  function landed(c) {
    const d = { day: TODAY, likes: 0, ok: +c.ok, see: c.see, place: 'Kuala Selangor', region: 'Selangor', photo: 'assets/catch-siakap.png' }; for (const k of ['kg', 'bait', 'method', 'fate', 'why']) if (c[k]) d[k] = c[k];
    const r = [c.kind && c.kind !== 'plain' ? c.kind : plainKind(c.name), c.cm, d]; if (c.stored) S.stored.unshift(r); else { if (c.out != null) S.stored.unshift(...S.fish.splice(c.out, 1)); S.fish.unshift(r) }
    S.coins += c.coins; S.logged = r; seeRow = r; tapped = null; S.view = 'home'; S.whole = false; swimKey = ''; shutCatch(); render();
    if (!c.stored && swim) { const q = swim.fish[0]; q.x = -q.w * q.k * .6; q.th = q.goal = 0; q.hist?.fill(0); q.pick?.() }
    if (!due().length) quiet(`${IC.check}${w(c.stored ? 'inBook' : 'nowIn', { f: NAMES[r[0]] })}<span class="plus">${IC.coin}+${c.coins}</span>${c.stored ? '' : `<button data-a="seeIn">${w('seeIt')}</button>`}`, 6000);
  }
  /* phone on its side: a wider room, and controls at the edges */
  const vw = () => S.land ? 844 : 390, vh = () => S.land ? 390 : 844, SIDE = 330;
  function turn(on) {
    if (!!S.land === !!on || taking) return; const was = S.view === 'inside' && big && { fish: big.fish, i: big.fish.indexOf(tapped), x: S.camX }, bookRow = ['book', 'news'].includes(S.view) && !tapped?.owner && tapped?.row, far = !big && tapped?.owner && tapped, pops = ui.querySelector('.pops'); S.land = !!on; roomKey = tankKey = swimKey = ''; if (was) S.whole = S.land && was.i < 0;
    render(); if (was) { stay(was.fish); S.camX = was.x; if (was.i >= 0) { open(big.fish[was.i]); if (draft) form() } place(true) } if (far) open(far); if (bookRow) { open(fromBook(bookRow)); if (draft) form() } if (pops) ui.append(pops); el.dispatchEvent(new Event('turned', { bubbles: true }));
  }
  function stay(was) { big.fish.forEach((n, j) => { for (const k of ['x', 'y', 'dir', 'tx', 'ty', 'th', 'goal', 'v']) if (was[j][k] !== undefined && (n[k] !== undefined || k !== 'dir')) n[k] = was[j][k]; if (n.hist) n.hist.fill(n.th) }) }
  function drawScene() {
    const G = RoomArt.geo(S.land), st = look(), T = RoomArt.TANKS[st.tank], M = RoomArt.M;
    const k1 = JSON.stringify([st.wall, st.floor, st.stand, st.tank, st.light, st.window, st.picture, st.lamp, st.corner, st.rug, st.lampOn, S.land]);
    if (k1 !== roomKey) { roomKey = k1; const r = RoomArt.room(st, { wide: S.land }), k = $('.ck').getContext('2d'); for (const c of [$('.roomcv'), $('.ck')]) { if (c.width !== r.width) c.width = r.width; c.style.width = G.SW + 'px' } scene.style.width = G.SW + 'px'; scene.style.marginLeft = -G.CX + 'px'; $('.roomcv').getContext('2d').drawImage(r, 0, 0); k.clearRect(0, 0, r.width, 422); if (r.front) k.drawImage(r.front, 0, 0) }
    const k2 = JSON.stringify([st.tank, st.light, st.inside, st.spots]);
    if (k2 !== tankKey) { tankKey = k2; for (const [s, fn] of [['.tb', 'tankBack'], ['.tf', 'tankFront']]) { const src = RoomArt[fn](st), c = $(s); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); c.style.left = G.CX - T.w / 2 - M + 'px'; c.style.top = RoomArt.TOP - T.h - M + 'px' }
      Object.assign($('.glass').style, { left: G.CX - T.w / 2 + 'px', top: RoomArt.TOP - T.h + 'px', width: T.w + 'px', height: T.h + 'px' }) }
    if (st.tank !== swimKey) { swimKey = st.tank; const [x, y, tw, th] = T.in, list = S.fish.slice(0, T.show), long = Math.max(1, ...list.map(f => f[1])), z = Math.min(.5, tw * .45 / (long * 2)), old = $('.sw'), c = document.createElement('canvas'); c.className = 'sw'; Object.assign(c.style, { left: G.CX - T.w / 2 + x + 'px', top: RoomArt.TOP - T.h + y + 'px', width: tw + 'px', height: th + 'px' }); old.replaceWith(c); food = []; swim = list.length ? makeSwim(c, tw / z, th / z, list, 1) : null; if (still && swim) settle(swim) }
    $('.glass').setAttribute('aria-label', w('dive')); $('.glass').hidden = S.view !== 'home'; care.paint();
  }
  const paint = (t, dt) => { t.cv.getContext('2d').clearRect(0, 0, t.cv.width, t.cv.height); if (t.fish.length) t.frame(dt); if (t === (big || swim)) eat(t, dt) };
  function settle(t, then) { let n = 0; const go = () => { if (t.fish.every(f => f.plain ? f.im.complete : f.ready)) { for (let i = 0; i < 40; i++) t.fish.forEach(f => f.step(.03)); paint(t, .02); then?.() } else if (n++ < 80) setTimeout(go, 60) }; go() }
  function drop(t, x) { for (let i = 0; i < 9; i++) food.push({ x: x + (Math.random() - .5) * 70, y: 6 + Math.random() * 10, v: 16 + Math.random() * 12 }) }
  function eat(t, dt) {
    if (!food.length) return; const g = t.cv.getContext('2d');
    t.fish.forEach((f, i) => { if (f.plain) return; const m = food[i % food.length]; if (m) { f.tx = Math.max(40, Math.min(t.w - 40, m.x)); f.ty = m.y } });
    food = food.filter(m => { m.y += m.v * dt; return m.y < t.h - 16 && !t.fish.some(f => Math.abs(f.x + Math.cos(f.th) * f.w * f.k * .4 - m.x) < 20 && Math.abs(f.y - m.y) < 16) });
    g.fillStyle = '#ffb46b'; food.forEach(m => g.fillRect(m.x * t.S, m.y * t.S, 5 * t.S, 5 * t.S)); if (!food.length) t.fish.forEach(f => f.pick && f.pick());
  }

  const cost1 = i => { const o = item(S.cat, i), inUse = [].concat(S.use[S.cat]).includes(i); return inUse && (S.cat !== 'inside' || [].concat(look().inside).includes(i)) ? `<span class="cost use">${IC.check}${w('use')}</span>` : has(S.cat, i) ? `<span class="cost">${i ? w('owned') : '&nbsp;'}</span>` : o.price === 'P' ? `<span class="cost">${IC.lock}${w('prem')}</span>` : `<span class="cost">${IC.coin}${o.price}</span>` };
  const coinChip = (tag = 'button') => `<${tag} class="coins" data-a="coins" aria-label="${w('coinsNow', { c: S.coins })}">${IC.coin}${S.coins}</${tag}>`;
  const status = `<div class="status on-dark"><span>7:42</span>${IC.net}</div>`;

  const nav = cur => `<nav class="nav"><button ${cur === 'home' ? 'aria-current="page"' : ''} data-a="home">${IC.room}${w('roomtab')}</button><button ${cur === 'explore' ? 'aria-current="page"' : ''} data-a="explore">${IC.explore}${w('explore')}</button><button class="snap" data-a="snap" aria-label="${w('snap')}">${IC.cam}</button><button ${cur === 'book' ? 'aria-current="page"' : ''} data-a="book">${IC.book}${w('book')}</button><button data-a="decorate">${IC.store}${w('store')}</button></nav>`;
  /* explore: popular catches, new anglers, people you follow, and search */
  const open4 = friends => friends.map((p, i) => ({ p, i })).filter(o => !o.p.blocked), WEEK = '2026-12-24', exY = {}, exKey = () => S.searching ? 'find' : S.exTab;
  const posts = l => l.flatMap(({ p, i }) => p.fish.map((r, j) => ({ p, i, r, j }))).filter(o => !o.r[2].reported);
  const heart = ({ i, j, r }) => `<button class="exlike" data-like="${i},${j}" aria-pressed="${!!r[2].mine}" aria-label="${w('likeN', { n: r[2].likes })}">${IC.heart}${r[2].likes}</button>`;
  const post = o => { const { p, i, r, j } = o; return `<article class="expost"><button class="expic" data-post="${i},${j}" aria-label="${w('openCatch', { f: NAMES[r[0]], c: r[1], p: p.name })}"><canvas width="350" height="196"></canvas></button><h4>${NAMES[r[0]]}${r[2].ok ? IC.check : ''}</h4><span class="clen">${r[1]}<small>cm</small></span><p><button data-visit="${i}">${p.name}</button><span>${day1(r, { day: 'numeric', month: 'short' })}</span></p>${heart(o)}</article>` };
  const folBtn = (p, i) => `<button class="exfol" data-fol="${i}" aria-pressed="${!!p.follow}">${p.follow ? IC.check + w('following') : IC.plus + w('follow')}</button>`;
  const roomBtn = ({ p, i }, fol) => `<div class="exroom"><button class="roomcard" data-visit="${i}" aria-label="${w('visitTo', { p: p.name })}"><canvas width="684" height="460"></canvas><b>${p.name}</b><span>${w('nFish', { n: p.fish.length })}</span></button>${fol ? folBtn(p, i) : ''}</div>`;
  const sec = (t, h, cls) => h ? `<h3>${w(t)}</h3><div class="${cls}">${h}</div>` : '';
  function exBody() {
    const l = open4(friends);
    if (S.searching) {
      const q = S.q.trim().toLowerCase(); if (!q) return sec('tryF', Object.keys(NAMES).map(k => `<button data-find="${NAMES[k]}"><img src="${sprite(k)}" alt="">${NAMES[k]}</button>`).join(''), 'extry');
      const who = l.filter(o => o.p.name.toLowerCase().includes(q)), hit = posts(l).filter(({ r }) => (NAMES[r[0]] + '|' + ENGLISH[r[0]]).toLowerCase().includes(q)).sort((x, y) => y.r[2].likes - x.r[2].likes), known = Object.values(SPECIES).flat().find(f => f[0].toLowerCase() === q || f[1].toLowerCase() === q);
      return sec('anglers', who.map(o => `<div class="exwho"><button data-visit="${o.i}"><canvas class="exface" data-room="${o.i}"></canvas><b>${o.p.name}</b><span>${w('sum', { n: o.p.fish.length, l: likes(o.p) })}</span></button>${folBtn(o.p, o.i)}</div>`).join(''), 'exwhos') + sec('tCatch', hit.map(post).join(''), 'exposts') || `<p class="nobody">${known ? w('noneYet', { f: known[0] }) : w('nothing', { q: esc(S.q.trim()) })}</p>`;
    }
    if (S.exTab === 'fol') {
      const f = l.filter(o => o.p.follow), feed = posts(f).sort((x, y) => x.r[2].day < y.r[2].day ? 1 : -1).slice(0, 12);
      return f.length ? sec('friendsT', f.map(o => roomBtn(o)).join(''), 'exrooms') + sec('feedT', feed.map(post).join(''), 'exposts') : `<div class="booknone"><p>${w('noFriendsP')}</p><button class="btn main" data-ex="pop">${w('seePop')}</button></div>`;
    }
    const pop = posts(l).filter(o => o.r[2].day >= WEEK).sort((x, y) => y.r[2].likes - x.r[2].likes).slice(0, 8), fresh = l.filter(o => o.p.isNew);
    return (pop.length ? sec('popT', pop.slice(0, 2).map(post).join(''), 'exposts') : `<p class="nobody">${w('quiet7')}</p>`) + sec('newT', fresh.map(o => roomBtn(o, 1)).join(''), 'exrooms') + sec('popMore', pop.slice(2).map(post).join(''), 'exposts');
  }
  function explore() {
    return `<div class="explore find">${status}<div class="bar"><h2>${w('explore')}</h2><div class="exsearch">${IC.search}<input type="text" enterkeyhint="search" autocomplete="off" maxlength="40" data-search aria-label="${w('find')}" placeholder="${w('find')}" value="${esc(S.q)}"><button data-a="endSearch" aria-label="${w('clear')}" ${S.searching ? '' : 'hidden'}>${IC.x}</button></div><div class="seg" ${S.searching ? 'hidden' : ''}>${[['pop', 'exPop'], ['fol', 'exFol']].map(([k, t]) => `<button data-ex="${k}" aria-pressed="${S.exTab === k}">${w(t)}</button>`).join('')}</div></div><div class="exbody" data-k="${exKey()}">${exBody()}</div>${nav('explore')}</div><div class="scrim bookscrim" data-a="shutcard"></div><div class="cardslot"></div>`;
  }
  const faces = new WeakMap(), face = (p, cv) => { if (!faces.has(p)) { const c = document.createElement('canvas'); roomPicture(p, c); faces.set(p, c) } const c = faces.get(p); cv.width = c.width; cv.height = c.height; cv.getContext('2d').drawImage(c, 0, 0) };
  function paintEx() {
    const todo = [...ui.querySelectorAll('.expic')].map(b => () => { const [i, j] = b.dataset.post.split(','); catchPicture(friends[i], friends[i].fish[j], b.firstChild) }).concat([...ui.querySelectorAll('.roomcard')].map(b => () => face(friends[b.dataset.visit], b.querySelector('canvas'))), [...ui.querySelectorAll('.exface')].map(c => () => c.dataset.room === 'me' ? roomPicture({ use: { ...S.use, lampOn: S.lampOn }, fish: S.fish }, c) : face(friends[c.dataset.room], c)));
    const go = () => { const f = todo.shift(); if (f && !dead) { f(); setTimeout(go) } }; go();
  }
  function fillEx() { const b = ui.querySelector('.exbody'); exY[b.dataset.k] = b.scrollTop; b.dataset.k = exKey(); b.innerHTML = exBody(); b.scrollTop = S.searching ? 0 : exY[exKey()] || 0; ui.querySelector('.find .seg').hidden = S.searching; ui.querySelector('[data-a=endSearch]').hidden = !S.searching; paintEx() }
  const friendCatch = (i, j) => { const p = friends[i], r = p.fish[j]; return { ...fromBook(r), owner: p, at: [i, j] } };
  function showLike(i, j) { const b = ui.querySelector(`[data-like="${i},${j}"]`), r = friends[i].fish[j]; if (b) { b.outerHTML = heart({ i, j, r }) } }
  /* notifications: the list, and what may alert the phone */
  const news = S.news.map(n => ({ ...n, row: n.mine && [...S.fish, ...S.stored].find(r => r[0] === n.mine[0] && r[1] === n.mine[1]) }));
  const listed1 = () => news.filter(n => n.t === 'Badge' || !friends[n.who ?? n.at[0]].blocked && (!n.mine || (n.row && caught().includes(n.row))) && !(n.at && friends[n.at[0]].fish[n.at[1]][2].reported));
  const saidIn = n => { if (n.t === 'Badge') return w('nBadge', { b: `<b>${n.b[lang]}</b>` }); const p = friends[n.who ?? n.at[0]].name, r = n.row || (n.at && friends[n.at[0]].fish[n.at[1]]); return w('n' + n.t + (n.t === 'Like' && n.n === 1 ? '1' : ''), { p: `<b>${p}</b>`, n: n.n - 1, f: r && NAMES[r[0]], c: r && r[1] }) };
  function newsRow(n) {
    if (n.t === 'Badge') return `<div class="nrow"><button data-a="allBadges"><span class="npic nmedal">${badgeArt(n.id)}</span><span class="nsay">${saidIn(n)}<small>${n.when[lang]}<i>${IC.coin}+${n.coin}</i></small></span></button></div>`;
    const i = n.who ?? n.at[0], fish = n.row || (n.at && friends[i].fish[n.at[1]]), pic = fish ? `<span class="npic"><img src="${sprite(fish[0])}" alt=""></span>` : `<canvas class="exface npic" data-room="${i}"></canvas>`;
    return `<div class="nrow"><button data-news="${news.indexOf(n)}">${pic}<span class="nsay">${saidIn(n)}<small>${n.when[lang]}${n.coin ? `<i>${IC.coin}+${n.coin}</i>` : ''}</small></span></button>${n.t === 'Follow' ? folBtn(friends[i], i) : ''}</div>`;
  }
  function newsPage() {
    const l = listed1(), g = (t, x) => x.length ? `<h3>${w(t)}</h3>${x.map(newsRow).join('')}` : '';
    return `<div class="explore news">${status}<div class="bar"><button class="icon" data-a="home" aria-label="${w('back')}">${IC.back}</button><h2>${w('news')}</h2><button class="icon" data-a="alerts" aria-label="${w('alertsT')}">${IC.gear}</button></div><div class="newslist">${l.length ? g('nNew', l.filter(n => n.fresh)) + g('nOld', l.filter(n => !n.fresh)) : `<div class="booknone"><p>${w('nNone')}</p><button class="btn main" data-a="explore">${w('seeEx')}</button></div>`}</div></div><div class="scrim bookscrim" data-a="shutcard"></div><div class="cardslot"></div><div class="editslot"></div>`;
  }
  function alertsPage() {
    return `<div class="explore news">${status}<div class="bar"><button class="icon" data-a="${S.up || 'news'}" aria-label="${w(S.up ? 'setBack' : 'newsBack')}">${IC.back}</button><h2>${w('alertsT')}</h2></div><div class="newslist">${S.phoneOff ? `<div class="aoff"><b>${w('offT')}</b><p>${w('offP')}</p><button class="btn main" data-a="na">${w('offB')}</button></div>` : `<p class="asay">${w('alertsP')}</p>`}<div class="aset${S.phoneOff ? ' off' : ''}">${Object.keys(S.alerts).map(k => `<button role="switch" data-alert="${k}" aria-checked="${!!S.alerts[k]}" ${S.phoneOff ? 'disabled' : ''}><span>${w('a' + k)}${W['a' + k + 'P'] ? `<small>${w('a' + k + 'P')}</small>` : ''}</span><i></i></button>`).join('')}</div></div></div>`;
  }
  /* settings */
  const sub = (title, back, label, body, more = '') => `<div class="explore news sets">${status}<div class="bar"><button class="icon" data-a="${back}" aria-label="${w(label)}">${IC.back}</button><h2>${w(title)}</h2></div><div class="newslist">${body}</div>${more}</div>`;
  const line = (a, t, note = '', cls = '') => `<button class="sline ${cls}" data-a="${a}"><span>${w(t)}${note ? `<small>${note}</small>` : ''}</span>${cls ? '' : IC.next}</button>`;
  const placeSay = () => w({ nobody: 'dNobody', state: 'dState', area: 'dArea', exact: 'dExact' }[S.placeSee]);
  function settingsPage() {
    const off = friends.filter(p => p.blocked).length;
    return sub('setT', 'home', 'back', `<button class="sme" data-a="name"><canvas class="exface" data-room="me"></canvas><b>${esc(S.name)}</b><span>${w('nameP')}</span><em>${w('change')}</em></button>
      ${S.premium ? '' : line('premium', 'premT', w('premRow'))}
      <h3>${w('sApp')}</h3><div class="sbox"><p>${w('langT')}</p><div class="seg">${['English', 'Bahasa Melayu'].map((t, i) => `<button data-lang="${i}" aria-pressed="${lang === i}">${t}</button>`).join('')}</div></div>${line('alerts', 'alertsT')}
      <h3>${w('sPriv')}</h3><div class="sbox"><p>${w('placeT')}</p><div class="seg">${['nobody', 'state', 'area', 'exact'].map(k => `<button data-place="${k}" aria-pressed="${S.placeSee === k}">${w(k)}</button>`).join('')}</div><small><span class="psay">${placeSay()}</span> ${w('placeN')}</small></div>${line('blockedList', 'blockedT', off ? String(off) : '')}
      <h3>${w('sHelp')}</h3>${line('na', 'helpR')}${line('na', 'privR')}${line('na', 'termR')}
      <h3>${w('sAcc')}</h3>${line('askOut', 'outR', '', 'plain')}${line('delPage', 'delR', '', 'plain danger')}`);
  }
  function blockedPage() {
    const l = friends.map((p, i) => [p, i]).filter(([p]) => p.blocked);
    return sub('blockedT', 'settings', 'setBack', l.length ? `<p class="asay">${w('blockedP')}</p>${l.map(([p, i]) => `<div class="nrow sblk"><b>${p.name}</b><button class="exfol" data-unblock="${i}">${w('unblock')}</button></div>`).join('')}` : `<p class="asay">${w('blockedNo')}</p>`);
  }
  function deletePage() {
    return sub('delR', 'settings', 'setBack', `<h4 class="delh">${w('delH')}</h4><p class="asay">${w('delLead')}</p><ul class="dels">${[w('delA', { n: caught().length }), w('delB'), w('delC', { c: S.coins }), w('delD')].map(t => `<li>${t}</li>`).join('')}</ul><p class="delprem">${w('delPrem')}</p><button class="delok" role="checkbox" data-a="delTick" aria-checked="${!!S.ticked}"><i>${IC.check}</i>${w('delOk')}</button>`,
      `<div class="foot"><button class="btn main" data-a="settings">${w('delStay')}</button><button class="btn text danger" data-a="deleteAll" ${S.ticked ? '' : 'disabled'}>${w('delGo')}</button></div>`);
  }
  /* the welcome: a finished room as the backdrop, so people see what theirs could become */
  function signedPage() {
    const link = k => `<button data-a="na">${w(k)}</button>`, note = S.gone ? 'gone' : S.first ? '' : 'signedOut';
    return `<div class="fadetop"></div>${status}<div class="hellolang seg">${['English', 'BM'].map((t, i) => `<button data-lang="${i}" aria-pressed="${lang === i}" aria-label="${['English', 'Bahasa Melayu'][i]}">${t}</button>`).join('')}</div>
    <div class="hellobox">${note ? `<p class="hellonote" role="status">${w(note)}</p>` : ''}<h2>Pizhy</h2><p class="hellotag">${w('tagline')}</p><button class="btn main" data-a="signIn">${w('google')}</button><p class="agree">${w('agree', { t: link('termR'), p: link('privR') })}</p></div>`;
  }
  const step = (title, back, say1, body, go, off, label) => `<div class="explore news sets step">${status}<div class="bar"><button class="icon" data-a="${back}" aria-label="${w('stepBack')}">${IC.back}</button></div><div class="newslist"><h2>${w(title)}</h2><p class="asay">${w(say1)}</p>${body}</div><div class="foot"><button class="btn main" data-go data-a="${go}" ${off ? 'disabled' : ''}>${w(label)}</button></div></div>`;
  const born = S.born || { d: '', m: '', y: '' }, NOW = TODAY.split('-').map(Number);
  const bornReal = () => { const { d, m, y } = born, t = new Date(y, m - 1, d); return t.getMonth() === m - 1 && t <= new Date(...[NOW[0], NOW[1] - 1, NOW[2]]) }, age = () => NOW[0] - born.y - (NOW[1] < born.m || (NOW[1] === +born.m && NOW[2] < born.d) ? 1 : 0);
  function agePage() {
    const sel = (k, t, l) => `<label><span>${w(t)}</span><select data-born="${k}"><option value=""></option>${l.map(([v, x]) => `<option value="${v}" ${+born[k] === v ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`, range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
    return step('bornT', 'toHello', 'bornP', `<div class="born">${sel('d', 'day', range(31, i => [i + 1, i + 1]))}${sel('m', 'month', range(12, i => [i + 1, new Date(2026, i, 1).toLocaleDateString(['en-GB', 'ms-MY'][lang], { month: 'long' })]))}${sel('y', 'year', range(100, i => [NOW[0] - i, NOW[0] - i]))}</div><p class="namebad" aria-live="polite"></p>`, 'aged', !(born.d && born.m && born.y && bornReal()), 'next');
  }
  function bornLive() { const full = born.d && born.m && born.y, ok = full && bornReal(); ui.querySelector('.namebad').textContent = full && !ok ? w('bornBad') : ''; ui.querySelector('[data-go]').disabled = !ok }
  function youngPage() { return `<div class="explore news sets step">${status}<div class="newslist"><h2>${w('youngT')}</h2><p class="asay">${w('youngP')}</p></div><div class="foot"><button class="btn soft" data-a="toHello">${w('close1')}</button></div></div>` }
  function namePage() { return step('pickName', 'toAge', 'pickNameP', `<input class="tx nametx" type="text" data-name maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${w('nameT')}" placeholder="${w('nameHint')}" value="${esc(S.typed || '')}"><p class="namebad" aria-live="polite">${S.typed ? nameWrong(S.typed) : ''}</p>`, 'named', !S.typed || !!nameWrong(S.typed), 'toRoom') }
  const nameWrong = v => v.length < 3 || v.length > 20 ? w('nameShort') : /[^A-Za-z0-9._]/.test(v) ? w('nameBad') : friends.some(p => p.name.toLowerCase() === v.toLowerCase()) ? w('nameUsed', { p: v }) : '';
  function namePop() { pop(`<h2>${w('nameT')}</h2><p>${w('nameP')}</p><input class="tx nametx" type="text" data-name maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${w('nameT')}" value="${esc(S.name)}"><p class="namebad" aria-live="polite"></p><div class="stack"><button class="btn main" data-go data-a="saveName" disabled>${w('nameSave')}</button><button class="btn text" data-a="unpop">${w('cancel')}</button></div>`); if (!still) ui.querySelector('[data-name]').focus({ preventScroll: true }) }
  function nameLive() { const v = ui.querySelector('[data-name]').value.trim(), bad = nameWrong(v); S.typed = v; ui.querySelector('.namebad').textContent = v ? bad : ''; ui.querySelector('[data-go]').disabled = !!bad || v === S.name }
  /* how alerts look on the phone's own lock screen */
  function lockPage() {
    const card = (h, b, t) => `<div class="lcard"><span>${IC.fish}</span><p><small>Pizhy, ${t}</small><b>${h}</b>${b ? `<em>${b}</em>` : ''}</p></div>`, plain = n => saidIn(n).replace(/<\/?b>/g, '');
    return `<div class="lockscr">${status}<time>7:42</time><p class="lday">${w('lockDay')}</p>${listed1().filter(n => n.fresh).map(n => card(plain(n), n.coin ? w('coinsGot', { n: n.coin }) : '', n.when[lang].toLowerCase())).join('')}${card(w('hungryN'), w('hungryB'), ['yesterday', 'semalam'][lang])}</div>`;
  }
  const bell = () => { const n = listed1().filter(x => x.fresh).length; return `<button class="icon bell" data-a="news" aria-label="${n ? w('newsN', { n }) : w('news')}">${IC.bell}${n ? `<i>${n}</i>` : ''}</button>` };
  /* the collection: every catch, the fish checklist and the badges */
  const caught = () => [...S.fish, ...S.stored], day1 = (r, o) => new Date(r[2].day).toLocaleDateString(['en-GB', 'ms-MY'][lang], o);
  function book() {
    const all = caught(), kinds = new Set(all.map(r => r[0])), bk = (k, l, cls) => `<div class="${cls}">${l.map(([v, t]) => `<button data-bk="${k},${v}" aria-pressed="${S[k] === v}">${w(t)}</button>`).join('')}</div>`;
    const body = !all.length && S.tab === 'catch' ? `<div class="booknone"><p>${w('bookNone')}</p><button class="btn main" data-a="snap">${IC.cam}${w('logfirst')}</button></div>` : { catch: catches, fish: checklist, badge: badges }[S.tab](all, kinds, bk);
    return `<div class="explore book">${status}<div class="bar"><h2>${w('book')}</h2>${bk('tab', [['catch', 'tCatch'], ['fish', 'tFish'], ['badge', 'tBadge']], 'seg')}</div>${body}${nav('book')}</div><div class="scrim bookscrim" data-a="shutcard"></div><div class="cardslot"></div><div class="editslot"></div>`;
  }
  /* every fish lies nose to zero at one shared scale, like on a measuring board */
  function catches(all, kinds, bk) {
    const list = all.filter(r => !S.kind || r[0] === S.kind).sort((a, b) => S.sort === 'long' ? b[1] - a[1] : a[2].day < b[2].day ? 1 : -1), u = Math.min(2, 206 / Math.max(...all.map(r => r[1]))), marks = []; for (let c = 0; c * u <= 206; c += u < .7 ? 100 : 50) marks.push(c); let month = '';
    return `<div class="booktools">${S.kind ? `<button class="onekind" data-bk="kind," aria-label="${w('showAll')}">${NAMES[S.kind]}${IC.x}</button>` : `<span>${w('bookSum', { n: all.length })}</span>`}${bk('sort', [['new', 'byNew'], ['long', 'byLong']], 'sorts')}</div>
    <div class="booklist" style="--fifty:${(marks[1] || 50) * u}px"><div class="ruler" aria-hidden="true">${marks.map(c => `<i style="left:${c * u}px">${c}</i>`).join('')}</div>${list.map(r => { const m = day1(r, { month: 'long', year: 'numeric' }), h = S.sort === 'new' && m !== month ? `<h3>${month = m}</h3>` : ''; return h + `<button class="catchrow" data-catch="${all.indexOf(r)}"><span class="laid"><img src="${sprite(r[0])}" alt="" decoding="sync" style="width:${Math.max(24, r[1] * u)}px"></span><span class="clen">${r[1]}<small>cm</small></span><span class="who"><b>${NAMES[r[0]]}${r[2].ok ? IC.check : ''}</b><em>${[day1(r, { day: 'numeric', month: 'short' }), esc(r[2].place)].filter(Boolean).join(', ')}</em></span><span class="intank">${S.fish.includes(r) ? IC.tank + w('inTank') : ''}</span></button>` }).join('')}</div>`;
  }
  function checklist(all, kinds) {
    const got = Object.values(SPECIES).flat().filter(q => kinds.has(kindKey(q)));
    return `<div class="booklist fishes"><p class="leadline"><b>${w('kindsOf', { n: got.length, m: ALLKINDS })}</b></p>${got.length ? `<div class="gotgrid">${got.map(q => { const l = all.filter(r => r[0] === kindKey(q)); return `<button class="gotfish" data-bk="kind,${kindKey(q)}"><span class="pic"><img src="${sprite(kindKey(q))}" alt="" decoding="sync"></span><b>${q[0]}</b><em>${w('times', { n: l.length })}</em><em>${w('longest')} <strong>${Math.max(...l.map(r => r[1]))} cm</strong></em></button>` }).join('')}</div>` : ''}
    <h3 class="togo">${w('toGo')}</h3><div class="waterlist">${Object.entries(SPECIES).map(([k, l]) => `<section><h4>${w(k)}<span>${w('left', { n: l.filter(q => !kinds.has(kindKey(q))).length })}</span></h4><ul>${l.filter(q => !kinds.has(kindKey(q))).map(q => `<li><b>${q[0]}</b><span>${q[1]}</span>${q[2] ? `<img src="${sprite(q[2])}" alt="">` : ''}</li>`).join('')}</ul></section>`).join('')}</div></div>`;
  }
  S.newB = []; S.earned = Object.fromEntries(badgeList([...(mine || S).fish, ...S.stored]).filter(b => b.done).map(b => [b.id, 1])); if (S.logged) S.fish = [...S.fish, S.logged];
  /* a badge: name, how far, how much is needed, coins, unit, and what its face says */
  function badgeList(all = caught()) {
    /* fish and length badges count verified catches only; the others count every catch */
    const n = all.length, sure = all.filter(r => r[2].ok), kinds = new Set(sure.map(r => r[0])), long = Math.max(0, ...sure.map(r => r[1])), sea = SPECIES.sea.filter(q => kinds.has(kindKey(q))).length;
    return [['first', ['First catch', 'Tangkapan pertama'], n, 1, 20], ['toman', ['First toman', 'Toman pertama'], +kinds.has('toman'), 1, 30], ['n10', ['10 catches', '10 tangkapan'], n, 10, 50, '', '10'], ['free5', ['5 fish let go', '5 ikan dilepaskan'], all.filter(r => r[2].fate === 'released').length, 5, 50, '', '5'], ['cm80', ['A fish of 80 cm', 'Ikan 80 cm'], long, 80, 50, ' cm', '80<small>cm</small>'], ['kinds5', ['5 kinds of fish', '5 jenis ikan'], kinds.size, 5, 50, '', '5'], ['n25', ['25 catches', '25 tangkapan'], n, 25, 100, '', '25'], ['sea10', ['10 kinds of sea fish', '10 jenis ikan laut'], sea, 10, 150, '', '10']].map(([id, t, a, b, c, unit = '', face = '']) => ({ id, t, a, b, c, unit, face, lv: badgeArt.LEVEL[id], ver: ['toman', 'cm80', 'kinds5', 'sea10'].includes(id), done: a >= b }));
  }
  function badges() {
    const l = badgeList().map(b => ({ ...b, done: !!S.earned[b.id], isNew: S.newB.includes(b.id) })), done = l.filter(b => b.done && !b.isNew), rest = l.filter(b => !b.done).sort((a, b) => b.a / b.b - a.a / a.b), neu = l.filter(b => b.isNew);
    return `<div class="booklist badges"><p class="leadline"><b>${w('earnedN', { n: done.length + neu.length, m: l.length })}</b></p><ul>${[...neu, ...rest, ...done].map(({ id, t, a, b, c, unit, lv, done, isNew }) => `<li class="${done ? 'done' : ''}${isNew ? ' isnew' : ''}"><button data-badge="${id}">${badgeArt(id, !done)}<span class="bsay"><b>${t[lang]}${isNew ? `<span class="btag">${w('bTag')}</span>` : ''}</b><em><span class="rar ${lv}">${w('lvl_' + lv)}</span>${done ? `<span class="got">${IC.check}${w('earned')}</span>` : `${w('ofN', { n: Math.min(a, b), m: b })}${unit}`}</em>${done ? '' : `<i><u style="width:${Math.min(1, a / b) * 100}%"></u></i>`}</span><span class="prize">${IC.coin}+${c}</span></button></li>`).join('')}</ul></div>`;
  }
  /* one badge, big */
  function badgeBig(id) {
    const b = badgeList().find(b => b.id === id), done = !!S.earned[id];
    pop(`<div class="medal">${badgeArt(id, !done)}</div><h2>${b.t[lang]}</h2><p class="rar ${b.lv}">${w('lvl_' + b.lv)}</p><p class="bstate">${done ? `<span class="got">${IC.check}${w('earned')}</span>` : `${w('ofN', { n: Math.min(b.a, b.b), m: b.b })}${b.unit}`}</p>${done ? '' : `<div class="bbar"><u style="width:${Math.min(1, b.a / b.b) * 100}%"></u></div>`}<div class="gain">${IC.coin}<b>+${w('bCoins', { c: b.c })}</b><span>${w(b.ver ? 'bVer' : 'bAny')}</span></div><div class="stack"><button class="btn main" data-a="unpop">${w('close')}</button></div>`); ui.querySelector('.pops').classList.add('wonpop', 'onebadge');
  }
  /* earned but not told yet. Only told in your own room, once the new fish is in the tank */
  const due = () => mine ? [] : badgeList().filter(b => b.done && !S.earned[b.id]);
  let bt; function badgeSoon() { clearTimeout(bt); if (S.view !== 'home' || S.wiping || !due().length) return; if (still) return won(); bt = setTimeout(() => { if (!dead && S.view === 'home' && !S.wiping && !S.sheet && !ui.querySelector('.pops')) won() }, 1100) }
  function won() {
    const l = due(); if (!l.length) return; const r = S.logged || caught().filter(r => r[2].ok || !l.some(b => b.ver)).sort((a, b) => a[2].day < b[2].day ? 1 : -1)[0], sum = l.reduce((a, b) => a + b.c, 0), one = l.length === 1, f = { f: NAMES[r[0]], c: r[1] }, rank = b => badgeArt.ORDER.indexOf(b.lv), top = [...l].sort((a, b) => rank(b) - rank(a) || b.c - a.c)[0];
    S.coins += sum; S.newB = l.map(b => b.id); l.forEach(b => { S.earned[b.id] = 1; news.unshift({ t: 'Badge', id: b.id, b: b.t, when: W.justNow, coin: b.c }) }); const chip = ui.querySelector('.coins'); if (chip) chip.outerHTML = coinChip();
    pop(`<div class="medal won">${badgeArt(top.id)}<img src="${sprite(r[0])}" alt=""></div><h2>${one ? l[0].t[lang] : w('bMany', { n: l.length })}</h2>${one ? `<p class="rar ${top.lv}">${w('lvl_' + top.lv)}</p>` : ''}<p>${w(one ? 'bNew' : 'bWith', f)}</p>${one ? '' : `<ul>${l.map(b => `<li>${badgeArt(b.id)}<em>${b.t[lang]}<small class="rar ${b.lv}">${w('lvl_' + b.lv)}</small></em><span>${IC.coin}+${b.c}</span></li>`).join('')}</ul>`}<div class="gain">${IC.coin}<b>+${w('bCoins', { c: sum })}</b><span>${w('bNow', { c: S.coins })}</span></div><div class="stack"><button class="btn main" data-a="unpop">${w('done')}</button><button class="btn text" data-a="allBadges">${w('bAll')}</button></div>`); ui.querySelector('.pops').classList.add('wonpop');
  }
  const fromBook = r => ({ row: r, kind: r[0], cm: r[1], info: r[2] });
  function dropRow(r) { for (const l of [S.fish, S.stored]) { const i = l.indexOf(r); if (i >= 0) l.splice(i, 1) } swimKey = '' }
  function reopen(r) { render(); open(fromBook(r)) }
  function putIn(r, out) {
    const i = S.stored.indexOf(r); S.stored.splice(i, 1); if (out === undefined) S.fish.push(r); else S.stored.push(...S.fish.splice(out, 1, r)); swimKey = ''; tapped = null; render(); seeRow = r; quiet(IC.check + w('nowIn', { f: NAMES[r[0]] }) + `<button data-a="seeIn">${w('seeIt')}</button>`, 6000);
  }
  let seeRow = null;
  const swapList = r => pop(`<h2>${w('fullT')}</h2><p>${w('fullP', { f: `${NAMES[r[0]]} ${r[1]} cm` })}</p><div class="swaps">${S.fish.map((q, i) => `<button data-swap="${i}"><span><img src="${sprite(q[0])}" alt="" style="width:${Math.min(100, q[1])}px"></span><b>${NAMES[q[0]]}</b><strong>${q[1]} cm</strong></button>`).join('')}</div><div class="stack">${S.max < 30 ? `<button class="btn soft" data-a="premium">${w('prem30')}</button>` : ''}<button class="btn text" data-a="unpop">${w('cancel')}</button></div>`);
  function visitHome() {
    const p = S.visit; return `<div class="fadetop"></div>${status}<div class="topbar visitbar"><button class="icon" data-a="leave" aria-label="${w(S.back ? 'newsBack' : 'backFriends')}">${IC.back}</button><h2>${p.name}<small>${w('sum', { n: p.fish.length, l: likes(p) })}</small></h2><button class="icon" data-a="moreFriend" aria-label="${w('menu')}">${IC.dots}</button></div>
    <div class="quick low"><button class="btn ${p.follow ? 'soft' : 'main'}" data-a="follow">${p.follow ? IC.check + w('following') : IC.plus + w('follow')}</button><button class="btn ${p.follow ? 'main' : 'soft'}" data-a="feed">${IC.feed}${w('feed')}</button><button class="icon turnbtn" data-a="turn" aria-label="${w(S.land ? 'turnUp' : 'turnWide')}">${IC.turn}</button></div>`;
  }
  function home() { if (S.visit) return visitHome();
    if (S.wiping) return care.wipeView(); const n = S.fish.length, o = n ? '' : `<p class="empty">${w('first')}</p>`;
    return `<div class="fadetop"></div>${status}<div class="topbar"><h2>${w('room')}<small>${w('fish', { n, m: S.max })}</small></h2><button class="icon bell" data-a="settings" aria-label="${w('setT')}">${IC.cog}</button>${bell()}${coinChip()}</div>${o}<button class="shareb" data-a="share">${IC.share}${w('share')}</button>
    ${n ? care.dock() : `<div class="quick"><button class="btn soft" data-a="decorate">${IC.brush}${w('decorate')}</button><button class="btn main" data-a="snap">${IC.cam}${w('snap')}</button><button class="icon turnbtn" data-a="turn" aria-label="${w(S.land ? 'turnUp' : 'turnWide')}">${IC.turn}</button></div>`}
    ${nav('home')}`;
  }
  function decor() {
    const st = look(), f = fresh(), c = cost(f), prem = f.filter(i => i.price === 'P'), pay = f.filter(i => i.price !== 'P'), hide = RoomArt.OPEN[st.wall] && ['window', 'picture'].includes(S.cat);
    const many = f.length > 1 ? `<button class="linky" data-a="list">${w('seeRm')}</button>` : ''; let bar; const label = pay.length > 1 ? [w('two', { n: pay.length }), w('total', { c })] : pay.length ? [pay[0].name, w('trying')] : prem.length ? [prem[prem.length - 1].name, w('premNote')] : null;
    if (!label) { const T = S.cat === 'tank' && RoomArt.TANKS[st.tank]; bar = `<p>${T && T.show < 10 ? w('shows', { n: T.show }) : w(S.cat === 'inside' ? 'arrTip' : 'tip')}</p>${S.cat === 'inside' && st.inside.length ? `<button class="btn main" data-a="arrange">${IC.move}${w('arrGo')}</button>` : ''}` }
    else if (pay.length && c > S.coins) bar = `<p class="short"><b>${label[0]}</b><span>${w('short', { c: c - S.coins })}</span>${many}</p><button class="btn main" data-a="coins">${w('get')}</button>`;
    else if (pay.length) bar = `<p><b>${label[0]}</b>${many || label[1]}</p><button class="btn main" data-a="buy">${IC.coin}${w('buy', { c })}</button>`;
    else bar = `<p><b>${label[0]}</b>${label[1]}</p><button class="btn main" data-a="premium">${w('see')}</button>`;
    const on = i => [].concat(st[S.cat]).includes(i);
    return `<div class="fadetop"></div>${status}<div class="topbar">${coinChip()}<button class="donebtn" data-a="done">${w('done')}</button></div>
    <section class="tray"><div class="cats" role="tablist">${CATS.map(q => `<button role="tab" data-cat="${q[0]}" aria-selected="${q[0] === S.cat}">${q[1 + lang]}${f.some(i => i.cat === q[0]) ? '<i></i>' : ''}</button>`).join('')}</div>
    ${hide ? `<p class="note-line">${w('open')}</p>` : `<div class="items">${ITEMS[S.cat].filter(q => q[3] !== 'C' || has(S.cat, q[0])).map(q => `<button class="item" data-item="${q[0]}" aria-pressed="${on(q[0])}"><span class="pic">${q[0] ? '' : `<span class="none">${IC.none}</span>`}</span><b>${item(S.cat, q[0]).name}</b>${cost1(q[0])}</button>`).join('')}</div>`}
    <div class="buybar">${bar}</div></section>`;
  }
  function insideView() {
    if (S.arrange) return `<div class="inside arranging"><div class="world"><canvas class="ib"></canvas><div class="pieces"></div><canvas class="is"></canvas></div><div class="fadetop"></div>${status}<div class="topbar"><div><h2>${w('arr')}<small>${w('arrP')}</small></h2></div><button class="icon turnbtn" data-a="turn" aria-label="${w(S.land ? 'turnUp' : 'turnWide')}">${IC.turn}</button></div>
    <div class="scale" hidden><b></b><i></i></div><div class="map"><canvas width="126" height="56"></canvas><i></i></div><div class="artools"><button data-a="flip" hidden>${IC.flip}${w('flip')}</button><button data-a="whole"></button></div>
    <div class="bottom"><button class="btn soft" data-a="arrBack">${w('cancel')}</button><button class="btn main" data-a="arrDone">${w('done')}</button></div></div>`;
    return `<div class="inside"><div class="world"><canvas class="ib"></canvas><canvas class="is"></canvas></div><div class="fadetop"></div>${status}<div class="topbar"><button class="icon" data-a="out" aria-label="${w('back')}">${IC.back}</button><div><h2>${S.visit ? w('theirTank', { p: S.visit.name }) : w('inside')}<small>${w('fish', { n: S.fish.length, m: S.max })}</small></h2></div>${S.visit || !look().inside.length ? '' : `<button class="icon" data-a="arrange" aria-label="${w('arr')}">${IC.move}</button>`}<button class="icon turnbtn" data-a="turn" aria-label="${w(S.land ? 'turnUp' : 'turnWide')}">${IC.turn}</button></div>
    <div class="scale"><b></b><i></i></div><div class="map"><canvas width="126" height="56"></canvas><i></i></div>
    <div class="bottom"><button class="btn soft" data-a="feed">${IC.feed}${w('feed')}</button><button class="btn soft" data-a="whole"></button></div><div class="cardslot"></div></div><div class="editslot"></div>`;
  }
  function sheet() {
    if (!S.sheet) return ''; const f = fresh(), c = cost(f), li = (a, b) => `<li><em>${a}</em><span>${b}</span></li>`; let h = '';
    if (S.sheet === 'coins') { const need = c - S.coins; h = `<h2>${w('getT')}</h2><p>${need > 0 && S.view === 'decor' ? w('short', { c: need }) + '.' : w('coinsNow', { c: S.coins })}</p><ul>${li(w('e1'), IC.coin + '+20')}${li(w('e2'), IC.coin + w('more', { n: '+10' }))}${li(w('e3'), IC.coin + '+5')}</ul><div class="stack"><button class="btn main" data-a="na">${w('e1')}</button><button class="btn soft" data-a="na">${w('packs')}</button><button class="btn text" data-a="shut">${w('close')}</button></div>` }
    if (S.sheet === 'premium') h = `<h2>${w('premT')}</h2><p>${w('premP')}</p><ul>${['p1', 'p2', 'p3'].map(k => `<li><em>${w(k)}</em></li>`).join('')}</ul><div class="stack"><button class="btn main" data-a="na">${w('premB')}</button><button class="btn text" data-a="shut">${w('close')}</button></div>`;
    if (S.sheet === 'leave' || S.sheet === 'list') { const lst = S.sheet === 'list'; const pay = f.some(i => i.price !== 'P'), ok = pay && c <= S.coins; h = `<h2>${w(lst ? 'list' : 'leaveT')}</h2>${lst ? c > S.coins ? `<p>${w('short', { c: c - S.coins })}.</p>` : '' : `<p>${w('leaveP')}</p>`}<ul>${f.map(i => `<li><span class="tn" data-t="${i.cat},${i.id}"></span><em>${i.name}</em><span>${i.price === 'P' ? w('prem') : IC.coin + i.price}</span>${lst ? `<button class="icon rm" data-rm="${i.cat},${i.id}" aria-label="${w('remove', { n: i.name })}">${IC.x}</button>` : ''}</li>`).join('')}</ul><div class="stack">${ok ? `<button class="btn main" data-a="${lst ? 'buy' : 'buydone'}">${IC.coin}${w('buy', { c })}</button>` : `<button class="btn main" data-a="shut">${w('keep')}</button>`}${lst ? ok ? `<button class="btn soft" data-a="shut">${w('keep')}</button>` : '' : `<button class="btn soft" data-a="drop">${w('leaveB')}</button>`}</div>` }
    return `<div class="scrim" data-a="shut"></div><div class="modal" role="dialog" aria-modal="true">${h}</div>`;
  }
  let lastCat = '', lastView = '', lastBook = '';
  function render() {
    /* the welcome borrows a finished room; ours comes back when it closes */
    if (S.view === 'signed' && !S.demo) { mine = { use: S.use, fish: S.fish, max: S.max, tryOn: S.tryOn, lampOn: S.lampOn }; Object.assign(S, { demo: 1, use: FRIENDS[0].use, fish: FRIENDS[0].fish, tryOn: {}, lampOn: true }); swimKey = '' } else if (S.view !== 'signed' && S.demo) { S.demo = 0; leave() }
    const keep = ui.querySelector('.items'), kx = keep && lastCat === S.cat ? keep.scrollLeft : null, ky = keep?.scrollTop || 0, cx = ui.querySelector('.cats')?.scrollLeft || 0, same = lastView === S.view, bl = ui.querySelector('.booklist'), by = bl && lastBook === S.tab + S.sort + S.kind ? bl.scrollTop : 0, eb = ui.querySelector('.exbody'), ny = same && ui.querySelector('.newslist')?.scrollTop; if (eb) exY[eb.dataset.k] = eb.scrollTop;
    el.classList.toggle('land', !!S.land); el.classList.toggle('decor', S.view === 'decor'); el.classList.toggle('hello', S.view === 'signed'); el.classList.toggle('dive', S.view === 'inside');
    ui.innerHTML = (S.view === 'home' ? home() : S.view === 'explore' ? explore() : S.view === 'book' ? book() : S.view === 'news' ? newsPage() : S.view === 'alerts' ? alertsPage() : S.view === 'settings' ? settingsPage() : S.view === 'blocked' ? blockedPage() : S.view === 'delete' ? deletePage() : S.view === 'signed' ? signedPage() : S.view === 'age' ? agePage() : S.view === 'young' ? youngPage() : S.view === 'pickname' ? namePage() : S.view === 'lock' ? lockPage() : S.view === 'capsule' ? care.page() : S.view === 'prizes' ? care.prizes() : S.view === 'decor' ? decor() : insideView()) + sheet() + (S.toast ? `<div class="toast" role="status">${IC.check}${S.toast}</div>` : '');
    drawScene(); if (S.view !== 'inside') big = null; if (['news', 'settings'].includes(S.view)) { paintEx(); if (ny) ui.querySelector('.newslist').scrollTop = ny } if (S.view === 'explore') { paintEx(); ui.querySelector('.exbody').scrollTop = exY[exKey()] || 0 }
    if (S.view === 'decor') { if (same) ui.querySelector('.tray').style.animation = 'none'; ui.querySelectorAll('.item').forEach(b => b.dataset.item && thumbInto(b.querySelector('.pic'), S.cat, b.dataset.item, look())); const its = ui.querySelector('.items'), cats = ui.querySelector('.cats'), sel = cats.querySelector('[aria-selected=true]'); cats.scrollLeft = cx; if (lastCat !== S.cat || !same) { cats.scrollLeft = sel.offsetLeft - 150; const on = its?.querySelector('[aria-pressed=true]'); if (on) its.scrollLeft = on.offsetLeft - 140; if (on && S.land) its.scrollTop = on.offsetTop - 130 } else if (its && kx !== null) { its.scrollLeft = kx; its.scrollTop = ky } }
    if (S.view === 'inside') { openInside(same); care.inside() } care.after(); ui.querySelectorAll('.tn').forEach(t => thumbInto(t, ...t.dataset.t.split(','), look()));
    if (by && S.view === 'book') ui.querySelector('.booklist').scrollTop = by; lastBook = S.tab + S.sort + S.kind; lastCat = S.cat; lastView = S.view; badgeSoon();
  }
  /* moving decorations: each piece is a button lying in the tank; places are saved in S.use.spots */
  let mapNow = null, grab = null; const EDGE = 54, PANEL = 168;
  function setPieces() {
    const box = ui.querySelector('.pieces'); box.innerHTML = ''; grab = null;
    for (const p of RoomArt.pieces(look())) {
      const b = document.createElement('button'), c = document.createElement('canvas'), n = ITEMS.inside.find(q => q[0] === p.id)[1 + lang]; c.width = p.w; c.height = p.h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; RoomArt.drawPiece(g, { ...p, x: p.w / 2, b: p.h, flip: 0 });
      b.append(c); b.dataset.piece = p.id + ',' + p.i; b.setAttribute('aria-label', w('arrKey', { n })); b.style.width = p.w * 2 + 'px'; b.style.height = p.h * 2 + 'px'; box.append(b); p.el = b; lay(p); if (still) continue;
      b.onpointerdown = e => { e.stopPropagation(); if (grab) return; b.setPointerCapture(e.pointerId); choose(b.dataset.piece); grab = { p, id: e.pointerId, sx: e.clientX, sy: e.clientY, ex: e.clientX, ey: e.clientY, x: p.x, b: p.b, cx: S.camX, cy: S.camY, on: false } };
      b.onpointermove = e => { e.stopPropagation(); if (grab?.p !== p || e.pointerId !== grab.id) return; grab.ex = e.clientX; grab.ey = e.clientY; if (Math.hypot(e.clientX - grab.sx, e.clientY - grab.sy) > 5) grab.on = true; if (grab.on) pull() };
      b.onpointerup = b.onpointercancel = e => { e.stopPropagation(); if (grab?.p !== p || e.pointerId !== grab.id) return; if (grab.on) putPiece(p); grab = null };
      b.onfocus = () => { if (!grab) choose(b.dataset.piece) };
      b.onkeydown = e => { const v = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key]; if (!v) return; e.preventDefault(); p.x += v[0]; p.b += v[1]; lay(p); putPiece(p); const z = cam.z, V = vw() / z; if (p.x * 2 < S.camX + 80 || p.x * 2 > S.camX + V - 80) { S.camX = p.x * 2 - V / 2; place(true) } };
      b.piece = p;
    }
    choose(S.sel || '');
  }
  function lay(p) { p.x = Math.max(p.w / 2, Math.min(900 - p.w / 2, p.x)); p.b = Math.max(RoomArt.FAR, Math.min(RoomArt.NEAR, p.b)); Object.assign(p.el.style, { left: (p.x - p.w / 2) * 2 + 'px', top: (p.b - p.h) * 2 + 'px', zIndex: Math.round(p.b) }); p.el.firstChild.style.transform = p.flip ? 'scaleX(-1)' : '' }
  function pull() { const k = el.getBoundingClientRect().width / vw() * cam.z * 2, g = grab; g.p.x = g.x + (g.ex - g.sx) / k + (S.camX - g.cx) / 2; g.p.b = g.b + (g.ey - g.sy) / k + (S.camY - g.cy) / 2; lay(g.p) }
  /* holding a piece at the edge of the screen moves the view along */
  function edge(dt) { if (!grab?.on || S.whole) return; const r = el.getBoundingClientRect(), x = (grab.ex - r.left) / r.width * vw(), v = x < EDGE ? x - EDGE : x > vw() - EDGE ? x - vw() + EDGE : 0; if (!v) return; S.camX += Math.max(-1, Math.min(1, v / EDGE)) * 900 * dt; place(true); pull() }
  function putPiece(p) { const all = { ...S.use.spots }, l = RoomArt.pieces(look()).filter(q => q.id === p.id).sort((a, b) => a.i - b.i).map(q => [q.x, q.b, q.flip]); l[p.i] = [Math.round(p.x), Math.round(p.b), p.flip]; all[p.id] = l; S.use = { ...S.use, spots: all }; mapNow() }
  function choose(k) { S.sel = k; ui.querySelectorAll('[data-piece]').forEach(b => b.classList.toggle('on', b.dataset.piece === k)); ui.querySelector('[data-a=flip]').hidden = !k }
  function arrange(on) { const was = S.view === 'inside' && big?.fish, x = S.camX; S.arrange = on; S.sel = ''; grab = null; if (!on && S.fromDecor) { S.fromDecor = false; S.view = 'decor'; S.whole = false } else S.view = 'inside'; render(); if (was && big) { stay(was); S.camX = x; place(true) } }
  function openInside(same) { if (same) ui.querySelector('.inside').style.animation = 'none';
    const bare = RoomArt.inside(look(), 1), ib = ui.querySelector('.ib'); ib.width = 900; ib.height = 400; { const g = ib.getContext('2d'); g.drawImage(bare, 0, 0); if (S.arrange) setPieces(); else RoomArt.dress(g, look()) } mapNow = () => { const c = document.createElement('canvas'), m = ui.querySelector('.map canvas').getContext('2d'), g = c.getContext('2d'); c.width = 900; c.height = 400; g.drawImage(bare, 0, 0); RoomArt.dress(g, look()); m.imageSmoothingEnabled = true; m.drawImage(c, 0, 0, 126, 56) }; mapNow();
    food = []; tapped = null; big = makeSwim(ui.querySelector('.is'), 1800, 800, S.fish, 1); S.camY = 200; if (!still) { let n = -1; for (let x = 0; x < 1430; x += 40) { const q = big.fish.filter(f => f.x > x + 60 && f.x < x + 310).length; if (q > n) { n = q; S.camX = x } } }
    const wc = RoomArt.LIGHTS[look().light].water; ui.querySelector('.inside').style.background = `linear-gradient(color-mix(in srgb,${wc[1]} 45%,var(--bar)),var(--bar) 75%)`; if (still) settle(big, () => { if (S.card !== undefined) { open(big.fish[S.card]); follow(9); if (S.cardPop) popup(S.cardPop); if (S.edit) { edit(); if (S.edit === 'name') { draft.kind = 'merah'; form() } if (S.edit === 'delete') ask('delete') } } }); shift = 0; place(true);
    const wd = ui.querySelector('.world'); let d = null;
    wd.onpointerdown = e => { d = { x: e.clientX, y: e.clientY, c: S.camX, cy: S.camY, m: 0 }; wd.setPointerCapture(e.pointerId) };
    wd.onpointermove = e => { if (!d) return; const k = el.getBoundingClientRect().width / vw(), dx = (e.clientX - d.x) / k, dy = (e.clientY - d.y) / k; d.m = Math.max(d.m, Math.abs(dx), S.land ? Math.abs(dy) : 0); if (d.m > 6 && (S.land || !S.whole)) { if (tapped) { shut(); d.c = S.camX + dx / cam.z; d.cy = S.camY + dy / cam.z } S.camX = d.c - dx / cam.z; S.camY = d.cy - dy / cam.z; place(true) } };
    wd.onpointercancel = () => { d = null }; wd.onpointerup = e => { if (S.arrange) { if (d && d.m <= 6) choose(''); d = null; return } if (d && d.m <= 6) { const r = wd.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 1800, y = (e.clientY - r.top) / r.height * 800; const hit = big.fish.map(f => [f, Math.hypot((f.x - x) / (f.w * f.k * .55), (f.y - y) / (f.h * f.k * .8))]).sort((a, b) => a[1] - b[1])[0]; if (hit && hit[1] < 1) tapped === hit[0] ? shut() : open(hit[0]); else if (tapped) shut(); else drop(big, x) } d = null };
  }
  /* catch card: the fish keeps swimming above it, and the view follows */
  let shift = 0, hold = 0;
  function open(f) {
    tapped = f; const zoomed = big && S.whole; S.whole = false; if (zoomed) { const z = 844 / 800; S.camX = f.x - (S.land ? (844 - SIDE) / 2 / z : 185); S.camY = f.y - 195 / z; hold = performance.now() + 480; place() } const d = f.info, name = NAMES[f.kind], row = (k, v) => v ? `<div><dt>${w(k)}</dt><dd>${v}</dd></div>` : '', V = f.owner || S.visit, seeP = !V || d.see !== 'nobody', seeB = !V || !d.hb, has = d.kg || d.bait || d.place, day = new Date(d.day).toLocaleDateString(['en-GB', 'ms-MY'][lang], { day: 'numeric', month: 'short', year: 'numeric' });
    const slot = ui.querySelector('.cardslot'), again = slot.firstChild;
    slot.innerHTML = `<section class="card" tabindex="-1" aria-label="${name}, ${f.cm} cm"><button class="icon shutcard" data-a="shutcard" aria-label="${w('cardClose')}">${IC.x}</button>
      <div class="cphoto${d.photo ? '' : ' nophoto'}">${d.photo ? `<img src="${d.photo}" alt="${w('photoOf')}">` : IC.cam + `<span>${V ? w('theirPhoto', { p: V.name }) : w('photoOf')}</span>`}</div>
      <div class="chead"><div><h2>${name}</h2><span>${[ENGLISH[f.kind], d.edited && w('edited')].filter(Boolean).join(', ') || '&nbsp;'}</span></div><p class="clen">${f.cm}<small>cm</small></p></div>
      <div class="cmeta"><span class="${d.ok ? 'ok' : ''}">${d.ok ? IC.check : IC.cam}${w(d.recheck ? 'checking' : d.ok ? 'verified' : d.why === 'kept' ? 'notKept' : d.why === 'unnamed' ? 'notNamed' : 'gallery')}</span><span>${IC.heart}${w('likes', { n: d.likes })}</span></div>
      <dl>${row('date', day)}${row('weight', d.kg && d.kg + ' kg')}${row('bait', seeB && d.bait && said(d.bait) + (d.hb && !V ? `<small>${IC.eye}${w('onlyYou')}</small>` : ''))}${row('method', d.method && said(d.method))}${row('place', seeP && d.place && (V && d.see === 'state' ? d.region : esc(d.place)) + (V ? '' : { nobody: `<small>${IC.eye}${w('onlyYou')}</small>`, state: `<small>${w('onlyState')}</small>` }[d.see] || ''))}${row('fate', d.fate && w(d.fate))}</dl>${d.notes ? `<p class="cnotes">${esc(d.notes)}</p>` : ''}${V ? (!seeB || !seeP ? `<p class="cnone">${w('keeps' + (seeB ? '' : 'B') + (seeP ? '' : 'P'), { p: V.name })}</p>` : '') : has ? '' : `<p class="cnone">${w('noDetails')}</p>`}
      ${V ? `<div class="cbtn vis${f.owner ? ' far' : ''}">${f.owner ? `<button class="btn soft" data-visit="${f.at[0]}">${w('visitR')}</button>` : ''}<button class="btn ${d.mine ? 'soft' : 'main'}" data-a="like" aria-pressed="${!!d.mine}">${IC.heart}${w((d.mine ? 'liked' : 'like') + (f.owner ? 'S' : ''))}</button><button class="icon" data-a="report" aria-label="${w(d.reported ? 'reportedB' : 'report')}" ${d.reported ? 'disabled' : ''}>${IC.flag}</button></div></section>` : `<div class="cbtn"><button class="btn soft" data-a="edit">${w(has ? 'edit' : 'addD')}</button>${big ? `<button class="btn soft" data-a="move">${w('move')}</button>` : S.fish.includes(f.row) ? `<button class="btn soft" data-a="seeIn">${w('seeIn')}</button>` : `<button class="btn main" data-a="putIn">${w('putIn')}</button>`}</div></section>`}`;
    if (again) slot.firstChild.style.animation = 'none'; if (!still) slot.firstChild.focus({ preventScroll: true });
  }
  /* edit details: a draft that only touches the catch on Save */
  let draft = null, picking = false;
  const listed = { bait: ['prawn', 'lure', 'squid'], method: ['casting', 'jig', 'troll', 'bottom'] };
  function edit() { const f = tapped, d = f.info; draft = { kind: f.kind, cm: f.cm, kg: d.kg ?? '', bait: d.bait || '', hb: d.hb || '', method: d.method || '', place: d.place || '', see: d.see || 'area', day: d.day, fate: d.fate || '', notes: d.notes || '' }; for (const k of ['bait', 'method']) draft[k + 'O'] = !!draft[k] && !listed[k].includes(draft[k]); draft.was = JSON.stringify(draft); picking = false; form(); const e = ui.querySelector('.editor'); if (!still) e.focus({ preventScroll: true }) }
  const changed = () => { const { was, ...r } = draft; return JSON.stringify(r) !== was };
  const wrong = () => !(+draft.cm >= 1 && +draft.cm <= 600) ? 'lenBad' : draft.kg !== '' && !(+draft.kg > 0) ? 'kgBad' : !draft.day || draft.day > TODAY ? 'dayBad' : '';
  function form() {
    const D = draft, slot = ui.querySelector('.editslot'), old = slot.querySelector('.form'), y = old?.scrollTop || 0;
    const opts = (k, l, cls, val = D[k]) => `<div class="${cls}">${l.map(i => `<button type="button" data-set="${k},${i}" aria-pressed="${i === 'other' ? D[k + 'O'] : val === i && !D[k + 'O']}">${w(i)}</button>`).join('')}</div>`;
    const free = (k, ph) => D[k + 'O'] ? `<input class="tx" data-in="${k}" maxlength="40" aria-label="${w(ph)}" placeholder="${w(ph)}" value="${esc(D[k])}">` : '';
    slot.innerHTML = `<section class="editor" role="dialog" aria-modal="true" aria-label="${w('edit')}" tabindex="-1">${status}<div class="bar"><button class="icon" data-a="editBack" aria-label="${w('cardBack')}">${IC.back}</button><h2>${w('edit')}</h2></div>
    <div class="form"><fieldset><legend>${w('fishName')}</legend>${picking ? `<div class="fpick">${Object.keys(NAMES).map(k => `<button type="button" data-set="kind,${k}" aria-pressed="${D.kind === k}"><img src="${sprite(k)}" alt="" decoding="sync">${NAMES[k]}</button>`).join('')}</div>` : `<button type="button" class="fnow" data-a="pickFish"><span><img src="${sprite(D.kind)}" alt="" decoding="sync"></span><b>${NAMES[D.kind]}</b><em>${w('change')}</em></button>`}</fieldset>
      <div class="two"><fieldset><legend>${w('length')}</legend><label class="unit len"><input type="number" inputmode="numeric" min="1" max="600" data-in="cm" aria-label="${w('length')}" value="${esc(D.cm)}">cm</label></fieldset><fieldset><legend>${w('weight')}</legend><label class="unit"><input type="number" inputmode="decimal" min="0" step="0.1" data-in="kg" aria-label="${w('weight')}" value="${esc(D.kg)}">kg</label></fieldset></div>
      <p class="warn" aria-live="polite"></p>
      <fieldset><legend>${w('bait')}</legend>${opts('bait', [...listed.bait, 'other'], 'opts')}${free('bait', 'otherBait')}<div class="opts hb" ${D.bait ? '' : 'hidden'}><button type="button" data-set="hb,1" aria-pressed="${D.hb === '1'}">${IC.eye}${w('hideBait')}</button></div></fieldset>
      <fieldset><legend>${w('method')}</legend>${opts('method', [...listed.method, 'other'], 'opts')}${free('method', 'otherMethod')}</fieldset>
      <fieldset><legend>${w('place')}</legend><input class="tx" data-in="place" maxlength="60" aria-label="${w('place')}" placeholder="${w('placeP')}" value="${esc(D.place)}"></fieldset>
      <div class="seebox" ${D.place ? '' : 'hidden'}><fieldset><legend>${w('where')}</legend>${opts('see', ['nobody', 'state', 'area', 'exact'], 'seg')}<p class="seep"></p></fieldset></div>
      <fieldset><legend>${w('date')}</legend><input class="tx" type="date" max="${TODAY}" data-in="day" aria-label="${w('date')}" value="${D.day}"></fieldset>
      <fieldset><legend>${w('fate')}</legend>${opts('fate', ['kept', 'released'], 'seg')}</fieldset>
      <fieldset><legend>${w('notes')}</legend><textarea class="tx" rows="3" maxlength="200" data-in="notes" aria-label="${w('notes')}" placeholder="${w('notesP')}">${esc(D.notes)}</textarea></fieldset>
      <button type="button" class="btn text danger" data-a="askDelete">${w('del')}</button></div>
    <div class="foot"><button class="btn main" data-a="save">${w('save')}</button></div><div class="asks"></div></section>`;
    if (old) slot.firstChild.style.animation = 'none'; slot.querySelector('.form').scrollTop = S.editY && !old ? S.editY : y; live2();
  }
  /* the parts that react while typing */
  function live2() {
    const D = draft, bad = wrong(), f = tapped, big10 = f.info.likes >= 10 && !f.info.edited, moved = D.kind !== f.kind, sized = +D.cm !== f.cm, q = s => ui.querySelector('.editor ' + s), n = q('.warn');
    n.textContent = bad ? w(bad) : [moved && f.info.ok !== undefined && w('recheck'), (moved || sized) && big10 && w('tagNote', { n: f.info.likes })].filter(Boolean).join(' '); n.classList.toggle('bad', !!bad); n.hidden = !n.textContent;
    q('.seebox').hidden = !D.place.trim(); q('.hb').hidden = !D.bait.trim(); q('.seep').textContent = w({ nobody: 'whereN', state: 'whereS', area: 'whereP', exact: 'whereE' }[D.see], { p: D.place.trim() }); q('[data-a=save]').disabled = !!bad || !changed();
  }
  function ask(kind) { const d = kind === 'delete'; ui.querySelector('.asks').innerHTML = `<div class="scrim" data-a="askNo"></div><div class="modal" role="alertdialog" aria-modal="true"><h2>${w(d ? 'delT' : 'disT')}</h2><p>${w(d ? 'delP' : 'disP')}</p><div class="stack"><button class="btn main" data-a="askNo">${w(d ? 'delNo' : 'disNo')}</button><button class="btn ${d ? 'text danger' : 'soft'}" data-a="${d ? 'delete' : 'discard'}">${w(d ? 'del' : 'disB')}</button></div></div>`; if (!still) ui.querySelector('.asks .btn').focus({ preventScroll: true }) }
  function closeEdit() { draft = null; ui.querySelector('.editslot').innerHTML = '' }
  function save() {
    if (wrong() || !changed()) return; const D = draft, f = tapped, d = f.info, i = big ? big.fish.indexOf(f) : -1, nameNew = D.kind !== f.kind, sizeNew = +D.cm !== f.cm;
    if (!D.bait.trim()) D.hb = ''; for (const k of ['bait', 'hb', 'method', 'place', 'fate', 'notes']) { const v = D[k].trim(); if (v) d[k] = v; else delete d[k] } if (D.kg === '') delete d.kg; else d.kg = +D.kg; d.day = D.day; if (D.see === 'area') delete d.see; else d.see = D.see;
    if ((nameNew || sizeNew) && d.likes >= 10) d.edited = 1; if (nameNew && d.ok !== undefined) { d.ok = 0; d.recheck = 1 } f.row[0] = D.kind; f.row[1] = +D.cm;
    if (!big) { draft = null; swimKey = ''; reopen(f.row); quiet(IC.check + w('saved')); return }
    draft = null; if (nameNew || sizeNew) { /* new sprite: rebuild the tank, keep every fish where it was */ const was = big.fish, x = S.camX, y = shift; swimKey = ''; render(); stay(was); S.camX = x; shift = y; place(true) } else closeEdit();
    open(big.fish[i]); quiet(IC.check + w('saved'));
  }
  function takeOut(f) { const tank = big, i = tank.fish.indexOf(f), j = S.fish.indexOf(f.row), count = () => { swimKey = ''; ui.querySelector('.topbar small').textContent = w('fish', { n: S.fish.length, m: S.max }) }; shut(); tank.fish.splice(i, 1); S.fish.splice(j, 1); count(); return () => { S.fish.splice(j, 0, f.row); if (big === tank) { tank.fish.splice(i, 0, f); count() } else { swimKey = ''; render() } } }
  function shut() { tapped = null; const s = ui.querySelector('.cardslot'); if (s) s.innerHTML = '' }
  function follow(dt) {
    const z = cam.z, k = Math.min(1, dt * 3);
    if (S.land) { if (tapped) { S.camX += (tapped.x - (844 - SIDE) / 2 / z - S.camX) * k; S.camY += (tapped.y - 195 / z - S.camY) * k; place(true) } return }
    const card = tapped && ui.querySelector('.card'), top = card ? 844 - card.offsetHeight : 844, want = card ? Math.max(0, Math.min(card.offsetHeight - 30, tapped.y * z - (92 + top) / 2)) : 0;
    if (!tapped && shift < .5) { if (shift) { shift = 0; place(true) } return }
    shift += (want - shift) * k; if (tapped) S.camX += (tapped.x - 185 - S.camX) * k; place(true);
  }
  function place(first) {
    const V = vw(), H = vh(), z = S.whole ? (S.land ? 390 / 800 : 390 / 1800) : 844 / 800, side = S.land && tapped ? SIDE / z : 0; S.camX = Math.max(0, Math.min(1800 - V / z + side, S.camX)); S.camY = Math.max(0, Math.min(800 - H / z, S.camY));
    cam = { z, x: S.camX, y: S.land ? -S.camY * z : S.whole ? 330 : S.arrange ? -PANEL : -shift };
    const wd = ui.querySelector('.world'); wd.style.setProperty('--z', z); wd.style.transition = first ? 'none' : ''; wd.style.transform = `translate(${-cam.x * z}px,${cam.y}px) scale(${z})`;
    ui.querySelector('.scale i').style.width = (S.whole ? 200 : 100) * z + 'px'; ui.querySelector('.scale b').textContent = S.whole ? '1 m' : '50 cm'; const i = ui.querySelector('.map i'); i.style.left = cam.x / 1800 * 100 + '%'; i.style.width = Math.min(100, V / z / 18) + '%'; if (S.land) { i.style.top = S.camY / 8 + '%'; i.style.bottom = 'auto'; i.style.height = Math.min(100, H / z / 8) + '%' } ui.querySelector('[data-a=whole]').innerHTML = IC.tank + w(S.whole ? 'closer' : 'whole');
  }
  let tt; const say = m => { S.toast = m; render(); clearTimeout(tt); tt = setTimeout(() => { S.toast = ''; ui.querySelector('.toast')?.remove() }, 2200) };
  const pop = h => { ui.querySelector('.pops')?.remove(); if (h) { ui.insertAdjacentHTML('beforeend', `<div class="pops"><div class="scrim" data-a="unpop"></div><div class="modal" role="dialog" aria-modal="true" tabindex="-1">${h}</div></div>`); if (!still) ui.querySelector('.pops .modal').focus({ preventScroll: true }) } };
  function popup(k) { const p = (tapped?.owner || S.visit).name; pop(k === 'more' ? `<h2>${p}</h2><div class="stack">${S.visit.follow ? `<button class="btn soft" data-a="follow">${w('unfollow')}</button>` : ''}<button class="btn soft danger" data-a="askBlock">${w('block', { p })}</button><button class="btn text" data-a="unpop">${w('close')}</button></div>`
    : k === 'block' ? `<h2>${w('blockT', { p })}</h2><p>${w('blockP')}</p><div class="stack"><button class="btn main" data-a="unpop">${w('cancel')}</button><button class="btn text danger" data-a="block">${w('block', { p })}</button></div>`
    : `<h2>${w('reportT')}</h2><p>${w('reportP', { p })}</p><div class="stack">${['r1', 'r2', 'r3'].map(r => `<button class="btn soft" data-a="sendReport">${w(r)}</button>`).join('')}<button class="btn text" data-a="unpop">${w('cancel')}</button></div>`) }
  function fedYou() { const i = friends.findIndex(p => p.name === 'mei_casts'), p = friends[i]; if (S.wasFed || p.blocked) return; S.wasFed = true; S.coins += 1; care.friendFed(); news.unshift({ t: 'Fed', who: i, when: W.justNow, coin: 1, fresh: 1 }); render(); quiet(`${w('fedYou', { p: p.name })}<span class="plus">${IC.coin}+1</span><button data-visit="${i}">${w('visit')}</button>`, 9000) }
  let undo = null; const quiet = (m, ms = 2000) => { ui.querySelector('.toast')?.remove(); ui.insertAdjacentHTML('beforeend', `<div class="toast" role="status">${m}</div>`); clearTimeout(tt); if (!still) tt = setTimeout(() => ui.querySelector('.toast')?.remove(), ms) };
  function pick(i) {
    const c = S.cat; if (c === 'inside') { let v = [...look().inside]; v = v.includes(i) ? v.filter(x => x !== i) : [...v, i]; const own = v.filter(x => has(c, x)); S.use.inside = own; if (own.length === v.length) delete S.tryOn.inside; else S.tryOn.inside = v }
    else if (has(c, i)) { S.use[c] = i; delete S.tryOn[c] } else if (S.tryOn[c] === i) delete S.tryOn[c]; else S.tryOn[c] = i; render();
  }
  function buy() { const f = fresh().filter(i => i.price !== 'P'), c = cost(f); if (!f.length || c > S.coins) return; S.coins -= c; f.forEach(i => owned.add(i.cat + i.id)); for (const cat of new Set(f.map(i => i.cat))) { if (cat === 'inside') { S.use.inside = S.tryOn.inside.filter(i => has('inside', i)) } else S.use[cat] = S.tryOn[cat]; delete S.tryOn[cat] } return f.length > 1 ? w('boughtN', { n: f.length }) : w('bought', { n: f[0].name }) }
  const act = {
    turn() { turn(!S.land) }, share() { openShare() }, sendShare() { sendShare() }, saveShare() { saveShot('sSaved') }, shareName() { S.shareName = !S.shareName; ui.querySelector('[data-a=shareName]').setAttribute('aria-checked', S.shareName); drawShare() }, allBadges() { S.view = 'book'; S.tab = 'badge'; S.kind = ''; render() },
    arrange() { if (S.view === 'inside') shut(); else { S.fromDecor = true; S.whole = !!S.land } S.before = S.use.spots; arrange(true) }, arrBack() { S.use = { ...S.use, spots: S.before }; arrange(false) }, arrDone() { arrange(false); quiet(IC.check + w('arrDone')) },
    flip() { const p = ui.querySelector('.pieces .on')?.piece; if (p) { p.flip = +!p.flip; lay(p); putPiece(p) } },
    explore() { S.view = 'explore'; S.searching = false; S.q = ''; render() }, leave() { leave(); S.view = S.back || 'explore'; S.back = ''; render() },
    news() { S.view = 'news'; render() }, alerts() { S.up = S.view === 'settings' ? 'settings' : ''; S.view = 'alerts'; render() },
    settings() { S.view = 'settings'; S.ticked = false; render() }, blockedList() { S.view = 'blocked'; render() }, delPage() { S.view = 'delete'; render() }, name() { namePop() },
    saveName() { const v = ui.querySelector('[data-name]').value.trim(); if (nameWrong(v)) return; S.name = v; render(); quiet(IC.check + w('nameDone', { p: esc(v) })) },
    askOut() { pop(`<h2>${w('outT')}</h2><p>${w('outP')}</p><div class="stack"><button class="btn main" data-a="unpop">${w('stay')}</button><button class="btn soft" data-a="signOut">${w('outR')}</button></div>`) }, signOut() { S.view = 'signed'; S.gone = false; render() },
    delTick() { S.ticked = !S.ticked; ui.querySelector('.delok').setAttribute('aria-checked', S.ticked); ui.querySelector('[data-a=deleteAll]').disabled = !S.ticked },
    deleteAll() { if (!S.ticked) return; Object.assign(S, { view: 'signed', gone: true, first: true, typed: '', ticked: false, fish: [], stored: [], coins: 0, use: { ...START, inside: [] }, tryOn: {}, premium: 0, name: '', placeSee: 'area' }); news.length = 0; friends.forEach(p => { p.follow = false; p.blocked = false }); owned.clear(); FREE.forEach(k => owned.add(k)); Object.entries(START).forEach(([c, v]) => [].concat(v).forEach(i => owned.add(c + i))); S.wasFed = true; S.earned = {}; S.newB = []; S.logged = null; care.reset(); swimKey = ''; render() },
    signIn() { S.view = S.young ? 'young' : S.first ? 'age' : 'home'; S.gone = false; render() }, toHello() { S.view = 'signed'; render() }, toAge() { S.view = 'age'; render() },
    aged() { if (!bornReal()) return; if (age() < 13) { S.young = true; S.view = 'young'; Object.assign(born, { d: '', m: '', y: '' }) } else S.view = 'pickname'; render(); const i = ui.querySelector('[data-name]'); if (i) { nameLive(); i.focus({ preventScroll: true }) } },
    named() { const v = ui.querySelector('[data-name]').value.trim(); if (nameWrong(v)) return; S.name = v; S.first = false; S.typed = ''; S.view = 'home'; render(); quiet(w('hi', { p: esc(v) }), 3500) }, moreFriend() { popup('more') }, unpop() { pop('') }, askBlock() { popup('block') }, report() { popup('report') },
    follow() { const p = S.visit; p.follow = !p.follow; render(); quiet(IC.check + w(p.follow ? 'followed' : 'unfollowed', { p: p.name })) },
    block() { const p = S.visit; p.blocked = true; p.follow = false; leave(); S.view = 'explore'; render(); quiet(IC.check + w('blocked', { p: p.name })) },
    sendReport() { tapped.info.reported = 1; pop(''); if (tapped.owner) { shut(); S.view === 'explore' ? fillEx() : render() } else open(tapped); quiet(IC.check + w('reported')) },
    like() { const d = tapped.info; d.mine = !d.mine; d.likes += d.mine ? 1 : -1; open(tapped); if (tapped.owner) showLike(...tapped.at) }, endSearch() { S.searching = false; S.q = ''; ui.querySelector('[data-search]').value = ''; fillEx() },
    shutcard() { shut() }, undo() { undo?.() },
    move() { const f = tapped, back = takeOut(f); S.stored.push(f.row); undo = () => { S.stored.splice(S.stored.indexOf(f.row), 1); back(); ui.querySelector('.toast')?.remove(); undo = null }; quiet(IC.check + w('moved', { f: NAMES[f.kind] }) + `<button data-a="undo">${w('undo')}</button>`, 6000) },
    edit() { edit() }, save() { save() }, pickFish() { picking = true; form() }, editBack() { changed() ? ask('leave') : closeEdit() }, askDelete() { ask('delete') }, askNo() { ui.querySelector('.asks').innerHTML = '' }, discard() { closeEdit() }, delete() { const f = tapped; closeEdit(); if (big) takeOut(f); else { dropRow(f.row); tapped = null; if (S.kind && !caught().some(r => r[0] === S.kind)) S.kind = ''; render() } undo = null; quiet(IC.check + w('deleted')) },
    decorate() { S.view = 'decor'; S.sheet = null; render() }, home() { const away = S.view === 'explore'; if (S.view === 'book') S.newB = []; if (S.view === 'news') news.forEach(n => n.fresh = 0); S.view = 'home'; render(); if (away && S.visited) fedYou() }, na() { if (S.sheet) { S.sheet = null; render() } quiet(w('notHere')) }, snap() { openCatch() },
    feed() { const t = big || swim; if (big) drop(t, cam.x + vw() / 2 / cam.z); else { drop(t, t.w * .35); drop(t, t.w * .65) } if (S.visit) { const p = S.visit; if (!p.fedToday) { p.fedToday = true; S.coins += 1; quiet(IC.coin + w('fedThem', { p: p.name })) } else quiet(w('fedAgain')); return } if (!S.fed) { S.fed = true; S.coins += 5; const c = ui.querySelector('.coins'); if (c) c.innerHTML = IC.coin + S.coins; quiet(IC.coin + '+5') } else quiet(w('fed')) },
    coins() { S.sheet = 'coins'; render() }, premium() { S.sheet = 'premium'; render() }, shut() { S.sheet = null; render() },
    done() { if (fresh().length) S.sheet = 'leave'; else S.view = 'home'; render() }, drop() { S.tryOn = {}; S.sheet = null; S.view = 'home'; render() },
    buy() { const m = buy(); if (m) { S.sheet = null; say(m) } }, list() { S.sheet = 'list'; render() }, buydone() { const m = buy(); S.tryOn = {}; S.sheet = null; S.view = 'home'; say(m) },
    book() { S.view = 'book'; S.kind = ''; render() }, putIn() { S.fish.length < S.max ? putIn(tapped.row) : swapList(tapped.row) },
    seeIn() { const r = tapped?.row || seeRow; tapped = null; S.from = S.view === 'news' ? 'news' : 'book'; S.view = 'inside'; S.whole = false; render(); const f = big.fish.find(q => q.row === r); if (f) open(f) },
    out() { S.view = S.from || 'home'; S.from = ''; S.whole = false; render() }, whole() { S.whole = !S.whole; if (!S.arrange) shut(); else if (!S.whole) { const p = ui.querySelector('.pieces .on')?.piece; if (p) { S.camX = p.x * 2 - vw() / 2; S.camY = 800 } } shift = 0; hold = performance.now() + 480; place() },
  };
  const care = Capsule.care({ S, el, ui, scene, still, look, owned, render, quiet, pop, act, status, friends, choose, dead: () => dead, lookAt(x) { S.camX = x - vw() / 2; place(true) } });
  function sceneTap(e) {
    if (!['home', 'decor'].includes(S.view)) return;
    const r = scene.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * RoomArt.geo(S.land).SW, y = (e.clientY - r.top) / r.height * 844, st = look(), T = RoomArt.TANKS[st.tank], R = { ...RoomArt, ...RoomArt.geo(S.land) }, inn = (a, b, c, d) => x > a && x < b && y > c && y < d;
    if (care.tap(x, y, R)) return; if (S.view === 'home') { if (!S.visit && st.lamp && inn(R.LX - 40, R.LX + 28, 300, 450)) { S.lampOn = !S.lampOn; drawScene() } return }
    const sw = R.standW(st.tank) / 2, L = R.CX - T.w / 2, top = R.TOP - T.h, open = R.OPEN[st.wall];
    S.cat = st.corner && inn(R.KX, R.KX + 98, 440, 650) ? 'corner' : st.lamp && inn(R.LX - 36, R.LX + 28, 300, 610) ? 'lamp' : inn(L, L + T.w, top - 26, top + 8) ? 'light' : inn(L, L + T.w, top, R.TOP) ? (y > R.TOP - 50 ? 'inside' : 'tank') : inn(R.CX - sw, R.CX + sw, R.TOP, 614) ? 'stand' : !open && inn(R.PIC.x, R.PIC.x + 124, R.PIC.y - 4, R.PIC.y + 128) ? 'picture' : !open && inn(R.WIN.x, R.WIN.x + 120, R.WIN.y - 6, R.WIN.y + 126) ? 'window' : st.rug && inn(R.CX - 160, R.CX + 160, 612, 690) ? 'rug' : y > R.FLOOR ? 'floor' : 'wall'; render();
  }
  if (!still) {
    scene.addEventListener('click', e => { if (S.view === 'home' && e.target.closest('.glass')) { const st = look(); if (!(st.lamp && e.offsetX < -1)) { S.view = 'inside'; S.whole = !!S.land; render() } return } if (S.view !== 'inside') sceneTap(e) });
    ui.addEventListener('click', e => { const a = e.target.closest('[data-a]'), c = e.target.closest('[data-cat]'), i = e.target.closest('[data-item]'); if (care.click(e)) return; const vis = e.target.closest('[data-visit]'); if (vis) { tapped = null; S.back = S.view === 'news' ? 'news' : ''; leave(); enter(+vis.dataset.visit); S.visited = true; S.view = 'home'; render(); return }
      const at = k => e.target.closest(`[data-${k}]`)?.dataset[k], lk = at('like'), po = at('post'), fo = at('fol'), ex = at('ex'), fi = at('find');
      const lg = at('lang'), pl = at('place'), ub = at('unblock'); if (lg) { lang = +lg; page(1); render(); ui.querySelector(`[data-lang="${lg}"]`).focus({ preventScroll: true }); return }
      if (pl) { S.placeSee = pl; ui.querySelectorAll('[data-place]').forEach(b => b.setAttribute('aria-pressed', b.dataset.place === pl)); ui.querySelector('.psay').textContent = placeSay(); return } if (ub) { friends[ub].blocked = false; render(); quiet(IC.check + w('unblocked', { p: friends[ub].name })); return }
      const bg = at('badge'); if (bg) return badgeBig(bg);
      const sh = at('shape'); if (sh) { S.shape = sh; ui.querySelectorAll('[data-shape]').forEach(b => b.setAttribute('aria-pressed', b.dataset.shape === sh)); drawShare(); return }
      const nw = at('news'), al = at('alert'); if (al) { S.alerts[al] = +!S.alerts[al]; e.target.closest('[data-alert]').setAttribute('aria-checked', !!S.alerts[al]); return }
      if (nw) { const n = news[nw]; if (n.row) open(fromBook(n.row)); else if (n.at) open(friendCatch(...n.at)); else { leave(); enter(n.who); S.visited = true; S.back = 'news'; S.view = 'home'; render() } return }
      if (lk) { const [m, n] = lk.split(','), d = friends[m].fish[n][2]; d.mine = !d.mine; d.likes += d.mine ? 1 : -1; showLike(m, n); ui.querySelector(`[data-like="${lk}"]`).focus({ preventScroll: true }); return }
      if (po) { open(friendCatch(...po.split(','))); return } if (fo) { const p = friends[fo]; p.follow = !p.follow; ui.querySelectorAll(`[data-fol="${fo}"]`).forEach(b => b.outerHTML = folBtn(p, fo)); ui.querySelector(`[data-fol="${fo}"]`).focus({ preventScroll: true }); quiet(IC.check + w(p.follow ? 'followed' : 'unfollowed', { p: p.name })); return }
      if (ex) { S.exTab = ex; render(); return } if (fi) { S.q = fi; ui.querySelector('[data-search]').value = fi; fillEx(); return }
      const bk = e.target.closest('[data-bk]'); if (bk) { const [k, v] = bk.dataset.bk.split(','); S[k] = v; if (k === 'kind' && v) { S.tab = 'catch'; S.sort = 'long' } if (k === 'tab') S.kind = ''; render(); ui.querySelector(`[data-bk="${k},${v}"]`)?.focus({ preventScroll: true }); return }
      const cat = e.target.closest('[data-catch]'); if (cat) { open(fromBook(caught()[cat.dataset.catch])); return } const sw = e.target.closest('[data-swap]'); if (sw) { putIn(tapped.row, +sw.dataset.swap); return }
      const set = e.target.closest('[data-set]'); if (set) { const [k, v] = set.dataset.set.split(','); if (k === 'kind') { draft.kind = v; picking = false } else if (v === 'other') { draft[k + 'O'] = !draft[k + 'O']; draft[k] = '' } else { draft[k] = draft[k] === v && k !== 'see' ? '' : v; if (k + 'O' in draft) draft[k + 'O'] = false } form(); ui.querySelector(v === 'other' && draft[k + 'O'] ? `[data-in=${k}]` : k === 'kind' ? '.fnow' : `[data-set="${k},${v}"]`)?.focus({ preventScroll: true }); return }
      const rm = e.target.closest('[data-rm]'); if (rm) { const [q, id] = rm.dataset.rm.split(','); if (q === 'inside') { S.tryOn.inside = S.tryOn.inside.filter(v => v !== id); if (S.tryOn.inside.every(v => has(q, v))) delete S.tryOn.inside } else delete S.tryOn[q]; if (!fresh().length) S.sheet = null; render() } else if (a) act[a.dataset.a](); else if (c) { S.cat = c.dataset.cat; render() } else if (i) pick(i.dataset.item) });
    el.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (ui.querySelector('.pops')) return pop(''); if (S.arrange) return act.arrBack(); if (!tapped) { if (S.view === 'explore' && S.searching) { ui.querySelector('[data-search]').blur(); act.endSearch() } return } if (!draft) shut(); else if (ui.querySelector('.asks').innerHTML) act.askNo(); else act.editBack() });
    ui.addEventListener('change', e => { const k = e.target.dataset.born; if (k) { born[k] = +e.target.value || ''; bornLive() } });
    ui.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-name]')) { const g = ui.querySelector('[data-go]'); if (!g.disabled) g.click() } });
    ui.addEventListener('focusin', e => { if (e.target.matches('[data-search]') && !S.searching) { S.searching = true; fillEx() } });
    ui.addEventListener('input', e => { if (e.target.matches('[data-name]')) return nameLive(); if (e.target.matches('[data-search]')) { S.q = e.target.value; S.searching = true; fillEx(); return } const k = e.target.dataset.in; if (!k || !draft) return; draft[k] = k === 'cm' && e.target.value !== '' ? +e.target.value : k === 'kg' && e.target.value !== '' ? +e.target.value : e.target.value; live2() });
    turnTo = on => turn(on);
    let last = performance.now(); const loop = t => { if (dead) return; const raw = (t - last) / 1000, dt = Math.min(.05, raw); last = t; const k = big || swim; if (k && !taking) paint(k, dt); if (grab && big) edge(dt);
      if (big && cam && t > hold && !S.whole) follow(Math.min(.4, raw));
      raf = requestAnimationFrame(loop) }; raf = requestAnimationFrame(loop);
  }
  if (S.told) { const l = due(); S.newB = l.map(b => b.id); l.forEach(b => { S.coins += b.c; S.earned[b.id] = 1; news.unshift({ t: 'Badge', id: b.id, b: b.t, when: W.justNow, coin: b.c }) }) }
  render(); if (S.bookCard !== undefined) { const r = caught()[S.bookCard]; open(fromBook(r)); if (S.swap) swapList(r) } if (S.far) { open(friendCatch(...S.far)) } if (S.namePop) { namePop(); const i = ui.querySelector('[data-name]'); i.value = S.namePop; nameLive() } if (S.outPop) act.askOut(); if (S.sharing) openShare(); if (S.oneBadge) badgeBig(S.oneBadge); if (S.down) ui.querySelector('.newslist').scrollTop = 999; if (S.pop) popup(S.pop); if (S.note) fedYou(); care.first(); return { S, render, care, turn, card: i => open(big.fish[i]), stop() { dead = true; cancelAnimationFrame(raf) } };
}

/* ---------- the page ---------- */
const LIVED = { wall: 'plank', floor: 'board', stand: 'table', tank: 'standard', light: 'soft', window: 'sawah', picture: 'photo', lamp: 'floorlamp', corner: '', rug: '', inside: ['weed', 'rock', 'house'] };
const OWN = ['lightsunset', 'wallbrick', 'cornersnake'];
const FIRST = ['siakap', 52, { kg: 1.9, bait: 'prawn', method: 'casting', place: 'Kuala Selangor', day: '2026-12-30', fate: 'kept', likes: 0, ok: 1 }], BIG = ['toman', 82, { kg: 6.1, bait: 'lure', method: 'casting', place: 'Tasik Kenyir', day: '2026-12-30', fate: 'released', likes: 0, ok: 1 }];
const WON1 = { coins: 30, fish: [], stored: [], news: [], logged: FIRST }, WON0 = { coins: 80, fish: [FIRST], stored: [], news: [], logged: [BIG[0], BIG[1], { ...BIG[2], ok: 0 }] }, WON2 = { coins: 80, fish: [FIRST], stored: [], news: [], logged: BIG };
const SHOPS = [['A regular angler, 480 coins', 'Pemancing biasa, 480 syiling', { use: LIVED, own: OWN }], ['A new user, 0 coins', 'Pengguna baru, 0 syiling', { coins: 0, fish: [], stored: [], news: [] }], ['Lots of coins', 'Banyak syiling', { use: LIVED, own: OWN, coins: 6000 }], ['First time opening Pizhy', 'Kali pertama buka Pizhy', { coins: 0, fish: [], stored: [], news: [], view: 'signed', first: true, name: '' }], ['Just logged a first catch', 'Baru rekod tangkapan pertama', WON1], ['Just logged a big toman', 'Baru rekod toman besar', WON2], ['A big toman, not verified', 'Toman besar, tidak disahkan', WON0], ['A full tank', 'Tangki penuh', { use: LIVED, own: OWN, fish: [...FISH, ...STORED.slice(0, 3)], stored: STORED.slice(3) }]];
const st = (a, b, o) => [[a, b], { still: true, ...o }];
const GROUPS = [
  [['Rooms people could make', 'Bilik yang boleh dibuat'], ['Same room, different pieces. The aquarium light changes the colour of everything around it.', 'Bilik sama, barang berlainan. Lampu akuarium mengubah warna seluruh bilik.'], [
    st('Kopitiam', 'Kopitiam', { coins: 320, use: { wall: 'kopitiam', floor: 'peranakan', stand: 'marble', tank: 'long', light: 'sunset', window: 'city', picture: 'clock', lamp: '', corner: 'cooler', rug: '', inside: ['weed', 'sampan', 'orangecoral'] } }),
    st('Kelong at dusk, with Premium', 'Kelong senja, dengan Premium', { coins: 910, premium: 1, max: 30, use: { wall: 'kelong', floor: 'deck', stand: 'perahu', tank: 'arch', light: 'aurora', window: '', picture: '', lamp: 'pelita', corner: 'rods', rug: '', inside: ['weed', 'house', 'sampan'] } }),
    st('Kampung evening', 'Petang di kampung', { coins: 145, use: { wall: 'bamboo', floor: 'board', stand: 'cabinet', tank: 'bow', light: 'soft', window: 'sawah', picture: 'wau', lamp: 'rattan', corner: 'monstera', rug: 'mengkuang', inside: ['weed', 'rock', 'house', 'pinkcoral'] } }),
    st('Moonlight and a fish bowl', 'Cahaya bulan dan balang ikan', { coins: 60, use: { wall: 'batik', floor: 'terrazzo', stand: 'drums', tank: 'bowl', light: 'moon', window: 'sea', picture: 'clock', lamp: 'floorlamp', corner: 'snake', rug: 'round', inside: ['weed', 'rock'] } })]],
  [['Decorating and buying', 'Menghias dan membeli'], ['Tapping an item puts it in the room at once. Coins are only spent on Buy.', 'Barang yang ditekan terus muncul dalam bilik. Syiling hanya ditolak apabila membeli.'], [
    st('Trying on a table', 'Mencuba meja', { view: 'decor', cat: 'stand', use: LIVED, tryOn: { stand: 'cabinet' } }),
    st('Not enough coins', 'Syiling tidak cukup', { view: 'decor', cat: 'stand', use: LIVED, tryOn: { stand: 'perahu' } }),
    st('Owned and in use', 'Milik anda dan digunakan', { view: 'decor', cat: 'light', use: { ...LIVED, light: 'sunset' } }),
    st('Premium item', 'Barang Premium', { view: 'decor', cat: 'wall', use: LIVED, tryOn: { wall: 'kelong' } }),
    st('Several items at once', 'Beberapa barang serentak', { view: 'decor', cat: 'rug', use: LIVED, tryOn: { rug: 'mengkuang', corner: 'monstera', light: 'blue' } }),
    st('Leaving with unbought items', 'Keluar sebelum membeli', { view: 'decor', cat: 'corner', use: LIVED, sheet: 'leave', tryOn: { rug: 'mengkuang', corner: 'monstera' } }),
    st('Getting coins', 'Mendapatkan syiling', { view: 'decor', cat: 'stand', use: LIVED, sheet: 'coins', tryOn: { stand: 'perahu' } })]],
  [['Opening Pizhy for the first time', 'Kali pertama membuka Pizhy'], ['Four short steps: sign in, date of birth, a name, then your own room.', 'Empat langkah ringkas: log masuk, tarikh lahir, nama, kemudian bilik anda sendiri.'], [
    st('Welcome', 'Selamat datang', { view: 'signed', first: true, fish: [] }),
    st('Date of birth', 'Tarikh lahir', { view: 'age', born: { d: 14, m: 8, y: 1998 } }),
    st('Under 13', 'Bawah 13 tahun', { view: 'young' }),
    st('Choosing a name', 'Memilih nama', { view: 'pickname', name: '', typed: 'kaki_pancing' }),
    st('Your own room', 'Bilik anda sendiri', { coins: 0, fish: [], news: [] })]],
  [['First day and inside the tank', 'Hari pertama dan di dalam tangki'], ['Everyone gets the starter room for free. Tapping the glass opens the full 9 m tank, where fish are at real scale.', 'Semua orang dapat bilik permulaan percuma. Tekan kaca untuk masuk ke tangki 9 m, dengan ikan pada skala sebenar.'], [
    st('Free starter room', 'Bilik permulaan percuma', { coins: 0, fish: [] }),
    st('Inside, at real scale', 'Di dalam, skala sebenar', { view: 'inside', use: LIVED, camX: 900 }),
    st('Catch card', 'Kad tangkapan', { view: 'inside', use: LIVED, card: 0 }),
    st('Catch card with no details yet', 'Kad tangkapan tanpa butiran', { view: 'inside', use: LIVED, card: 4 }),
    st('Edit details', 'Ubah butiran', { view: 'inside', use: LIVED, card: 0, edit: 1 }),
    st('Changing the fish name', 'Menukar nama ikan', { view: 'inside', use: LIVED, card: 0, edit: 'name' }),
    st('Deleting a catch', 'Memadam tangkapan', { view: 'inside', use: LIVED, card: 0, edit: 'delete' }),
    st('The whole tank', 'Seluruh tangki', { view: 'inside', whole: true, use: LIVED })]],
  [['Sharing your room', 'Berkongsi bilik anda'], ['A picture with the Pizhy name on it, ready to post. It never shows where fish were caught.', 'Gambar dengan nama Pizhy, sedia untuk dikongsi. Lokasi tangkapan tidak ditunjukkan.'], [
    st('The Share button', 'Butang Kongsi', { use: LIVED, news: [] }),
    st('A post', 'Hantaran', { use: LIVED, sharing: 1 }),
    st('A story, without the name', 'Story, tanpa nama', { use: { ...FRIENDS[0].use }, sharing: 1, shape: 'story', shareName: false }),
    st('On its side', 'Telefon melintang', { use: LIVED, sharing: 1, land: 1 })]],
  [['Earning a badge', 'Memperoleh lencana'], ['Shown once, back in your room, after the new fish is in the tank.', 'Dipapar sekali, di bilik anda, selepas ikan baru masuk ke tangki.'], [
    st('A first badge', 'Lencana pertama', WON1),
    st('Two badges from one catch', 'Dua lencana daripada satu tangkapan', WON2),
    st('In the collection', 'Dalam koleksi', { ...WON2, view: 'book', tab: 'badge', told: 1 }),
    st('The same toman, not verified', 'Toman yang sama, tidak disahkan', { ...WON0, view: 'book', tab: 'badge' }),
    st('One badge, not earned yet', 'Satu lencana, belum diperoleh', { view: 'book', tab: 'badge', oneBadge: 'sea10' }),
    st('In the notifications', 'Dalam pemberitahuan', { ...WON2, view: 'news', told: 1 }),
    st('On its side', 'Telefon melintang', { ...WON2, land: 1 })]],
  [['Moving decorations', 'Mengalih hiasan'], ['Drag anything along the sand, or closer and further away. The tank in the room changes too.', 'Seret apa-apa di atas pasir, ke depan atau ke belakang. Tangki dalam bilik turut berubah.'], [
    st('Starting from Decorate', 'Bermula dari Hias', { view: 'decor', cat: 'inside', use: LIVED }),
    st('Moving the house', 'Mengalih rumah', { view: 'inside', arrange: 1, sel: 'house,0', camX: 1290, use: LIVED }),
    st('The whole tank, rearranged', 'Seluruh tangki, disusun semula', { view: 'inside', arrange: 1, whole: true, sel: 'house,0', use: { ...LIVED, spots: { house: [[250, 366, 0]], weed: [[120, 380, 0], [640, 372, 0], [820, 384, 0]], rock: [[375, 388, 0], [740, 390, 1]] } } }),
    st('The same tank in the room', 'Tangki yang sama dalam bilik', { use: { ...LIVED, spots: { house: [[250, 366, 0]], weed: [[120, 380, 0], [640, 372, 0], [820, 384, 0]], rock: [[375, 388, 0], [740, 390, 1]] } } })]],
  [['Explore', 'Teroka'], ['Each catch is shown at real size in the tank of the person who caught it. No rankings and no comments.', 'Setiap tangkapan dipapar pada saiz sebenar dalam tangki pemiliknya. Tiada kedudukan dan tiada komen.'], [
    st('Popular catches and new anglers', 'Tangkapan popular dan pemancing baru', { view: 'explore' }),
    st('People you follow', 'Orang yang anda ikut', { view: 'explore', exTab: 'fol' }),
    st('Opening a catch', 'Membuka tangkapan', { view: 'explore', far: [3, 0] }),
    st('Starting a search', 'Mula mencari', { view: 'explore', searching: true }),
    st('Searching for a fish', 'Mencari ikan', { view: 'explore', searching: true, q: 'Toman' }),
    st('Searching for an angler', 'Mencari pemancing', { view: 'explore', searching: true, q: 'ra' }),
    st('A fish no one has shared', 'Ikan yang belum dikongsi', { view: 'explore', searching: true, q: 'Kelah' }),
    st('Not following anyone yet', 'Belum mengikut sesiapa', { view: 'explore', exTab: 'fol', friends: FRIENDS.map(p => ({ ...p, follow: false })) })]],
  [['Notifications', 'Pemberitahuan'], ['Opened from the bell in your room. Likes are grouped, and you choose what can alert your phone.', 'Dibuka dari loceng dalam bilik anda. Suka dikumpulkan, dan anda pilih apa yang boleh memaklumkan telefon.'], [
    st('The bell in your room', 'Loceng dalam bilik anda', { use: LIVED }),
    st('Notifications', 'Pemberitahuan', { view: 'news' }),
    st('Opening one about your catch', 'Membuka satu tentang tangkapan anda', { view: 'news', bookCard: 6 }),
    st('Choosing phone alerts', 'Memilih makluman telefon', { view: 'alerts' }),
    st('Alerts blocked by the phone', 'Makluman disekat telefon', { view: 'alerts', phoneOff: 1 }),
    st('On the lock screen', 'Pada skrin kunci', { view: 'lock' }),
    st('Nothing yet', 'Belum ada apa-apa', { view: 'news', news: [] })]],
  [['Settings', 'Tetapan'], ['Opened from your room. One page, with the serious things at the bottom.', 'Dibuka dari bilik anda. Satu halaman, dengan perkara penting di bahagian bawah.'], [
    st('Settings', 'Tetapan', { view: 'settings', use: LIVED }),
    st('The rest of the page', 'Bahagian bawah halaman', { view: 'settings', use: LIVED, down: 1 }),
    st('A name that is taken', 'Nama yang sudah digunakan', { view: 'settings', use: LIVED, namePop: 'Ali_Pancing' }),
    st('Blocked people', 'Orang yang disekat', { view: 'blocked', friends: FRIENDS.map((p, i) => ({ ...p, blocked: i === 5 })) }),
    st('Signing out', 'Log keluar', { view: 'settings', use: LIVED, outPop: 1 }),
    st('Deleting your account', 'Memadam akaun', { view: 'delete', ticked: true }),
    st('Signed out', 'Sudah log keluar', { view: 'signed' })]],
  [['Visiting friends', 'Melawat kawan'], ['You arrive in their room first, then tap the glass to see their fish. Bait and place stay hidden if they chose that.', 'Anda sampai di bilik mereka dahulu, kemudian tekan kaca untuk lihat ikan. Umpan dan lokasi kekal tersorok jika mereka pilih begitu.'], [
    st('In a friend’s room', 'Di bilik kawan', { visit: 1 }),
    st('Someone you don’t follow yet', 'Orang yang belum anda ikut', { visit: 2, friends: FRIENDS.map(p => ({ ...p, follow: false })) }),
    st('Their catch, with things kept private', 'Tangkapan mereka, ada yang dirahsiakan', { visit: 0, view: 'inside', card: 1 }),
    st('Reporting a catch', 'Melapor tangkapan', { visit: 0, view: 'inside', card: 2, cardPop: 'report' }),
    st('Blocking someone', 'Menyekat seseorang', { visit: 2, pop: 'block' }),
    st('A friend fed your fish', 'Kawan beri ikan anda makan', { use: LIVED, note: 1 })]],
  [['Collection', 'Koleksi'], ['Every catch is kept here, in the tank or not. All fish are laid from zero at the same scale, so you can see which was longer.', 'Semua tangkapan disimpan di sini, dalam tangki atau tidak. Semua ikan disusun dari sifar pada skala sama, jadi nampak mana lebih panjang.'], [
    st('Every catch, newest first', 'Semua tangkapan, terbaru dahulu', { view: 'book' }),
    st('Longest first', 'Terpanjang dahulu', { view: 'book', sort: 'long' }),
    st('One kind of fish', 'Satu jenis ikan', { view: 'book', sort: 'long', kind: 'siakap' }),
    st('A catch that is not in the tank', 'Tangkapan di luar tangki', { view: 'book', bookCard: 7 }),
    st('The tank is full', 'Tangki penuh', { view: 'book', fish: [...FISH, ...STORED.slice(3, 6)], stored: STORED.slice(0, 3), bookCard: 10, swap: 1 }),
    st('Fish checklist', 'Senarai ikan', { view: 'book', tab: 'fish' }),
    st('Badges', 'Lencana', { view: 'book', tab: 'badge' }),
    st('Nothing caught yet', 'Belum ada tangkapan', { view: 'book', fish: [], stored: [] })]],
  [['Phone on its side', 'Telefon melintang'], ['Turn the phone, or tap the turn button. The room gets wider and the whole tank fits on the screen.', 'Pusingkan telefon, atau tekan butang pusing. Bilik jadi lebih luas dan seluruh tangki muat pada skrin.'], [
    st('Your room', 'Bilik anda', { land: 1, use: LIVED }),
    st('Kelong at dusk', 'Kelong senja', { land: 1, visit: 0 }),
    st('The whole tank at once', 'Seluruh tangki sekali gus', { land: 1, view: 'inside', whole: true, use: LIVED }),
    st('Catch card', 'Kad tangkapan', { land: 1, view: 'inside', use: LIVED, card: 0 }),
    st('Decorating', 'Menghias', { land: 1, view: 'decor', cat: 'corner', use: LIVED, tryOn: { corner: 'monstera' } }),
    st('Explore', 'Teroka', { land: 1, view: 'explore', use: LIVED }),
    st('Notifications', 'Pemberitahuan', { land: 1, view: 'news' }),
    st('Collection', 'Koleksi', { land: 1, view: 'book' })]],
];
Capsule.screens(SHOPS, GROUPS, st, LIVED, OWN);
let live, turnTo, mode = 0;
/* a phone on its side is wide and short; a computer window is not */
const sideways = matchMedia('(orientation: landscape) and (max-height: 500px)');
sideways.addEventListener('change', e => { turnTo?.(e.matches); document.querySelector('#live').scrollIntoView({ block: 'center' }) });
function fit() { const board = document.querySelector('.board'); board.style.setProperty('--k', Math.min(.8, (document.documentElement.clientWidth - 40) / 844).toFixed(3)); const p = document.querySelector('#live'), box = p.parentElement, land = p.classList.contains('land'); document.querySelector('.page').classList.toggle('wide', land); const k = land ? Math.min(1, box.clientWidth / 844) : 1; p.style.transform = k < 1 ? `scale(${k})` : ''; box.style.height = (land ? 390 : 844) * k + 'px'; document.querySelector('.turnphone').textContent = [['Turn the phone sideways', 'Pusingkan telefon melintang'], ['Turn the phone upright', 'Pusingkan telefon menegak']][+land][lang] }
addEventListener('resize', fit); document.addEventListener('turned', fit);
const clone = o => JSON.parse(JSON.stringify(o));
function startLive() { const land = live ? live.S.land : sideways.matches; live?.stop(); const p = document.querySelector('#live'), n = p.cloneNode(false); n.className = 'phone'; p.replaceWith(n); live = window.liveApp = App(n, clone({ fish: FISH, stored: STORED, ...SHOPS[mode][2], land })); fit(); document.querySelectorAll('.jump button').forEach((b, i) => b.setAttribute('aria-pressed', i === mode)) }
function page(keep) {
  document.documentElement.lang = ['en', 'ms'][lang]; document.querySelectorAll('.lang button').forEach((b, i) => { b.setAttribute('aria-pressed', i === lang); b.onclick = () => { lang = i; page() } });
  const mr = document.querySelector('.morerooms'); mr.textContent = ['See finished rooms and all screens', 'Lihat bilik siap dan semua skrin'][lang]; mr.onclick = () => document.querySelector('.board').scrollIntoView({ behavior: 'smooth' });
  document.querySelector('.turnphone').onclick = () => live.turn(!live.S.land); const nd = document.querySelector('.nextday'); if (nd) { nd.textContent = w('gTomorrow'); nd.onclick = () => live.care.night() }
  document.querySelector('.jump .opts').innerHTML = SHOPS.map(s => `<button>${s[lang]}</button>`).join(''); document.querySelectorAll('.jump button').forEach((b, i) => b.onclick = () => { mode = i; startLive(); document.querySelector('#live').scrollIntoView({ block: 'center' }) }); if (!keep) startLive(); else fit();
  const board = document.querySelector('.board'); board.innerHTML = GROUPS.map(g => `<section class="group"><h2>${g[0][lang]}</h2><p>${g[1][lang]}</p><div class="frames">${g[2].map(f => `<figure><figcaption>${f[0][lang]}</figcaption><div class="shrink${f[1].land ? ' landf' : ''}"><div class="phone" inert></div></div></figure>`).join('')}</div></section>`).join('');
  const all = GROUPS.flatMap(g => g[2]), ps = [...board.querySelectorAll('.phone')], io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); App(e.target, clone(all[ps.indexOf(e.target)][1])) } }), { rootMargin: '500px' }); ps.forEach(p => io.observe(p));
}
RoomArt.ready.then(() => page());
