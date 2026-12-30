// checker.js - the rules. A number goes in, a plain result comes out.
// It does not touch the page and does not use the internet.
//
//   CinChecker.checkNumber('L17110MH1973PLC019786')  -> one result
//   CinChecker.checkList('one number per line')      -> a list of results
//
// Each result has:
//   status   'valid', 'check' or 'error'
//   label    'Valid format', 'Please check' or 'Wrong'
//   type     'CIN', 'LLPIN' or null (could not tell)
//   number   the number after cleaning. "Character 5" counts in this one.
//   reasons  why it is "Please check" or "Wrong". All of them, not just the first.
//   cleaned  what we tidied up, so the user knows
//   notes    other information, such as "Same number as line 1."
//   details  state, year and so on. Empty (null) when there is an error.
//   parts    a CIN cut into its 6 parts, also when it is wrong. Empty for an LLPIN.

var CinChecker = (function () {
  var codes = (typeof module !== 'undefined') ? require('./codes.js') : CIN_CODES;

  var LABELS = { valid: 'Valid format', check: 'Please check', error: 'Wrong' };
  var CONFIRM = 'The format is right, but please confirm this number on the MCA website.';
  var OLDEST_YEAR = 1850; // year of the first Indian law for registering companies

  var CIN_PARTS = [
    { id: 'listing',  name: 'first letter', label: 'Listed or not', size: 1, kind: 'letter' },
    { id: 'industry', name: 'industry code', label: 'Industry code', size: 5, kind: 'digit' },
    { id: 'state',    name: 'state code', label: 'State', size: 2, kind: 'letter', list: codes.states, mistakes: codes.commonMistakes.states },
    { id: 'year',     name: 'year', label: 'Year started', size: 4, kind: 'digit' },
    { id: 'type',     name: 'company type', label: 'Company type', size: 3, kind: 'letter', list: codes.types, mistakes: codes.commonMistakes.types },
    { id: 'serial',   name: 'registration number', label: 'Registration no.', size: 6, kind: 'digit' }
  ];
  var LLPIN_PARTS = [
    { id: 'letters', name: 'letter part', size: 3, kind: 'letter' },
    { id: 'digits',  name: 'number part', size: 4, kind: 'digit' }
  ];

  // Letters and numbers that look alike
  var LOOKS_LIKE_DIGIT = { O: '0', I: '1', L: '1', Z: '2', S: '5', G: '6', B: '8' };
  var LOOKS_LIKE_LETTER = { 0: 'O', 1: 'I', 2: 'Z', 5: 'S', 6: 'G', 8: 'B' };
  var CODE_LOOKALIKES = { 0: 'ODQ', 1: 'IL', 2: 'Z', 4: 'A', 5: 'S', 6: 'G', 8: 'B' };

  var SYMBOLS = {
    '-': 'a hyphen (-)', ',': 'a comma (,)', '.': 'a full stop (.)', '/': 'a slash (/)',
    '_': 'an underscore (_)', ':': 'a colon (:)', ';': 'a semicolon (;)', "'": "a quote mark (')", '"': 'a quote mark (")'
  };

  function has(obj, key) { return Object.prototype.hasOwnProperty.call(obj, key); }
  function isLetter(ch) { return /^[A-Z]$/.test(ch); }
  function isDigit(ch) { return /^[0-9]$/.test(ch); }
  function fits(ch, kind) { return kind === 'letter' ? isLetter(ch) : isDigit(ch); }
  function textOf(chars) { return chars.map(function (c) { return c.ch; }).join(''); }

  function describe(ch) {
    if (isLetter(ch)) { return 'the letter ' + ch; }
    if (isDigit(ch)) { return 'the number ' + ch; }
    if (has(SYMBOLS, ch)) { return SYMBOLS[ch]; }
    return '"' + ch + '", which is not an English letter or number';
  }

  // ---------- Cleaning: only safe changes, and every one is reported ----------

  function clean(input) {
    var text = String(input), notes = [], next;

    next = text.replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF\u00AD]/g, '');
    if (next !== text) { notes.push('Removed hidden characters that came with copy-paste.'); }
    text = next;

    next = text.replace(/\s+/g, '');
    if (next !== text) { notes.push('Removed extra spaces.'); }
    text = next;

    // Only a to z. Letters from other scripts are left alone and reported as errors.
    next = text.replace(/[a-z]/g, function (c) { return c.toUpperCase(); });
    if (next !== text) { notes.push('Changed small letters to capital letters.'); }
    text = next;

    next = text.replace(/[\u2010-\u2015\u2212]/g, '-');
    if (next !== text) { notes.push('Changed a long dash to a normal hyphen.'); }

    return { text: next, notes: notes };
  }

  // ---------- Splitting: find the best way to cut the number into its parts ----------
  // If one character is missing, everything after it moves by one place. So we try
  // different cuts and keep the one that needs the fewest corrections. That way one
  // missing character gives one message, not ten.

  // Looks at one part. If it is too long, characters that clearly do not belong are
  // treated as extra. "cost" is roughly how many mistakes this cut would mean.
  function readPart(part, chars) {
    var tooMany = chars.length - part.size;
    var extra = [], kept = [], wrong = [], cost = 0;

    // Symbols are the first to go, then letters among digits (or the reverse)
    [function (ch) { return !isLetter(ch) && !isDigit(ch); },
     function (ch) { return !fits(ch, part.kind); }].forEach(function (test) {
      chars.forEach(function (c) {
        if (extra.length < tooMany && extra.indexOf(c) < 0 && test(c.ch)) { extra.push(c); }
      });
    });
    chars.forEach(function (c) { if (extra.indexOf(c) < 0) { kept.push(c); } });

    kept.forEach(function (c) {
      if (!fits(c.ch, part.kind)) {
        wrong.push(c);
        cost += has(part.kind === 'digit' ? LOOKS_LIKE_DIGIT : CODE_LOOKALIKES, c.ch) ? 0.8 : 1;
      }
    });
    extra.forEach(function (c) { cost += isLetter(c.ch) || isDigit(c.ch) ? 1.3 : 1; });
    var gap = Math.abs(kept.length - part.size);
    if (gap) { cost += 1.2 + 0.5 * (gap - 1); }

    var word = textOf(kept), piece = { part: part, all: textOf(chars), kept: kept, extra: extra, wrong: wrong, text: word };
    if (!gap && part.list && !has(part.list, word) &&
        (!wrong.length || !matchingCodes(piece, false).length)) { cost += 0.9; }
    if (!gap && !wrong.length && part.id === 'listing' && word !== 'L' && word !== 'U') { cost += 0.9; }
    piece.cost = cost;
    return piece;
  }

  var CIN_SHAPE = /^[A-Z][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/;

  function split(parts, chars) {
    // Shortcut: letters and digits are all in the right places, so there is only one
    // sensible cut. Most numbers are like this, and it makes long lists much faster.
    if (parts === CIN_PARTS && CIN_SHAPE.test(textOf(chars))) {
      var from = 0;
      return { cost: 0, pieces: parts.map(function (part) {
        from += part.size;
        return readPart(part, chars.slice(from - part.size, from));
      }) };
    }

    var best = [{ cost: 0, pieces: [] }]; // best[n] = best cut that uses the first n characters
    parts.forEach(function (part) {
      var next = [];
      best.forEach(function (soFar, start) {
        for (var size = 0; size <= part.size + 3 && start + size <= chars.length; size++) {
          var piece = readPart(part, chars.slice(start, start + size));
          var end = start + size, cost = soFar.cost + piece.cost;
          if (!next[end] || cost < next[end].cost) {
            next[end] = { cost: cost, pieces: soFar.pieces.concat(piece) };
          }
        }
      });
      best = next;
    });
    return best[chars.length] || null;
  }

  // An LLPIN has only two parts, and a hyphen is a strong hint about where to cut.
  function splitLlpin(allChars) {
    var chars = allChars.filter(function (c) { return c.ch !== '-'; });
    var hyphens = allChars.filter(function (c) { return c.ch === '-'; });
    var best = null;
    for (var n = 0; n <= chars.length; n++) {
      var left = readPart(LLPIN_PARTS[0], chars.slice(0, n)), right = readPart(LLPIN_PARTS[1], chars.slice(n));
      var before = n ? chars[n - 1].pos : 0, after = n < chars.length ? chars[n].pos : Infinity;
      var middle = hyphens.filter(function (c) { return c.pos > before && c.pos < after; })[0] || null;
      var cost = left.cost + right.cost + (hyphens.length && !middle ? 1 : 0);
      if (!best || cost < best.cost) {
        best = { cost: cost, pieces: [left, right], hyphen: middle,
                 wrongHyphens: hyphens.filter(function (c) { return c !== middle; }) };
      }
    }
    return best;
  }

  // ---------- Turning mistakes into simple sentences ----------

  function didYouMean(options) {
    return options.length ? ' Did you mean ' + options.join(' or ') + '?' : '';
  }

  // Known codes that match the good characters and look like the wrong ones.
  // With lookalikesOnly = false, any letter is allowed in a wrong place.
  function matchingCodes(piece, lookalikesOnly) {
    return Object.keys(piece.part.list).filter(function (code) {
      return piece.kept.every(function (c, i) {
        if (piece.wrong.indexOf(c) < 0) { return c.ch === code[i]; }
        return !lookalikesOnly || (CODE_LOOKALIKES[c.ch] || '').indexOf(code[i]) >= 0;
      });
    });
  }

  function wrongCharacterErrors(piece) {
    var part = piece.part, errors = [], matches = null;
    var isFullCode = part.list && piece.kept.length === part.size;
    if (isFullCode) { matches = matchingCodes(piece, true); }

    piece.wrong.forEach(function (c) {
      var start = 'Character ' + c.pos + ' is ' + describe(c.ch) + ', it should be ';
      var options = [];
      if (part.id === 'listing') {
        errors.push(start + 'L (listed) or U (unlisted).' + didYouMean(c.ch === '1' ? ['L'] : []));
        return;
      }
      if (part.kind === 'digit') {
        if (has(LOOKS_LIKE_DIGIT, c.ch)) { options = [LOOKS_LIKE_DIGIT[c.ch]]; }
      } else if (matches) {
        matches.forEach(function (code) {
          var letter = code[piece.kept.indexOf(c)];
          if (options.indexOf(letter) < 0) { options.push(letter); }
        });
      } else if (!part.list && has(LOOKS_LIKE_LETTER, c.ch)) {
        options = [LOOKS_LIKE_LETTER[c.ch]];
      }
      errors.push(start + (part.kind === 'digit' ? 'a number.' : 'a letter.') + didYouMean(options));
    });

    // The remaining letters can be wrong too. Say so now, not after the user fixes this one.
    if (isFullCode && piece.wrong.length && !matchingCodes(piece, false).length) {
      errors.push('The other letters in the ' + part.name + ' ("' + piece.text + '") also do not match any code we know.');
    }
    return errors;
  }

  function unknownCodeError(piece) {
    var part = piece.part, text = piece.text, options = [];
    if (has(part.mistakes, text)) {
      options = [part.mistakes[text]];
    } else if (part.id === 'state') {
      var swapped = text[1] + text[0];
      if (has(part.list, swapped)) { options = [swapped]; }
    } else {
      options = Object.keys(part.list).filter(function (code) {
        return code.split('').filter(function (ch, i) { return ch !== text[i]; }).length === 1;
      });
      if (options.length > 2) { options = []; } // too many guesses help nobody
    }
    options = options.map(function (code) {
      return code + ' (' + (part.list[code].state || part.list[code].name) + ')';
    });
    var where = part.id === 'state' ? 'Characters ' + piece.kept[0].pos + ' and ' + piece.kept[1].pos
                                    : 'Characters ' + piece.kept[0].pos + ' to ' + piece.kept[2].pos;
    return where + ' are "' + text + '". This is not a ' + part.name + ' we know.' + didYouMean(options);
  }

  function sizeError(piece) {
    var part = piece.part, count = piece.kept.length, gap = part.size - count;
    var unit = part.kind === 'digit' ? 'digit' : 'letter';
    if (count === 0) {
      return part.id === 'listing'
        ? 'The first letter is missing. It should be L (listed) or U (unlisted).'
        : 'The ' + part.name + ' is missing. It should have ' + part.size + ' ' + unit + 's.';
    }
    if (part.id === 'listing') {
      return 'There are ' + count + ' letters at the start ("' + piece.text + '"). There should be only one, L or U.';
    }
    return 'The ' + part.name + ' has ' + count + ' ' + unit + (count === 1 ? '' : 's') + ' ("' + piece.text + '"), it should have ' +
      part.size + '. ' + Math.abs(gap) + (gap > 0 ? (gap === 1 ? ' is missing.' : ' are missing.')
                                                  : (gap === -1 ? ' is extra.' : ' are extra.'));
  }

  function partErrors(piece, currentYear) {
    var part = piece.part, errors = [];
    piece.extra.forEach(function (c) {
      errors.push('Character ' + c.pos + ' is ' + describe(c.ch) + '. It should not be here, please remove it.');
    });
    errors = errors.concat(wrongCharacterErrors(piece));
    if (piece.kept.length !== part.size) { errors.push(sizeError(piece)); }
    if (piece.wrong.length || piece.kept.length !== part.size) { return errors; }

    // The shape of this part is fine, so check what it says
    if (part.id === 'listing' && piece.text !== 'L' && piece.text !== 'U') {
      errors.push('Character ' + piece.kept[0].pos + ' is the letter ' + piece.text + ', it should be L (listed) or U (unlisted).' +
        didYouMean(piece.text === 'I' ? ['L'] : piece.text === 'V' ? ['U'] : []));
    }
    if (part.list && !has(part.list, piece.text)) { errors.push(unknownCodeError(piece)); }
    if (part.id === 'year' && Number(piece.text) > currentYear) {
      errors.push('The year is ' + piece.text + ', which is in the future.');
    }
    return errors;
  }

  // A few words for the box of a wrong part, next to the full sentence above it
  function shortProblem(piece, errors) {
    var part = piece.part, gap = part.size - piece.kept.length;
    if (!piece.all) { return 'Missing'; }
    if (errors.length > 1) { return errors.length + ' mistakes'; }
    if (piece.extra.length) { return 'Extra character'; }
    if (piece.wrong.length) {
      var ch = piece.wrong[0].ch;
      return isLetter(ch) ? 'Has a letter ' + ch : isDigit(ch) ? 'Has a number ' + ch : 'Wrong character';
    }
    if (gap) {
      return Math.abs(gap) + (part.kind === 'digit' ? ' digit' : ' letter') + (Math.abs(gap) === 1 ? '' : 's') + (gap > 0 ? ' missing' : ' extra');
    }
    return { listing: 'Should be L or U', state: 'Not a known state', type: 'Not a known type', year: 'In the future' }[part.id];
  }

  function meaning(piece) {
    var text = piece.text, state = codes.states[text];
    switch (piece.part.id) {
      case 'listing': return text === 'L' ? 'Listed' : 'Unlisted';
      case 'industry': return 'Main business';
      case 'state': return state.state + (state.office ? ' (' + state.office + ' office)' : '');
      case 'year': return 'Started in ' + text;
      case 'type': return codes.types[text].name;
      default: return 'Unique number';
    }
  }

  // ---------- CIN ----------

  function checkCin(cut, result, currentYear) {
    var part = {};
    result.type = 'CIN';
    cut.pieces.forEach(function (piece) {
      part[piece.part.id] = piece.text;
      var errors = partErrors(piece, currentYear);
      result.reasons = result.reasons.concat(errors);
      result.parts.push({ id: piece.part.id, label: piece.part.label, code: piece.all,
                          status: errors.length ? 'error' : 'valid',
                          meaning: errors.length ? shortProblem(piece, errors) : meaning(piece) });
    });
    function mark(id) { result.parts.forEach(function (p) { if (p.id === id) { p.status = 'check'; } }); }
    if (result.reasons.length) { return finish(result, 'error'); }

    var state = codes.states[part.state], type = codes.types[part.type];
    result.details = {
      entity: 'Company',
      listing: part.listing === 'L' ? 'Listed' : 'Unlisted',
      state: state.state,
      office: state.office || null,
      year: part.year,
      companyType: type.name,
      industryCode: part.industry,
      registrationNumber: part.serial
    };

    // Really odd things only. If this list grows, people will stop reading it.
    if (part.listing === 'L' && type.isPrivate) {
      mark('listing'); mark('type');
      result.reasons.push('The first letter L says this company is listed, but ' + part.type +
        ' says it is a private company. Private companies are not normally listed on a stock exchange. ' + CONFIRM);
    }
    if (Number(part.year) < OLDEST_YEAR) {
      mark('year');
      result.reasons.push('The year is ' + part.year + '. India\'s first law for registering companies came in ' +
        OLDEST_YEAR + ', so this is very unusual. ' + CONFIRM);
    }
    if (part.serial === '000000') {
      mark('serial');
      result.reasons.push('The registration number is all zeros, which is very unusual. ' + CONFIRM);
    }
    return finish(result, result.reasons.length ? 'check' : 'valid');
  }

  // ---------- LLPIN ----------

  function checkLlpin(cut, result) {
    var letters = cut.pieces[0], digits = cut.pieces[1];
    result.type = 'LLPIN';
    result.reasons = partErrors(letters).concat(partErrors(digits));
    cut.wrongHyphens.forEach(function (c) {
      result.reasons.push('Character ' + c.pos + ' is a hyphen (-) in the wrong place. An LLPIN has one hyphen, after the first 3 letters.');
    });
    if (result.reasons.length) { return finish(result, 'error'); }

    if (!cut.hyphen) { result.cleaned.push('Added the missing hyphen.'); }
    result.number = letters.text + '-' + digits.text;
    result.details = {
      entity: 'LLP',
      listing: 'Not in the number',
      state: 'Not in the number',
      office: null,
      year: 'Not in the number',
      companyType: 'Limited Liability Partnership (LLP)',
      industryCode: 'Not in the number',
      registrationNumber: result.number
    };
    if (digits.text === '0000') {
      result.reasons.push('The number part is all zeros, which is very unusual. ' + CONFIRM);
    }
    return finish(result, result.reasons.length ? 'check' : 'valid');
  }

  // ---------- Deciding what was pasted ----------

  // Other Indian ID numbers people may paste by mistake
  function otherIdName(text) {
    if (/^[A-Z]{5}\d{4}[A-Z]$/.test(text)) { return 'a PAN'; }
    if (/^[A-Z]{4}\d{5}[A-Z]$/.test(text)) { return 'a TAN'; }
    if (/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/.test(text)) { return 'a GSTIN (GST number)'; }
    if (/^F\d{5}$/.test(text)) { return 'a foreign company number (FCRN)'; }
    if (/^\d{8}$/.test(text)) { return 'a director number (DIN)'; }
    if (/^\d{5,6}$/.test(text)) { return 'only the registration number, not the full CIN'; }
    return null;
  }

  // Complete numbers sitting in a line together with something else
  function findInsideLine(input) {
    var words = String(input).toUpperCase().split(/[\s,;|]+/).filter(Boolean);
    var found = words.filter(function (w) {
      return /^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/.test(w) || /^[A-Z]{3}-?\d{4}$/.test(w);
    });
    return words.length > 1 ? found : [];
  }

  function finish(result, status) {
    result.status = status;
    result.label = LABELS[status];
    return result;
  }

  function checkNumber(input, options) {
    var currentYear = (options && options.currentYear) || new Date().getFullYear();
    var tidy = clean(input), text = tidy.text;
    var result = { status: '', label: '', type: null, input: String(input), number: text,
                   reasons: [], cleaned: tidy.notes, notes: [], details: null, parts: [] };

    function fail(reason) { result.reasons.push(reason); return finish(result, 'error'); }

    if (!text) { return fail('There is no number here.'); }

    var inside = findInsideLine(input);
    if (inside.length > 1) { return fail('This line has ' + inside.length + ' numbers. Please put each number on its own line.'); }
    if (inside.length === 1) { return fail('This line has other text along with the number ' + inside[0] + '. Please keep only the number.'); }

    var other = otherIdName(text);
    if (other) { return fail('This looks like ' + other + '. This page checks only CIN and LLPIN.'); }

    var chars = Array.from(text).map(function (ch, i) { return { ch: ch, pos: i + 1 }; });
    var cut;

    if (chars.length >= 16 && chars.length <= 28) {
      cut = split(CIN_PARTS, chars);
      if (cut && cut.cost <= 7) { return checkCin(cut, result, currentYear); }
    }
    if (chars.length >= 5 && chars.length <= 10) {
      cut = splitLlpin(chars);
      if (cut.cost < 2.95) { return checkLlpin(cut, result); }
    }
    return fail('This does not look like a CIN or an LLPIN. It has ' + chars.length + ' character' + (chars.length === 1 ? '' : 's') +
      '. A CIN has 21, like L17110MH1973PLC019786. An LLPIN has 3 letters and 4 numbers, like AAB-1234.');
  }

  // Checks a list a little at a time, so that the page can stay alive with long lists.
  // Call next(20) again and again: each call works for about 20 milliseconds.
  // It returns true when everything is done.
  function startList(text, options) {
    var lines = String(text).split(/\r\n|\r|\n/), firstLine = {}, at = 0;
    var list = { total: lines.length, done: 0, results: [], next: next };

    function next(milliseconds) {
      var stopAt = Date.now() + milliseconds;
      while (at < lines.length) {
        checkLine(lines[at], at + 1);
        at++;
        if (Date.now() >= stopAt) { break; }
      }
      list.done = at;
      return at >= lines.length;
    }

    function checkLine(line, lineNumber) {
      if (!clean(line).text) { return; } // skip empty lines, but still count them
      var result = checkNumber(line, options);
      result.line = lineNumber;
      if (has(firstLine, result.number)) {
        result.notes.push('Same number as line ' + firstLine[result.number] + '.');
      } else {
        firstLine[result.number] = lineNumber;
      }
      list.results.push(result);
    }

    return list;
  }

  function checkList(text, options) {
    var list = startList(text, options);
    list.next(Infinity);
    return list.results;
  }

  return { checkNumber: checkNumber, checkList: checkList, startList: startList };
})();

if (typeof module !== 'undefined') { module.exports = CinChecker; }
