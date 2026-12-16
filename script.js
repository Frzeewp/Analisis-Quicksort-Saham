(function () {
  'use strict';

  // Gerak dikurangi: HTML sudah berisi nilai akhir, CSS menampilkan garis penuh.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function whenVisible(el, fn) {
    var observer = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.intersectionRatio >= 0.25; })) {
        observer.disconnect();
        fn();
      }
    }, { threshold: 0.25 });
    observer.observe(el);
  }

  // Grafik Close
  var line = document.querySelector('.draw');
  whenVisible(line.ownerSVGElement, function () { line.classList.add('run'); });

  // Statistik: 0 ke nilai akhir dalam 1,8 detik
  var stats = document.querySelector('.stats');
  var numbers = stats.querySelectorAll('[data-count]');

  function show(progress) {
    numbers.forEach(function (el) {
      el.textContent = el.dataset.count.split(' ').map(function (target) {
        var value = Math.round(target * progress);
        return el.hasAttribute('data-plain') ? String(value) : value.toLocaleString('id-ID');
      }).join('–');
    });
  }

  function countUp() {
    var start;
    requestAnimationFrame(function tick(time) {
      if (start === undefined) start = time;
      var progress = Math.min(1, (time - start) / 1800);
      show(progress);
      if (progress < 1) requestAnimationFrame(tick);
    });
  }

  show(0);
  whenVisible(stats, countUp);
})();

// Tabel 8 hari pertama: perubahan harian dihitung dari Close hari sebelumnya.
(function () {
  'use strict';
  var records = [
    ['1962-01-02', 7.63], ['1962-01-03', 7.69], ['1962-01-04', 7.62], ['1962-01-05', 7.47],
    ['1962-01-08', 7.33], ['1962-01-09', 7.41], ['1962-01-10', 7.43], ['1962-01-11', 7.51]
  ].map(function (r, i, all) {
    return { date: r[0], close: r[1], change: i ? (r[1] / all[i - 1][1] - 1) * 100 : null };
  });

  var notes = {
    raw: 'Urutan asli di file: kronologis menurut Date.',
    close: 'Peringkat dari harga terendah. Hari termurah: 8 Januari 1962, USD 7,33.'
  };
  var body = document.getElementById('sample-rows');
  var note = document.getElementById('sample-note');
  var buttons = document.querySelectorAll('button[data-order]');

  function decimal(v) { return v.toFixed(2).replace('.', ','); }

  function changeHtml(v) {
    if (v === null) return '—';
    var up = v > 0;
    return '<span aria-hidden="true">' + (up ? '▲' : '▼') + '</span><span class="sr-only">' +
      (up ? 'naik' : 'turun') + '</span> ' + decimal(Math.abs(v)) + '%';
  }

  function render(order) {
    var rows = order === 'close'
      ? records.slice().sort(function (a, b) { return a.close - b.close; })
      : records;
    body.textContent = '';
    rows.forEach(function (r, i) {
      var tr = body.insertRow();
      [i + 1, r.date, decimal(r.close)].forEach(function (value) {
        tr.insertCell().textContent = value;
      });
      tr.insertCell().innerHTML = changeHtml(r.change);
    });
    body.classList.toggle('by-close', order === 'close');
    note.textContent = notes[order];
    buttons.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.order === order));
    });
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () { render(b.dataset.order); });
  });
  render('raw');
})();

// 03 — Uji running time
(function () {
  'use strict';
  var N = [1, 10, 100, 500, 1000, 2000, 5000, 10000];
  // Disalin apa adanya dari website lama.
  const D = {
      riil_urut_date: { key: 'Date', desc: 'Urutan kronologis asli, diurutkan lagi menurut tanggal. Kasus terburuk.',
        itMin: [8.2e-05,0.008524,0.540374,13.835568,59.009864,252.223973,1611.101028,6639.300916], rkMin: [7e-05,0.007696,0.531507,14.126399,59.946933,251.709103,1632.448504,6685.396044],
        itMean: [0.000118,0.008722,0.553435,14.054189,61.825543,392.453288,1837.329153,7637.090063], rkMean: [0.000101,0.007746,0.551471,15.004536,61.70781,422.640954,1821.225732,7698.519746],
        cmp: [0,45,4950,124750,499500,1999000,12497500,49995000], part: [0,9,99,499,999,1999,4999,9999], dep: [0,9,99,499,999,1999,4999,9999], st: [0,1,1,1,1,1,1,1],
        lim: ["OK","OK","OK","OK","RecursionError","RecursionError","RecursionError","RecursionError"] },
      riil_urut_close: { key: 'Close', desc: 'Data riil diurutkan menurut harga penutupan. 82% baris punya Close berulang.',
        itMin: [0.00013,0.009113,0.21045,2.671337,7.451312,32.167529,16.450404,156.267807], rkMin: [0.000115,0.008389,0.202147,2.837689,7.509891,36.332572,16.336514,158.532964],
        itMean: [0.000172,0.010903,0.231248,2.923479,9.401081,37.076177,17.112001,159.162831], rkMean: [0.00015,0.00857,0.210066,2.99333,9.686225,37.452659,16.693665,164.216719],
        cmp: [0,24,1240,13588,38051,164381,132441,1170297], part: [0,6,67,334,689,1400,3780,7886], dep: [0,5,20,58,89,169,111,252], st: [0,2,8,42,67,119,87,201],
        lim: ["OK","OK","OK","OK","OK","OK","OK","OK"] },
      terurut_turun: { key: 'Date', desc: 'Tanggal dibalik, lalu diurutkan menaik. Kasus terburuk.',
        itMin: [0.000116,0.006941,0.396242,10.605885,45.578274,185.724479,1204.497425,5009.126303], rkMin: [0.00011,0.006286,0.393172,10.776776,45.977339,188.708584,1206.835766,5037.782687],
        itMean: [0.00014,0.007031,0.399602,10.81538,46.848981,190.517296,1563.900317,5789.993368], rkMean: [0.000149,0.006871,0.407501,11.023004,47.583368,197.143961,1222.950042,5861.990852],
        cmp: [0,45,4950,124750,499500,1999000,12497500,49995000], part: [0,9,99,499,999,1999,4999,9999], dep: [0,9,99,499,999,1999,4999,9999], st: [0,1,1,1,1,1,1,1],
        lim: ["OK","OK","OK","OK","RecursionError","RecursionError","RecursionError","RecursionError"] },
      acak: { key: 'Close', desc: 'Diacak dengan seed 2026, diurutkan menurut Close. Mendekati kasus rata-rata.',
        itMin: [0.000129,0.00782,0.128268,0.990576,2.5315,5.576118,18.018801,39.513601], rkMin: [0.000122,0.007391,0.129305,0.955789,2.197411,5.472719,18.342808,39.438564],
        itMean: [0.000153,0.012063,0.160344,1.076636,2.694606,5.953022,19.111988,41.35218], rkMean: [0.000148,0.008789,0.144158,1.027588,2.557429,5.977434,18.82221,41.998139],
        cmp: [0,22,664,4895,10223,26970,73517,157968], part: [0,7,66,333,690,1409,3786,7884], dep: [0,4,14,18,24,26,37,40], st: [0,2,6,9,10,15,14,16],
        lim: ["OK","OK","OK","OK","OK","OK","OK","OK"] },
      banyak_duplikat: { key: 'Close', desc: 'Close diganti 10 tingkat harga acak. Banyak kunci bernilai sama.',
        itMin: [8.3e-05,0.004689,0.106905,1.765339,6.631305,26.506202,162.703758,675.285577], rkMin: [7.2e-05,0.004515,0.106012,1.77353,6.824876,26.737847,167.839779,666.014437],
        itMean: [0.000111,0.006288,0.11878,1.842928,6.915032,27.566793,170.198379,793.443181], rkMean: [9.6e-05,0.005805,0.113442,1.847868,7.172921,27.392625,172.206879,812.674822],
        cmp: [0,28,992,14080,53457,205940,1267800,5039446], part: [0,7,90,490,990,1990,4990,9990], dep: [0,6,22,65,113,219,548,1038], st: [0,2,5,4,5,5,6,6],
        lim: ["OK","OK","OK","OK","OK","OK","OK","RecursionError"] },
    };

  var state = { algo: 'both', sc: 'riil_urut_date', stat: 'min', n: 7, tab: 'time' };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var zero = [0, 0, 0, 0, 0, 0], shown = zero, frame = 0, started = false;
  function $(id) { return document.getElementById(id); }
  function int(v) { return Math.round(v).toLocaleString('id-ID'); }
  function dec(v) { return v.toFixed(2).replace('.', ','); }
  function ms(v) { return v.toLocaleString('id-ID', { maximumFractionDigits: v < 1 ? 6 : 2 }); }

  function targets() {
    var d = D[state.sc], i = state.n, big = [3, 4, 5, 6, 7];
    var ratio = Math.pow(big.reduce(function (p, j) { return p * d.rkMin[j] / d.itMin[j]; }, 1), 1 / big.length);
    var x = big.map(function (j) { return Math.log(N[j]); });
    var y = big.map(function (j) { return Math.log(d.itMin[j]); });
    function mean(a) { return a.reduce(function (s, v) { return s + v; }, 0) / a.length; }
    var mx = mean(x), my = mean(y), top = 0, bottom = 0;
    x.forEach(function (v, j) { top += (v - mx) * (y[j] - my); bottom += (v - mx) * (v - mx); });
    return [d.cmp[i], d.part[i], d.dep[i], d.st[i], ratio, top / bottom];
  }

  // Kartu metrik
  $('metrics').innerHTML = zero.map(function () {
    return '<div class="card"><p class="m-label"></p><div class="stat" aria-hidden="true"></div><span class="sr-only"></span><p class="m-note"></p></div>';
  }).join('');
  var cards = Array.from($('metrics').children);

  function text(v, k) { return k < 4 ? int(v) : dec(v); }
  function paint(values) {
    shown = values;
    cards.forEach(function (c, k) { c.children[1].textContent = text(values[k], k); });
  }
  function tween(from, to, duration, done) {
    var start;
    frame = requestAnimationFrame(function tick(time) {
      if (start === undefined) start = time;
      var p = Math.min(1, (time - start) / duration);
      paint(from.map(function (v, k) { return v + (to[k] - v) * p; }));
      if (p < 1) frame = requestAnimationFrame(tick); else if (done) done();
    });
  }
  function animate() {
    started = true;
    cancelAnimationFrame(frame);
    var to = targets();
    if (reduce) return paint(to);
    tween(shown, zero, 400, function () { tween(zero, to, 900); });
  }

  function labels() {
    var d = D[state.sc], i = state.n, n = N[i], t = targets(), b = t[5];
    var label = ['Perbandingan · n = ' + int(n), 'Pemanggilan partition', 'Kedalaman rekursi (limit 1.000: ' + d.lim[i] + ')', 'Stack eksplisit', 'Rasio R̄ (rek / iter)', 'Eksponen waktu b'];
    var note = [
      n < 2 ? 'tidak ada partisi' : '≈ ' + (d.cmp[i] / (n * Math.log2(n))).toFixed(1).replace('.', ',') + '× n log₂ n',
      'kedua versi sama', '', 'entri (lo, hi) maksimum', 'rata-rata geometris, n ≥ 500, min_ms',
      (b > 1.8 ? 'mendekati Θ(n²)' : b > 1.05 ? 'mendekati O(n log n)' : 'mendekati linear') + ' (n ≥ 500)'
    ];
    cards.forEach(function (c, k) {
      c.children[0].textContent = label[k];
      c.children[2].textContent = text(t[k], k);
      c.children[3].textContent = note[k];
    });
    $('sc-desc').textContent = 'Kunci urut: ' + d.key + '. ' + d.desc;
  }

  // Animasi garis kiri ke kanan, sama seperti grafik Close (jeda 0,3 dtk, durasi 2,6 dtk)
  var drawn = reduce ? 1 : 0, frame, plotSeen = false;
  function revealWidth() {
    var rect = $('reveal-rect');
    if (rect) rect.setAttribute('width', drawn * $('plot').viewBox.baseVal.width);
  }
  function drawLines() {
    if (reduce || !plotSeen) return;
    cancelAnimationFrame(frame);
    var start = performance.now() + 300;
    drawn = 0;
    revealWidth();
    frame = requestAnimationFrame(function step(now) {
      drawn = Math.min(1, Math.max(0, (now - start) / 2600));
      revealWidth();
      if (drawn < 1) frame = requestAnimationFrame(step);
    });
  }

  // Grafik log-log, digambar 1:1 supaya label tetap 12px di layar kecil
  function chart() {
    var d = D[state.sc], svg = $('plot'), min = state.stat === 'min';
    var W = Math.round(svg.getBoundingClientRect().width) || 1060, H = Math.max(240, Math.round(W * 340 / 1060));
    var L = 48, R = 24, T = 12, B = 28;
    var rek = '#b4432f', iter = '#357b90', gray = '#8a8376';
    var series, legend, note, what;
    if (state.tab === 'time') {
      series = [['iter', min ? d.itMin : d.itMean, iter], ['rek', min ? d.rkMin : d.rkMean, rek, '8 7']];
      legend = 'Teal: iteratif · Merah putus-putus: rekursif · skala log–log (ms)';
      what = 'waktu (ms, ' + (min ? 'min_ms' : 'rata-rata') + ')';
      note = 'Kedua garis hampir berimpit karena partisinya sama persis. Yang berbeda hanya cara menyimpan rentang tertunda. Waktu: ' + (min ? 'min_ms' : 'rata-rata') + '.';
    } else if (state.tab === 'cmp') {
      series = [['', d.cmp, '#1c1a17'], ['', N.map(function (n) { return n * n / 2; }), gray, '2 4'], ['', N.map(function (n) { return n * Math.log2(n); }), gray, '7 5']];
      legend = 'Hitam: perbandingan (kedua versi sama) · Abu-abu titik: n²/2 · Abu-abu putus: n log₂ n · skala log–log';
      what = 'jumlah perbandingan';
      note = 'Kemiringan 2 pada skala log–log berarti Θ(n²). Kemiringan mendekati 1 berarti O(n log n).';
    } else {
      series = [['iter', d.st, iter], ['rek', d.dep, rek, '8 7']];
      legend = 'Teal: stack eksplisit · Merah putus-putus: kedalaman rekursi · skala log–log';
      what = 'level / entri stack';
      note = 'Kedalaman rekursi selalu lebih besar atau sama dengan ukuran stack eksplisit.';
    }
    series = series.filter(function (s) { return !s[0] || state.algo === 'both' || state.algo === s[0]; });

    var lo = -4, hi = 4;
    if (state.tab !== 'time') {
      var logs = [];
      series.forEach(function (s) { s[1].forEach(function (v) { if (v > 0) logs.push(Math.log10(v)); }); });
      lo = Math.floor(Math.min.apply(null, logs));
      hi = Math.max(lo + 1, Math.ceil(Math.max.apply(null, logs)));
    }
    function X(n) { return L + Math.log10(n) / 4 * (W - L - R); }
    function Y(v) { return H - B - (Math.log10(v) - lo) / (hi - lo) * (H - T - B); }
    var out = '';
    for (var e = lo; e <= hi; e++) {
      var y = Y(Math.pow(10, e));
      var sup = String(e).split('').map(function (c) { return c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]; }).join('');
      out += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="#cfc6b4"/><text x="' + (L - 8) + '" y="' + (y + 4) + '" text-anchor="end">10' + sup + '</text>';
    }
    [1, 10, 100, 1000, 10000].forEach(function (n) {
      out += '<text x="' + X(n) + '" y="' + (H - 6) + '" text-anchor="middle">' + int(n) + '</text>';
    });
    out += '<clipPath id="reveal"><rect id="reveal-rect" x="0" y="0" width="' + drawn * W + '" height="' + H + '"/></clipPath><g clip-path="url(#reveal)">';
    series.forEach(function (s) {
      var points = s[1].map(function (v, i) { return v > 0 ? X(N[i]) + ',' + Y(v) : ''; }).join(' ');
      out += '<polyline fill="none" stroke="' + s[2] + '" stroke-width="3" stroke-dasharray="' + (s[3] || 'none') + '" points="' + points + '"/>';
    });
    out += '</g>';
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('aria-label', 'Grafik log-log ' + what + ' terhadap n, skenario ' + state.sc);
    svg.innerHTML = out;
    $('legend').textContent = legend;
    $('chart-note').textContent = note;
  }

  function table() {
    var d = D[state.sc], min = state.stat === 'min';
    $('rows').innerHTML = N.map(function (n, i) {
      var ratio = d.rkMin[i] / d.itMin[i];
      var cells = [
        ms(min ? d.rkMin[i] : d.rkMean[i]), ms(min ? d.itMin[i] : d.itMean[i]),
        Math.abs(ratio - 1) >= 0.1 ? '<b>' + dec(ratio) + '</b>' : dec(ratio),
        int(d.cmp[i]), int(d.part[i]), int(d.dep[i]), int(d.st[i]), d.lim[i]
      ];
      return '<tr><th scope="row">' + int(n) + '</th><td>' + cells.join('</td><td>') + '</td></tr>';
    }).join('');
  }

  var controls = {
    algo: [['both', 'Keduanya'], ['rek', 'Rekursif'], ['iter', 'Iteratif']],
    sc: Object.keys(D).map(function (k) { return [k, k]; }),
    stat: [['min', 'Minimum'], ['mean', 'Rata-rata']],
    n: N.map(function (v, i) { return [i, int(v)]; }),
    tab: [['time', 'Waktu'], ['cmp', 'Perbandingan'], ['stack', 'Kedalaman vs stack']]
  };
  Object.keys(controls).forEach(function (name) {
    var group = $('c-' + name);
    controls[name].forEach(function (option) {
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = option[1];
      button.setAttribute('aria-pressed', String(state[name] === option[0]));
      button.addEventListener('click', function () {
        if (state[name] === option[0]) return;
        state[name] = option[0];
        Array.from(group.children).forEach(function (b) { b.setAttribute('aria-pressed', String(b === button)); });
        labels(); chart(); table();
        if (name !== 'n') drawLines();
        if (name === 'sc' || name === 'n') animate();
      });
      group.appendChild(button);
    });
  });

  $('csv').addEventListener('click', function () {
    var d = D[state.sc], keys = ['rkMin', 'itMin', 'rkMean', 'itMean', 'cmp', 'part', 'dep', 'st', 'lim'];
    var lines = ['skenario,n,rk_min_ms,it_min_ms,rk_mean_ms,it_mean_ms,perbandingan,partition,kedalaman,stack,limit_1000']
      .concat(N.map(function (n, i) { return [state.sc, n].concat(keys.map(function (k) { return d[k][i]; })).join(','); }));
    var link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
    link.download = 'quicksort_' + state.sc + '.csv';
    link.click();
    setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
  });

  labels(); chart(); table();
  window.addEventListener('resize', chart);
  if (!reduce) {
    var plotObserver = new IntersectionObserver(function (entries) {
      if (!entries.some(function (e) { return e.intersectionRatio >= 0.25; })) return;
      plotObserver.disconnect();
      plotSeen = true;
      drawLines();
    }, { threshold: 0.25 });
    plotObserver.observe($('plot'));
  }

  if (reduce) { paint(targets()); return; }
  paint(zero);
  var observer = new IntersectionObserver(function (entries) {
    if (!entries.some(function (e) { return e.intersectionRatio >= 0.25; })) return;
    observer.disconnect();
    if (!started) { started = true; tween(zero, targets(), 1400); }
  }, { threshold: 0.25 });
  observer.observe($('metrics'));
})();

// 04 — Penelusuran: Lomuto, pivot elemen terakhir, sisi kiri lebih dulu
(function () {
  'use strict';
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var date = false, iterative = false, steps, k = 0, busy = false, timer = 0;
  function $(id) { return document.getElementById(id); }
  var bars = $('bars'), play = $('t-play');
  for (var n = 0; n < 8; n++) bars.appendChild(document.createElement('div'));

  function show(v) { return date ? v + ' Jan' : v.toFixed(2).replace('.', ','); }

  function build() {
    var a = date ? [2, 3, 4, 5, 8, 9, 10, 11] : [7.63, 7.69, 7.62, 7.47, 7.33, 7.41, 7.43, 7.51];
    var list = [], calls = [], todo = [[0, a.length - 1]], count = { part: 0, cmp: 0, swap: 0 };

    function add(pivot, text) {
      var stack = (iterative ? todo : calls).map(function (r) { return '(' + r.join(', ') + ')'; });
      list.push({ a: a.slice(), pivot: pivot, stack: stack, text: text });
    }
    function swap(i, j) { var x = a[i]; a[i] = a[j]; a[j] = x; count.swap++; }

    function partition(lo, hi) {
      var x = a[hi], i = lo;
      count.part++;
      add(hi, 'Rentang ' + lo + '–' + hi + ', pivot ' + show(x) + '.');
      for (var j = lo; j < hi; j++) {
        count.cmp++;
        if (a[j] > x) continue;
        if (i !== j) {
          var text = 'Tukar ' + show(a[i]) + ' dengan ' + show(a[j]) + '.';
          swap(i, j);
          add(hi, text);
        }
        i++;
      }
      var end = 'Pivot ' + show(x) + ' sudah di posisi akhirnya.';
      if (i !== hi) { end = 'Tukar ' + show(a[i]) + ' dengan pivot ' + show(x) + '. ' + end; swap(i, hi); }
      return { p: i, text: end };
    }

    add(-1, date ? 'Data sudah urut menurut tanggal, jadi tidak akan ada pertukaran. Tekan Putar atau Maju.'
                 : 'Belum diurutkan. Tekan Putar atau Maju.');
    if (iterative) {
      while (todo.length) {
        var range = todo.pop(), lo = range[0], hi = range[1], out = partition(lo, hi);
        if (out.p + 1 < hi) todo.push([out.p + 1, hi]);
        if (lo < out.p - 1) todo.push([lo, out.p - 1]);
        add(out.p, out.text); // isi stack sesudah push
      }
    } else {
      (function sort(lo, hi) {
        calls.push([lo, hi]);
        var out = partition(lo, hi);
        add(out.p, out.text);
        if (lo < out.p - 1) sort(lo, out.p - 1);
        if (out.p + 1 < hi) sort(out.p + 1, hi);
        calls.pop();
      })(0, a.length - 1);
    }
    add(-1, date ? 'Selesai. Tidak ada satu pun pertukaran karena data sudah urut.' : 'Selesai, data sudah urut naik.');

    var max = Math.max.apply(null, list.map(function (s) { return s.stack.length; }));
    var totals = count.part + ' pemanggilan partition, ' + count.cmp + ' perbandingan, ' + count.swap + ' pertukaran; ' +
      (iterative ? 'stack eksplisit maksimum ' : 'kedalaman rekursi maksimum ') + max + '.';
    $('t-about').textContent = date
      ? 'Trace B: 8 record pertama, kunci Date. Data sudah urut menurut tanggal sehingga tidak ada pertukaran: tiap pivot sudah di tempatnya dan rentang hanya berkurang satu elemen (kasus terburuk). ' + totals
      : 'Trace A: 8 record pertama, kunci Close. ' + totals;
    return list;
  }

  function paint() {
    var s = steps[k];
    s.a.forEach(function (v, i) {
      var bar = bars.children[i];
      bar.textContent = show(v);
      bar.style.height = (date ? v * 20 : 60 + (v - 7.3) * 450) + 'px';
      bar.classList.toggle('pivot', i === s.pivot);
    });
    bars.setAttribute('aria-label', 'Urutan saat ini: ' + s.a.map(show).join('; ') +
      (s.pivot < 0 ? '' : '. Pivot ' + show(s.a[s.pivot])));
    $('t-msg').textContent = s.text;
    $('t-stack').textContent = s.stack.join('  ') || 'kosong';
  }

  // Dua batang yang bertukar turun sampai tersembunyi, nilainya ditukar, lalu naik.
  function go(target) {
    if (busy || target < 0 || target >= steps.length) return;
    var from = steps[k].a, to = steps[target].a;
    var moving = Array.from(bars.children).filter(function (bar, i) { return from[i] !== to[i]; });
    if (!moving.length || still.matches) { k = target; paint(); return; }
    busy = true;
    moving.forEach(function (bar) { bar.classList.add('down'); });
    setTimeout(function () {
      k = target;
      paint();
      setTimeout(function () {
        moving.forEach(function (bar) { bar.classList.remove('down'); });
        setTimeout(function () { busy = false; }, 450);
      }, 60);
    }, 470);
  }

  function stop() { clearInterval(timer); timer = 0; play.textContent = 'Putar'; }

  function reset() {
    stop();
    $('t-stack-label').textContent = iterative ? 'Stack eksplisit (puncak di kanan)' : 'Call stack (pemanggilan terdalam di kanan)';
    steps = build();
    k = 0;
    paint();
  }

  play.addEventListener('click', function () {
    if (timer) return stop(); // Jeda tetap berlaku saat transisi
    if (busy) return;
    if (k === steps.length - 1) { k = 0; paint(); }
    play.textContent = 'Jeda';
    timer = setInterval(function () {
      if (k + 1 >= steps.length - 1) { go(k + 1); stop(); } else go(k + 1);
    }, 1400);
  });
  $('t-prev').addEventListener('click', function () { if (!busy) { stop(); go(k - 1); } });
  $('t-next').addEventListener('click', function () { if (!busy) { stop(); go(k + 1); } });

  ['t-trace', 't-mode'].forEach(function (id) {
    var buttons = Array.from($(id).children);
    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        if (busy) return;
        if (id === 't-trace') date = button.dataset.value === 'date';
        else iterative = button.dataset.value === 'iter';
        buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b === button)); });
        reset();
      });
    });
  });
  reset();
})();
