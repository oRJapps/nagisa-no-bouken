// トップページ：CM の再生と、スタート画面の「BGM」「スコア」のボタン（どちらも、ゲームの画面と同じ保存場所を使う）
(function () {
  var $ = function (id) { return document.getElementById(id); }, get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  // スコア：ベストの記録を、この場で見せる
  var dlg = $('best');
  if (dlg.showModal) $('goScore').addEventListener('click', function (e) {
    e.preventDefault(); $('bestText').textContent = (parseInt(get('bridgeTargetBest'), 10) || 0) + 'pt / ' + (parseInt(get('bridgeTargetBestM'), 10) || 0) + 'm'; dlg.showModal();
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  // 絵の文字のとおり、スペースキーでも始める（ページの一番上にいて、ボタンなどを選んでいない時だけ。下では、いつもどおりスクロールする）
  addEventListener('keydown', function (e) {
    if (e.code === 'Space' && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey && e.target === document.body && scrollY < 40 && !dlg.open) { e.preventDefault(); location.href = 'play.html'; }
  });
  // BGM：押した時に初めて曲を読み込む。ON・OFF はゲームにも引きつぐ
  var b = $('bgm'), ac = null, gain = null, on = false, loading = false;
  b.hidden = !(window.AudioContext && window.fetch);
  function show() { b.textContent = loading ? 'BGM …' : on ? 'BGM ON' : 'BGM OFF'; b.classList.toggle('off', !on); b.setAttribute('aria-pressed', String(on)); if (gain) gain.gain.setTargetAtTime(on ? 0.5 : 0, ac.currentTime, on ? 0.3 : 0.05); }
  function load() {
    loading = true; show(); ac = new AudioContext();
    var s = document.createElement('script'); s.src = 'vendor/bgm.js?v=50';
    s.onerror = fail;
    s.onload = function () {
      fetch(window.BGM.uri).then(function (r) { return r.arrayBuffer(); }).then(function (d) { return ac.decodeAudioData(d); }).then(function (buf) {
        var n = ac.createBufferSource(); gain = ac.createGain(); gain.gain.value = 0; n.buffer = buf; n.loop = true; n.loopStart = window.BGM.start; n.loopEnd = window.BGM.end;
        n.connect(gain); gain.connect(ac.destination); n.start(); loading = false; show();
      }).catch(fail);
    };
    document.head.appendChild(s);
  }
  function fail() { loading = false; on = false; ac = null; show(); }
  b.addEventListener('click', function () {
    if (loading) return;
    on = !on; try { localStorage.setItem('nagisaBgm', on ? 'on' : 'off'); } catch (e) {}
    if (on && !gain) load(); else { if (on) ac.resume(); show(); }
  });
  // CM：絵の上の大きなボタンで始める（なぎさの顔にかからない、右の空の所）。始めるまで、下の操作の帯は出さない。CM の音と重ならないように、BGM は止める（ゲームに引きつぐ設定は変えない）
  var v = $('cmv'), go = $('cmgo');
  go.hidden = false; v.controls = false;
  go.addEventListener('click', function () { var p = v.play(); if (p) p.catch(function () { v.controls = true; }); v.focus(); });
  v.addEventListener('play', function () { go.hidden = true; v.controls = true; if (on) { on = false; show(); } });
  document.addEventListener('visibilitychange', function () { if (ac) { if (document.hidden) ac.suspend(); else ac.resume(); } });
})();
