(function(){
  // 1 января 2027, 00:00 по Москве (UTC+3) = 31 декабря 2026, 21:00 UTC
  var TARGET = Date.UTC(2026, 11, 31, 21, 0, 0);

  // ---------- Гирлянда ----------
  var g = document.getElementById('garland');
  var cols = ['#ff5d73','#ffd88a','#6ec6ff','#7dffb0','#d59bff'];
  var n = Math.max(10, Math.floor(innerWidth / 38));
  for (var i = 0; i < n; i++) {
    var b = document.createElement('i');
    var c = cols[i % cols.length];
    b.style.background = c; b.style.color = c;
    b.style.animationDelay = (i % 5) * 0.45 + 's';
    b.style.marginTop = (Math.sin(i / (n - 1) * Math.PI * 4) * 8 + 10) + 'px';
    g.appendChild(b);
  }

  // ---------- Таймер ----------
  function plural(n, a, b, c){
    var m = n % 100, k = n % 10;
    if (m > 10 && m < 20) return c;
    if (k === 1) return a;
    if (k > 1 && k < 5) return b;
    return c;
  }
  var el = {};
  ['d','h','m','s','dl','hl','ml','sl','msk','title'].forEach(function(k){ el[k] = document.getElementById(k); });
  var lastS = -1, done = false, offset = 0, finTO = null, doneIv = null, lastDay = 0;
  function nowMs(){ return Date.now() + offset; }
  function mskKey(){ var d = new Date(nowMs() + 10800000); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); }
  lastDay = mskKey();
  // ---------- Финал: 90-секундная сцена под final.mp3 ----------
  // Трек: 0:00-1:00 отсчёт, 1:00-1:15 Happy New Year, 1:15-1:30 поздравление Москвы.
  var finOn = false, finEl = document.getElementById('final'), finNum = document.getElementById('finNum'),
      finMsg = document.getElementById('finMsg'), finLbl = document.getElementById('finLbl'),
      finRing = document.getElementById('finRing'), finArc = document.getElementById('finArc'),
      fa = document.getElementById('finalAudio'), finPh = 0, finFx = null, finFxN = 0, finBg = false, finStarting = false, ready = false, post = 0 /* 0: до final.mp3, 1: играет final.mp3, 2: music2 и music3 */, FIN_C = 552.92;
  function finAudio(e){
    if (!finOn || !musOn || post === 2) return;
    if (!fa.paused) return; // не перематываем: трек должен доиграть целиком
    if (finStarting) return;
    function go(){
      finStarting = false;
      if (!finOn || !musOn) return;
      var pos = Math.max(0, Math.min(89, (60000 - (TARGET - nowMs())) / 1000));
      try { fa.currentTime = pos < 3 ? 0 : pos; var p = fa.play(); if (p && p.catch) p.catch(function(){}); } catch(x){}
    }
    if (!mus.paused) { finStarting = true; finBg = true; musFade(0, 700, function(){ mus.pause(); go(); }); }
    else go();
  }
  function finMessage(t, el){
    finMsg.classList.remove('show'); finMsg.textContent = t;
    finMsg.style.animationDelay = '-' + Math.max(0, el).toFixed(2) + 's';
    void finMsg.offsetWidth; finMsg.classList.add('show');
  }
  function finBoom(){
    if (!W) return;
    launch(W * (.1 + Math.random() * .8), H * (.1 + Math.random() * .4));
    launch(W * (.1 + Math.random() * .8), H * (.1 + Math.random() * .4));
    if (++finFxN % 6 === 0) confetti();
  }
  function finPhase(n, e){
    finPh = n;
    finRing.classList.add('gone'); finLbl.classList.add('gone'); finEl.classList.add('fx');
    if (!finFx) { confetti(); salvo(n === 2 ? 12 : 6); finFx = setInterval(finBoom, 320); }
    if (n === 2) finMessage('Happy New Year 2027!', e - 60);
    else finMessage('Москва, с Новым годом! Счастья!', e - 75);
  }
  function finClear(soft){
    clearInterval(finFx); finFx = null; finFxN = 0; finPh = 0; finOn = false; finStarting = false;
    finEl.classList.remove('on', 'fx'); document.body.classList.remove('finale');
    finNum.textContent = ''; finArc.style.strokeDashoffset = '0';
    function wipe(){
      if (finOn) return;
      finMsg.classList.remove('show'); finMsg.style.animationDelay = ''; finMsg.textContent = '';
      finRing.classList.remove('gone'); finLbl.classList.remove('gone');
    }
    if (soft) setTimeout(wipe, 900); else wipe();
  }
  function finEnd(soft){
    finClear(soft);
    // сцена закончилась сама: final.mp3 не обрываем, дальше всё решает событие ended
    if (soft && post) { finBg = false; return; }
    // сброс из админ-панели: возвращаем обычную фоновую музыку
    if (post === 2) { mus.pause(); mus.loop = true; mus.src = 'music.mp3'; finBg = true; }
    post = 0;
    try { fa.pause(); fa.currentTime = 0; } catch(x){}
    var resume = finBg; finBg = false;
    if (resume && musOn) musPlay();
  }
  function finAbort(){ finEnd(false); }
  function finaleStep(diff){
    if (!ready) return;
    var e = (60000 - diff) / 1000;
    if (e < 0) { if (finOn) finAbort(); return; }
    if (e >= 90) { if (finOn) finEnd(true); return; }
    if (!finOn) {
      finOn = true; finPh = 0;
      finMsg.classList.remove('show'); finRing.classList.remove('gone'); finLbl.classList.remove('gone');
      document.body.classList.add('finale'); finEl.classList.add('on'); finEl.classList.remove('fx');
    }
    if (e >= 75) { if (finPh < 3) finPhase(3, e); }
    else if (e >= 60) { if (finPh < 2) finPhase(2, e); }
    else {
      var rem = '' + Math.ceil(60 - e);
      if (finNum.textContent !== rem) {
        finNum.textContent = rem;
        finNum.classList.remove('pulse'); void finNum.offsetWidth; finNum.classList.add('pulse');
      }
      finArc.style.strokeDashoffset = (FIN_C * e / 60).toFixed(1);
    }
    finAudio(e);
  }
  function pad(x){ return x < 10 ? '0' + x : '' + x; }

  // ---------- Прогресс 2026 года (с 1 января 2026 по 1 января 2027, МСК) ----------
  var Y_START = Date.UTC(2025, 11, 31, 21, 0, 0); // 1 января 2026, 00:00 МСК
  var yBar = document.getElementById('yBar'), yTxt = document.getElementById('yTxt'), yLast = '';
  function updYear(){
    var p = (nowMs() - Y_START) / (TARGET - Y_START) * 100;
    p = Math.max(0, Math.min(100, p));
    var s = p.toFixed(1);
    yBar.style.width = p.toFixed(3) + '%';
    if (s !== yLast) { yLast = s; yTxt.textContent = '2026 год пройден на ' + s + '%'; }
  }

  function tick(){
    var diff = TARGET - nowMs();
    finaleStep(diff);
    updYear();
    try {
      el.msk.textContent = 'Сейчас в Москве: ' + new Date(nowMs()).toLocaleTimeString('ru-RU', {timeZone:'Europe/Moscow'});
    } catch(e){ el.msk.textContent = ''; }
    if (diff <= 0) {
      if (!done) {
        done = true;
        el.title.innerHTML = 'С Новым <b>2027 годом!</b>';
        document.getElementById('timer').style.display = 'none';
        doneIv = setInterval(function(){ burst(Math.random()*innerWidth, Math.random()*innerHeight*.6, 40); }, 700);
      }
      return;
    }
    var dk = mskKey();
    if (dk !== lastDay) { lastDay = dk; if (diff > 60000) dayChange(Math.floor(Math.floor(diff / 1000) / 86400)); }
    var t = Math.floor(diff / 1000);
    var d = Math.floor(t / 86400), h = Math.floor(t % 86400 / 3600), m = Math.floor(t % 3600 / 60), s = t % 60;
    el.d.textContent = d; el.h.textContent = pad(h); el.m.textContent = pad(m); el.s.textContent = pad(s);
    el.dl.textContent = plural(d, 'день', 'дня', 'дней');
    el.hl.textContent = plural(h, 'час', 'часа', 'часов');
    el.ml.textContent = plural(m, 'минута', 'минуты', 'минут');
    el.sl.textContent = plural(s, 'секунда', 'секунды', 'секунд');
    if (s !== lastS) { lastS = s; el.s.classList.add('tick'); setTimeout(function(){ el.s.classList.remove('tick'); }, 180); }
  }
  tick(); setInterval(tick, 250);

  // ---------- Время в городах России и СНГ ----------
  // Смещения от UTC (в России нет перехода на летнее время)
  var cities = [['Калининград',2],['Киев',2],['Москва',3],['Минск',3],['Самара',4],['Баку',4],['Ереван',4],['Екатеринбург',5],['Астана',5],['Ташкент',5],['Омск',6],['Бишкек',6],['Новосибирск',7],['Иркутск',8],['Якутск',9],['Владивосток',10],['Магадан',11],['Петропавловск-Камчатский',12]];
  var ci = 0, cityEl = document.getElementById('city');
  function p2(x){ return x < 10 ? '0' + x : '' + x; }
  function renderCity(){
    var c = cities[ci], now = nowMs(), l = new Date(now + c[1] * 3600000);
    var left = Date.UTC(2027, 0, 1) - c[1] * 3600000 - now, txt;
    if (left <= 0) { cityEl.innerHTML = '<b>' + c[0] + '</b> С новым годом! 🎉'; return; }
    {
      var t = Math.floor(left / 1000), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60);
      txt = 'до Нового года ' + (h >= 24 ? Math.floor(h / 24) + ' д ' : '') + (h % 24) + ' ч ' + m + ' мин';
    }
    cityEl.innerHTML = '<b>' + c[0] + '</b> · ' + p2(l.getUTCHours()) + ':' + p2(l.getUTCMinutes()) + ':' + p2(l.getUTCSeconds()) + ' · ' + txt;
  }
  renderCity(); setInterval(renderCity, 1000);

  // Поздравление города: интерфейс затухает, по центру крупная надпись, через 5 секунд всё возвращается
  var announced = {}, cityMsg = document.getElementById('cityMsg'), cityQ = [], cityBusy = false, cityTO = null;
  function showBanner(name){
    cityQ.push(name);
    setTimeout(cityRun, 0);
  }
  function cityRun(){
    if (cityBusy || !cityQ.length) return;
    if (finOn || dayEl.classList.contains('on')) { setTimeout(cityRun, 1000); return; }
    cityBusy = true;
    var name = cityQ.shift();
    cityMsg.textContent = '🎉 ' + name.toUpperCase() + ' С НОВЫМ ГОДОМ! 🎉';
    document.body.classList.add('citychange'); cityMsg.classList.add('on');
    confetti(); salvo(5);
    cityTO = setTimeout(function(){
      cityMsg.classList.remove('on');
      if (cityQ.length) cityTO = setTimeout(function(){ cityBusy = false; cityRun(); }, 800);
      else { document.body.classList.remove('citychange'); cityBusy = false; }
    }, 5000);
  }
  function checkNY(){
    var now = nowMs();
    cities.forEach(function(c){
      var tt = Date.UTC(2027, 0, 1) - c[1] * 3600000;
      if (now >= tt && !(c[0] in announced)) {
        announced[c[0]] = 1;
        if (now - tt < 30000 && c[0] !== 'Москва') showBanner(c[0]);
      }
    });
  }
  checkNY(); setInterval(checkNY, 500);
  setInterval(function(){
    cityEl.style.opacity = 0;
    setTimeout(function(){ ci = (ci + 1) % cities.length; renderCity(); cityEl.style.opacity = 1; }, 300);
  }, 5500);

  // ---------- Фейерверк (лёгкий, без снега) ----------
  var cv = document.getElementById('c'), ctx = cv.getContext('2d');
  var W, H, dpr = Math.min(devicePixelRatio || 1, 1.5);
  function resize(){
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize(); addEventListener('resize', resize);

  var parts = [], rockets = [], soundOn = false, ac = null, running = false;
  function pop(){
    if (!soundOn || finOn) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var o = ac.createOscillator(), gn = ac.createGain();
      o.type = 'triangle'; o.frequency.value = 160 + Math.random() * 320;
      gn.gain.setValueAtTime(.12, ac.currentTime);
      gn.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .25);
      o.connect(gn); gn.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + .25);
    } catch(e){}
  }
  function start(){ if (!running) { running = true; requestAnimationFrame(frame); } }

  function burst(x, y, n){
    n = n || 40;
    var vip = skin === 'vip' || skin === 'royal';
    var hue = vip ? 38 + Math.random() * 14 : Math.random() * 360, hue2 = vip ? 46 + Math.random() * 10 : (hue + 60 + Math.random() * 120) % 360;
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.283, sp = Math.random() * 5 + 1;
      parts.push({ x:x, y:y, vx:Math.cos(a) * sp, vy:Math.sin(a) * sp, g:.07, life:0,
        max:45 + Math.random() * 35, s:2 + Math.random() * 2,
        col:'hsl(' + (i % 2 ? hue : hue2) + ',100%,68%)' });
    }
    if (parts.length > 600) parts.splice(0, parts.length - 600);
    pop(); start();
  }
  function launch(tx, ty, again){
    rockets.push({ x:tx + (Math.random() - .5) * 120, y:H, tx:tx, ty:ty, t:0 });
    start();
    if (skin === 'vip' && !again) setTimeout(function(){ launch(tx + (Math.random() - .5) * 180, ty + (Math.random() - .5) * 90, 1); }, 130);
  }
  function confetti(){
    var cols = ['#ff5d73','#ffd88a','#6ec6ff','#7dffb0','#d59bff','#ffffff'];
    for (var i = 0; i < 90; i++) {
      parts.push({ x:Math.random() * W, y:-10 - Math.random() * 80, vx:(Math.random() - .5) * 1.5,
        vy:Math.random() * 2 + 1.5, g:.02, life:0, max:140 + Math.random() * 60,
        s:5 + Math.random() * 4, col:cols[(Math.random() * cols.length) | 0], sq:1 });
    }
    if (parts.length > 600) parts.splice(0, parts.length - 600);
    start();
  }

  function frame(){
    ctx.clearRect(0, 0, W, H);
    for (var r = rockets.length - 1; r >= 0; r--) {
      var k = rockets[r];
      k.t += 1 / 28;
      var e = 1 - Math.pow(1 - Math.min(k.t, 1), 2);
      var px = k.x + (k.tx - k.x) * e, py = H + (k.ty - H) * e;
      parts.push({ x:px, y:py, vx:0, vy:.4, g:0, life:0, max:14, s:2, col:'#ffe3a1' });
      if (k.t >= 1) { rockets.splice(r, 1); burst(k.tx, k.ty, 46); }
    }
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life++; p.vx *= .985; p.vy += p.g; p.x += p.vx; p.y += p.vy;
      if (p.life > p.max) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = 1 - p.life / p.max;
      ctx.fillStyle = p.col;
      if (p.sq) ctx.fillRect(p.x, p.y, p.s, p.s * .6);
      else ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
    }
    ctx.globalAlpha = 1;
    if (parts.length || rockets.length) requestAnimationFrame(frame); else running = false;
  }

  function salvo(n){
    for (var i = 0; i < n; i++) setTimeout(function(){
      launch(W * (.15 + Math.random() * .7), H * (.12 + Math.random() * .35));
    }, i * 280);
  }

  // Клик и тап: ракета летит в точку нажатия
  document.addEventListener('pointerdown', function(e){
    if (e.target.closest('input,button,a,.garland i,.modal,.dev,.rick,.mail')) return;
    launch(e.clientX, e.clientY);
    onTap(e);
  });
  // След за курсором
  var lastT = 0;
  document.addEventListener('pointermove', function(e){
    if (e.pointerType !== 'mouse') return;
    var now = performance.now();
    if (now - lastT < 50) return;
    lastT = now;
    parts.push({ x:e.clientX, y:e.clientY, vx:(Math.random() - .5), vy:Math.random(), g:.03, life:0, max:25, s:3, col:'#ffe3a1' });
    start();
  });

  // Кнопки
  document.getElementById('bFire').addEventListener('click', function(){ salvo(6); });
  document.getElementById('bConf').addEventListener('click', confetti);
  var bSnd = document.getElementById('bSnd');
  bSnd.addEventListener('click', function(){
    soundOn = !soundOn; bSnd.setAttribute('aria-pressed', soundOn); pop();
  });

  // Гирлянда: кнопка переключает режимы, лампочки нажимаются
  var bulbs = g.querySelectorAll('i'), mode = 0;
  var modes = [null, '#ffd88a', '#6ec6ff', '#ff5d73'];
  function applyMode(){
    for (var i = 0; i < bulbs.length; i++) {
      var c = modes[mode] || cols[i % cols.length];
      bulbs[i].style.background = c; bulbs[i].style.color = c;
      bulbs[i].style.animationDuration = (mode === 3 ? .8 : 2.4) + 's';
    }
  }
  document.getElementById('bLight').addEventListener('click', function(){ mode = (mode + 1) % modes.length; applyMode(); });
  g.addEventListener('click', function(e){
    var b = e.target.closest('i'); if (!b) return;
    var c = cols[(Math.random() * cols.length) | 0];
    b.style.background = c; b.style.color = c;
    var r = b.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 24);
  });

  // Желания
  var inp = document.getElementById('wish');
  inp.addEventListener('input', function(){
    var r = inp.getBoundingClientRect();
    parts.push({ x:r.left + Math.min(r.width - 20, 20 + inp.value.length * 9), y:r.top + r.height / 2,
      vx:(Math.random() - .5) * 2, vy:-Math.random() * 2, g:.05, life:0, max:30, s:3, col:'#ffd88a' });
    start();
  });
  document.getElementById('f').addEventListener('submit', function(e){
    e.preventDefault();
    var text = inp.value.trim();
    if (!text) { inp.focus(); return; }
    if (isBad(text)) { checkWish(); return; }
    var hung = addWish(text);
    if (!hung) showToast('Ёлка полна: сними шарик, чтобы повесить новый');
    var w = document.createElement('div');
    w.className = 'wish';
    w.textContent = '✦ ' + text + ' ✦';
    w.style.left = (8 + Math.random() * 40) + 'vw';
    w.style.bottom = (22 + Math.random() * 12) + 'vh';
    document.body.appendChild(w);
    var r0 = inp.getBoundingClientRect();
    launch(r0.left + r0.width / 2, r0.top - 60);
    setTimeout(function(){
      var r = w.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 60);
    }, 4800);
    setTimeout(function(){ w.remove(); }, 6100);
    inp.value = '';
    unlock('dream');
  });

  setTimeout(function(){ salvo(3); }, 500);

  // ---------- Фильтр мата в пожеланиях ----------
  var LAT = /(?:^|[^a-z])(?:huy|hui|xuy|xui|pizd|blyat|blyad|ebat|ebal|eban|suka|zalup|pidor|pidar|mudak)/;
  var P = '^(?:на|по|вы|за|у|с|до|от|раз|рас|под|при|пере|про|об|о|вз|в|не|)';
  var BAD = [
    P + 'ху[йеияю]', 'пизд',
    P + 'еб(?:ат|ан|ал|аш|ну|ут|ет|уч|ук|ош|ыр|ыв|л|ис|ок$)', '^ебу$',
    '^бля(?:д|т|$)', '^сук(?:а|и|е|у|ой|ам|ами)$', '^сучк(?:а|и|е|у|ой)$',
    '^муд(?:ак|ач|ил|оеб|ло)', '^пид(?:о|а|е)р', '^пидр', '^педик', '^педераст',
    '^залуп', '^гандон', '^шлюх', '^дроч', '^долбоеб'
  ].map(function(x){ return new RegExp(x); });
  var LMAP = {a:'а', e:'е', o:'о', p:'р', c:'с', x:'х', y:'у', k:'к', m:'м', t:'т', h:'н', '0':'о', '3':'е', '@':'а'};
  function isBad(text){
    var low = text.toLowerCase();
    if (LAT.test(low)) return true;
    var s = low.replace(/ё/g, 'е').replace(/[a-z0@3]/g, function(ch){ return LMAP[ch] || ch; })
               .replace(/[ъь]/g, '').replace(/(.)\1+/g, '$1');
    var toks = s.split(/[^а-я]+/).filter(Boolean), all = toks.slice(), run = [];
    function flush(){ if (run.length > 1) all.push(run.join('')); run = []; }
    toks.forEach(function(t){ if (t.length <= 2) run.push(t); else flush(); });
    flush();
    return all.some(function(t){ return BAD.some(function(re){ return re.test(t); }); });
  }
  var warn = document.getElementById('warn'), sub = document.querySelector('#f button');
  function checkWish(){
    var b = isBad(inp.value);
    warn.textContent = b ? 'Давай без мата — загадай что-нибудь доброе 🎄' : '';
    warn.style.display = b ? 'block' : 'none';
    sub.disabled = b;
    if (b) { inp.style.animation = 'none'; void inp.offsetWidth; inp.style.animation = 'shake .3s'; }
    return b;
  }
  inp.addEventListener('input', checkWish);

  // ---------- «Чего нового?» (новые пункты добавлять в начало списка) ----------
  var changelog = [
    ['Версия 1.4: Адвент-календарь', 'Кнопка «🎁 Адвент-календарь» открывает 20 окошек с 12 по 31 декабря: фильмы, треки и уютные идеи. Будущие дни закрыты, открытые запоминаются.'],
    ['Версия 1.4: Промокоды и секретная тема', 'В окне «🎨 Темы» можно ввести промокод и открыть эксклюзивную тему «👑 Королевский 2027». Подарок с кодом ждёт в окошке 31 декабря.'],
    ['Фильтр мата и этот раздел', 'Нецензурные слова в пожеланиях не пропускаются, а список новинок пополняется с каждым обновлением.'],
    ['Финал в Москве', 'За минуту до полуночи всё исчезает, идёт отсчёт с 60 секунд, затем залп из 10 салютов и надпись «Москва, С НОВЫМ ГОДОМ!».'],
    ['Надпись про город', 'Когда Новый год наступает в городе, сверху появляется «ГОРОД С НОВЫМ ГОДОМ!». Города в строке сменяются медленнее.'],
    ['Время в городах России', 'Строка с местным временем и отсчётом до Нового года от Калининграда до Камчатки.'],
    ['Салюты и кнопки', 'Ракеты по тапу, кнопки «Салют», «Конфетти», «Гирлянда», «Звук» и нажимаемые лампочки. Снег убран, чтобы не лагало.'],
    ['Первая версия', 'Отсчёт до 1 января 2027 по Москве, ёлки, гирлянда и пожелания с фейерверком.']
  ];
  var clog = document.getElementById('clog'), modal = document.getElementById('modal');
  changelog.forEach(function(it, i){
    var li = document.createElement('li'), b = document.createElement('b');
    b.textContent = it[0];
    
    li.appendChild(b); li.appendChild(document.createTextNode(it[1]));
    clog.appendChild(li);
  });
  function closeModal(){ modal.classList.remove('on'); }
  document.getElementById('bNew').addEventListener('click', function(){ modal.classList.add('on'); });
  document.getElementById('mClose').addEventListener('click', closeModal);
  modal.addEventListener('click', function(e){ if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') closeModal(); });

  // ---------- Общие помощники ----------
  function $(id){ return document.getElementById(id); }
  function openM(m){ m.classList.add('on'); }
  function closeM(m){ m.classList.remove('on'); }
  document.querySelectorAll('.modal').forEach(function(m){ m.addEventListener('click', function(e){ if (e.target === m) closeM(m); }); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') document.querySelectorAll('.modal.on').forEach(closeM); });
  var toast = $('toast'), toastT = null;
  function showToast(t){ toast.textContent = t; toast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function(){ toast.classList.remove('on'); }, 2200); }
  function copyText(t, cb){
    function fb(){
      try {
        var ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
        document.body.appendChild(ta); ta.focus(); ta.select();
        var ok = document.execCommand('copy'); ta.remove(); cb(ok);
      } catch(e){ cb(false); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function(){ cb(true); }, fb); else fb();
  }
  function baseUrl(){ return location.href.split(/[?#]/)[0]; }

  // ---------- Смена дня по Москве (00:00 МСК) ----------
  var dayEl = $('dayMsg'), dayTO = null;
  function dayChange(n, force){
    if (!force && (finOn || done)) return;
    clearTimeout(dayTO);
    dayEl.textContent = n < 1 ? 'До Нового года осталось меньше суток 🎊' : 'До Нового года осталось ' + n + ' ' + plural(n, 'день', 'дня', 'дней') + ' 🎊';
    document.body.classList.add('daychange'); dayEl.classList.add('on');
    confetti(); salvo(2);
    dayTO = setTimeout(function(){ dayEl.classList.remove('on'); document.body.classList.remove('daychange'); }, 6000);
  }

  // ---------- Предсказания ----------
  var preds = [
    'Тот самый план, который ты откладываешь с осени, в 2027-м наконец сдвинется с места.',
    'В 2027 году тебе неожиданно напишет человек, по которому ты скучал, и разговор будет тёплым.',
    'Кошелёк в 2027 году станет чуть толще, а мысли о деньгах — чуть тише.',
    'Этот год принесёт поездку, о которой ты потом будешь рассказывать с блеском в глазах.',
    'Тебя ждёт редкая удача: нужное слово скажется вовремя, а лишнее — промолчится.',
    'Весной ты найдёшь дело по душе, и оно тоже найдёт тебя.',
    'Холодильник в 2027-м по-прежнему будет загадочно пустеть к ночи. Некоторые традиции незыблемы.',
    'Все дедлайны в этом году будут добрыми, а будильник — чуть снисходительнее.',
    'Тебя ждёт приятный сюрприз в среду. В какую именно — звёзды уточнят позже.',
    'Ты научишься новому, и это окажется проще, чем казалось в тревожных мыслях.',
    'Скоро рядом появится человек, с которым даже молчать будет уютно.',
    'Это год, когда «потом» превратится в «сегодня», а «когда-нибудь» — в «получилось».',
    'Твои старания не пропадут: в 2027-м кто-то скажет тебе «спасибо» по-настоящему.',
    'Лето 2027-го будет таким тёплым, что зимние переживания растают без следа.',
    'Тебя ждёт серия мелких удач: зелёные светофоры, свободные места и горячий кофе.',
    'В 2027 году ты наконец выспишься. Хотя бы один раз, зато запомнишь надолго.',
    'Старая идея вернётся к тебе в новом свете, и на этот раз у неё будут крылья.',
    'Один твой добрый поступок вернётся втрое. Считай, это новогодний кешбэк от Вселенной.',
    'Год обещает быть ярким: много смеха, чуть-чуть авантюр и ровно столько хлопот, сколько нужно.',
    'Ты откроешь новое место, где захочется остаться подольше.',
    'Тебе удастся договориться с тем, с кем давно не получалось. Терпение окупится.',
    'В твоём доме будет много света, вкусной еды и людей, которые приходят без повода.',
    'Весной почувствуешь прилив сил, а к осени поймёшь, что всё было не зря.',
    'Звёзды сообщают: в этом году ты станешь героем как минимум одной хорошей истории.',
    'Телефон будет радовать только приятными уведомлениями. Ну, почти.',
    'Ты перестанешь сомневаться в себе — по крайней мере, по вторникам.',
    'Тебя ждёт маленькое чудо, которое сначала покажется обычным совпадением.',
    '2027 год подарит спокойствие, в котором рождаются лучшие решения.',
    'Мечта, которую ты скрываешь даже от себя, сделает первый шаг тебе навстречу.',
    'Всё, что сейчас кажется сложным, к лету станет привычным, а к осени — любимым.'
  ], bag = [], curPred = '';
  function nextPred(){
    if (!bag.length) {
      bag = preds.map(function(_, i){ return i; });
      for (var i = bag.length - 1; i > 0; i--) { var j = (Math.random() * (i + 1)) | 0, tmp = bag[i]; bag[i] = bag[j]; bag[j] = tmp; }
    }
    curPred = preds[bag.pop()];
    var pe = $('pText'); pe.textContent = curPred;
    pe.classList.remove('pulse2'); void pe.offsetWidth; pe.classList.add('pulse2');
  }
  $('bPred').addEventListener('click', function(){ nextPred(); openM($('pModal')); });
  $('pMore').addEventListener('click', nextPred);
  $('pClose').addEventListener('click', function(){ closeM($('pModal')); });
  $('pCopy').addEventListener('click', function(){
    copyText('🔮 Предсказание на 2027 год: ' + curPred + ' ' + baseUrl(), function(ok){ showToast(ok ? 'Предсказание скопировано!' : 'Не удалось скопировать'); });
  });

  // ---------- Именные поздравления и новогодняя почта ----------
  function cleanName(s){ return (s || '').replace(/\s+/g, ' ').trim().slice(0, 30); }
  function cleanMsg(s){ return (s || '').replace(/\s+/g, ' ').trim().slice(0, 100); }
  var MAIL_TPL = [
    {b:'🎄 Тёплое', t:'Пусть Новый год принесёт тепло, радость и исполнение самых заветных желаний!'},
    {b:'🥂 Весёлое', t:'С Новым 2027 годом! Больше смеха, приятных сюрпризов и поводов для праздника!'},
    {b:'🌟 Волшебное', t:'Желаю волшебного настроения, крепкого здоровья и чудес, в которые так хочется верить!'}
  ];
  var MAIL_ST = [['snow', '❄️ Снежная'], ['gold', '✨ Золотая'], ['neon', '🔥 Неон']];
  var MAIL_ICON = {snow:'❄️', gold:'✨', neon:'🔥'};
  var mailTpl = 0, mailStyle = 'snow', mailTplBtns = [], mailStBtns = [];

  function mailSync(){
    mailTplBtns.forEach(function(b, i){ b.setAttribute('aria-pressed', i === mailTpl ? 'true' : 'false'); });
    mailStBtns.forEach(function(b, i){ b.setAttribute('aria-pressed', MAIL_ST[i][0] === mailStyle ? 'true' : 'false'); });
    var custom = mailTpl === 3;
    $('nPrev').textContent = custom ? '' : MAIL_TPL[mailTpl].t;
    $('nPrev').style.display = custom ? 'none' : 'block';
    $('nMsg').style.display = custom ? 'block' : 'none';
    $('nWarn').style.display = 'none';
  }
  (function(){
    var tb = $('nTpl'), sb = $('nStyle');
    MAIL_TPL.concat([{b:'✏️ Свой текст'}]).forEach(function(it, i){
      var b = document.createElement('button'); b.type = 'button'; b.textContent = it.b;
      b.addEventListener('click', function(){
        mailTpl = i; mailSync();
        if (i === 3) setTimeout(function(){ $('nMsg').focus(); }, 30);
      });
      tb.appendChild(b); mailTplBtns.push(b);
    });
    MAIL_ST.forEach(function(it){
      var b = document.createElement('button'); b.type = 'button'; b.textContent = it[1];
      b.addEventListener('click', function(){ mailStyle = it[0]; mailSync(); });
      sb.appendChild(b); mailStBtns.push(b);
    });
    mailSync();
  })();

  // Открытка поверх экрана
  function showMail(name, msg, st){
    $('mCard').className = 'mcard ' + st;
    $('mIcon').textContent = MAIL_ICON[st] || '❄️';
    $('mTitle').textContent = 'Для тебя, ' + name + '!';
    $('mText').textContent = msg;
    $('mail').classList.add('on');
    setTimeout(function(){ try { $('mOpen').focus(); } catch(e){} }, 60);
  }
  $('mOpen').addEventListener('click', function(){
    $('mail').classList.remove('on');
    confetti(); salvo(6);
  });

  var qn = '', qm = '', qs = 'snow', hasTo = false;
  try {
    var qp = new URLSearchParams(location.search), qt = qp.get('to');
    hasTo = qt !== null;
    qn = cleanName(hasTo ? qt : qp.get('for'));
    qm = cleanMsg(qp.get('msg'));
    qs = qp.get('style');
  } catch(e){}
  if (!/^(snow|gold|neon)$/.test(qs || '')) qs = 'snow';
  if (qn && !isBad(qn)) {
    $('greet').textContent = '✨ ' + qn + ', с наступающим 2027 годом! ✨';
    if (hasTo) {
      if (!qm || isBad(qm)) qm = MAIL_TPL[0].t;
      showMail(qn, qm, qs);
    }
  }
  $('bLink').addEventListener('click', function(){
    $('nOut').textContent = ''; $('nWarn').style.display = 'none'; openM($('nModal'));
    setTimeout(function(){ $('nName').focus(); }, 50);
  });
  function makeLink(){
    var nm = cleanName($('nName').value), w = $('nWarn');
    if (!nm) { $('nName').focus(); return; }
    if (isBad(nm)) { w.textContent = 'Давай без мата — введи нормальное имя'; w.style.display = 'block'; return; }
    var msg = mailTpl < 3 ? MAIL_TPL[mailTpl].t : cleanMsg($('nMsg').value);
    if (!msg) { w.textContent = 'Напиши свой текст поздравления'; w.style.display = 'block'; $('nMsg').focus(); return; }
    if (isBad(msg)) { w.textContent = 'Давай без мата — поздравление должно быть добрым'; w.style.display = 'block'; return; }
    w.style.display = 'none';
    unlock('gift');
    var url = baseUrl() + '?to=' + encodeURIComponent(nm) + '&msg=' + encodeURIComponent(msg) + '&style=' + mailStyle;
    copyText(url, function(ok){
      $('nOut').textContent = url;
      if (ok) { showToast('Ссылка скопирована!'); closeM($('nModal')); } else showToast('Скопируй ссылку из окна');
    });
  }
  $('nGo').addEventListener('click', makeLink);
  $('nName').addEventListener('keydown', function(e){ if (e.key === 'Enter') makeLink(); });
  $('nMsg').addEventListener('keydown', function(e){ if (e.key === 'Enter') makeLink(); });
  $('nClose').addEventListener('click', function(){ closeM($('nModal')); });

  // ---------- Секретная панель ----------
  var dev = $('dev'), tc = 0, tT = 0, kPin = $('kPin'), kWarn = $('kWarn');
  $('title').addEventListener('click', function(){
    var t = Date.now(); tc = (t - tT < 1500) ? tc + 1 : 1; tT = t;
    if (tc >= 5) { tc = 0; kPin.value = ''; kWarn.style.display = 'none'; openM($('kModal')); setTimeout(function(){ kPin.focus(); }, 50); }
  });
  var PIN_HASH = '8e4e975f902448d84ed0ccf871f6439958625810e15b748dbe355c5b08ac073d';
  function sha256hex(str){
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)).then(function(buf){
      return Array.prototype.map.call(new Uint8Array(buf), function(b){ return ('0' + b.toString(16)).slice(-2); }).join('');
    });
  }
  var rick = $('rick'), rickBox = $('rickBox');
  function rickOpen(){
    if (rick.classList.contains('on')) return;
    rickBox.innerHTML = '<video src="rickroll.mp4" autoplay loop playsinline style="width:100%; max-width:480px; border-radius:16px;"></video>';
    rick.classList.add('on');
    var v = rickBox.querySelector('video'), p = v.play();
    if (p && p.catch) p.catch(function(){ v.muted = true; v.play().catch(function(){}); });
  }
  function rickClose(){
    var v = rickBox.querySelector('video');
    if (v) v.pause();
    rickBox.innerHTML = ''; rick.classList.remove('on');
  }
  $('rickClose').addEventListener('click', rickClose);
  function tryPin(){
    var val = kPin.value;
    if (!val) return;
    if (!(window.crypto && crypto.subtle)) { kWarn.textContent = 'Проверка пин-кода недоступна в этом браузере'; kWarn.style.display = 'block'; return; }
    sha256hex(val).then(function(h){
      if (h === PIN_HASH) { closeM($('kModal')); dev.classList.add('on'); adminOk(); return; }
      kWarn.textContent = 'Неверный пин-код'; kWarn.style.display = 'block'; kPin.value = '';
      kPin.style.animation = 'none'; void kPin.offsetWidth; kPin.style.animation = 'shake .3s';
      rickOpen();
    }, function(){ kWarn.textContent = 'Не удалось проверить пин-код'; kWarn.style.display = 'block'; });
  }
  $('kOk').addEventListener('click', tryPin);
  kPin.addEventListener('keydown', function(e){ if (e.key === 'Enter') tryPin(); });
  $('kClose').addEventListener('click', function(){ closeM($('kModal')); });
  function resetTime(){
    offset = 0; done = false; clearInterval(doneIv); doneIv = null; clearTimeout(finTO); clearTimeout(dayTO);
    finAbort(); dayEl.classList.remove('on');
    document.body.classList.remove('finale', 'daychange', 'citychange');
    clearTimeout(cityTO); cityQ = []; cityBusy = false; cityMsg.classList.remove('on');
    finNum.style.display = ''; finLbl.style.display = ''; finNum.textContent = '';
    finMsg.classList.remove('show'); finMsg.textContent = '';
    el.title.innerHTML = 'До <b>Нового 2027 года</b><br>осталось';
    $('timer').style.display = '';
    announced = {}; lastDay = mskKey(); tick();
  }
  $('dDay').addEventListener('click', function(){ dayChange(Math.floor(Math.floor((TARGET - nowMs()) / 1000) / 86400), true); });
  $('dFin').addEventListener('click', function(){
    resetTime(); offset = TARGET - 60000 - Date.now(); lastDay = mskKey();
    if (!musOn) showToast('Включи «🎵 Музыка», чтобы услышать final.mp3');
    tick();
  });
  $('dCity').addEventListener('click', function(){
    var pool = cities.filter(function(c){ return c[0] !== 'Москва'; });
    showBanner(pool[(Math.random() * pool.length) | 0][0]);
  });
  $('dReset').addEventListener('click', resetTime);

  // ---------- Живое объявление (Firebase Realtime Database, REST) ----------
  var FB_URL = 'https://otshet-2027-default-rtdb.firebaseio.com/announcement.json';
  var annEl = $('ann'), annTxt = $('annTxt'), annLast = null, annBusy = false, annHideT = null;
  function annShow(txt){
    clearTimeout(annHideT);
    annTxt.textContent = txt;
    annEl.classList.remove('out'); annEl.classList.add('on');
  }
  function annHide(){
    if (!annEl.classList.contains('on') || annEl.classList.contains('out')) return;
    annEl.classList.add('out');
    annHideT = setTimeout(function(){ annEl.classList.remove('on', 'out'); }, 450);
  }
  function annRender(d){
    var txt = (d && d.active === true && typeof d.text === 'string') ? d.text.trim().slice(0, 300) : '';
    if (txt === annLast) return;
    annLast = txt;
    if (txt) annShow(txt); else annHide();
  }
  function annPoll(){
    if (annBusy || document.hidden) return;
    annBusy = true;
    var ctl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function(){ if (ctl) ctl.abort(); }, 8000);
    fetch(FB_URL, { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .then(function(r){ if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(annRender)
      .catch(function(){})
      .then(function(){ clearTimeout(to); annBusy = false; });
  }
  annPoll(); setInterval(annPoll, 5000);
  document.addEventListener('visibilitychange', annPoll);

  function annPut(data, okMsg){
    var bp = $('aPub'), bh = $('aHide');
    bp.disabled = bh.disabled = true;
    fetch(FB_URL, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function(r){ if (!r.ok) throw new Error('http ' + r.status); showToast(okMsg); annBusy = false; annPoll(); })
      .catch(function(){ showToast('Не удалось отправить. Проверь интернет и правила Firebase'); })
      .then(function(){ bp.disabled = bh.disabled = false; });
  }
  function annPublish(){
    var t = $('aText').value.replace(/\s+/g, ' ').trim().slice(0, 200);
    if (!t) { $('aText').focus(); showToast('Введи текст объявления'); return; }
    annPut({ text: t, active: true }, 'Объявление опубликовано ✓');
  }
  $('aPub').addEventListener('click', annPublish);
  $('aText').addEventListener('keydown', function(e){ if (e.key === 'Enter') annPublish(); });
  $('aHide').addEventListener('click', function(){ annPut({ text: '', active: false }, 'Объявление скрыто'); });
  $('dClose').addEventListener('click', function(){ dev.classList.remove('on'); });

  // ================= Хранилище =================
  var memLS = {};
  function lsGet(k){ try { return localStorage.getItem(k); } catch(e){ return memLS[k] || null; } }
  function lsSet(k, v){ try { localStorage.setItem(k, v); } catch(e){ memLS[k] = v; } }
  function lsJson(k){ try { var o = JSON.parse(lsGet(k) || '{}'); return (o && typeof o === 'object') ? o : {}; } catch(e){ return {}; } }

  // ================= Достижения =================
  var RN = ['Обычное', 'Редкое', 'Эпическое', 'Легендарное', '👑 Особые'];
  var ACH = [
    {id:'fire',  n:'Первый залп',  d:'Запусти салют кнопкой', r:0},
    {id:'dream', n:'Мечтатель',    d:'Напиши и загадай желание', r:0},
    {id:'oracle',n:'Оракул',       d:'Открой предсказание на 2027 год', r:0},
    {id:'curious',n:'Любопытный',  d:'Открой вкладку «Чего нового?»', r:0},
    {id:'music', n:'Меломан',      d:'Включи фоновую музыку', r:0},
    {id:'bulbs', n:'Электрик',     d:'Нажми на лампочки гирлянды 20 раз', r:1, c:'bulbs', g:20},
    {id:'gift',  n:'Щедрая душа',  d:'Создай именную ссылку для друга', r:1},
    {id:'conf',  n:'Конфетти-мастер', d:'Нажми на кнопку «Конфетти» 10 раз', r:1, c:'conf', g:10},
    {id:'mg',    n:'Пулеметчик',   d:'Запусти 10 ракет подряд менее чем за 3 секунды', r:1},
    {id:'pyro',  n:'Пиротехник',   d:'Запусти 100 ракет тапами по экрану', r:2, c:'taps', g:100},
    {id:'guest', n:'Постоянный гость', d:'Проведи на сайте больше 3 минут за один визит', r:2},
    {id:'tree',  n:'Секрет ёлки',  d:'Нажми 10 раз на центральную ёлку внизу экрана', r:2, h:1, c:'tree', g:10},
    {id:'timer', n:'Хранитель времени', d:'Нажми 5 раз на цифры таймера обратного отсчёта', r:3, h:1, c:'timer', g:5},
    {id:'magic', n:'Магия чисел',  d:'Будь на сайте, когда на часах или по МСК ровно :27 минут', r:3, h:1},
    {id:'cheers',n:'Финальный отсчёт', d:'Встретить финал года и чокнуться бокалами', r:0},
    {id:'spark', n:'Искра праздника', d:'Зажги бенгальский огонь', r:0},
    {id:'lord',  n:'Повелитель 2027', d:'Открой все основные достижения', r:3},
    {id:'admin', n:'Да, я настоящий админ', d:'Подтвердил права создателя сайта', r:4, h:1}
  ];
  var ACH_BY = {}; ACH.forEach(function(a){ ACH_BY[a.id] = a; });
  var got = {}, cnt = lsJson('ny27_cnt'), adminSession = false;
  (function(){ var o = lsJson('ny27_ach'); for (var k in o) if (ACH_BY[k] && o[k]) got[k] = o[k]; })();
  function achCount(){ var n = 0; for (var k in got) n++; return n; }
  function achMax(){ return ACH.filter(function(a){ return a.r < 4 || got[a.id]; }).length; }
  function saveAch(){ lsSet('ny27_ach', JSON.stringify(got)); }

  function chime(r){
    if (!soundOn) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      var seq = [[523,659],[523,659,784],[523,659,784],[523,659,784,1047],[784,988,1175,1568]][r] || [523,659];
      seq.forEach(function(f, i){
        var t = ac.currentTime + i * .09, o = ac.createOscillator(), gn = ac.createGain();
        o.type = 'sine'; o.frequency.value = f;
        gn.gain.setValueAtTime(.001, t); gn.gain.exponentialRampToValueAtTime(.13, t + .02); gn.gain.exponentialRampToValueAtTime(.001, t + .35);
        o.connect(gn); gn.connect(ac.destination); o.start(t); o.stop(t + .4);
      });
    } catch(e){}
  }
  var atEl = $('achToast'), atQ = [], atBusy = false;
  function achToast(a, special){
    atQ.push({a:a, sp:special}); atRun();
  }
  function atRun(){
    if (atBusy || !atQ.length) return;
    atBusy = true;
    var it = atQ.shift(), a = it.a;
    atEl.className = 'ach-toast r' + a.r;
    atEl.innerHTML = '';
    var top = document.createElement('div'); top.className = 'at-t';
    var l = document.createElement('span'); l.textContent = a.lt || (it.sp ? '👑 Особое достижение' : '🏆 Достижение открыто');
    var r = document.createElement('span'); r.textContent = a.rt || RN[a.r];
    top.appendChild(l); top.appendChild(r);
    var b = document.createElement('b');
    b.textContent = a.bt || (it.sp ? '👑 Особое достижение открыто: ' + a.n + '!' : a.n);
    atEl.appendChild(top); atEl.appendChild(b);
    void atEl.offsetWidth; atEl.classList.add('on');
    chime(a.r);
    setTimeout(function(){
      atEl.classList.remove('on');
      setTimeout(function(){ atBusy = false; atRun(); }, 500);
    }, 3400);
  }
  var bAch = $('bAch');
  function updAchBtn(){ bAch.textContent = '🏆 Достижения (' + achCount() + '/' + achMax() + ')'; }
  function unlock(id){
    var a = ACH_BY[id];
    if (!a || got[id]) return;
    got[id] = Date.now(); saveAch(); updAchBtn();
    achToast(a, id === 'admin');
    if ($('aModal').classList.contains('on')) renderAch();
    if ($('tModal').classList.contains('on')) renderThemes();
    if (id !== 'lord' && id !== 'admin') checkLord();
  }
  function checkLord(){
    if (got.lord) return;
    for (var i = 0; i < ACH.length; i++) {
      var a = ACH[i];
      if (a.r < 4 && a.id !== 'lord' && !got[a.id]) return;
    }
    unlock('lord');
  }
  function bump(name){
    cnt[name] = Math.min((cnt[name] || 0) + 1, 100000);
    lsSet('ny27_cnt', JSON.stringify(cnt));
    ACH.forEach(function(a){ if (a.c === name && cnt[name] >= a.g) unlock(a.id); });
    if ($('aModal').classList.contains('on')) renderAch();
  }
  function renderAch(){
    var n = achCount();
    $('aCnt').textContent = n + '/' + achMax();
    $('aBar').style.width = (n / achMax() * 100) + '%';
    var box = $('aList'); box.innerHTML = '';
    ACH.forEach(function(a){
      var ok = !!got[a.id], hid = a.h && !ok;
      var d = document.createElement('div'); d.className = 'acard r' + a.r + (ok ? '' : ' lock');
      var top = document.createElement('div'); top.className = 'ac-top';
      var nm = document.createElement('b'); nm.textContent = (ok ? '🏆 ' : '🔒 ') + (hid ? '???' : a.n);
      var bd = document.createElement('span'); bd.className = 'ac-badge'; bd.textContent = RN[a.r];
      top.appendChild(nm); top.appendChild(bd);
      var ds = document.createElement('div'); ds.className = 'ac-d';
      ds.textContent = hid ? '???' : a.d;
      if (!hid && !ok && a.c) ds.textContent += ' · ' + Math.min(cnt[a.c] || 0, a.g) + '/' + a.g;
      d.appendChild(top); d.appendChild(ds); box.appendChild(d);
    });
  }
  bAch.addEventListener('click', function(){ renderAch(); openM($('aModal')); });
  $('aClose').addEventListener('click', function(){ closeM($('aModal')); });
  $('aShare').addEventListener('click', function(){
    copyText('Я открыл ' + achCount() + '/' + achMax() + ' достижений на пути к 2027 году! Сможешь найти все секретные? 🎄✨ otschet-2027.vercel.app',
      function(ok){ showToast(ok ? 'Скопировано!' : 'Не удалось скопировать'); });
  });
  updAchBtn();

  // Условия достижений
  $('bFire').addEventListener('click', function(){ unlock('fire'); });
  $('bConf').addEventListener('click', function(){ bump('conf'); });
  $('bNew').addEventListener('click', function(){ unlock('curious'); });
  $('bPred').addEventListener('click', function(){ unlock('oracle'); });
  g.addEventListener('click', function(e){ if (e.target.closest('i')) bump('bulbs'); });
  $('timer').addEventListener('click', function(e){ if (e.target.closest('.box span')) bump('timer'); });
  var tapT = [], treeEl = document.querySelector('.tree:not(.side)');
  function onTap(e){
    bump('taps');
    var now = Date.now();
    tapT.push(now); if (tapT.length > 10) tapT.shift();
    if (tapT.length === 10 && now - tapT[0] < 3000) unlock('mg');
    var r = treeEl.getBoundingClientRect();
    if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) bump('tree');
  }
  setTimeout(function(){ unlock('guest'); }, 180000);
  function magicCheck(){
    if (new Date().getMinutes() === 27 || new Date(nowMs() + 10800000).getUTCMinutes() === 27) unlock('magic');
  }
  magicCheck(); setInterval(magicCheck, 1000);

  // ================= Темы =================
  // ---- Промокоды ----
  // Чтобы добавить новый код (например, для соцсетей), допиши строку в PROMOS:
  //   'НОВЫЙКОД': {theme: 'id темы из THEMES'}
  // Коды пишутся ЗАГЛАВНЫМИ буквами; при вводе регистр не важен.
  var PROMOS = {
    '2027VIP2026': {theme: 'royal'}
    // 'TIKTOK2027': {theme: 'royal'},
  };
  var promoGot = lsJson('ny27_promo');
  var skin = 'classic', curTheme = 'classic';
  var THEMES = [
    {id:'classic', n:'Классическая новогодняя', d:'Тёмно-синее небо и золото', need:0, sw:['#07122b','#3a2a6b','#ffd88a']},
    {id:'ice', n:'Ледяная сказка', d:'Холодные голубые и серебристые тона', need:5, sw:['#0a2540','#8ec5ee','#dff0ff']},
    {id:'emerald', n:'Изумрудный лес', d:'Тёмно-зелёный хвойный фон и изумрудная подсветка', need:10, sw:['#03140d','#12724b','#6dffb8']},
    {id:'vip', n:'Золотой VIP 2027', d:'Чёрное золото, свечение таймера и двойные золотые салюты', need:15, sw:['#000','#4a3600','#ffcf4a']},
    {id:'royal', n:'👑 Королевский 2027', d:'Чёрно-изумрудный бархат и золотое свечение шампань', need:-2, promo:true, sw:['#010a06','#0b6a45','#f6d98a']},
    {id:'admin', n:'👑 Администратор', d:'Чёрно-малиновый неон', need:-1, sw:['#0a0006','#8a0036','#ff3d78']}
  ];
  var TH_BY = {}; THEMES.forEach(function(t){ TH_BY[t.id] = t; });
  function themeAllowed(t){ return adminSession || t.need === 0 || (t.need > 0 && achCount() >= t.need) || (!!t.promo && !!promoGot[t.id]); }
  function applyTheme(id, save){
    curTheme = skin = id;
    if (id === 'classic') document.documentElement.removeAttribute('data-skin');
    else document.documentElement.setAttribute('data-skin', id);
    if (save && id !== 'admin') lsSet('ny27_theme', id);
  }
  function renderThemes(){
    var box = $('tList'), n = achCount(); box.innerHTML = '';
    THEMES.forEach(function(t){
      if (t.id === 'admin' && !adminSession) return;
      var ok = themeAllowed(t), b = document.createElement('button');
      b.type = 'button'; b.className = 'tcard' + (curTheme === t.id ? ' sel' : '') + (ok ? '' : ' lock');
      var sw = document.createElement('div'); sw.className = 'tsw';
      sw.style.background = 'linear-gradient(90deg,' + t.sw[0] + ',' + t.sw[1] + ',' + t.sw[2] + ')';
      var nm = document.createElement('b'); nm.textContent = t.n;
      var ds = document.createElement('span'); ds.className = 'td'; ds.textContent = t.d;
      var st = document.createElement('span'); st.className = 'tst';
      st.textContent = ok ? (curTheme === t.id ? '✓ Выбрано' : 'Нажми, чтобы выбрать')
        : t.promo ? '🔒 Открывается промокодом' : '🔒 Открывается за ' + t.need + ' ' + plural(t.need, 'достижение', 'достижения', 'достижений') + ' (у тебя ' + n + ')';
      b.appendChild(sw); b.appendChild(nm); b.appendChild(ds); b.appendChild(st);
      b.addEventListener('click', function(){
        if (!ok) { showToast(t.promo ? 'Введи промокод, чтобы открыть тему' : 'Тема пока закрыта'); return; }
        applyTheme(t.id, true); renderThemes();
      });
      box.appendChild(b);
    });
  }
  $('bTheme').addEventListener('click', function(){ renderThemes(); promoSet(''); openM($('tModal')); });
  $('tClose').addEventListener('click', function(){ closeM($('tModal')); });
  (function(){
    var t = TH_BY[lsGet('ny27_theme')];
    if (t && t.id !== 'admin' && themeAllowed(t)) applyTheme(t.id, false);
  })();

  // Верный админ-пин: особое достижение + временный доступ ко всем темам (только в этой сессии)
  function adminOk(){
    adminSession = true;
    if (got.admin) achToast(ACH_BY.admin, true); else unlock('admin');
    applyTheme('admin', false);
    if ($('tModal').classList.contains('on')) renderThemes();
  }

  // ================= Промокоды: ввод и активация =================
  function promoSet(msg, cls){ var m = $('promoMsg'); m.textContent = msg; m.className = 'promomsg' + (cls ? ' ' + cls : ''); }
  function activatePromo(raw){
    var code = (raw || '').replace(/\s+/g, '').toUpperCase(), pi = $('promoInp');
    if (!code) { promoSet('Введи промокод', 'err'); pi.focus(); return false; }
    var p = Object.prototype.hasOwnProperty.call(PROMOS, code) ? PROMOS[code] : null, t = p ? TH_BY[p.theme] : null;
    if (!t) {
      promoSet('Неверный промокод', 'err'); showToast('Неверный промокод');
      pi.style.animation = 'none'; void pi.offsetWidth; pi.style.animation = 'shake .3s';
      return false;
    }
    var fresh = !promoGot[t.id];
    promoGot[t.id] = 1; lsSet('ny27_promo', JSON.stringify(promoGot));
    applyTheme(t.id, true); renderThemes();
    pi.value = '';
    if (fresh) {
      promoSet('✓ Тема «' + t.n + '» открыта и применена!', 'ok');
      achToast({r:3, lt:'🎟️ Промокод активирован', rt:'Секретная тема', bt:t.n + ' открыта!'}, false);
      confetti(); salvo(4);
    } else {
      promoSet('Тема «' + t.n + '» уже открыта — применяю', 'ok'); showToast('Тема применена');
    }
    return true;
  }
  $('promoBtn').addEventListener('click', function(){ activatePromo($('promoInp').value); });
  $('promoInp').addEventListener('keydown', function(e){ if (e.key === 'Enter') activatePromo(this.value); });

  // ================= Адвент-календарь (12–31 декабря 2026, по Москве) =================
  var ADV = [
    {d:12, t:'🎬 Фильм вечера: «Один дома» (1990) — классика, без которой декабрь не считается начавшимся.'},
    {d:13, t:'🎵 Трек дня: Frank Sinatra — Let It Snow! Идеально для создания уютного фона.'},
    {d:14, t:'☕ Рецепт вечера: Свари какао с маршмеллоу и щепоткой корицы для зимнего настроения.'},
    {d:15, t:'🎬 Фильм вечера: «Клаус» (2019) — невероятно тёплый и красивый мультфильм о том, как зародилась традиция дарить подарки.'},
    {d:16, t:'🎵 Трек дня: Wham! — Last Christmas. Обязательный пункт любого декабрьского плейлиста.'},
    {d:17, t:'📝 Идея дня: Составь список из 5 вещей, за которые ты благодарен уходящему 2026 году.'},
    {d:18, t:'🎬 Фильм вечера: «Гринч» (2018) — чтобы зарядиться праздничным настроением даже в самый пасмурный день.'},
    {d:19, t:'🎵 Трек дня: Дискотека Авария — Новогодняя. Включай на полную, пора разгонять предпраздничную тоску!'},
    {d:20, t:'🍊 Атмосфера дня: Купи килограмм самых сладких мандаринов — их запах лучше любого будильника напоминает о празднике.'},
    {d:21, t:'🎬 Фильм вечера: «Гарри Поттер и философский камень» — зимний Хогвартс и праздничный пир в Большом зале.'},
    {d:22, t:'🎵 Трек дня: Mariah Carey — All I Want for Christmas Is You. Куда же без главной новогодней песни планеты!'},
    {d:23, t:'🎁 Идея дня: Время упаковать подарки или придумать тёплые поздравления для близких.'},
    {d:24, t:'🎬 Фильм вечера: «Отпуск по обмену» — лёгкая, добрая и очень уютная зимняя история.'},
    {d:25, t:'🎵 Трек дня: Bobby Helms — Jingle Bell Rock. Включай и пританцовывай, пока готовишь ужин.'},
    {d:26, t:'📸 Идея дня: Пересмотри галерею на телефоне за 2026 год и сохрани 10 лучших фото в отдельную папку.'},
    {d:27, t:'🎬 Фильм вечера: «Ёлки» (первая часть) — ностальгия, бой курантов и вера в теорию шести рукопожатий.'},
    {d:28, t:'🎵 Трек дня: ABBA — Happy New Year. Немного светлой грусти и надежды на лучшее в новом году.'},
    {d:29, t:'🧹 Идея дня: Удали ненужные скриншоты, старые чаты и хлам из телефона, чтобы войти в 2027-й налегке.'},
    {d:30, t:'🎬 Фильм вечера: «Ирония судьбы» или «Чародеи» — советская классика для идеальной предновогодней суеты.'},
    {d:31, t:'🎉 С наступающим 2027 годом! Ты дошёл до финала! Твой секретный промокод на эксклюзивную тему оформления:',
           promo:'2027VIP2026', note:'(введи его в разделе «Темы» и празднуй красиво!) 👑'}
  ];
  var advGot = lsJson('ny27_adv'), advForce = lsJson('ny27_advforce');
  // Номер сегодняшнего дня декабря 2026 по Москве (0 — ещё не декабрь, 99 — декабрь уже прошёл)
  function advToday(){
    var d = new Date(nowMs() + 10800000), y = d.getUTCFullYear(), m = d.getUTCMonth() + 1;
    if (y > 2026) return 99;
    if (y < 2026 || m < 12) return 0;
    return d.getUTCDate();
  }
  function renderAdv(){
    var today = advToday(), box = $('advGrid'), n = 0;
    box.innerHTML = '';
    ADV.forEach(function(it){
      var d = it.d, open = d <= today || !!advForce[d], done = !!advGot[d];
      if (done) n++;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'advcell ' + (!open ? 'lock' : done ? 'done' : 'new') + (d === today ? ' today' : '');
      var num = document.createElement('b'); num.textContent = d;
      var mo = document.createElement('small'); mo.textContent = 'дек';
      var ic = document.createElement('i'); ic.textContent = !open ? '🔒' : done ? '✓' : '🎁';
      b.appendChild(num); b.appendChild(mo); b.appendChild(ic);
      b.setAttribute('aria-label', d + ' декабря' + (!open ? ', закрыто' : done ? ', открыто' : ', можно открыть'));
      b.addEventListener('click', function(){ advClick(d); });
      box.appendChild(b);
    });
    $('advCnt').textContent = 'Открыто ' + n + '/' + ADV.length;
    $('advBar').style.width = (n / ADV.length * 100) + '%';
  }
  function advClick(d){
    if (d > advToday() && !advForce[d]) { showToast('Ещё рано! Окошко откроется ' + d + ' декабря'); return; }
    advGot[d] = 1; lsSet('ny27_adv', JSON.stringify(advGot));
    renderAdv(); advShow(d);
  }
  var advCur = null;
  function advShow(d){
    var it = ADV[d - 12], code = $('advCode'), ap = $('advApply');
    advCur = it;
    $('advDT').textContent = '🎁 ' + d + ' декабря';
    $('advDX').textContent = it.t;
    $('advNote').textContent = it.note || '';
    code.textContent = it.promo || '';
    code.style.display = ap.style.display = it.promo ? '' : 'none';
    openM($('advDay'));
  }
  $('bAdv').addEventListener('click', function(){ renderAdv(); openM($('advModal')); });
  $('advClose').addEventListener('click', function(){ closeM($('advModal')); });
  $('advDClose').addEventListener('click', function(){ closeM($('advDay')); });
  $('advCode').addEventListener('click', function(){
    if (!advCur || !advCur.promo) return;
    copyText(advCur.promo, function(ok){ showToast(ok ? 'Промокод скопирован!' : 'Не удалось скопировать'); });
  });
  $('advApply').addEventListener('click', function(){
    if (!advCur || !advCur.promo) return;
    if (activatePromo(advCur.promo)) { closeM($('advDay')); closeM($('advModal')); }
  });

  // ---- Спец возможности (админ-панель): локальное открытие окошка адвент-календаря на этом устройстве ----
  function spOpenDay(){
    var v = parseInt($('spDay').value, 10), w = $('spWarn');
    if (!(v >= 12 && v <= 31)) { w.textContent = 'Введи число от 12 до 31'; w.style.display = 'block'; $('spDay').focus(); return; }
    w.style.display = 'none';
    advForce[v] = 1; lsSet('ny27_advforce', JSON.stringify(advForce));
    advGot[v] = 1; lsSet('ny27_adv', JSON.stringify(advGot));
    renderAdv(); closeM($('spModal')); openM($('advModal')); advShow(v);
    showToast('Окошко ' + v + ' открыто на этом устройстве');
  }
  $('dSpec').addEventListener('click', function(){
    $('spDay').value = ''; $('spWarn').style.display = 'none'; openM($('spModal'));
    setTimeout(function(){ $('spDay').focus(); }, 50);
  });
  $('spOpen').addEventListener('click', spOpenDay);
  $('spDay').addEventListener('keydown', function(e){ if (e.key === 'Enter') spOpenDay(); });
  $('spClose').addEventListener('click', function(){ closeM($('spModal')); });

  // ================= Фоновая музыка =================
  var mus = $('bgMusic'), bMus = $('bMus'), musOn = lsGet('ny27_music') !== '0', musIv = null, musErr = false, musGestAt = 0;
  mus.volume = 0;
  function musBtn(){ bMus.setAttribute('aria-pressed', musOn ? 'true' : 'false'); }
  function musFade(to, ms, done){
    clearInterval(musIv);
    var from = mus.volume, steps = Math.max(1, Math.round(ms / 50)), i = 0;
    musIv = setInterval(function(){
      i++; mus.volume = Math.max(0, Math.min(1, from + (to - from) * i / steps));
      if (i >= steps) { clearInterval(musIv); if (done) done(); }
    }, 50);
  }
  function musPlay(){
    if (post === 1) {
      try { var q = fa.play(); if (q && q.then) return q.then(function(){ return true; }, function(){ return false; }); } catch(e){}
      return Promise.resolve(false);
    }
    try {
      if (mus.paused) mus.volume = 0;
      var p = mus.play();
      if (p && p.then) return p.then(function(){ musFade(.35, 1500); return true; }, function(){ return false; });
    } catch(e){}
    return Promise.resolve(false);
  }
  mus.addEventListener('error', function(){ if (!musErr) { musErr = true; showToast('Файл ' + mus.getAttribute('src') + ' не найден'); } });
  musBtn();
  bMus.addEventListener('click', function(){
    // если музыку только что запустило само первое касание (по кнопке), не выключаем её этим же кликом
    if (musOn && Date.now() - musGestAt < 1200) { musBtn(); unlock('music'); return; }
    musOn = !musOn; lsSet('ny27_music', musOn ? '1' : '0'); musBtn();
    if (musOn) { if (!finOn) musPlay(); unlock('music'); }
    else musFade(0, 500, function(){ mus.pause(); });
  });
  var gestEv = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
  function gestOff(){ gestEv.forEach(function(ev){ document.removeEventListener(ev, firstGesture, true); }); }
  function firstGesture(){
    if (finOn) return;
    if (!musOn) { gestOff(); return; }
    if (!mus.paused) { gestOff(); return; }
    musGestAt = Date.now();
    musPlay().then(function(ok){ if (ok) gestOff(); });
  }
  gestEv.forEach(function(ev){ document.addEventListener(ev, firstGesture, true); });
  // сразу пробуем включить музыку при заходе (если браузер разрешает автозапуск)
  if (musOn) musPlay().then(function(ok){ if (ok) gestOff(); });

  // Музыка финала: если запуск заблокирован браузером, стартуем с нужной секунды при первом касании
  function finGesture(){
    if (finOn && musOn && fa.paused) finAudio((60000 - (TARGET - nowMs())) / 1000);
  }
  gestEv.forEach(function(ev){ document.addEventListener(ev, finGesture, true); });
  bMus.addEventListener('click', function(){
    if (!musOn) { if (finOn || post === 1) { try { fa.pause(); } catch(x){} finBg = false; } return; }
    if (finOn) finGesture();
  });

  // Цепочка после финала: final.mp3 -> music2.mp3 (один раз) -> music3.mp3 (по кругу)
  function musNext(src, loop){
    clearInterval(musIv);
    mus.pause(); mus.loop = loop; mus.src = src;
    if (musOn) musPlay();
  }
  fa.addEventListener('playing', function(){ if (!post) post = 1; });
  fa.addEventListener('ended', function(){
    if (post !== 1) return;
    post = 2; finBg = false;
    musNext('music2.mp3', false);
  });
  mus.addEventListener('ended', function(){ if (post === 2) musNext('music3.mp3', true); });
  // если браузер не дал запустить следующий трек сам, запускаем при касании
  function chainGesture(){
    if (post === 2 && musOn && mus.paused) { musGestAt = Date.now(); musPlay(); }
  }
  gestEv.forEach(function(ev){ document.addEventListener(ev, chainGesture, true); });

  // ================= Версия 1.3 «Новогоднее чудо» =================

  // ---------- 1. Ёлка желаний ----------
  var WMAX = 12;
  // Позиции шариков внутри кроны (в координатах ёлки 100x140), снизу вверх, без наложений
  var WSLOTS = [[21,84],[41,84],[59,84],[78,84],[35,72],[51,72],[69,72],[27,60],[48,60],[70,60],[38,49],[66,48]];
  var WCOL = [['#ff5d73','#a01830'],['#ffd88a','#b8790f'],['#6ec6ff','#1f6ea8'],['#7dffb0','#1f8f55'],['#d59bff','#6a2ea8'],['#ff9f5e','#b04a0a']];
  var wLayer = $('wtree'), wishes = [], wOpenId = null;
  function wSave(){ lsSet('ny27_wishes', JSON.stringify(wishes)); }
  function wLoad(){
    var arr = [];
    try { arr = JSON.parse(lsGet('ny27_wishes') || '[]'); } catch(e){ arr = []; }
    if (!Array.isArray(arr)) arr = [];
    var used = {}, out = [];
    arr.forEach(function(w){
      if (out.length >= WMAX || !w || typeof w.t !== 'string') return;
      var t = w.t.replace(/\s+/g, ' ').trim().slice(0, 60);
      if (!t) return;
      var s = (typeof w.s === 'number' && w.s >= 0 && w.s < WMAX && !used[w.s]) ? (w.s | 0) : -1;
      out.push({ id: String(w.id || (Date.now().toString(36) + out.length)), t: t, c: Math.abs(w.c | 0) % WCOL.length, s: s });
      if (s >= 0) used[s] = 1;
    });
    out.forEach(function(w){
      if (w.s < 0) { for (var i = 0; i < WMAX; i++) if (!used[i]) { w.s = i; used[i] = 1; break; } }
    });
    return out;
  }
  function renderWishes(newId){
    wLayer.innerHTML = '';
    wishes.forEach(function(w, idx){
      var b = document.createElement('button'), sl = WSLOTS[w.s], col = WCOL[w.c], isNew = (w.id === newId);
      b.type = 'button'; b.className = 'wball' + (isNew ? ' pop' : '');
      b.style.left = sl[0] + '%'; b.style.top = (sl[1] / 1.4) + '%';
      b.style.setProperty('--wc', col[0]); b.style.setProperty('--wd', col[1]);
      if (!isNew) b.style.animationDelay = ((w.s % 6) * .4) + 's';
      b.setAttribute('aria-label', 'Шарик с желанием');
      b.addEventListener('click', function(){ openWish(w.id); });
      wLayer.appendChild(b);
    });
  }
  function addWish(text){
    if (wishes.length >= WMAX) return false;
    var used = {}; wishes.forEach(function(w){ used[w.s] = 1; });
    var s = 0; while (used[s]) s++;
    var w = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: text.slice(0, 60), c: (Math.random() * WCOL.length) | 0, s: s };
    wishes.push(w); wSave(); renderWishes(w.id);
    return true;
  }
  function openWish(id){
    var w = null;
    wishes.forEach(function(x){ if (x.id === id) w = x; });
    if (!w) return;
    wOpenId = id;
    $('wmText').textContent = '✦ ' + w.t + ' ✦';
    openM($('wModal'));
  }
  $('wmTake').addEventListener('click', function(){
    wishes = wishes.filter(function(x){ return x.id !== wOpenId; });
    wOpenId = null; wSave(); renderWishes();
    closeM($('wModal')); showToast('Шарик снят');
  });
  $('wmClose').addEventListener('click', function(){ closeM($('wModal')); });
  wishes = wLoad(); renderWishes();

  // ---------- 3. Живой снег ----------
  var snowCv = $('snow'), sctx = snowCv.getContext('2d'), SW = 0, SH = 0, flakes = [], snowMode = 'light', snowRaf = 0, snowLast = 0;
  var SNOW_MODES = ['light', 'storm', 'off'], SNOW_NAMES = {light:'Легкий снег', storm:'Метель', off:'Выкл'};
  function snowResize(){ SW = innerWidth; SH = innerHeight; snowCv.width = SW; snowCv.height = SH; }
  function snowCount(){
    if (snowMode === 'off') return 0;
    var a = SW * SH;
    return snowMode === 'storm' ? Math.max(120, Math.min(260, Math.round(a / 5000))) : Math.max(35, Math.min(110, Math.round(a / 14000)));
  }
  function newFlake(){
    var storm = snowMode === 'storm', r = .8 + Math.random() * (storm ? 2.6 : 2.4);
    return { x: Math.random() * SW, y: Math.random() * SH, r: r,
      v: storm ? 90 + r * 30 + Math.random() * 60 : 20 + r * 10 + Math.random() * 15,
      ph: Math.random() * 6.283, w: .5 + Math.random() * .9,
      sw: storm ? 20 + Math.random() * 30 : 12 + Math.random() * 18,
      a: .35 + Math.random() * .55 };
  }
  function snowFit(){
    var k = snowCount();
    while (flakes.length > k) flakes.pop();
    while (flakes.length < k) flakes.push(newFlake());
  }
  function snowFrame(ts){
    snowRaf = 0;
    if (snowMode === 'off' || document.hidden) return;
    var dt = Math.min(.05, (ts - snowLast) / 1000 || .016); snowLast = ts;
    var t = ts / 1000, storm = snowMode === 'storm';
    var wind = storm ? 150 + Math.sin(t * .5) * 70 + Math.sin(t * 1.3) * 30 : 0;
    sctx.clearRect(0, 0, SW, SH);
    sctx.fillStyle = '#fff';
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v * dt;
      f.x += (wind * (.5 + f.r / 4) + Math.sin(t * f.w + f.ph) * f.sw) * dt;
      if (f.y > SH + 6) { f.y = -6; f.x = Math.random() * SW; }
      if (f.x > SW + 6) f.x = -6; else if (f.x < -6) f.x = SW + 6;
      sctx.globalAlpha = f.a;
      sctx.beginPath(); sctx.arc(f.x, f.y, f.r, 0, 6.2832); sctx.fill();
    }
    sctx.globalAlpha = 1;
    snowRaf = requestAnimationFrame(snowFrame);
  }
  function snowKick(){
    if (snowMode !== 'off' && !snowRaf && !document.hidden) { snowLast = performance.now(); snowRaf = requestAnimationFrame(snowFrame); }
  }
  function applySnow(m, save){
    snowMode = m;
    if (save) lsSet('ny27_snow', m);
    flakes = []; snowFit();
    sctx.clearRect(0, 0, SW, SH);
    $('bSnow').textContent = '❄️ Снег: ' + SNOW_NAMES[m];
    $('bSnow').setAttribute('aria-pressed', m !== 'off' ? 'true' : 'false');
    snowKick();
  }
  snowResize();
  addEventListener('resize', function(){ snowResize(); snowFit(); });
  document.addEventListener('visibilitychange', snowKick);
  $('bSnow').addEventListener('click', function(){
    applySnow(SNOW_MODES[(SNOW_MODES.indexOf(snowMode) + 1) % SNOW_MODES.length], true);
  });
  (function(){
    var sv = lsGet('ny27_snow'), calm = false;
    try { calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch(e){}
    applySnow((sv === 'light' || sv === 'storm' || sv === 'off') ? sv : (calm ? 'off' : 'light'), false);
  })();

  // ---------- 5. Картинка предсказания (скрытый Canvas, 1080x1920) ----------
  function hexA(h, a){
    var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((h || '').trim());
    if (!m) return 'rgba(255,255,255,' + a + ')';
    var s = m[1];
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    var v = parseInt(s, 16);
    return 'rgba(' + (v >> 16 & 255) + ',' + (v >> 8 & 255) + ',' + (v & 255) + ',' + a + ')';
  }
  function wrapLines(c2, text, maxW){
    var words = text.split(/\s+/), lines = [], cur = '';
    words.forEach(function(w){
      var test = cur ? cur + ' ' + w : w;
      if (c2.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
    });
    if (cur) lines.push(cur);
    return lines;
  }
  function starPath(c2, cx, cy, R, r){
    c2.beginPath();
    for (var i = 0; i < 10; i++) {
      var an = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R;
      if (i) c2.lineTo(cx + Math.cos(an) * rad, cy + Math.sin(an) * rad); else c2.moveTo(cx + Math.cos(an) * rad, cy + Math.sin(an) * rad);
    }
    c2.closePath(); c2.fill();
  }
  function treeImg(c2, cx, baseY, w, alpha){
    var k = w / 100, ox = cx - w / 2, oy = baseY - 140 * k;
    function poly(pts, col){
      c2.fillStyle = col; c2.beginPath();
      for (var i = 0; i < pts.length; i += 2) {
        if (i) c2.lineTo(ox + pts[i] * k, oy + pts[i + 1] * k); else c2.moveTo(ox + pts[i] * k, oy + pts[i + 1] * k);
      }
      c2.closePath(); c2.fill();
    }
    c2.save(); c2.globalAlpha = alpha;
    c2.fillStyle = '#5b3a22'; c2.fillRect(ox + 45 * k, oy + 118 * k, 10 * k, 20 * k);
    poly([50,40,88,88,12,88], '#1f7a4d');
    poly([50,22,84,66,16,66], '#27965e');
    poly([50,6,76,44,24,44], '#32b873');
    poly([50,0,53,7,61,7,55,12,57,20,50,15,43,20,45,12,39,7,47,7], '#ffd88a');
    [[44,30,3,'#ff5d73'],[58,52,3.4,'#ffd88a'],[38,62,3.4,'#6ec6ff'],[64,78,3.4,'#ff5d73'],[30,84,3.4,'#ffd88a'],[50,96,3.8,'#6ec6ff']].forEach(function(b){
      c2.shadowColor = b[3]; c2.shadowBlur = 16; c2.fillStyle = b[3];
      c2.beginPath(); c2.arc(ox + b[0] * k, oy + b[1] * k, b[2] * k, 0, 6.2832); c2.fill();
    });
    c2.restore();
  }
  function makePredCanvas(text){
    var CW = 1080, CH = 1920, cv2 = document.createElement('canvas');
    cv2.width = CW; cv2.height = CH;
    var c2 = cv2.getContext('2d'), cs = getComputedStyle(document.documentElement);
    function v(nm, d){ return (cs.getPropertyValue(nm) || '').trim() || d; }
    var sky1 = v('--sky1', '#07122b'), sky2 = v('--sky2', '#14204d'), sky3 = v('--sky3', '#3a2a6b'),
        gold = v('--gold', '#ffd88a'), ink = v('--ink', '#f4f8ff'), glow = v('--glow', '255,216,138');

    // Фон в стиле сайта
    var gb = c2.createLinearGradient(0, 0, 0, CH); gb.addColorStop(0, sky1); gb.addColorStop(1, sky2);
    c2.fillStyle = gb; c2.fillRect(0, 0, CW, CH);
    var gr = c2.createRadialGradient(540, 2300, 0, 540, 2300, 1500);
    gr.addColorStop(0, hexA(sky3, .95)); gr.addColorStop(1, hexA(sky3, 0));
    c2.fillStyle = gr; c2.fillRect(0, 0, CW, CH);

    // Блёстки
    var seed = 7;
    function rnd(){ seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    c2.fillStyle = '#fff';
    for (var i = 0; i < 90; i++) {
      c2.globalAlpha = .25 + rnd() * .6;
      c2.beginPath(); c2.arc(rnd() * CW, 120 + rnd() * 1500, 1 + rnd() * 3.2, 0, 6.2832); c2.fill();
    }
    c2.globalAlpha = 1;

    // Деревья
    treeImg(c2, 150, 1800, 260, .85);
    treeImg(c2, 930, 1800, 260, .85);
    treeImg(c2, 540, 1800, 440, 1);

    // Сугроб и подпись
    c2.fillStyle = '#eaf2ff';
    c2.fillRect(0, 1790, CW, CH - 1790);
    for (var x = 0; x <= CW + 80; x += 80) { c2.beginPath(); c2.arc(x, 1790, 60, 0, 6.2832); c2.fill(); }
    c2.textAlign = 'center'; c2.fillStyle = '#1b2a5a';
    c2.font = '600 44px Georgia, "Times New Roman", serif';
    c2.fillText('otschet-2027.vercel.app', 540, 1872);

    // Гирлянда
    var gc = ['#ff5d73', '#ffd88a', '#6ec6ff', '#7dffb0', '#d59bff'], GN = 13, gxs = [], gys = [];
    for (var j = 0; j < GN; j++) { gxs.push(30 + j * (1020 / (GN - 1))); gys.push(36 + Math.sin(j / (GN - 1) * Math.PI * 4) * 16); }
    c2.strokeStyle = '#1b2340'; c2.lineWidth = 4; c2.beginPath();
    for (var j2 = 0; j2 < GN; j2++) { if (j2) c2.lineTo(gxs[j2], gys[j2] - 4); else c2.moveTo(gxs[j2], gys[j2] - 4); }
    c2.stroke();
    for (var j3 = 0; j3 < GN; j3++) {
      var col = gc[j3 % gc.length];
      c2.fillStyle = '#1b2340'; c2.fillRect(gxs[j3] - 6, gys[j3] - 12, 12, 14);
      c2.shadowColor = col; c2.shadowBlur = 30; c2.fillStyle = col;
      c2.beginPath(); c2.ellipse(gxs[j3], gys[j3] + 22, 15, 22, 0, 0, 6.2832); c2.fill();
    }
    c2.shadowBlur = 0; c2.shadowColor = 'transparent';

    // Звезда и заголовок
    c2.shadowColor = 'rgba(' + glow + ',.8)'; c2.shadowBlur = 40; c2.fillStyle = gold;
    starPath(c2, 540, 190, 48, 20);
    c2.font = 'bold 84px Georgia, "Times New Roman", serif';
    c2.fillText('Моё предсказание', 540, 340);
    c2.fillText('на 2027 год', 540, 440);
    c2.shadowBlur = 0; c2.shadowColor = 'transparent';

    // Разделитель
    var gl = c2.createLinearGradient(190, 0, 890, 0);
    gl.addColorStop(0, hexA(gold, 0)); gl.addColorStop(.5, gold); gl.addColorStop(1, hexA(gold, 0));
    c2.fillStyle = gl; c2.fillRect(190, 498, 700, 4);

    // Текст предсказания с автоподбором размера
    var size = 64, lh, lines;
    for (;;) {
      c2.font = 'italic ' + size + 'px Georgia, "Times New Roman", serif';
      lines = wrapLines(c2, text, 880); lh = size * 1.42;
      if (lines.length * lh <= 560 || size <= 34) break;
      size -= 4;
    }
    c2.fillStyle = ink; c2.shadowColor = 'rgba(0,0,0,.45)'; c2.shadowBlur = 14;
    var y0 = 580 + (560 - lines.length * lh) / 2 + lh * .75;
    lines.forEach(function(ln, idx){ c2.fillText(ln, 540, y0 + idx * lh); });
    c2.shadowBlur = 0; c2.shadowColor = 'transparent';
    return cv2;
  }
  function dlCanvas(cv2, name){
    function viaUrl(url, revoke){
      var a = document.createElement('a'); a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      if (revoke) setTimeout(function(){ URL.revokeObjectURL(url); }, 4000);
    }
    if (cv2.toBlob) cv2.toBlob(function(bl){
      if (bl) viaUrl(URL.createObjectURL(bl), true); else viaUrl(cv2.toDataURL('image/png'), false);
    }, 'image/png');
    else viaUrl(cv2.toDataURL('image/png'), false);
  }
  $('pImg').addEventListener('click', function(){
    try {
      dlCanvas(makePredCanvas(curPred || preds[0]), 'prediction-2027.png');
      showToast('Картинка готова!');
    } catch(e){ showToast('Не удалось создать картинку'); }
  });

  // ---------- 6. Режим заставки ----------
  var bEye = $('bEye');
  bEye.addEventListener('click', function(){
    var on = document.body.classList.toggle('saver');
    bEye.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (on) {
      document.querySelectorAll('.modal.on').forEach(closeM);
      if (document.activeElement && document.activeElement.blur && document.activeElement !== bEye) document.activeElement.blur();
      showToast('Режим заставки: нажми 👁️, чтобы вернуть кнопки');
    }
  });

  // ================= Версия 2.0 — Финальный отсчёт =================
  function v2Audio(){
    if (!soundOn || finOn) return null;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      return ac;
    } catch(e){ return null; }
  }

  // ---------- Чокания ----------
  var chCount = null, chBusy = false, bCheers = $('bCheers');
  function chShow(n){
    if (typeof n !== 'number') return;
    chCount = Math.max(chCount || 0, n);
    var a = chCount % 10, b = chCount % 100;
    var w = a > 1 && a < 5 && (b < 12 || b > 14) ? 'раза' : 'раз';
    $('cheersCount').textContent = 'С вами чокнулись по всему миру: ' + chCount.toLocaleString('ru-RU') + ' ' + w + ' 🥂';
  }
  function chRequest(method){
    var ctl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function(){ if (ctl) ctl.abort(); }, 8000);
    return fetch('/api/cheers', { method: method, cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .then(function(r){ if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function(d){ clearTimeout(to); chShow(d.count); }, function(e){ clearTimeout(to); throw e; });
  }
  function clink(){
    var a = v2Audio(); if (!a) return;
    [2093, 2637, 3322, 4186].forEach(function(f, i){
      var t = a.currentTime + .42 + (i % 2) * .03, o = a.createOscillator(), g2 = a.createGain();
      o.frequency.value = f;
      g2.gain.setValueAtTime(.001, t);
      g2.gain.exponentialRampToValueAtTime(.1 / (i + 1), t + .008);
      g2.gain.exponentialRampToValueAtTime(.001, t + 1.1 - i * .15);
      o.connect(g2); g2.connect(a.destination);
      o.onended = function(){ o.disconnect(); g2.disconnect(); };
      o.start(t); o.stop(t + 1.2);
    });
  }
  function glassScene(){
    var box = document.createElement('div'); box.className = 'v2-cheers'; box.setAttribute('aria-hidden', 'true');
    var glass = '<svg viewBox="0 0 60 150"><path class="v2-wine" d="M16 35H44Q45 72 30 78Q15 72 16 35Z"/><path d="M15 8H45Q50 72 30 80Q10 72 15 8ZM30 80V138M12 142H48"/></svg>';
    var html = '<div class="v2-glass l">' + glass + '</div><div class="v2-glass r">' + glass + '</div><div class="v2-flash"></div>';
    for (var i = 0; i < 24; i++) {
      var an = Math.PI * 2 * i / 24, d = 70 + Math.random() * 90;
      html += '<i style="--x:' + (Math.cos(an) * d).toFixed(0) + 'px;--y:' + (Math.sin(an) * d).toFixed(0) + 'px"></i>';
    }
    box.innerHTML = html; document.body.appendChild(box);
    setTimeout(function(){ box.remove(); }, 1800);
  }
  bCheers.addEventListener('click', function(){
    if (chBusy) return;
    chBusy = true; bCheers.disabled = true;
    glassScene(); clink(); unlock('cheers');
    var minWait = new Promise(function(ok){ setTimeout(ok, 1500); });
    var send = chRequest('POST').catch(function(){ showToast('Бокалы звякнули, но счётчик сейчас недоступен'); });
    Promise.all([minWait, send]).then(function(){ chBusy = false; bCheers.disabled = false; });
  });
  chRequest('GET').catch(function(){});

  // ---------- Тосты ----------
  var cheerToasts = [
    'За то, чтобы в 2027-м поводов для тостов было больше, чем понедельников!',
    'Пусть здоровье будет таким крепким, что врачи будут видеть нас только за праздничным столом.',
    'За деньги! Пусть они нас любят и возвращаются, даже когда мы их отпускаем.',
    'За семью — место, где всегда ждут, накормят и спросят, надел ли ты шапку.',
    'За друзей, которые знают о нас всё и всё равно приходят в гости!',
    'Пусть в новом году любовь греет сильнее, чем батареи в декабре.',
    'За удачу! Пусть она не просто улыбается, а переезжает к нам жить.',
    'Пусть наши желания сбываются быстрее, чем исчезают мандарины.',
    'За родителей: пусть они будут здоровы и звонят только с хорошими новостями.',
    'Чтобы зарплата росла так же уверенно, как мы после новогодних салатов!',
    'За тепло в доме, мир за окном и своих людей за столом.',
    'Пусть все проблемы останутся в старом году и не найдут дорогу в новый.',
    'За нас красивых! А кто не согласен, тот ещё не допил свой бокал.',
    'Пусть каждое утро начинается с хорошей мысли, а каждый вечер — с близких рядом.',
    'За отпуск, который мы наконец спланируем не только в мечтах!',
    'Чтобы кошелёк толстел, а заботы худели.',
    'За смелость начать то, что мы откладывали с прошлого (и позапрошлого) января.',
    'Пусть дети радуют, взрослые не скучают, а кот не роняет ёлку.',
    'За любовь, которой не нужен повод, и праздники, которым не нужен конец.',
    'Пусть в 2027-м нам везёт по-крупному, а переживаем мы только по мелочам.',
    'За бабушек и дедушек! Здоровья им столько же, сколько еды они нам накладывают.',
    'Пусть интернет ловит везде, а неприятности нас нигде.',
    'За то, чтобы через год мы собрались тем же составом или даже большим!',
    'Пусть работа приносит радость, а выходные приходят без опозданий.',
    'За чудеса: пусть они случаются, даже когда мы уже сами всё сделали.'
  ];
  var toastIdx = -1;
  function nextCheerToast(){
    var i = Math.floor(Math.random() * (cheerToasts.length - (toastIdx < 0 ? 0 : 1)));
    if (toastIdx >= 0 && i >= toastIdx) i++;
    toastIdx = i;
    var el = $('toastText'); el.textContent = cheerToasts[i];
    el.classList.remove('pulse2'); void el.offsetWidth; el.classList.add('pulse2');
  }
  $('bToast').addEventListener('click', function(){ nextCheerToast(); openM($('toastModal')); });
  $('toastMore').addEventListener('click', nextCheerToast);
  $('toastClose').addEventListener('click', function(){ closeM($('toastModal')); });
  $('toastCopy').addEventListener('click', function(){
    copyText(cheerToasts[toastIdx], function(ok){ showToast(ok ? 'Скопировано!' : 'Не удалось скопировать'); });
  });

  // ---------- Билет в 2027 ----------
  var tkCanvas = null;
  var tkWishes = ['Пусть каждый поворот пути ведёт к хорошим новостям!', 'Багаж тревог не регистрируется. Берите только мечты!',
    'Следующая остановка: здоровье, любовь и удача.', 'Пусть в дороге будет тепло, а на станциях ждут свои.',
    'Курс на достаток и смелые желания!', 'Пусть этот рейс привезёт вас прямо к счастью.'];
  function tkDraw(name){
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
    var x = c.getContext('2d'), cs = getComputedStyle(document.documentElement);
    function v(n, d){ return cs.getPropertyValue(n).trim() || d; }
    var sky1 = v('--sky1', '#07122b'), sky2 = v('--sky2', '#14204d'), sky3 = v('--sky3', '#3a2a6b'),
        gold = v('--gold', '#ffd88a'), ink = v('--ink', '#f4f8ff'), muted = v('--muted', '#a9b9e0'),
        sh1 = v('--sh1', '#1a2757'), sh2 = v('--sh2', '#10193d');
    function grad(y1, y2, a, b){ var g2 = x.createLinearGradient(0, y1, 0, y2); g2.addColorStop(0, a); g2.addColorStop(1, b); return g2; }
    function box(l, t, w, h, r){
      x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r);
      x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath();
    }
    function text(s, y, size, color, max, px){
      x.fillStyle = color;
      do { x.font = size + 'px Georgia, "Times New Roman", serif'; size -= 2; } while (x.measureText(s).width > (max || 820) && size > 16);
      x.fillText(s, px || 540, y);
    }
    x.fillStyle = grad(0, 1920, sky1, sky3); x.fillRect(0, 0, 1080, 1920);
    x.fillStyle = gold;
    for (var i = 0; i < 90; i++) {
      x.globalAlpha = .25 + (i % 5) * .12; x.beginPath();
      x.arc((i * 397) % 1080, (i * 701) % 1920, 2 + i % 4, 0, 7); x.fill();
    }
    x.globalAlpha = 1;
    box(60, 130, 960, 1660, 44); x.fillStyle = grad(130, 1790, sh1, sh2); x.fill();
    x.strokeStyle = gold; x.lineWidth = 5; x.stroke();
    box(82, 152, 916, 1616, 28); x.lineWidth = 2; x.stroke();
    x.textAlign = 'center';
    text('❄  ✦  🎄  ✦  ❄', 260, 52, gold);
    text('БИЛЕТ В 2027 ГОД', 380, 80, gold);
    text('праздничный посадочный талон', 445, 34, muted);
    text('Пассажир', 570, 34, muted);
    text(name, 670, 88, ink);
    x.fillStyle = gold; x.fillRect(190, 720, 700, 3);
    text('Вагон Счастья', 840, 46, muted, 380, 310); text('№ ' + (1 + Math.floor(Math.random() * 12)), 940, 90, gold, 380, 310);
    text('Место 2027', 840, 46, muted, 380, 770); text('кресло ' + (1 + Math.floor(Math.random() * 54)), 940, 70, gold, 380, 770);
    text('Отправление: 31.12.2026   Прибытие: 01.01.2027', 1070, 34, ink);
    // линия отрыва
    x.setLineDash([16, 14]); x.beginPath(); x.moveTo(60, 1160); x.lineTo(1020, 1160); x.stroke(); x.setLineDash([]);
    x.fillStyle = grad(0, 1920, sky1, sky3);
    [60, 1020].forEach(function(px){ x.beginPath(); x.arc(px, 1160, 34, 0, 7); x.fill(); });
    x.font = 'italic 46px Georgia, serif';
    wrapLines(x, tkWishes[Math.floor(Math.random() * tkWishes.length)], 780).forEach(function(line, n){
      x.fillStyle = ink; x.fillText(line, 540, 1300 + n * 68);
    });
    // декоративный штрихкод
    x.fillStyle = gold;
    for (var px = 250, k = 0; px < 820; k++) { var w = 3 + (k * 7) % 11; x.fillRect(px, 1530, w, 110); px += w + 8; }
    text('otschet-2027.vercel.app', 1720, 40, gold);
    return c;
  }
  function tkReset(){ tkCanvas = null; $('tkImg').style.display = 'none'; $('tkImg').removeAttribute('src'); $('tkSave').disabled = true; $('tkWarn').style.display = 'none'; }
  function tkMake(){
    var name = $('tkName').value.replace(/\s+/g, ' ').trim();
    tkReset();
    if (!name) { $('tkWarn').textContent = 'Введите имя пассажира'; $('tkWarn').style.display = 'block'; $('tkName').focus(); return; }
    try {
      tkCanvas = tkDraw(name);
      $('tkImg').src = tkCanvas.toDataURL('image/png'); $('tkImg').style.display = 'block'; $('tkSave').disabled = false;
    } catch(e){ showToast('Не удалось создать картинку'); }
  }
  $('bTicket').addEventListener('click', function(){ tkReset(); openM($('tkModal')); });
  $('tkName').addEventListener('input', tkReset);
  $('tkName').addEventListener('keydown', function(e){ if (e.key === 'Enter') tkMake(); });
  $('tkMake').addEventListener('click', tkMake);
  $('tkSave').addEventListener('click', function(){ if (tkCanvas) dlCanvas(tkCanvas, 'ticket-2027.png'); });
  $('tkClose').addEventListener('click', function(){ closeM($('tkModal')); });

  // ---------- Бенгальский огонь ----------
  var spk = null, bSpark = $('bSpark');
  function crackle(s){
    var a = v2Audio(); if (!a) return;
    if (!s.noise) {
      s.noise = a.createBuffer(1, Math.floor(a.sampleRate * .03), a.sampleRate);
      var d = s.noise.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    }
    var src = a.createBufferSource(), f = a.createBiquadFilter(), g2 = a.createGain();
    src.buffer = s.noise; f.type = 'highpass'; f.frequency.value = 1500 + Math.random() * 3000;
    g2.gain.value = .02 + Math.random() * .08;
    src.connect(f); f.connect(g2); g2.connect(a.destination);
    s.nodes.push(src);
    src.onended = function(){ src.disconnect(); f.disconnect(); g2.disconnect(); s.nodes.splice(s.nodes.indexOf(src), 1); };
    src.start();
  }
  function sparkStop(){
    var s = spk; if (!s) return;
    spk = null;
    cancelAnimationFrame(s.raf); clearInterval(s.snd); clearTimeout(s.end);
    s.nodes.slice().forEach(function(n){ try { n.stop(); } catch(e){} });
    removeEventListener('resize', s.size);
    s.cv.remove(); bSpark.setAttribute('aria-pressed', 'false');
  }
  function sparkStart(){
    var c = document.createElement('canvas'); c.className = 'v2-spark'; c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var x = c.getContext('2d'), W, H, list = [];
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var s = spk = { cv: c, nodes: [] };
    s.size = function(){
      var r = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
      c.width = W * r; c.height = H * r; x.setTransform(r, 0, 0, r, 0, 0);
    };
    s.size(); addEventListener('resize', s.size);
    function frame(){
      var ox = W * .5, oy = H * .58, i, p;
      x.clearRect(0, 0, W, H);
      x.lineCap = 'round';
      x.strokeStyle = '#8a8178'; x.lineWidth = 4; x.beginPath(); x.moveTo(ox, oy); x.lineTo(ox, H); x.stroke();
      for (i = calm ? 1 : 7; i > 0 && list.length < 180; i--) {
        var an = -Math.PI / 2 + (Math.random() - .5) * 4.6, sp = 2 + Math.random() * 6;
        list.push({ x: ox, y: oy, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, l: 1, c: ['#fff6c8', '#ffd24a', '#ff9a2b'][Math.floor(Math.random() * 3)] });
      }
      for (i = list.length - 1; i >= 0; i--) {
        p = list[i]; p.x += p.vx; p.y += p.vy; p.vy += .12; p.l -= .03;
        if (p.l <= 0) { list.splice(i, 1); continue; }
        x.globalAlpha = p.l; x.strokeStyle = p.c; x.lineWidth = 1.8;
        x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * 2.5, p.y - p.vy * 2.5); x.stroke();
      }
      x.globalAlpha = 1;
      var glow = x.createRadialGradient(ox, oy, 0, ox, oy, 46);
      glow.addColorStop(0, '#fff'); glow.addColorStop(.25, 'rgba(255,210,74,.9)'); glow.addColorStop(1, 'rgba(255,154,43,0)');
      x.fillStyle = glow; x.beginPath(); x.arc(ox, oy, 40 + Math.random() * 6, 0, 7); x.fill();
      s.raf = requestAnimationFrame(frame);
    }
    frame();
    s.snd = setInterval(function(){ if (Math.random() < .7) crackle(s); }, 55);
    s.end = setTimeout(sparkStop, 12000);
    bSpark.setAttribute('aria-pressed', 'true');
  }
  bSpark.addEventListener('click', function(){ if (spk) sparkStop(); else { sparkStart(); unlock('spark'); } });

  ready = true;
})();
