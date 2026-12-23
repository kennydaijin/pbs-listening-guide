// 単語カードにチェックを付け、選んだ語を「英単語ノート」用にコピーする。
// index.html は毎日作り直されるが、このファイルはカードの class 名だけを頼りに動く:
//   .vocab-panel[data-date] > .vocab-card > .vocab-word / .vocab-meaning / .vocab-explanation / .vocab-example
(function () {
  var APP = 'https://claude.ai/artifact/Muxkv2SzAcoQLhECcAvFEJ';
  var KEY = 'evn-pick-v1';
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var sel = {};
  try { sel = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { sel = {}; }
  function store() { try { localStorage.setItem(KEY, JSON.stringify(sel)); } catch (e) {} }
  function source(d) {
    var p = String(d || '').split('-');
    return p.length === 3 ? 'PBS News Hour full episode, ' + MONTHS[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0] : 'PBS News Hour';
  }

  var st = document.createElement('style');
  st.textContent =
    '.vocab-card{position:relative}' +
    '.vocab-card.picked{outline:2px solid var(--accent,#d63a22);outline-offset:-2px}' +
    '.pick{display:flex;align-items:center;gap:8px;margin-top:10px;min-height:40px;font-size:.85rem;color:var(--text-dim,#666);cursor:pointer;user-select:none}' +
    '.pick input{width:20px;height:20px;accent-color:var(--accent,#d63a22);margin:0}' +
    '#pickbar{position:fixed;left:0;right:0;bottom:0;z-index:50;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;padding:10px max(12px,env(safe-area-inset-left,0px)) max(10px,env(safe-area-inset-bottom,0px));background:var(--text,#222);color:var(--bg,#fff);box-shadow:0 -4px 16px rgba(0,0,0,.2)}' +
    '#pickbar[hidden]{display:none}' +
    '#pickbar button,#pickbar a{min-height:44px;padding:0 16px;border:0;border-radius:10px;font:inherit;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;text-decoration:none}' +
    '#pickbar .go{background:var(--accent,#d63a22);color:#fff}' +
    '#pickbar .sub{background:transparent;color:inherit;border:1px solid currentColor}' +
    '#pickbar textarea{flex:1 1 100%;min-height:80px;font-size:14px;border-radius:8px;padding:8px}' +
    '#pickbar .msg{flex:1 1 100%;text-align:center;font-size:.85rem}';
  document.head.appendChild(st);

  var bar = document.createElement('div');
  bar.id = 'pickbar';
  bar.hidden = true;
  bar.innerHTML = '<span id="pickn"></span><button type="button" class="go" id="pickcopy">選んだ語をコピー</button>' +
    '<button type="button" class="sub" id="pickclear">選択を解除</button><a class="sub" href="' + APP + '" target="_blank" rel="noopener">英単語ノートを開く</a>' +
    '<div class="msg" id="pickmsg"></div>';
  document.body.appendChild(bar);
  var n = document.getElementById('pickn'), msg = document.getElementById('pickmsg');

  var boxes = [];
  function update() {
    var k = Object.keys(sel).length;
    bar.hidden = k === 0;
    n.textContent = k + '語を選択中';
    document.body.style.paddingBottom = k ? '120px' : '';
  }

  document.querySelectorAll('.vocab-panel .vocab-card').forEach(function (c) {
    var panel = c.closest('.vocab-panel');
    var date = panel ? panel.getAttribute('data-date') || '' : '';
    function g(cl) { var e = c.querySelector('.' + cl); return e ? e.textContent.trim() : ''; }
    var item = { word: g('vocab-word'), meaning: g('vocab-meaning'), note: g('vocab-explanation'), example: g('vocab-example'), date: date, source: source(date) };
    if (!item.word) return;
    var id = date + '|' + item.word;
    var lab = document.createElement('label');
    lab.className = 'pick';
    var cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = !!sel[id];
    lab.appendChild(cb);
    lab.appendChild(document.createTextNode('英単語ノートに入れる'));
    c.appendChild(lab);
    c.classList.toggle('picked', cb.checked);
    cb.addEventListener('change', function () {
      if (cb.checked) sel[id] = item; else delete sel[id];
      c.classList.toggle('picked', cb.checked);
      msg.textContent = '';
      store(); update();
    });
    boxes.push({ id: id, cb: cb, card: c });
  });

  function text() {
    var list = Object.keys(sel).map(function (k) { return sel[k]; });
    return '#英単語ノート取り込み ' + list.length + '語\n' + JSON.stringify(list);
  }
  function manual(t) {
    var ta = bar.querySelector('textarea') || document.createElement('textarea');
    ta.value = t; ta.readOnly = true;
    if (!ta.parentNode) bar.insertBefore(ta, msg);
    ta.focus(); ta.select();
    msg.textContent = '自動でコピーできませんでした。上の枠の文字を長押し（または Ctrl+C）でコピーしてください。';
  }
  document.getElementById('pickcopy').addEventListener('click', function () {
    var t = text();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () {
        msg.textContent = 'コピーしました。英単語ノートの「単語帳」→「まとめて取り込む」に貼り付けてください。貼り付けたら「選択を解除」を押してください。';
      }, function () { manual(t); });
    } else manual(t);
  });
  document.getElementById('pickclear').addEventListener('click', function () {
    sel = {}; store();
    boxes.forEach(function (b) { b.cb.checked = false; b.card.classList.remove('picked'); });
    var ta = bar.querySelector('textarea'); if (ta) ta.remove();
    msg.textContent = '';
    update();
  });
  update();
})();
