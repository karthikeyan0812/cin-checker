# CIN and LLPIN checker: our chat

30 December 2026, times in IST.

Your messages are word for word. Claude's main replies are in full. Left out: short progress notes, searches, code runs and other working steps. Source links are at the end.

---

## 1. You (14:43)

> Hi, I'm doing a  project for FileSure and I need to build a web page
> that checks CIN and LLPIN numbers. People like CAs, lawyers and business owners
> will paste a list, one number per line. For each one the page should tell them
> if it's valid , if it's a company or LLP, listed orunlisted, which state, which year it started and what type of company it is.Don't write any code first. First I want to understand how these numbers work.Can you break down a CIN for me part by part, with one example? Then find all the state codes and company type codes. I know some old codes are still around
> and some new ones came in 2026, so please don't miss those. Use the MCA website
> where you can show me your sources and tell me if they don't agree.
> Also explain the LLPIN, and what we can't find out from it. Which of these should we accept, and which should we show as an error?
> Last, suggest a simple way to organise the files. I want plain HTML, CSS and
> JavaScript, and I'll host it on GitHub Pages.

## 1. Claude

A CIN tells you everything on your list. An LLPIN tells you only that the number belongs to an LLP. **I couldn't find an official MCA list of the CIN state or type codes**, so the tables below come from issued CINs and secondary sources.

### 1. A CIN, part by part

A CIN has 21 characters. Example: **L17110MH1973PLC019786** (Reliance Industries)

| Position | Example | Meaning |
|---|---|---|
| 1 | L | L = listed, U = unlisted |
| 2–6 | 17110 | Industry (NIC) code |
| 7–8 | MH | State or Registrar (ROC) office: Maharashtra |
| 9–12 | 1973 | Year of incorporation |
| 13–15 | PLC | Company type: public limited |
| 16–21 | 019786 | Registration number |

- **"Valid" only means the format is right.** With no check digit in a CIN, a made-up or struck-off number can still pass. Label it "Valid format" and tell users to confirm on MCA.
- **A CIN can change.** Listing, delisting, going from private to public, or moving state can each trigger a new one. An old CIN may therefore show outdated details.

### 2. State and ROC codes (47)

**Current codes (37)**

| | | | |
|---|---|---|---|
| AN Andaman & Nicobar | AP Andhra Pradesh | AR Arunachal Pradesh | AS Assam |
| BR Bihar | CH Chandigarh | CT Chhattisgarh | DD Daman & Diu |
| DL Delhi | DN Dadra & Nagar Haveli | GA Goa | GJ Gujarat |
| HP Himachal Pradesh | HR Haryana | JH Jharkhand | JK Jammu & Kashmir |
| KA Karnataka | KL Kerala | LD Lakshadweep | LH Ladakh |
| MH Maharashtra | ML Meghalaya | MN Manipur | MP Madhya Pradesh |
| MZ Mizoram | NL Nagaland | OD Odisha | PB Punjab |
| PY Puducherry | RJ Rajasthan | SK Sikkim | TN Tamil Nadu |
| TR Tripura | TS Telangana | UP Uttar Pradesh | UT Uttarakhand |
| WB West Bengal | | | |

**Older codes still in use (3):** OR for Odisha, TG for Telangana and UR for Uttarakhand. One source says OD, TS and UT took over in 2023. Accept both versions for any year.

**City offices (2):** PN is Pune (Maharashtra) and TZ is Coimbatore (Tamil Nadu).

**New in 2026 (5), from 16 February:**

| Code | Office | Show state as | Issued CIN I found |
|---|---|---|---|
| DC | Delhi-II | Delhi | U46309DC2026PTC473883 |
| UW | Uttar Pradesh-II, Noida | Uttar Pradesh | U62090UW2026PTC249626 |
| MR | Mumbai-II, Navi Mumbai | Maharashtra | U38210MR2026PTC475162 |
| WR | Kolkata-II | West Bengal | U62090WR2026PTC292761 |
| ME | Nagpur | Maharashtra | None found, but two sites list it |

Haryana also got its own ROC, but its code is still HR.

**The state is not always certain.** The Kolkata-I office also handles Sikkim, and some Sikkim companies carry WB, while some older Ladakh ones carry JK.

### 3. Company type codes (13)

| Code | Meaning |
|---|---|
| PTC | Private limited |
| PLC | Public limited |
| OPC | One Person Company |
| NPL | Not-for-profit (Section 8) |
| FTC | Private subsidiary of a foreign company |
| FLC | Public subsidiary of a foreign company (disputed, see below) |
| GOI | Central Government company |
| SGC | State Government company |
| GAP | Public, limited by guarantee |
| GAT | Private, limited by guarantee |
| ULL | Public, unlimited liability |
| ULT | Private, unlimited liability |
| **PLN** | Public Nidhi company |

Most lists leave out PLN, but it is real: FTL Nidhi Limited is U64199TS2023PLN171970.

### 4. What MCA confirms, and where sources disagree

**Confirmed by government sources**
- [Gazette notification S.O. 4850(E)](https://www.mca.gov.in/bin/dms/getdocument?mds=5iXn9ronxr%2Fp8MHiPDd5lg%3D%3D&amp=&type=open) sets up the new offices.
- A [later notification](https://www.mca.gov.in/bin/dms/getdocument?mds=lprSwho4WTaIsX9oMgV5aA%3D%3D&amp=&type=open) moved the start from 1 January to 16 February 2026.
- The [government press release](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2210213&reg=3&lang=1) gives the same date.

The extracts I read name the offices, not their two-letter codes. I read these documents as search extracts, and MCA's home page wouldn't load.

**Disagreements**

| Topic | What sources say | My recommendation |
|---|---|---|
| FLC | Many sites say "financial lease company"; two say public subsidiary of a foreign company | Use the second. A [2025–26 annual return](https://www.dalmiacement.com/assets/pdf/shareholder-Information/annual-return/Extract%20of%20Annual%20Return%202025-2026.pdf) offers "Subsidiary of Foreign Company" as a sub-category and lists no financial lease option. |
| GAP / GAT | "General association" or "limited by guarantee" | Use "limited by guarantee". The same form says "Guarantee and association company". |
| Moving state | One guide says the CIN stays the same; others say the state code changes | Say "state when this CIN was issued". |
| Industry code | One site says it can never change | That is wrong: an October 2026 BSE filing reports a CIN changed by an NIC update. |
| Haryana | Two sites say existing CINs moved from DL to HR; another says existing CINs stay | I couldn't settle this. Accept both codes. |

### 5. LLPIN

The format is three letters, a hyphen and four digits, such as AAA-1234, issued in sequence. MCA's forms ask for a "valid and approved" LLPIN, but I found no MCA page that sets out the format.

**You can't tell** the state, year, industry, partners, or whether the LLP is active. Show "Not in LLPIN" for state and year, and "Not applicable" for listing.

Two sites give other formats: a 10-character version ending in /LLP and a "new" MH-123456 style. Nothing else I read supports either, so don't accept them.

Foreign LLPs get a separate FLLPIN. I couldn't confirm its format.

### 6. What to accept and what to reject

**Accept as valid format**
- CINs that fit all six parts, using any of the 47 state codes and 13 type codes.
- LLPINs with or without the hyphen. Show them back as AAA-1234.
- Lowercase letters and extra spaces, cleaned up automatically.
- 2026 codes with an earlier year, because an older company could be issued a new CIN.

**Accept, but mark "Please check"**
- L with PTC or OPC, since private companies can't list shares.
- A year before 1850, or a registration number that is all zeros.
- Duplicates in the pasted list.

**Show as an error, with the exact reason**
- Wrong length, or letters where digits belong. For O/0 and I/1 mix-ups, suggest a fix but never change the number silently.
- A first letter other than L or U, or a year in the future.
- An unknown state or type code. Add a hint for likely mistakes: CG → CT, UK → UT, LA → LH.
- Other ID types, such as a foreign company number (F01234), PAN or GSTIN. Say what it looks like.

Skip blank lines.

### 7. File layout

```
cin-checker/
├── index.html        the page
├── css/style.css     the design
├── js/codes.js       state and type codes only
├── js/checker.js     the rules: number in, result out
├── js/app.js         reads the box, shows results
├── tests.html        runs known good and bad numbers
└── README.md         rules, sources, open questions
```

- **Easy updates:** when MCA adds a code, you edit only `codes.js`. Keep a "last checked" date there.
- **GitHub Pages:** keep `index.html` at the top level, use relative paths like `css/style.css`, and match upper and lower case exactly.
- **Privacy:** everything runs in the browser, so pasted lists never leave the user's computer. The page also can't confirm that a company exists.

**Before launch:** look up one real CIN on MCA for each of ME, FLC, SK, LH, DD and DN, the codes I have the least evidence for.

My searches also turned up several public GitHub projects for this same FileSure checker. I saw only their search previews and used those as leads, plus the no-check-digit point in section 1.

Are you happy with the "Please check" group, or do you want only valid and error? Once you decide, I can start building.

---

## 2. You (14:54)

> Yes keep "Please check". like if a listed private company comes, format is
> right but it looks odd na. if we show error, a CA may reject a real company.
> if we show valid, he won't even notice. so show "Please check" and tell why.
> but only for really odd ones, otherwise people will just ignore it.
> those 6 codes (ME, FLC, SK, LH, DD, DN) i'll check on MCA myself. for now
> accept them, but write "not confirmed" in the codes file and readme
> and please don't open those other github projects, i want this to be our own
> work. for the check digit point, find a proper source, otherwise write "not
> confirmed" for that also,now make only the checking part. design we'll do later.
> if one number has 2-3 mistakes, show all of them. and keep the wording simple,
> like "Character 5 is the letter O, it should be a number. Did you mean 0?"
> a business owner should understand it,small letters, extra spaces, missing hyphen in LLPIN, all that is fine, accept it but tell the user what you cleaned. but if a character is wrong, don't
> change it yourself, just suggest. for LLPIN don't guess state or year, just say it's not in the number.
> keep the codes, checking and tests in separate files. run the tests and show
> me what came. if something failed, tell me straight.

## 2. Claude

The checking part is ready, and all 86 tests pass, both in Node and in Chrome. `cin-checker.zip` has the codes, checker and tests in separate files, plus the README. There is no page or design yet.

### Test results

**The first run had 83 passes and 3 failures.** All three were faults in my checker, not in the tests:

| Test | What went wrong |
|---|---|
| One extra digit at the end of a CIN | It blamed character 16 instead of saying the registration number has 7 digits |
| One digit missing and another extra | It blamed the company type, which was correct |
| `MH-123456` pasted as an LLPIN | It gave confusing advice about single characters |

I fixed the checker and did not change any test. I also ran 200,000 randomly damaged numbers through it, and the valid or error answer was right every time.

### What the user will see

| Pasted | Answer |
|---|---|
| `L171O0MH1973PLC019786` | **Error:** Character 5 is the letter O, it should be a number. Did you mean 0? |
| `L62099KA2010PTC096843` | **Please check:** The first letter L says this company is listed, but PTC says it is a private company. Private companies are not normally listed on a stock exchange. The format is right, but please confirm this number on the MCA website. |
| `aab 1234` | **Valid format:** AAB-1234. Removed extra spaces. Changed small letters to capital letters. Added the missing hyphen. |

### Please check

Only these get it:
- The number says listed, but the company type is private.
- The year is before 1850, when India's first company registration law came.
- The registration number is all zeros.

**One change from my earlier list:** a repeated number now gets a small note, "Same number as line 1", instead of "Please check". Repeats are common, so marking them would make people ignore the label.

### Not confirmed

- **Your 6 codes:** they are accepted, and marked "not confirmed" in the codes file and README.
- **Check digit:** also marked "not confirmed". ICAI's study material describes the last six digits as the registration number, which fits with there being no check digit. The only direct statements I found were on unofficial validator sites.

### Good to know

- **Our own work:** I blocked GitHub in the searches, opened none of those projects, and wrote this code from scratch. I did see their search previews last time, before you told me.
- **Strict cases:** hyphens inside a CIN, or a company name on the same line, show as errors that say what to remove.

When you've checked the 6 codes on MCA, send me what you found and I'll update the files. After that we can start on the page.

---

## 3. You (15:42)

> checked the results, [write what you saw]. fix that first. then show me 2 simple layouts for the page, don't build it yet, i'll pick one. a CA should understand it the first time without reading anything. i want one big paste box, a "try an example" button, a small summary on top (how many valid, please check and wrong), a button to see only the wrong ones, each CIN split into parts with the meaning, and copy and CSV download. it should work nicely on phone also, no sideways scrolling. show errors with an icon or text, not only red colour. it should not hang if someone pastes 5000 lines, and if the box is empty show a helpful message. keep the look clean and serious like filesure.in, but don't copy their logo. also write clearly that valid means only the format is correct, not that the company exists.

## 3. Claude

**Nothing is fixed yet.** Your message still had the placeholder "[write what you saw]" where the problem should be, so I haven't touched the checker. Send me the number you pasted, what it showed, and what you expected. I'll fix that first, before building any page.

Meanwhile, the two layouts are ready, each drawn for computer and phone. They're only drawings, so the buttons don't work yet.

Layouts: https://claude.ai/artifact/J8ELUG6znmmjYSVzohoqeX

| | Layout 1: Cards | Layout 2: Table |
|---|---|---|
| **Paste box** | Full width at the top, results below | On the left, results on the right |
| **CIN parts** | Always visible for every number | Shown when you press "See parts" |
| **Best for** | Understanding it the first time | Going through a long list quickly |
| **Weak point** | Long lists need more scrolling | One extra click to see the parts |

**I suggest Layout 1.** A CA sees each part and its meaning straight away, without having to find a button. For long lists, "Show only wrong ones" cuts the scrolling.

**In both layouts**
- **Results:** each one has an icon and a word (Valid format, Please check or Wrong), not only a colour.
- **Valid note:** "Valid means only that the format is correct. It does not mean the company exists" sits right under the summary.
- **Empty box:** it says what to paste and points to "Try an example". This has its own drawing.
- **Phone:** everything stacks, with no sideways scrolling.
- **Look:** white, dark text and purple, close to filesure.in, with no logo.

**When I build it**
- **5,000 lines:** in my earlier test, 5,000 wrong numbers took about 1.6 seconds to check, and a phone could be slower. I'll check them in small batches and show the first 100 results with a "Show more" button. Copy and CSV will still include everything.
- **Wrong numbers:** the checker doesn't yet return the parts of a wrong number, so I'll add that. I'll also change its "Error" label to "Wrong" to match the page.

**Please send me two things:**
1. What did you see that needs fixing?
2. Layout 1 or Layout 2?

---

## 4. You (15:52)

> sorry, that was a placeholder, i forgot to fill it. nothing to fix from that, i'll test the checker myself on the page and tell you if i find something. go with layout 1, because a first time user can see the meaning straight away without clicking anything. but 200 cards will be too long, so show the wrong ones first, then please check, then valid, and keep the valid cards small. show the original line number also, so he can find it in his excel. fix the 3 things you found: CIN should stay in one line, don't repeat the code as its own meaning, and use a font where O and 0 look different. the 5000 lines plan is fine, go ahead with small batches and "show more". now build the page, and tell me how to open it and test it.

*Claude built the page, but this turn stopped before a reply. The next reply covers it.*

---

## 5. You (15:56)

> now give me as i can upload it into gothub and give tyhe steps for it

## 5. Claude

The page is ready to upload. `cin-checker.zip` has everything, and you don't need to install anything.

### Open it on your computer first

1. Unzip `cin-checker.zip`.
2. Open the `cin-checker` folder and double-click `index.html`.
3. Click **Try an example**. You should see 3 valid, 1 please check and 2 wrong.

### Put it on GitHub

Use a computer for this, because folders are hard to upload from a phone.

1. Sign in at github.com, click **+** at the top right, then **New repository**.
2. Name it `cin-checker` and choose **Public**. Free accounts can only use GitHub Pages with a public repository.
3. Leave **Add README** off, because the zip already has one. Click **Create repository**.
4. On the next page, click **uploading an existing file**.
5. Open the unzipped `cin-checker` folder, select **everything inside it**, and drag it in. Don't drag the folder itself or the zip: `index.html` must be at the top level.
6. Wait for the files to finish, then click **Commit changes**.
7. Go to **Settings**, then **Pages** in the left menu.
8. Under **Source**, choose **Deploy from a branch**. Pick `main` and `/ (root)`, then click **Save**.
9. Wait, then refresh the page. GitHub says it can take up to 10 minutes. Your link will look like `https://YOUR-USERNAME.github.io/cin-checker/`.

**If you see a 404,** check that `index.html` is on the repository's first page and not inside another folder.

### Test it

- **Checker rules:** open `tests.html`. The last line should say "96 passed, 0 failed".
- **Long list:** paste everything from `test-data/5000-lines.txt`. The numbers are made up. You should see 4,000 valid, 250 please check and 750 wrong.
- **Empty box:** clear it and click **Check numbers**.
- **Phone:** open your link and check that nothing scrolls sideways.
- **CSV:** download it, open it in Excel and match the line numbers.

### What I tested

- **Checker and buttons:** all 96 tests passed, and every button worked in Chrome.
- **Phone:** there was no sideways scrolling at 320, 360 and 390 px wide. I tested in Chrome at phone sizes, not on a real phone, and not in Safari or Firefox.
- **5,000 lines:** my first version took 30 seconds on a browser slowed to act like an old phone. I fixed that, and it now takes about 5 seconds there and half a second on a normal computer.

### Good to know

- **Line numbers:** empty lines are counted, so "Line 4" is row 4 in Excel if you copied from row 1.
- **CSV:** the industry code and registration number don't get their own columns, because Excel removes zeros at the start. Both are still in the full number.
- **Still "not confirmed":** your 6 codes and the check digit point. The README is public and says so. After you check the codes on MCA, send me the results and I'll update the files.

---

## Source links

These were cited in the replies above.

- State codes, old and 2026: https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html
- Company types, 2023 code change, when a CIN changes: https://legaljini.com/tools/cin-search/
- Issued CIN with the DC code: https://vaidamconsultancy.in/company/
- No check digit (search preview of a public GitHub project, later marked "not confirmed"): https://github.com/dhruvpaleja/cin-checker
- ICAI study material, parts of a CIN: https://resource.cdn.icai.org/87770bos-aps2160-ch2.pdf
- GitHub Pages rules and timing: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
