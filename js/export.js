// export.js - turns the results into text for "Copy results" and "Download CSV".
// Both give every result, in the order of the pasted list.

var CinExport = (function () {
  var HEADINGS = ['Line', 'You pasted', 'Number', 'Result', 'Why', 'What we tidied', 'Note',
                  'Company or LLP', 'Listed or not', 'State', 'Year started', 'Company type'];

  function toRow(r) {
    var d = r.details || {};
    var state = (d.state || '') + (d.office ? ' (' + d.office + ' office)' : '');
    return [r.line, r.input.trim(), r.number, r.label, r.reasons.join(' '), r.cleaned.join(' '), r.notes.join(' '),
            d.entity || '', d.listing || '', state, d.year || '', d.companyType || ''].map(safe);
  }

  // Excel runs a cell that starts with = + - or @ as a formula. Pasted text could
  // contain one, so we put a quote mark in front and it stays plain text.
  function safe(value) {
    var text = String(value);
    return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
  }

  function rows(results) { return [HEADINGS].concat(results.map(toRow)); }

  function toCsv(results) {
    return '\uFEFF' + rows(results).map(function (row) { // the first character tells Excel this is UTF-8
      return row.map(function (cell) { return '"' + cell.replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n') + '\r\n';
  }

  // Tabs between cells, so it pastes into Excel as separate columns
  function toText(results) {
    return rows(results).map(function (row) {
      return row.map(function (cell) { return cell.replace(/[\t\r\n]+/g, ' '); }).join('\t');
    }).join('\n');
  }

  return { toCsv: toCsv, toText: toText };
})();

if (typeof module !== 'undefined') { module.exports = CinExport; }
