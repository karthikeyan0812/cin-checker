// tests.js - known good and bad numbers, with the exact answer we expect.
// Run it by opening tests.html in a browser, or with: node js/tests.js

(function () {
  var inNode = typeof module !== 'undefined';
  var codes = inNode ? require('./codes.js') : CIN_CODES;
  var checker = inNode ? require('./checker.js') : CinChecker;
  var exporter = inNode ? require('./export.js') : CinExport;
  var YEAR = { currentYear: 2026 }; // fixed, so the tests give the same answer every year
  var CONFIRM = ' The format is right, but please confirm this number on the MCA website.';

  var lines = [], passed = 0, failed = 0;
  function group(name) { lines.push('', name); }
  function same(name, got, want) {
    if (JSON.stringify(got) === JSON.stringify(want)) { passed++; lines.push('  PASS  ' + name); }
    else {
      failed++;
      lines.push('  FAIL  ' + name, '        expected: ' + JSON.stringify(want), '        got:      ' + JSON.stringify(got));
    }
  }
  function check(input) { return checker.checkNumber(input, YEAR); }
  function good(name, input, state, year, type) {
    var r = check(input), d = r.details || {};
    same(name, [r.status, d.state, d.year, d.companyType], ['valid', state, year, codes.types[type].name]);
  }
  function odd(name, input, reasons) { var r = check(input); same(name, [r.status, r.reasons], ['check', reasons]); }
  function bad(name, input, reasons) { var r = check(input); same(name, [r.status, r.reasons, r.details], ['error', reasons, null]); }
  function tidied(name, input, number, cleaned) {
    var r = check(input); same(name, [r.status, r.number, r.cleaned], ['valid', number, cleaned]);
  }

  group('CINs of companies found on public pages');
  good('Reliance, listed public', 'L17110MH1973PLC019786', 'Maharashtra', '1973', 'PLC');
  good('Nuclear Power Corporation, government', 'U40104MH1987GOI149458', 'Maharashtra', '1987', 'GOI');
  good('Coca-Cola India, Pune code', 'U15549PN1992FTC065522', 'Maharashtra', '1992', 'FTC');
  good('FTL Nidhi, PLN type', 'U64199TS2023PLN171970', 'Telangana', '2023', 'PLN');
  good('Uttarakhand, UT code', 'U62091UT2024PTC017378', 'Uttarakhand', '2024', 'PTC');
  good('Odisha OPC, OD code', 'U62013OD2024OPC045904', 'Odisha', '2024', 'OPC');
  good('Coimbatore, TZ code', 'U62099TZ2026PTC038601', 'Tamil Nadu', '2026', 'PTC');
  good('2026 code DC', 'U46309DC2026PTC473883', 'Delhi', '2026', 'PTC');
  good('2026 code UW', 'U62090UW2026PTC249626', 'Uttar Pradesh', '2026', 'PTC');
  good('2026 code MR', 'U38210MR2026PTC475162', 'Maharashtra', '2026', 'PTC');
  good('2026 code WR', 'U62090WR2026PTC292761', 'West Bengal', '2026', 'PTC');
  same('Listed / Unlisted is read from the first letter',
    [check('L17110MH1973PLC019786').details.listing, check('U40104MH1987GOI149458').details.listing], ['Listed', 'Unlisted']);

  group('Code lists');
  same('47 state codes and 13 company types', [Object.keys(codes.states).length, Object.keys(codes.types).length], [47, 13]);
  var notAccepted = [];
  Object.keys(codes.states).forEach(function (s) {
    Object.keys(codes.types).forEach(function (t) {
      var r = check('U62099' + s + '2020' + t + '123456');
      if (r.status !== 'valid' || r.details.state !== codes.states[s].state || r.details.companyType !== codes.types[t].name) { notAccepted.push(s + t); }
    });
  });
  same('Every state with every type is accepted (611 numbers)', notAccepted, []);
  function flagged(list) { return Object.keys(list).filter(function (k) { return list[k].notConfirmed; }).sort(); }
  same('Exactly 6 codes are marked not confirmed', flagged(codes.states).concat(flagged(codes.types)), ['DD', 'DN', 'LH', 'ME', 'SK', 'FLC']);
  good('A 2026 code with an older year is fine', 'U62099MR2015PTC123456', 'Maharashtra', '2015', 'PTC');

  group('Please check: right format, but odd');
  ['PTC', 'OPC', 'FTC', 'GAT', 'ULT'].forEach(function (t) {
    odd('Listed but private: ' + t, 'L62099KA2010' + t + '096843', ['The first letter L says this company is listed, but ' + t +
      ' says it is a private company. Private companies are not normally listed on a stock exchange.' + CONFIRM]);
  });
  odd('Year before 1850', 'U62099WB1849PLC000123', ["The year is 1849. India's first law for registering companies came in 1850, so this is very unusual." + CONFIRM]);
  good('Year 1850 itself is fine', 'U62099WB1850PLC000123', 'West Bengal', '1850', 'PLC');
  odd('Registration number all zeros', 'U62099KA2010PTC000000', ['The registration number is all zeros, which is very unusual.' + CONFIRM]);
  odd('LLPIN all zeros', 'AAB-0000', ['The number part is all zeros, which is very unusual.' + CONFIRM]);
  same('Two odd things give two reasons', check('L62099KA2010PTC000000').reasons.length, 2);
  same('Details are still shown for Please check', check('L62099KA2010PTC096843').details.state, 'Karnataka');

  group('Cleaning: accepted, and the user is told');
  tidied('Small letters', 'l17110mh1973plc019786', 'L17110MH1973PLC019786', ['Changed small letters to capital letters.']);
  tidied('Spaces', '  L17110 MH 1973 PLC 019786 ', 'L17110MH1973PLC019786', ['Removed extra spaces.']);
  tidied('Hidden character', '\u200BL17110MH1973PLC019786', 'L17110MH1973PLC019786', ['Removed hidden characters that came with copy-paste.']);
  tidied('LLPIN without hyphen', 'AAB1234', 'AAB-1234', ['Added the missing hyphen.']);
  tidied('LLPIN with a long dash', 'AAB\u20131234', 'AAB-1234', ['Changed a long dash to a normal hyphen.']);
  tidied('LLPIN with three things to tidy', ' aab 1234', 'AAB-1234',
    ['Removed extra spaces.', 'Changed small letters to capital letters.', 'Added the missing hyphen.']);
  tidied('Nothing to clean', 'AAB-1234', 'AAB-1234', []);

  group('LLPIN');
  same('State, year and listing are not guessed', (function (d) { return [d.entity, d.state, d.year, d.listing]; })(check('AAB-1234').details),
    ['LLP', 'Not in the number', 'Not in the number', 'Not in the number']);
  bad('Letter O in the number part', 'AAB-123O', ['Character 8 is the letter O, it should be a number. Did you mean 0?']);
  bad('Number 8 in the letter part', 'AA8-1234', ['Character 3 is the number 8, it should be a letter. Did you mean B?']);
  bad('One digit missing', 'AAB-123', ['The number part has 3 digits ("123"), it should have 4. 1 is missing.']);
  bad('Hyphen in the wrong place', 'AA-B1234', ['Character 3 is a hyphen (-) in the wrong place. An LLPIN has one hyphen, after the first 3 letters.']);
  bad('Two hyphens', 'AAB--1234', ['Character 5 is a hyphen (-) in the wrong place. An LLPIN has one hyphen, after the first 3 letters.']);
  bad('State-style number is not an LLPIN', 'MH-123456', ['The letter part has 2 letters ("MH"), it should have 3. 1 is missing.',
    'The number part has 6 digits ("123456"), it should have 4. 2 are extra.']);

  group('Errors: one mistake');
  bad('Letter O instead of 0', 'L171O0MH1973PLC019786', ['Character 5 is the letter O, it should be a number. Did you mean 0?']);
  bad('A letter with no lookalike', 'L171X0MH1973PLC019786', ['Character 5 is the letter X, it should be a number.']);
  bad('Number in the state code', 'U621000R2010PTC096843', ['Character 7 is the number 0, it should be a letter. Did you mean O?']);
  bad('K1 means KL', 'U62100K12010PTC096843', ['Character 8 is the number 1, it should be a letter. Did you mean L?']);
  bad('First letter wrong', 'X17110MH1973PLC019786', ['Character 1 is the letter X, it should be L (listed) or U (unlisted).']);
  bad('First letter is the number 1', '117110MH1973PLC019786', ['Character 1 is the number 1, it should be L (listed) or U (unlisted). Did you mean L?']);
  bad('Unknown state', 'U62099XX2010PTC096843', ['Characters 7 and 8 are "XX". This is not a state code we know.']);
  bad('CG instead of CT', 'U62099CG2010PTC096843', ['Characters 7 and 8 are "CG". This is not a state code we know. Did you mean CT (Chhattisgarh)?']);
  bad('HM instead of MH', 'U62099HM2010PTC096843', ['Characters 7 and 8 are "HM". This is not a state code we know. Did you mean MH (Maharashtra)?']);
  bad('PVT instead of PTC', 'U62099KA2010PVT096843', ['Characters 13 to 15 are "PVT". This is not a company type we know. Did you mean PTC (Private limited company)?']);
  bad('Unknown type', 'U62099KA2010XYZ096843', ['Characters 13 to 15 are "XYZ". This is not a company type we know.']);
  bad('Year in the future', 'U62099KA2027PTC096843', ['The year is 2027, which is in the future.']);
  good('This year is fine', 'U62099KA2026PTC096843', 'Karnataka', '2026', 'PTC');
  bad('First letter missing', '17110MH1973PLC019786', ['The first letter is missing. It should be L (listed) or U (unlisted).']);
  bad('Industry digit missing', 'L1711MH1973PLC019786', ['The industry code has 4 digits ("1711"), it should have 5. 1 is missing.']);
  bad('Last digit missing', 'L17110MH1973PLC01978', ['The registration number has 5 digits ("01978"), it should have 6. 1 is missing.']);
  bad('One digit extra', 'L17110MH1973PLC0197866', ['The registration number has 7 digits ("0197866"), it should have 6. 1 is extra.']);
  bad('State letter missing', 'L17110M1973PLC019786', ['The state code has 1 letter ("M"), it should have 2. 1 is missing.']);
  bad('Comma at the end', 'L17110MH1973PLC019786,', ['Character 22 is a comma (,). It should not be here, please remove it.']);
  bad('Letter from another script', 'L17110M\u041D1973PLC019786', ['Character 8 is "\u041D", which is not an English letter or number, it should be a letter.']);

  group('Errors: two or three mistakes, all shown');
  bad('Letter, state and type', 'L171O0XX1973PLX019786', [
    'Character 5 is the letter O, it should be a number. Did you mean 0?',
    'Characters 7 and 8 are "XX". This is not a state code we know.',
    'Characters 13 to 15 are "PLX". This is not a company type we know. Did you mean PLC (Public limited company) or PLN (Nidhi company (public))?']);
  bad('First letter, year and last digit', 'X17110MH2091PLC01978S', [
    'Character 1 is the letter X, it should be L (listed) or U (unlisted).',
    'The year is 2091, which is in the future.',
    'Character 21 is the letter S, it should be a number. Did you mean 5?']);
  bad('A digit missing and a wrong state', 'L1711CG1973PLC019786', [
    'The industry code has 4 digits ("1711"), it should have 5. 1 is missing.',
    'Characters 6 and 7 are "CG". This is not a state code we know. Did you mean CT (Chhattisgarh)?']);
  bad('21 characters, but one missing and one extra', 'L17110MH197PLC0197866', [
    'The year has 3 digits ("197"), it should have 4. 1 is missing.',
    'The registration number has 7 digits ("0197866"), it should have 6. 1 is extra.']);
  bad('Hyphens inside a CIN', 'L17110-MH1973-PLC019786', [
    'Character 7 is a hyphen (-). It should not be here, please remove it.',
    'Character 14 is a hyphen (-). It should not be here, please remove it.']);
  bad('Two mistakes in one code', 'U62099X02010PTC096843', [
    'Character 8 is the number 0, it should be a letter.',
    'The other letters in the state code ("X0") also do not match any code we know.']);
  bad('LLPIN with two mistakes', 'A8B-12O4', [
    'Character 2 is the number 8, it should be a letter. Did you mean B?',
    'Character 7 is the letter O, it should be a number. Did you mean 0?']);

  group('We suggest, but never change a wrong character');
  same('The number still has the letter O', check('l171o0mh1973plc019786').number, 'L171O0MH1973PLC019786');

  group('Not a CIN or LLPIN');
  function looksLike(what) { return ['This looks like ' + what + '. This page checks only CIN and LLPIN.']; }
  bad('PAN', 'ABCDE1234F', looksLike('a PAN'));
  bad('GSTIN', '27ABCDE1234F1Z5', looksLike('a GSTIN (GST number)'));
  bad('Foreign company number', 'F01234', looksLike('a foreign company number (FCRN)'));
  bad('Only the registration number', '019786', looksLike('only the registration number, not the full CIN'));
  ['Reliance Industries Ltd', 'Infosys', 'hello', '12', 'L17110MH1973'].forEach(function (text) {
    var r = check(text);
    same('Plain text: ' + text, [r.status, r.type, r.reasons.length, r.reasons[0].indexOf('This does not look like')], ['error', null, 1, 0]);
  });
  bad('Two numbers on one line', 'L17110MH1973PLC019786, AAB-1234', ['This line has 2 numbers. Please put each number on its own line.']);
  bad('Company name with the number', 'Reliance L17110MH1973PLC019786', ['This line has other text along with the number L17110MH1973PLC019786. Please keep only the number.']);

  group('Lists');
  var list = checker.checkList('L17110MH1973PLC019786\r\n\r\n  \r\naab1234\r\nl17110mh1973plc019786\r\nAAB-1234\r\n', YEAR);
  same('Empty lines are skipped, line numbers stay right', list.map(function (r) { return r.line; }), [1, 4, 5, 6]);
  same('Repeats get a note', list.map(function (r) { return r.notes; }), [[], [], ['Same number as line 1.'], ['Same number as line 4.']]);
  same('A repeat is not marked odd', list.map(function (r) { return r.status; }), ['valid', 'valid', 'valid', 'valid']);
  same('An empty box gives an empty list', checker.checkList('', YEAR), []);

  group('CIN cut into parts, for the cards on the page');
  function parts(input) { return check(input).parts.map(function (p) { return [p.code, p.status, p.meaning]; }); }
  same('Valid CIN', parts('U62090UW2026PTC249626'), [['U', 'valid', 'Unlisted'], ['62090', 'valid', 'Main business'],
    ['UW', 'valid', 'Uttar Pradesh (Noida office)'], ['2026', 'valid', 'Started in 2026'], ['PTC', 'valid', 'Private limited company'], ['249626', 'valid', 'Unique number']]);
  same('Wrong CIN: only the wrong parts are marked', parts('U6209OXX2024PTC01737'), [['U', 'valid', 'Unlisted'], ['6209O', 'error', 'Has a letter O'],
    ['XX', 'error', 'Not a known state'], ['2024', 'valid', 'Started in 2024'], ['PTC', 'valid', 'Private limited company'], ['01737', 'error', '1 digit missing']]);
  same('Listed but private: L and PTC are marked', parts('L62099KA2010PTC096843').map(function (p) { return p[1]; }), ['check', 'valid', 'valid', 'valid', 'check', 'valid']);
  same('Missing first letter', parts('17110MH1973PLC019786')[0], ['', 'error', 'Missing']);
  same('LLPIN has no parts', check('AAB-1234').parts, []);

  group('Small batches, copy and CSV');
  var long = [], n;
  for (n = 0; n < 300; n++) { long.push(n % 3 ? 'U6209OXX2024PTC' + n : n % 2 ? '' : 'AAB-' + (1000 + n)); }
  var batch = checker.startList(long.join('\n'), YEAR), calls = 1;
  while (!batch.next(0)) { calls++; }
  same('Batches give the same answer as one go', batch.results, checker.checkList(long.join('\n'), YEAR));
  same('One line per batch when there is no time', calls, 300);
  var csv = exporter.toCsv(checker.checkList('L17110MH1973PLC019786\n\n=HYPERLINK("x")', YEAR)).split('\r\n');
  same('CSV row', csv[1], '"1","L17110MH1973PLC019786","L17110MH1973PLC019786","Valid format","","","","Company","Listed","Maharashtra","1973","Public limited company"');
  same('CSV: pasted text cannot run as a formula in Excel', csv[2].indexOf('"3","\'=HYPERLINK(""x"")"'), 0);
  same('Copy has a heading and one row per result', exporter.toText(checker.checkList('AAB-1234\nAAB-1235', YEAR)).split('\n').length, 3);

  group('Every place, wrong kind of character');
  var missed = [], base = 'L17110MH1973PLC019786';
  for (var i = 0; i < base.length; i++) {
    var swap = /[0-9]/.test(base[i]) ? 'X' : '7';
    var r = check(base.slice(0, i) + swap + base.slice(i + 1));
    if (r.status !== 'error' || r.reasons.length !== 1 || r.reasons[0].indexOf('Character ' + (i + 1) + ' is ') !== 0) { missed.push([i + 1, r.reasons]); }
  }
  same('All 21 places: one message, right place', missed, []);
  missed = [];
  for (i = 0; i < base.length; i++) {
    r = check(base.slice(0, i) + base.slice(i + 1));
    if (r.status !== 'error' || r.reasons.length !== 1 || !/missing/.test(r.reasons[0])) { missed.push([i + 1, r.reasons]); }
  }
  same('Any one character missing: one message', missed, []);

  lines.push('', passed + ' passed, ' + failed + ' failed');
  var report = lines.join('\n').trim();
  if (inNode) { console.log(report); process.exitCode = failed ? 1 : 0; }
  else { document.getElementById('report').textContent = report; }
})();
