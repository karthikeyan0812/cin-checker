// app.js - connects the page to the checker: reads the box, shows the results.

(function () {
  var PAGE_SIZE = 100; // results added by each "Show more"
  var EXAMPLE = ['L17110MH1973PLC019786', 'aab 1234', 'L62099KA2010PTC096843',
                 'U6209OXX2024PTC017378', 'U62090UW2026PTC249626', 'U74999DL2015PTC28765'].join('\n');
  var GROUPS = [
    { status: 'error', title: 'Wrong', icon: 'icon-wrong' },
    { status: 'check', title: 'Please check', icon: 'icon-check' },
    { status: 'valid', title: 'Valid format', icon: 'icon-valid' }
  ];

  function $(id) { return document.getElementById(id); }
  var box = $('numbers');

  var results = [];       // in the order of the pasted list
  var showing = [];       // sorted for the screen, and only the wrong ones if asked
  var shown = 0;
  var onlyWrong = false;
  var checkedText = '';
  var currentRun = 0;     // goes up with every check, so an old one knows to stop

  function plural(n, word) { return n.toLocaleString('en-IN') + ' ' + word + (n === 1 ? '' : 's'); }

  // Always textContent, never innerHTML: pasted text must stay plain text.
  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) { node.className = className; }
    if (text !== undefined) { node.textContent = text; }
    return node;
  }

  function icon(id) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg'), use = document.createElementNS(ns, 'use');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', '#' + id);
    svg.appendChild(use);
    return svg;
  }

  // ---------- Checking, in small batches ----------

  function check() {
    var run = ++currentRun;
    var text = box.value;
    $('changed').hidden = true;
    $('results').hidden = true;
    $('message').textContent = '';

    var isEmpty = !text.trim();
    $('empty').hidden = !isEmpty;
    box.classList.toggle('needs-text', isEmpty);
    if (isEmpty) { $('progress').hidden = true; box.focus(); return; }

    var list = CinChecker.startList(text);
    function work() {
      if (run !== currentRun) { return; } // a newer check has started
      // A hidden tab gets fewer turns from the browser, so do more in each turn
      if (list.next(document.hidden ? 200 : 15)) {
        $('progress').hidden = true;
        checkedText = text;
        finish(list.results);
        return;
      }
      $('progress').hidden = false;
      $('progress').textContent = 'Checking ' + list.done.toLocaleString('en-IN') + ' of ' + plural(list.total, 'line') + '…';
      setTimeout(work, 0);
    }
    work();
  }

  function count(status) { return results.filter(function (r) { return r.status === status; }).length; }

  function finish(newResults) {
    results = newResults;
    onlyWrong = false;
    GROUPS.forEach(function (g) { $('count-' + g.status).textContent = count(g.status).toLocaleString('en-IN'); });
    $('results').hidden = false;
    draw();
    $('summary').focus({ preventScroll: true });
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    $('summary').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  }

  // ---------- Showing the results ----------

  function draw() {
    var wrong = count('error');
    $('only-wrong').hidden = wrong === 0;
    $('only-wrong').setAttribute('aria-pressed', String(onlyWrong));
    $('only-wrong').textContent = onlyWrong ? 'Showing only wrong ones. Show all ' + results.length.toLocaleString('en-IN')
                                            : 'Show only wrong ones (' + wrong.toLocaleString('en-IN') + ')';
    showing = [];
    GROUPS.forEach(function (g) {
      if (onlyWrong && g.status !== 'error') { return; }
      showing = showing.concat(results.filter(function (r) { return r.status === g.status; }));
    });
    $('cards').textContent = '';
    shown = 0;
    showMore();
  }

  function showMore() {
    var page = document.createDocumentFragment(), firstNew = null;
    var end = Math.min(shown + PAGE_SIZE, showing.length);
    for (var i = shown; i < end; i++) {
      if (i === 0 || showing[i].status !== showing[i - 1].status) { page.appendChild(groupHeading(showing[i].status)); }
      var item = card(showing[i]);
      firstNew = firstNew || item;
      page.appendChild(item);
    }
    $('cards').appendChild(page);
    shown = end;
    $('shown').textContent = 'Showing ' + shown.toLocaleString('en-IN') + ' of ' + plural(showing.length, 'result');
    $('more').hidden = shown >= showing.length;
    $('more').textContent = 'Show ' + Math.min(PAGE_SIZE, showing.length - shown) + ' more';
    return firstNew;
  }

  function groupHeading(status) {
    var group = GROUPS.filter(function (g) { return g.status === status; })[0];
    return make('h2', 'group', group.title + ' (' + count(status).toLocaleString('en-IN') + ')');
  }

  function card(r) {
    var group = GROUPS.filter(function (g) { return g.status === r.status; })[0];
    var node = make('article', 'card ' + r.status);
    var top = make('div', 'card-top');
    var badge = make('span', 'badge');
    badge.appendChild(icon(group.icon));
    badge.appendChild(document.createTextNode(r.label));
    top.appendChild(badge);

    // A real number never breaks into two lines. Only long wrong text may wrap.
    var text = r.number.length > 80 ? r.number.slice(0, 80) + '…' : r.number;
    top.appendChild(make('h3', 'number' + (text.length > 24 ? ' long' : ''), text));
    top.appendChild(make('span', 'line', 'Line ' + r.line));
    node.appendChild(top);

    r.reasons.forEach(function (reason) { node.appendChild(make('p', 'reason', reason)); });
    if (r.parts.length) { node.appendChild(partBoxes(r)); }
    if (r.details && r.details.entity === 'LLP') {
      node.appendChild(make('p', 'llp', 'This is an LLP. The state and year are not in the number.'));
    }
    if (r.cleaned.length) { node.appendChild(make('p', 'small', 'What we tidied: ' + r.cleaned.join(' '))); }
    r.notes.forEach(function (note) { node.appendChild(make('p', 'small', note)); });
    return node;
  }

  function partBoxes(r) {
    var list = make('ul', 'parts');
    r.parts.forEach(function (p) {
      var item = make('li', 'part ' + p.status);
      item.appendChild(make('span', 'code', p.code || '–'));
      if (r.status === 'valid') {
        // Small card: one short text. These two have no meaning to decode, so name them.
        item.appendChild(make('span', 'meaning', p.id === 'industry' || p.id === 'serial' ? p.label : p.meaning));
      } else {
        item.appendChild(make('span', 'label', p.label));
        item.appendChild(make('span', 'meaning', p.meaning));
      }
      list.appendChild(item);
    });
    return list;
  }

  // ---------- Copy and download ----------

  function copy() {
    var text = CinExport.toText(results), done = 'Copied all ' + plural(results.length, 'result') + '. You can paste them into Excel.';
    function oldWay() { // for browsers that block the newer way
      var temp = make('textarea', 'off-screen');
      temp.value = text;
      document.body.appendChild(temp);
      temp.select();
      var worked = false;
      try { worked = document.execCommand('copy'); } catch (e) { /* worked stays false */ }
      temp.remove();
      $('copy').focus();
      $('message').textContent = worked ? done : 'Your browser did not allow copying. Please use Download CSV.';
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { $('message').textContent = done; }, oldWay);
    } else { oldWay(); }
  }

  function download() {
    var url = URL.createObjectURL(new Blob([CinExport.toCsv(results)], { type: 'text/csv;charset=utf-8' }));
    var link = make('a');
    link.href = url;
    link.download = 'cin-llpin-results.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
    $('message').textContent = 'The CSV has all ' + plural(results.length, 'result') + '. Look in your Downloads.';
  }

  // ---------- Buttons ----------

  $('check').addEventListener('click', check);
  $('example').addEventListener('click', function () {
    var hasOwnList = box.value.trim() && box.value !== EXAMPLE;
    if (hasOwnList && !window.confirm('This will replace your list with an example. Continue?')) { return; }
    box.value = EXAMPLE;
    check();
  });
  $('only-wrong').addEventListener('click', function () { onlyWrong = !onlyWrong; draw(); });
  $('more').addEventListener('click', function () {
    var firstNew = showMore();
    if (firstNew) { firstNew.tabIndex = -1; firstNew.focus({ preventScroll: true }); }
  });
  $('copy').addEventListener('click', copy);
  $('download').addEventListener('click', download);
  box.addEventListener('input', function () {
    if (box.value.trim()) { $('empty').hidden = true; box.classList.remove('needs-text'); }
    $('changed').hidden = $('results').hidden || box.value === checkedText;
  });
})();
