# CIN and LLPIN checker

Checks CIN (company) and LLPIN (LLP) numbers and explains what each one says.
Plain JavaScript. It runs in the browser and sends nothing anywhere.

## Open it

Double-click `index.html`. Nothing to install.

To put it on GitHub Pages, upload everything in this folder to a repository, with
`index.html` at the top level. Then open Settings > Pages, choose "Deploy from a
branch", and pick `main` and `/ (root)`.

| File | What it does |
| --- | --- |
| `index.html` | The page. |
| `css/style.css` | The look. |
| `js/app.js` | Reads the box, shows the results. Checks long lists in small batches. |
| `js/codes.js` | State codes and company type codes. Edit only this when MCA adds a code. |
| `js/checker.js` | The rules. A number goes in, a result comes out. |
| `js/export.js` | Makes the text for Copy results and Download CSV. |
| `js/tests.js` | Known good and bad numbers with the answers we expect. |
| `tests.html` | Open it in a browser to run the tests. |
| `test-data/5000-lines.txt` | Made-up numbers for trying a long list. |
| `fonts/` | Geist and IBM Plex Mono, with their licences. |

You can also run the tests with `node js/tests.js`.

## The three answers

- **Valid format:** the number is written correctly. It does not prove the company exists. Only MCA can tell you that.
- **Please check:** the format is right, but something is really odd. The reason is always given.
- **Wrong:** something is wrong. Every mistake is listed, not just the first.

"Please check" is used for only these, so that people do not start ignoring it:

- the number says listed (L) but the type is private (PTC, OPC, FTC, GAT, ULT)
- the year is before 1850, when India's first law for registering companies came
- the registration number, or the number part of an LLPIN, is all zeros

A number that appears twice gets a small note, not a "Please check".

## What is cleaned, and what is not

Cleaned, and the user is told: small letters, spaces, hidden copy-paste characters,
long dashes, and a missing hyphen in an LLPIN.

Never changed: a wrong character. The checker only suggests a fix.

An LLPIN does not contain the state, the year or the listing status, so the result
says "Not in the number".

## Not confirmed

These are accepted for now, but still have to be checked on the MCA website.
After confirming one, remove its `notConfirmed` flag in `js/codes.js` and its line here.
The tests count these flags, so update that test too.

| Item | We treat it as |
| --- | --- |
| `ME` | Nagpur office, Maharashtra |
| `SK` | Sikkim |
| `LH` | Ladakh |
| `DD` | Daman and Diu |
| `DN` | Dadra and Nagar Haveli |
| `FLC` | Public company, subsidiary of a foreign company. Many websites say "financial lease company" instead. |
| Check digit | We assume a CIN has no check digit (a last digit calculated from the others to catch typing mistakes). ICAI describes the last six digits as only the registration number, which fits. But we found no official source that says it directly. |

We also found no single official MCA list of all the codes. The other codes come from
CINs of real companies and from published lists.

## Good to know

- A CIN can change, for example when a company lists or moves to another state. An old CIN shows old details.
- Some Sikkim companies may carry the West Bengal code (WB), because the Kolkata office handles both.

- The CSV leaves out the industry code and registration number, because Excel removes zeros at the start. Both are inside the full number.

## Sources

- Gazette notification S.O. 4850(E), new Registrar offices: https://www.mca.gov.in/bin/dms/getdocument?mds=5iXn9ronxr%2Fp8MHiPDd5lg%3D%3D&amp=&type=open
- Start date moved to 16 February 2026: https://www.mca.gov.in/bin/dms/getdocument?mds=lprSwho4WTaIsX9oMgV5aA%3D%3D&amp=&type=open
- ICAI study material, parts of a CIN: https://resource.cdn.icai.org/87770bos-aps2160-ch2.pdf
- First registration law, 1850: https://www.legalserviceindia.com/legal/article-7931-origin-and-development-of-company-law-in-india.html
- State codes, including the 2026 ones: https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html
- Company types, including PLN: https://legaljini.com/tools/cin-search/
