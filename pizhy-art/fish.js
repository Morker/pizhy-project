// Pizhy hi-bit fish generator v2: vector fish -> hand-crafted-style hi-bit pixel art.
// Usage: node fish.js <outDir>
const fs = require('fs'), path = require('path'), zlib = require('zlib');

// ---------- geometry ----------
function parsePath(d) {
  const tok = d.match(/[MLCQZ]|-?\d*\.?\d+/g);
  const polys = []; let cur = [], i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0;
  const num = () => parseFloat(tok[i++]);
  while (i < tok.length) {
    if (/[MLCQZ]/.test(tok[i])) cmd = tok[i++];
    if (cmd === 'M') { if (cur.length) polys.push(cur); x = num(); y = num(); sx = x; sy = y; cur = [[x, y]]; cmd = 'L'; }
    else if (cmd === 'L') { x = num(); y = num(); cur.push([x, y]); }
    else if (cmd === 'C') { const x1 = num(), y1 = num(), x2 = num(), y2 = num(), x3 = num(), y3 = num();
      for (let k = 1; k <= 20; k++) { const t = k / 20, u = 1 - t; cur.push([u*u*u*x + 3*u*u*t*x1 + 3*u*t*t*x2 + t*t*t*x3, u*u*u*y + 3*u*u*t*y1 + 3*u*t*t*y2 + t*t*t*y3]); }
      x = x3; y = y3; }
    else if (cmd === 'Q') { const x1 = num(), y1 = num(), x2 = num(), y2 = num();
      for (let k = 1; k <= 16; k++) { const t = k / 16, u = 1 - t; cur.push([u*u*x + 2*u*t*x1 + t*t*x2, u*u*y + 2*u*t*y1 + t*t*y2]); }
      x = x2; y = y2; }
    else if (cmd === 'Z') { cur.push([sx, sy]); cmd = ''; }
    else i++;
  }
  if (cur.length) polys.push(cur);
  return polys;
}
function inside(polys, px, py) {
  let ins = false;
  for (const p of polys) for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}

// ---------- colour ----------
function hsl(h, s, l) { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0), f(8), f(4)].map(v => Math.round(v * 255)); }
function ramp(stops, n) {
  const out = [];
  for (let i = 0; i < n; i++) { const u = n === 1 ? 0 : i / (n - 1), seg = Math.min(stops.length - 2, Math.floor(u * (stops.length - 1)));
    const lu = u * (stops.length - 1) - seg, a = stops[seg], b = stops[seg + 1];
    out.push(hsl(a[0] + (b[0] - a[0]) * lu, a[1] + (b[1] - a[1]) * lu, a[2] + (b[2] - a[2]) * lu)); }
  return out;
}
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// ---------- species ----------
const FISH = {
  siakap: {
    // proportions, fin positions and colours measured from the user photo ref/siakap-ref.png (head left, flipped to face right); drawn as smooth curves
    flip: 545, headDark: 1, gillBright: true,
    head: 'M0 300 L0 250 L60 252 L113 242 L105 290 L101 318 L60 306 L20 306 Z',
    vb: [0, 168, 545, 206],
    tail: 'M452 261 C470 254 500 236 537 214 C533 228 530 240 531 250 C537 262 542 280 541 300 C540 322 528 348 513 368 C495 360 475 346 452 331 Z',
    fins: [
      'M196 207 L212 195 L226 185 L236 175 L242 177 L240 187 L254 184 L255 194 L264 196 L265 203 L273 205 L277 209 L291 208 L302 215 C280 210 250 208 196 209 Z',
      'M298 215 C320 211 345 206 362 206 C385 207 405 218 418 234 C416 244 418 252 425 260 C400 248 360 230 330 221 Z',
      'M356 338 C362 344 368 349 376 351 L404 351 C414 350 421 345 424 338 C426 333 427 330 427 326 C405 330 380 334 356 338 Z',
      'M166 339 C190 340 216 342 244 347 C226 350 200 349 174 346 Z'],
    finRamps: { 0: [[44, 16, 54], [40, 16, 44], [37, 18, 35], [34, 19, 27], [31, 20, 20], [28, 22, 13]], 1: [[28, 22, 13], [31, 22, 20], [34, 22, 27], [36, 22, 34], [38, 20, 42], [40, 18, 50]], 2: [[44, 16, 54], [40, 16, 44], [37, 18, 35], [34, 19, 27], [31, 20, 20], [28, 22, 13]], 3: [[44, 16, 54], [40, 16, 44], [37, 18, 35], [34, 19, 27], [31, 20, 20], [28, 22, 13]], 4: [[34, 20, 40], [36, 22, 50], [38, 25, 60], [39, 26, 69], [40, 24, 78], [42, 22, 86]] },
    pectOpaque: true, pectRamp: [[30, 22, 18], [33, 22, 26], [35, 22, 34], [37, 20, 42], [39, 18, 50], [41, 16, 57]],
    body: 'M5 312 C6.2 310.8 9.2 307.7 12 305 C14.8 302.3 17.3 299.2 22 296 C26.7 292.8 33.7 289.8 40 286 C46.3 282.2 53.3 277.5 60 273 C66.7 268.5 73.3 263.8 80 259 C86.7 254.2 93.3 248.5 100 244 C106.7 239.5 113.3 235.3 120 232 C126.7 228.7 133.3 226.5 140 224 C146.7 221.5 153.3 219.0 160 217 C166.7 215.0 173.3 214.0 180 212 C186.7 210.0 188.3 206.0 200 205 C211.7 204.0 233.3 204.7 250 206 C266.7 207.3 286.7 210.8 300 213 C313.3 215.2 320.0 216.3 330 219 C340.0 221.7 350.0 225.2 360 229 C370.0 232.8 380.8 237.7 390 242 C399.2 246.3 408.0 251.7 415 255 C422.0 258.3 425.3 261.0 432 262 C438.7 263.0 451.2 261.2 455 261 L455 331 C452.5 330.2 444.8 326.7 440 326 C435.2 325.3 432.7 326.2 426 327 C419.3 327.8 408.5 329.7 400 331 C391.5 332.3 383.3 333.7 375 335 C366.7 336.3 362.5 337.8 350 339 C337.5 340.2 316.7 341.5 300 342 C283.3 342.5 266.7 342.2 250 342 C233.3 341.8 216.7 341.3 200 341 C183.3 340.7 165.0 340.5 150 340 C135.0 339.5 121.7 339.0 110 338 C98.3 337.0 89.2 335.2 80 334 C70.8 332.8 62.5 332.2 55 331 C47.5 329.8 41.2 328.7 35 327 C28.8 325.3 22.8 322.7 18 321 C13.2 319.3 8.0 317.7 6 317 Z',
    pect: 'M146 297 C160 287 182 284 203 288 C206 293 200 299 190 302 C175 306 158 308 146 305 Z',
    gill: 'M112 246 C104 270 100 296 101 315 C101 324 98 330 92 336',
    preop: 'M93 258 C87 280 85 300 88 318 L96 330',
    mouth: 'M6 315 C20 318 34 321 47 323', lat: 'M112 250 C200 234 320 242 452 293',
    eye: [45, 295], eyeR: 9, marks: [],
    bodyRamp: [[28, 20, 12], [32, 16, 20], [36, 12, 28], [39, 10, 37], [41, 9, 46], [42, 8, 55], [42, 8, 63], [41, 10, 72], [40, 15, 81], [42, 20, 90]],
    finRamp: [[44, 16, 54], [40, 16, 44], [37, 18, 35], [34, 19, 27], [31, 20, 20], [28, 22, 13]],
    outline: [28, 30, 7], iris: [[40, 12, 46], [42, 18, 64], [45, 26, 80]],
    tMap: t => clamp((t - 0.03) / 0.84),
    scales: { sp: 3, x0: 0.05, x1: 0.76, net2: true, period: 8 },
  },
  toman: {
    vb: [-4, 0, 300, 92],
    tail: 'M46 42 C30 28 14 26 4 31 C-1 44 -1 58 4 69 C14 73 30 70 46 58 Z',
    fins: ['M70 34 C100 16 200 14 238 25 L234 30 C190 26 120 28 72 37 Z', 'M80 63 C110 82 182 82 216 70 L212 67 C170 70 120 70 82 61 Z'],
    body: 'M290 48 C286 38 272 30 250 28 C200 24 120 26 60 34 C50 36 44 40 40 44 L40 56 C46 60 52 62 62 64 C120 70 200 72 252 68 C272 66 286 59 290 50 Z',
    pect: 'M242 55 C230 63 218 67 206 65 C216 56 228 51 242 49 Z',
    gill: 'M250 32 C244 42 244 56 250 64', mouth: 'M291 49 L266 53', lat: '',
    eye: [268, 40], eyeR: 7.5, marks: ['M76 39 C86 33 100 35 102 44 C100 53 86 55 79 50 C72 46 72 42 76 39 Z', 'M116 43 C128 35 144 37 146 48 C142 57 126 59 119 52 Z', 'M158 39 C170 33 186 35 188 46 C184 55 168 55 161 48 Z', 'M200 43 C210 37 224 39 226 48 C222 55 208 57 203 50 Z', 'M232 40 C238 36 246 38 246 44 C244 49 236 50 233 46 Z'],
    bodyRamp: [[222, 42, 6], [216, 34, 11], [208, 26, 17], [196, 20, 24], [178, 14, 32], [168, 8, 44], [150, 5, 62], [60, 8, 82], [48, 18, 94]],
    finRamp: [[222, 40, 6], [216, 32, 11], [208, 24, 17], [200, 18, 24], [192, 14, 32]],
    outline: [222, 45, 4], iris: [[0, 60, 22], [10, 72, 38], [28, 85, 56]],
    tMap: t => clamp((t - 0.12) / 0.66),
    scales: { sp: 2, x0: 0.08, x1: 0.8, light: true },
  },
  merah: {
    vb: [0, 0, 220, 120],
    tail: 'M46 58 C32 46 18 30 7 20 C13 40 15 52 22 64 C15 76 13 88 7 108 C18 98 32 84 46 70 Z',
    fins: ['M84 33 L92 14 L100 27 L108 10 L116 25 L124 9 L132 24 L140 11 L148 25 L156 16 C164 20 170 26 172 31 Z', 'M90 96 C96 110 108 114 120 112 L122 99 Z', 'M152 98 C148 110 140 114 131 114 L140 98 Z'],
    body: 'M212 66 C206 52 192 36 170 28 C140 18 100 22 70 36 C56 42 46 52 40 58 L40 70 C48 78 60 86 76 92 C110 104 150 104 180 94 C198 88 208 78 212 68 Z',
    pect: 'M168 72 C158 78 146 84 134 84 C142 74 154 68 168 65 Z',
    gill: 'M178 40 C168 54 168 74 180 88', mouth: 'M212 67 L195 71', lat: '',
    eye: [190, 52], eyeR: 7.5, marks: [],
    bodyRamp: [[338, 55, 15], [346, 60, 25], [352, 64, 35], [358, 68, 45], [366, 74, 55], [372, 80, 65], [380, 88, 75], [388, 92, 86]],
    finRamp: [[340, 55, 18], [348, 60, 30], [356, 66, 42], [364, 72, 56], [372, 80, 68]],
    outline: [342, 60, 10], iris: [[30, 80, 28], [42, 92, 50], [52, 100, 72]],
    tMap: t => clamp((t - 0.02) / 0.9),
    scales: { sp: 3, x0: 0.06, x1: 0.72 },
  },
  peacock: {
    // measured from Florida Museum plate 197 (adult butterfly peacock bass, Cichla ocellaris, lateral view, plain grey background); head left, flipped to face right
    flip: 2200,
    vb: [40, 30, 2125, 765],
    tail: 'M1690 354 C1696 352 1709 347 1723 339 C1737 331 1756 316 1773 304 C1790 292 1806 279 1823 268 C1840 257 1856 249 1873 239 C1890 229 1906 217 1923 207 C1940 198 1956 189 1973 182 C1990 175 2010 171 2023 167 C2036 164 2042 159 2052 161 C2062 163 2074 167 2082 180 C2090 193 2093 216 2100 240 C2107 264 2117 291 2124 323 C2132 355 2141 401 2145 430 C2149 460 2149 472 2147 500 C2146 528 2140 573 2136 600 C2132 627 2128 646 2122 662 C2116 679 2110 691 2098 699 C2086 707 2068 708 2052 708 C2036 708 2017 704 2000 700 C1983 696 1965 690 1948 684 C1931 678 1915 670 1898 662 C1881 654 1865 646 1848 637 C1831 628 1815 616 1798 606 C1781 596 1766 583 1748 575 C1730 567 1700 560 1690 557 Z',
    fins: ['M598 169 L625 150 L650 130 L681 154 L700 88 L731 112 L750 68 L781 92 L800 49 L831 73 L850 42 L881 68 L900 44 L931 82 L950 58 L981 112 L1000 88 L1031 139 L1050 115 L1081 172 L1100 148 L1131 196 L1150 172 L1192 196 L1192 214 L1000 194 L825 180 L700 174 Z', 'M1183 214 C1186 210 1193 198 1200 192 C1207 186 1211 183 1223 177 C1235 171 1256 164 1273 158 C1290 152 1306 147 1323 140 C1340 134 1356 122 1373 119 C1390 116 1406 119 1423 120 C1440 121 1456 122 1473 125 C1490 128 1506 130 1523 137 C1540 144 1556 156 1573 169 C1590 182 1609 199 1623 213 C1637 227 1649 238 1656 252 C1663 267 1663 286 1664 300 C1665 314 1662 332 1662 338 L1610 302 L1550 284 L1430 258 L1300 234 Z', 'M1290 686 C1291 688 1288 692 1298 697 C1308 702 1331 709 1348 716 C1365 723 1381 731 1398 738 C1415 745 1431 753 1448 759 C1465 765 1486 772 1498 775 C1511 778 1515 778 1523 777 C1531 777 1540 774 1548 772 C1556 770 1565 767 1573 763 C1581 759 1590 755 1598 748 C1606 741 1616 731 1623 723 C1630 715 1636 715 1641 698 C1646 681 1650 644 1652 620 C1655 596 1655 567 1656 556 L1623 554 L1548 567 L1473 585 L1380 640 Z', 'M640 684 C650 686 680 691 698 695 C716 699 731 703 748 706 C765 709 781 711 798 714 C815 717 831 720 848 723 C865 726 881 731 898 734 C915 737 934 741 948 742 C963 743 985 744 985 739 C985 734 963 719 948 713 C934 707 915 704 898 701 C881 698 864 696 848 694 C832 692 808 691 800 690 Z'],
    body: 'M48 481 C52 478 65 471 73 463 C81 455 90 441 98 434 C106 427 115 424 123 419 C131 414 136 411 148 403 C161 395 181 382 198 371 C215 360 231 348 248 337 C265 326 281 316 298 304 C315 293 331 280 348 268 C365 256 381 244 398 234 C415 224 431 215 448 208 C465 201 481 197 498 192 C515 187 531 181 548 177 C565 173 573 168 598 167 C623 166 662 170 700 172 C738 174 775 175 825 178 C875 181 940 186 1000 192 C1060 198 1133 205 1183 212 C1233 219 1259 225 1300 232 C1341 239 1388 248 1430 256 C1472 264 1520 275 1550 282 C1580 289 1592 290 1610 300 C1628 310 1645 331 1660 340 C1675 349 1693 351 1700 353 L1700 556 C1693 555 1673 552 1660 551 C1647 550 1642 550 1623 552 C1604 554 1573 560 1548 565 C1523 570 1501 571 1473 583 C1445 595 1411 621 1380 638 C1350 656 1312 681 1290 688 C1268 695 1273 683 1250 681 C1227 679 1192 677 1150 677 C1108 677 1050 678 1000 680 C950 682 900 687 850 688 C800 689 742 688 700 687 C658 686 632 683 598 682 C564 681 523 681 498 680 C473 679 465 676 448 674 C431 672 415 671 398 668 C381 665 365 658 348 654 C331 650 315 648 298 644 C281 640 265 634 248 628 C231 622 215 616 198 609 C181 602 161 593 148 587 C136 581 131 577 123 571 C115 565 106 560 98 553 C90 546 81 540 73 531 C65 522 56 503 52 497 Z',
    pect: 'M640 515 C730 512 860 538 965 588 C860 606 740 607 646 598 C632 570 630 540 640 515 Z',
    gill: 'M560 328 C590 410 625 510 640 625',
    preop: 'M455 330 C472 420 470 520 446 612',
    mouth: 'M55 480 C100 468 170 495 272 548', lat: '',
    eye: [300, 386], eyeR: 50,
    marks: ['M722 175 C760 174 795 177 822 181 L806 445 C785 458 755 460 735 450 Z', 'M962 189 C995 190 1025 193 1055 197 L1043 540 C1020 552 990 552 970 540 Z', 'M1236 222 C1275 228 1310 236 1345 246 L1330 505 C1305 516 1272 516 1248 505 Z'],
    ocelli: [[1836, 408, 48]],
    bodyRamp: [[15, 32, 9], [17, 28, 16], [22, 26, 23], [30, 28, 30], [36, 32, 36], [40, 38, 43], [42, 44, 51], [44, 46, 61], [42, 34, 73], [38, 20, 86]],
    finRamp: [[10, 14, 18], [10, 12, 28], [10, 10, 38], [10, 8, 48], [10, 6, 58], [10, 6, 66]],
    spinyFin: 1, spinePeriod: 3, spineLean: 0.5,
    finRamps: { 1: [[20, 14, 14], [22, 12, 22], [24, 9, 36], [26, 7, 50], [28, 6, 60], [30, 6, 68]], 0: [[30, 32, 16], [30, 30, 24], [30, 26, 32], [28, 22, 40], [26, 20, 47], [25, 19, 54]], 2: [[355, 14, 16], [0, 12, 24], [5, 10, 32], [10, 10, 40], [15, 10, 47], [20, 10, 54]], 3: [[-2, 58, 22], [4, 60, 30], [9, 62, 38], [13, 60, 46], [17, 62, 54], [21, 64, 62]], 4: [[-2, 40, 22], [3, 42, 30], [7, 44, 38], [11, 44, 46], [14, 42, 54], [17, 40, 62]] },
    tailLowRamp: [[-2, 55, 20], [4, 58, 28], [10, 60, 36], [15, 58, 44], [18, 56, 50], [20, 54, 56]],
    finSpots: { 2: [52, 30, 88] },
    pectAlpha: 0.85, pectRamp: [[16, 48, 20], [20, 52, 28], [24, 55, 36], [28, 55, 44], [31, 52, 51], [34, 48, 58]],
    outline: [15, 40, 6], iris: [[0, 62, 24], [6, 75, 38], [14, 85, 52]],
    tMap: t => clamp((t - 0.04) / 0.76),
    scales: { sp: 3, x0: 0.05, x1: 0.72 },
  },
  siakapmerah: {
    // Lutjanus argentimaculatus, measured from Wikimedia specimen photo JNC2123 (Jean-Lou Justine, CC BY-SA 4.0); head left, flipped to face right; the specimen's open mouth is drawn closed
    flip: 2250,
    vb: [80, -6, 2107, 1056],
    tail: 'M1790 364 C1800 358 1832 339 1850 328 C1868 317 1883 310 1900 300 C1917 290 1933 280 1950 270 C1967 261 1982 252 2000 243 C2018 234 2039 223 2060 217 C2081 211 2111 205 2125 206 C2140 207 2144 209 2147 225 C2150 241 2147 271 2145 300 C2144 329 2140 375 2138 400 C2137 425 2135 430 2136 450 C2137 470 2143 495 2146 520 C2149 545 2150 573 2152 600 C2154 627 2158 660 2160 680 C2162 700 2166 714 2163 722 C2160 730 2154 729 2140 730 C2126 731 2103 732 2080 728 C2057 724 2022 713 2000 705 C1978 697 1967 689 1950 680 C1933 671 1917 662 1900 652 C1883 642 1868 633 1850 622 C1832 611 1800 594 1790 588 Z',
    fins: ['M735 190 C740 179 752 148 765 125 C778 102 796 68 812 52 C828 36 843 36 860 28 C877 20 893 8 912 4 C931 0 958 -2 976 4 C994 10 1003 29 1020 40 C1037 51 1060 61 1080 72 C1100 83 1120 94 1140 104 C1160 114 1178 124 1200 132 C1222 140 1247 148 1270 154 C1293 160 1318 165 1340 168 C1362 171 1390 151 1400 172 C1410 193 1417 278 1400 292 C1383 306 1333 268 1300 258 C1267 248 1233 242 1200 234 C1167 227 1133 220 1100 213 C1067 207 1033 199 1000 195 C967 191 930 190 900 189 C870 188 848 189 820 191 C793 193 749 199 735 200 Z', 'M1396 172 C1403 172 1423 171 1440 170 C1457 169 1481 167 1500 168 C1519 169 1537 170 1555 174 C1573 178 1593 186 1610 194 C1628 202 1646 211 1660 222 C1674 233 1692 247 1696 258 C1700 269 1693 277 1684 288 C1675 299 1657 312 1640 322 C1624 332 1600 343 1585 350 C1570 357 1568 370 1550 366 C1533 362 1505 336 1480 324 C1455 312 1413 297 1400 292 Z', 'M1290 728 C1294 736 1299 766 1312 776 C1325 786 1350 781 1370 786 C1390 791 1408 800 1430 808 C1452 816 1475 825 1500 832 C1525 839 1553 847 1580 852 C1607 857 1647 868 1660 863 C1673 858 1660 837 1657 820 C1655 803 1649 779 1645 760 C1641 741 1643 724 1632 708 C1621 692 1595 677 1580 664 C1565 651 1570 625 1540 630 C1510 635 1423 684 1400 695 Z', 'M698 752 C705 768 725 817 740 850 C755 883 773 923 790 950 C807 977 825 997 840 1012 C855 1027 873 1044 882 1042 C891 1040 893 1017 896 1000 C899 983 897 959 902 940 C907 921 925 904 928 886 C931 868 928 847 922 830 C916 813 902 798 890 785 C878 772 857 758 850 752 Z'],
    body: 'M70 565 C70 560 70 544 72 535 C74 526 77 519 82 512 C87 505 92 502 100 495 C108 488 117 480 130 470 C143 461 163 449 180 438 C197 427 213 416 230 405 C247 394 263 382 280 370 C297 358 313 346 330 335 C347 324 363 315 380 305 C397 296 413 287 430 278 C447 269 462 260 480 252 C498 244 520 237 540 232 C560 227 577 225 600 220 C623 215 657 207 680 202 C703 197 717 192 740 188 C763 184 793 181 820 179 C847 177 870 176 900 177 C930 178 967 179 1000 183 C1033 187 1067 195 1100 201 C1133 208 1167 215 1200 222 C1233 230 1267 236 1300 246 C1333 256 1370 269 1400 280 C1430 291 1453 299 1480 312 C1507 325 1537 347 1560 358 C1583 369 1597 372 1620 376 C1643 380 1677 383 1700 382 C1723 381 1742 377 1760 372 C1778 367 1802 357 1810 354 C1820 365 1856 397 1868 420 C1880 443 1883 467 1882 490 C1881 513 1876 539 1862 556 C1848 573 1810 588 1800 594 C1792 592 1767 583 1750 581 C1733 579 1718 579 1700 580 C1682 582 1663 583 1640 590 C1617 597 1583 612 1560 622 C1537 632 1527 639 1500 652 C1473 665 1433 688 1400 702 C1367 716 1333 728 1300 735 C1267 742 1233 743 1200 746 C1167 749 1133 750 1100 752 C1067 754 1033 756 1000 757 C967 758 933 759 900 760 C867 761 833 762 800 762 C767 762 733 762 700 760 C667 758 633 756 600 752 C567 748 533 743 500 738 C467 733 433 728 400 722 C367 716 333 709 300 702 C267 695 228 688 200 680 C172 672 148 664 130 656 C112 648 101 643 92 634 C83 626 78 617 74 605 C70 594 71 572 70 565 Z',
    pect: 'M650 568 C667 564 717 552 750 545 C783 538 817 531 850 525 C883 519 917 513 950 511 C983 509 1021 508 1050 512 C1079 516 1125 522 1125 533 C1125 544 1079 565 1050 580 C1021 595 983 610 950 622 C917 635 882 647 850 655 C818 663 785 668 760 668 C735 669 715 667 700 658 C685 649 673 620 668 612 Z',
    gill: 'M560 335 C570 346 606 379 620 400 C634 421 651 435 646 462 C641 489 613 529 592 560 C571 591 545 625 520 650 C495 675 453 702 440 712',
    preop: 'M455 370 C456 388 458 445 458 480 C458 515 461 552 456 580 C451 608 444 631 430 650 C416 669 380 688 370 695',
    mouth: 'M70 568 C80 571 110 579 130 588 C150 597 170 609 190 620 C210 631 240 650 250 656',
    lat: 'M600 330 C650 324 800 291 900 292 C1000 293 1100 313 1200 335 C1300 357 1393 401 1500 425 C1607 450 1783 473 1840 482',
    eye: [300, 405], eyeR: 55, marks: [], tailEdge: [8, 34, 13],
    rayFins: { 2: { dx: 0.6, dy: -1, p: 3 } },
    bodyRamp: [[38, 22, 9], [38, 20, 16], [34, 20, 23], [27, 25, 30], [20, 31, 37], [18, 36, 45], [20, 37, 54], [20, 34, 64], [18, 32, 74], [16, 32, 83]],
    finRamp: [[10, 34, 20], [9, 40, 28], [8, 44, 36], [8, 44, 44], [9, 40, 52], [10, 36, 60]],
    spinyFin: 1, spinePeriod: 4, spineLean: 0.6,
    finRamps: { 0: [[12, 40, 22], [9, 50, 29], [7, 56, 36], [6, 60, 42], [7, 60, 48], [9, 58, 54]], 1: [[8, 34, 17], [8, 36, 25], [8, 36, 36], [9, 34, 47], [10, 34, 55], [11, 34, 62]], 2: [[8, 44, 22], [8, 46, 30], [8, 46, 37], [9, 42, 44], [9, 38, 51], [10, 34, 57]], 3: [[10, 42, 27], [12, 44, 36], [11, 46, 29], [10, 44, 22], [10, 42, 16], [10, 40, 11]], 4: [[10, 40, 25], [12, 40, 38], [11, 42, 31], [11, 40, 24], [12, 38, 18], [12, 36, 12]] },
    pectOpaque: true, pectRamp: [[6, 42, 22], [7, 48, 30], [8, 54, 37], [10, 57, 43], [12, 58, 49], [14, 58, 55]],
    outline: [14, 42, 6], iris: [[10, 55, 24], [16, 68, 40], [24, 78, 56]],
    tMap: t => clamp((t - 0.03) / 0.9) * 0.97,
    scales: { sp: 3, x0: 0.03, x1: 0.72, net2: true, period: 8 },
  },
  shark: {
    vb: [0, -2, 400, 140],
    tail: 'M72 67 C58 50 40 28 18 4 C34 6 48 12 60 18 C68 34 82 48 104 58 Z M72 70 C62 84 52 98 40 112 C58 106 78 94 104 80 Z',
    fins: ['M196 43 C208 22 222 6 238 0 C241 14 245 30 254 42 Z', 'M118 53 L128 39 L136 54 Z', 'M148 92 L160 106 L172 93 Z'],
    body: 'M396 72 C388 62 370 52 340 46 C290 38 200 38 140 48 C110 54 90 60 70 64 L66 72 C90 78 110 84 140 90 C200 100 290 100 340 94 C370 90 388 82 396 74 Z',
    pect: 'M292 84 C278 102 258 122 238 134 C252 112 266 96 280 82 Z',
    gill: 'M312 56 C308 64 308 72 312 78 M320 55 C316 63 316 71 320 78 M328 54 C324 62 324 70 328 77', mouth: 'M374 83 C367 85 360 86 352 86 L348 89', noLip: true, lat: '',
    eye: [358, 62], eyeR: 4.4, marks: [],
    bodyRamp: [[220, 30, 12], [214, 22, 22], [208, 17, 32], [204, 14, 43], [200, 13, 55], [198, 14, 68], [194, 18, 80], [190, 22, 90], [60, 25, 98]],
    finRamp: [[220, 28, 14], [214, 20, 26], [208, 15, 38], [204, 13, 50], [200, 13, 60]],
    outline: [220, 35, 7], iris: [[215, 25, 6], [215, 20, 12], [215, 15, 20]],
    tMap: t => t < 0.52 ? 0.04 + t * 0.6 : Math.min(1, 0.38 + (t - 0.52) * 2.8),
    noRays: true, finTip: 0.7, pectOpaque: true,
  },
};
for (const f of Object.values(FISH)) { const fp = d => { const p = parsePath(d); return f.flip ? p.map(pl => pl.map(([x, y]) => [f.flip - x, y])) : p; };
  if (f.flip) { f.eye = [f.flip - f.eye[0], f.eye[1]]; if (f.ocelli) f.ocelli = f.ocelli.map(([x, y, rr]) => [f.flip - x, y, rr]); }
  f.P = {
  tail: fp(f.tail), fins: f.fins.map(fp), body: fp(f.body), pect: fp(f.pect), head: f.head ? fp(f.head) : [],
  gill: fp(f.gill), mouth: fp(f.mouth), preop: f.preop ? fp(f.preop) : [], lat: f.lat ? fp(f.lat) : [], marks: f.marks.map(fp) }; }

// ---------- photo silhouette ----------
const _masks = {};
function photoMask(file) {
  if (_masks[file]) return _masks[file];
  const img = require('./pngread.js')(path.join(__dirname, file)), w = img.w, h = img.h, m = new Uint8Array(w * h).fill(1), st = [];
  const bg = (x, y) => Math.min(...img.px(x, y)) >= 228;
  for (let x = 0; x < w; x++) { st.push([x, 0], [x, h - 1]); } for (let y = 0; y < h; y++) { st.push([0, y], [w - 1, y]); }
  while (st.length) { const [x, y] = st.pop(); if (x < 0 || y < 0 || x >= w || y >= h) continue; const i = y * w + x; if (m[i] !== 1 || !bg(x, y)) continue; m[i] = 0; st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  return (_masks[file] = { w, h, m });
}

// ---------- render ----------
const L = (() => { const v = [-0.45, -0.75, 0.6], n = Math.hypot(...v); return v.map(c => c / n); })();
function render(f, W) {
  const [vx, vy, vw, vh] = f.vb, s = W / vw, H = Math.ceil(vh * s), P = f.P, SS = 3;
  const mk = v => Array.from({ length: H }, () => new Array(W).fill(v));
  const reg = mk(0), under = mk(false), fid = mk(-1);
  const toV = (x, y) => [vx + x / s, vy + y / s];
  const M = f.mask ? photoMask(f.mask) : null;
  const inM = (px, py) => { const X = Math.round(f.flip ? f.flip - px : px), Y = Math.round(py); return X >= 0 && Y >= 0 && X < M.w && Y < M.h && M.m[Y * M.w + X] === 1; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let cb = 0, cf = 0, cp = 0; const fc = {};
    for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) {
      const [px, py] = toV(x + (i + 0.5) / SS, y + (j + 0.5) / SS);
      const mm = M ? inM(px, py) : true;
      let fi = mm && inside(P.tail, px, py) ? 0 : -1;
      if (fi < 0) for (let k = 0; k < P.fins.length; k++) if ((mm || (f.forceFins || []).includes(k + 1)) && inside(P.fins[k], px, py)) { fi = k + 1; break; }
      if (M ? (mm && fi < 0) : inside(P.body, px, py)) cb++;
      if (fi >= 0) { cf++; fc[fi] = (fc[fi] || 0) + 1; }
      if ((!M || mm) && inside(P.pect, px, py)) cp++;
    }
    const half = SS * SS / 2;
    if (cp > half) { reg[y][x] = 3; under[y][x] = cb > half; }
    else if (cb > half) reg[y][x] = 2;
    else if (cf > 0 && (cf + cb > half || (f.thinFins && cf >= 3))) { reg[y][x] = 1; fid[y][x] = +Object.entries(fc).sort((a, b) => b[1] - a[1])[0][0]; }
  }
  const R = (x, y) => (reg[y] && reg[y][x]) || 0;
  for (let pass = 0; pass < 2; pass++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const nb = [R(x - 1, y), R(x + 1, y), R(x, y - 1), R(x, y + 1)], cnt = nb.filter(v => v).length;
    if (reg[y][x] && cnt <= 1) reg[y][x] = 0;
    else if (!reg[y][x] && cnt >= 3) { reg[y][x] = nb.includes(2) ? 2 : nb.find(v => v);
      if (reg[y][x] === 1) { const n = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].find(([a, b]) => R(a, b) === 1); fid[y][x] = fid[n[1]][n[0]]; } }
  }
  const isB = (x, y) => R(x, y) === 2 || (R(x, y) === 3 && under[y][x]);
  // body geometry
  const top = [], bot = []; let bx0 = W, bx1 = -1;
  for (let x = 0; x < W; x++) { top[x] = -1; bot[x] = -1; for (let y = 0; y < H; y++) if (isB(x, y)) { if (top[x] < 0) top[x] = y; bot[x] = y; }
    if (top[x] >= 0) { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); } }
  const BL = Math.max(1, bx1 - bx0);
  const Hf = mk(0), T = mk(0), cS = [], hS = [], SR = Math.max(2, Math.round(BL * 0.035));
  for (let x = 0; x < W; x++) { if (top[x] < 0) continue; let sc = 0, sh = 0, n = 0;
    for (let k = -SR; k <= SR; k++) { const q = x + k; if (q < 0 || q >= W || top[q] < 0) continue; sc += (top[q] + bot[q] + 1) / 2; sh += (bot[q] - top[q] + 1) / 2; n++; }
    cS[x] = sc / n; hS[x] = Math.max(1, sh / n); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (isB(x, y)) {
    const c = cS[x], hh = hS[x], ny = clamp((y + 0.5 - c) / hh, -1, 1);
    T[y][x] = (ny + 1) / 2;
    const e = Math.sqrt(clamp((bx1 - x + 0.5) / (0.1 * BL))) * Math.sqrt(clamp((x - bx0 + 0.5) / (0.06 * BL)));
    Hf[y][x] = Math.sqrt(Math.max(0, 1 - ny * ny)) * hh * 0.9 * e;
  }
  const h = (x, y) => (Hf[y] && Hf[y][x]) || 0;
  const BR = ramp(f.bodyRamp, 10), nB = BR.length, FR = ramp(f.finRamp, 6), nF = FR.length, IR = ramp(f.iris, 3), OL = hsl(...f.outline);
  // base shading -> levels
  const lv = mk(-1);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (isB(x, y)) {
    let nx = -(h(x + 1, y) - h(x - 1, y)) / 2, nyy = -(h(x, y + 1) - h(x, y - 1)) / 2, nz = 1; const n = Math.hypot(nx, nyy, nz); nx /= n; nyy /= n; nz /= n;
    const d = nx * L[0] + nyy * L[1] + nz * L[2], diff = Math.max(0, d);
    const rz = 2 * d * nz - L[2], spec = Math.pow(Math.max(0, rz), 18);
    const a = f.tMap(T[y][x]);
    const wrap = clamp((d + 0.6) / 1.6);
    let v = a * 0.7 + wrap * 0.42 - 0.12 + spec * 0.3;
    if (!isB(x, y - 1)) v += 0.1;
    lv[y][x] = Math.round(clamp(v) * (nB - 1));
  }
  // cluster cleanup: lone pixels take the majority of their 4 neighbours
  for (let pass = 0; pass < 2; pass++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (lv[y][x] >= 0) {
    const nb = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].map(([a, b]) => (lv[b] && lv[b][a] >= 0) ? lv[b][a] : null).filter(v => v !== null);
    if (nb.length < 3 || nb.includes(lv[y][x])) continue;
    const cnt = {}; nb.forEach(v => cnt[v] = (cnt[v] || 0) + 1); const best = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
    if (best[1] >= 2) lv[y][x] = +best[0];
  }
  const add = (x, y, k) => { if (lv[y] && lv[y][x] >= 0) lv[y][x] = Math.max(0, Math.min(nB - 1, lv[y][x] + k)); };
  const inV = (polys, x, y) => { const [px, py] = toV(x + 0.5, y + 0.5); return inside(polys, px, py); };
  // scales: staggered crescents "(" with a sheen pixel inside, fading toward belly and tail
  if (f.scales) { const cw = f.scales.sp + 1, chh = f.scales.sp, md = (a, m) => ((a % m) + m) % m;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (lv[y][x] >= 0 && R(x, y) === 2) {
      const fx = (x - bx0) / BL, t = T[y][x]; if (fx < f.scales.x0 || fx > f.scales.x1 || t < 0.12 || t > 0.8) continue;
      if (f.scales.net2) { const P8 = f.scales.period || 8, A = md(x + 2 * y, P8), B = md(x - 2 * y, P8), l = lv[y][x];
        if ((A <= 1 || B <= 1) && l >= 2 && t < 0.7) add(x, y, -1);
        continue; }
      if (f.scales.net) { const A = md(x + 2 * y, 2 * cw), B = md(x - 2 * y, 2 * cw), l = lv[y][x], fade = fx < f.scales.x0 + 0.06 || t > 0.7;
        if ((A === 0 || B === 0) && l >= 2 && (!fade || (x + y) % 2 === 0)) add(x, y, -1);
        else if (A === cw && B === cw && t > 0.18 && t < 0.6 && l <= nB - 3) add(x, y, 1);
        continue; }
      const row = Math.floor(y / chh), ly = md(y, chh), lx = md(x + (row % 2) * Math.floor(cw / 2), cw), l = lv[y][x];
      const mid = Math.floor(chh / 2);
      const edge = (lx === 0 && ly === mid) || (lx === 1 && ly !== mid);
      const fade = fx < f.scales.x0 + 0.08 || t > 0.66;
      if (edge && l >= 2 && (!fade || (x + y) % 2 === 0)) add(x, y, f.scales.light ? -1 : -1);
      else if (!f.scales.light && lx === 2 && ly === mid && t < 0.55 && l <= nB - 3) add(x, y, 1);
    } }
  if (P.head.length) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (lv[y][x] >= 0 && T[y][x] < 0.75 && inV(P.head, x, y)) add(x, y, -(f.headDark || 1));
  // markings
  for (const m of P.marks) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (lv[y][x] >= 0 && inV(m, x, y)) {
    const edge = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].some(([a, b]) => !inV(m, a, b));
    add(x, y, edge ? -2 : -3);
  }
  // line work
  const line = (polys, fn) => { for (const p of polys) { let prev = null;
    for (const [px, py] of p) { const X = Math.floor((px - vx) * s), Y = Math.floor((py - vy) * s);
      if (prev) { let [x0, y0] = prev; const dx = Math.abs(X - x0), dy = -Math.abs(Y - y0), sx = x0 < X ? 1 : -1, sy = y0 < Y ? 1 : -1; let e = dx + dy;
        while (true) { fn(x0, y0); if (x0 === X && y0 === Y) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
      prev = [X, Y]; } } };
  const pts = polys => { const set = new Map(); line(polys, (x, y) => set.set(x + ',' + y, [x, y])); return [...set.values()]; };
  for (const [x, y] of pts(P.preop)) add(x, y, -1);
  const latP = pts(P.lat); for (const [x, y] of latP) if ((x % 3) !== 2) add(x, y, -1);
  const gillP = pts(P.gill), gk = new Set(gillP.map(p => p + ''));
  for (const [x, y] of gillP) { if (f.gillBright) { add(x, y, 3); if (!gk.has([x + 1, y] + '')) add(x + 1, y, -1); continue; } add(x, y, -2); if (!gk.has([x - 1, y] + '')) add(x - 1, y, -1); if (!gk.has([x + 1, y] + '')) add(x + 1, y, 1); }
  const ex = (f.eye[0] - vx) * s, ey = (f.eye[1] - vy) * s, er = Math.max(1.3, f.eyeR * s);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot(x + 0.5 - ex, y + 0.5 - ey); if (d > er && d <= er + 1.1 && y + 0.5 < ey + er * 0.4) add(x, y, -1); }
  const mouthP = pts(P.mouth), mouthK = new Set(mouthP.map(p => p + ''));
  if (!f.noLip) for (const [x, y] of mouthP) { if (!mouthK.has([x, y - 1] + '')) add(x, y - 1, 1); }
  // colours
  const col = mk(null);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (lv[y][x] >= 0) col[y][x] = BR[lv[y][x]];
  for (const [x, y] of mouthP) if (R(x, y)) col[y][x] = mix(OL, BR[2], 0.25);
  // fins and pectoral
  const regionShade = (want, anchorFn) => {
    const px = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (want(x, y)) px.push([x, y]);
    if (!px.length) return;
    const [cx, cy] = anchorFn(px);
    let maxD = 1, sumD = 0; for (const [x, y] of px) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); maxD = Math.max(maxD, d); sumD += d; }
    const meanR = Math.max(2, sumD / px.length);
    return { px, cx, cy, maxD, meanR };
  };
  const finColour = (g, x, y, opts = {}) => { const RR = opts.ramp || FR;
    const d = Math.hypot(x + 0.5 - g.cx, y + 0.5 - g.cy), u = clamp(d / g.maxD);
    let v = f.noRays ? 0.5 : (opts.pect ? 0.5 : 0.22) + (opts.pect ? 0.4 : 0.6) * u;
    if (!f.noRays && u > 0.12) { const ang = Math.atan2(y + 0.5 - g.cy, x + 0.5 - g.cx), idx = Math.floor(ang * g.meanR / 2.1); if (idx % 2 === 0) v -= 0.22; }
    const open = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].some(([a, b]) => !R(a, b));
    if (open && u > 0.35) v += 0.1;
    if (opts.lead) v = 0.2;
    let c = RR[Math.round(clamp(v) * (RR.length - 1))];
    if (f.finTip && u > f.finTip) c = mix(FR[0], OL, 0.5);
    return c;
  };
  const nFins = P.fins.length + 1;
  for (let k = 0; k < nFins; k++) {
    const g = regionShade((x, y) => R(x, y) === 1 && fid[y][x] === k, px => {
      const base = px.filter(([x, y]) => [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]].some(([a, b]) => isB(x + a, y + b)));
      const src = base.length ? base : px; return [src.reduce((a, p) => a + p[0] + 0.5, 0) / src.length, src.reduce((a, p) => a + p[1] + 0.5, 0) / src.length]; });
    const fr = f.finRamps && f.finRamps[k] ? ramp(f.finRamps[k], 6) : null;
    if (g && f.spinyFin === k) {
      // spiny fin: dark spines radiating from the base, lighter membrane, notches cut between spine tips
      const RR = fr || FR;
      for (const [x, y] of g.px) {
        const d = Math.hypot(x + 0.5 - g.cx, y + 0.5 - g.cy), u = clamp(d / g.maxD), ang = Math.atan2(y + 0.5 - g.cy, x + 0.5 - g.cx);
        const spine = f.spinePeriod ? ((Math.round(x - f.spineLean * y) % f.spinePeriod) + f.spinePeriod) % f.spinePeriod === 0 : Math.floor(ang * Math.max(4, g.meanR) / 1.6) % 2 === 0;
        const topEdge = !(R(x, y - 1) === 1 && fid[y - 1][x] === k);
        if (!f.forceFins && !spine && topEdge && u > 0.45) { col[y][x] = null; continue; }
        col[y][x] = RR[Math.round(clamp(spine ? 0.05 + 0.2 * u : 0.45 + 0.4 * u) * (RR.length - 1))];
      }
    } else if (g) {
      const lowR = k === 0 && f.tailLowRamp ? ramp(f.tailLowRamp, 6) : null, sp = f.finSpots && f.finSpots[k] ? hsl(...f.finSpots[k]) : null;
      for (const [x, y] of g.px) {
        col[y][x] = finColour(g, x, y, { ramp: lowR && y + 0.5 > g.cy + 1 ? lowR : fr });
        // straight parallel rays, for soft fins whose rays all sweep one way
        const rf = f.rayFins && f.rayFins[k];
        if (rf) { const RR = fr || FR, u = clamp(Math.hypot(x + 0.5 - g.cx, y + 0.5 - g.cy) / g.maxD), q = ((Math.round(rf.dx * x + rf.dy * y) % rf.p) + rf.p) % rf.p;
          col[y][x] = RR[Math.round(clamp(0.2 + 0.7 * u - (q === 0 ? 0.35 : 0)) * (RR.length - 1))]; }
        // dark trailing edge on the tail
        if (k === 0 && f.tailEdge) { let w = 0; while (w < 3 && R(x - w - 1, y) === 1) w++; if (w < 1 || (w < 2 && y % 2 === 0)) col[y][x] = hsl(...f.tailEdge); }
        if (sp) { const u = Math.hypot(x + 0.5 - g.cx, y + 0.5 - g.cy) / g.maxD; if (u > 0.25 && x % 3 === 1 && y % 3 === 1 && R(x, y - 1) === 1 && R(x + 1, y) === 1) col[y][x] = sp; }
      }
    }
  }
  const baseCol = col.map(r => r.slice()); // body as it looks under the pectoral fin
  const gp = regionShade((x, y) => R(x, y) === 3, px => { const mx = Math.max(...px.map(p => p[0])), r = px.filter(p => p[0] >= mx - 1); return [mx + 0.5, r.reduce((a, p) => a + p[1] + 0.5, 0) / r.length]; });
  if (gp) for (const [x, y] of gp.px) {
    const lead = R(x, y - 1) !== 3;
    const fc = finColour(gp, x, y, { lead: lead && !f.pectOpaque, pect: !f.pectOpaque, ramp: f.pectRamp ? ramp(f.pectRamp, 6) : null });
    if (f.pectRim && [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].some(([a, b]) => R(a, b) === 2)) { col[y][x] = ramp(f.pectRamp || f.finRamp, 6)[0]; continue; }
    col[y][x] = (under[y][x] && !f.pectOpaque) ? mix(BR[Math.max(0, (lv[y][x] >= 0 ? lv[y][x] : 5))], fc, f.pectAlpha || 0.45) : fc;
  }
  // ocelli: dark eye-spot with a bright gold ring
  for (const [ox, oy, orr] of (f.ocelli || [])) { const cx = (ox - vx) * s, cy = (oy - vy) * s, rr = Math.max(2, orr * s);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (col[y][x]) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (d <= rr * 0.6) col[y][x] = hsl(f.outline[0], 40, 7); else if (d <= rr) col[y][x] = hsl(46, 95, y + 0.5 < cy ? 66 : 54); } }
  // selective outline
  const OW = W + 2, OH = H + 2, out = Array.from({ length: OH }, () => new Array(OW).fill(null));
  const C = (x, y) => (col[y] && col[y][x]) || null;
  for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) {
    const c = C(x - 1, y - 1); if (c) { out[y][x] = c; continue; }
    const above = C(x - 1, y - 2), below = C(x - 1, y), left = C(x - 2, y - 1), right = C(x, y - 1);
    if (above) out[y][x] = mix(above, OL, 0.86);
    else if (below) out[y][x] = mix(below, OL, 0.62);
    else if (left || right) out[y][x] = mix(left || right, OL, 0.76);
  }
  // eye
  const D = hsl(f.outline[0], 30, 5), WH = [255, 255, 255];
  for (let y = Math.floor(ey - er - 1); y <= Math.ceil(ey + er + 1); y++) for (let x = Math.floor(ex - er - 1); x <= Math.ceil(ex + er + 1); x++) {
    const d = Math.hypot(x + 0.5 - ex, y + 0.5 - ey); if (d > er + 0.15) continue;
    let c;
    if (er >= 2.2 && d > er - 0.9) c = mix(IR[0], OL, 0.55);
    else if (d <= er * 0.48 || er < 2.2) c = D;
    else c = IR[Math.round(clamp((y + 0.5 - ey) / er * 0.5 + 0.5) * 2)];
    if (out[y + 1] && out[y + 1][x + 1] !== undefined) out[y + 1][x + 1] = c;
  }
  const hl = (x, y, c) => { if (out[y + 1] && out[y + 1][x + 1]) out[y + 1][x + 1] = c; };
  hl(Math.floor(ex - er * 0.38), Math.floor(ey - er * 0.38), WH);
  if (er >= 3) hl(Math.floor(ex + er * 0.3), Math.floor(ey + er * 0.32), mix(IR[2], WH, 0.4));
  // separate layers for animation: 0 body, 1 tail, 2.. fins in order, last = pectoral
  const nL = P.fins.length + 3, layers = Array.from({ length: nL }, () => Array.from({ length: OH }, () => new Array(OW).fill(null)));
  for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) { const c = out[y][x]; if (!c) continue; const X = x - 1, Y = y - 1, r = R(X, Y);
    if (r === 3) { layers[nL - 1][y][x] = c; if (baseCol[Y][X] && under[Y][X]) layers[0][y][x] = baseCol[Y][X]; }
    else if (r === 2) layers[0][y][x] = c;
    else if (r === 1) layers[1 + fid[Y][X]][y][x] = c;
    else { const nb = [[X, Y - 1], [X, Y + 1], [X - 1, Y], [X + 1, Y]].filter(([a, b]) => R(a, b)), fn = nb.find(([a, b]) => R(a, b) === 1);
      if (nb.some(([a, b]) => R(a, b) >= 2) || !fn) layers[0][y][x] = c; else layers[1 + fid[fn[1]][fn[0]]][y][x] = c; } }
  return { w: OW, h: OH, px: out, layers };
}

// ---------- PNG ----------
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = b => { let c = 0xffffffff; for (const v of b) c = CRC[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(t, d) { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); }
function png(img, file) {
  const raw = Buffer.alloc((img.w * 4 + 1) * img.h);
  img.px.forEach((row, y) => row.forEach((c, x) => { const o = y * (img.w * 4 + 1) + 1 + x * 4; if (c) { raw[o] = c[0]; raw[o + 1] = c[1]; raw[o + 2] = c[2]; raw[o + 3] = 255; } }));
  const ih = Buffer.alloc(13); ih.writeUInt32BE(img.w, 0); ih.writeUInt32BE(img.h, 4); ih[8] = 8; ih[9] = 6;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}

module.exports = { FISH, render, png, hsl, ramp, mix };
if (require.main === module) {
  const out = process.argv[2] || path.join(__dirname, 'out'); fs.mkdirSync(out, { recursive: true });
  const sizes = { siakap: 140, toman: 98, merah: 58, peacock: 120, siakapmerah: 120, shark: 260 }, meta = {};
  for (const [k, w] of Object.entries(sizes)) { const img = render(FISH[k], w); png(img, path.join(out, 'fish-' + k + '.png')); meta[k] = [img.w, img.h]; console.log(k, img.w + 'x' + img.h); }
  fs.writeFileSync(path.join(out, 'preview.html'), `<!doctype html><html><body style="margin:0;padding:16px;background:#2f74a8;font:13px sans-serif;color:#fff">
${Object.entries(meta).map(([k, [w, h]]) => `<div style="margin-bottom:14px"><div>${k}</div><img src="fish-${k}.png?${Date.now()}" style="width:${w * (k === 'shark' ? 2 : 4)}px;image-rendering:pixelated"></div>`).join('')}</body></html>`);
}
