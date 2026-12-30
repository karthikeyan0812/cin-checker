// codes.js - the code lists only. No checking happens here.
// When MCA adds a new code, this is the only file you need to change.
//
// Last checked: 30 December 2026
// MCA does not seem to publish one official list of these codes.
// "notConfirmed: true" means: we accept the code, but nobody on this project
// has yet seen it on a real CIN on the MCA website. After you confirm one,
// delete that flag here and the line in README.md.

var CIN_CODES = {

  // Characters 7 and 8 of a CIN.
  // "office" is filled only when the code belongs to one office of a state.
  states: {
    AN: { state: 'Andaman and Nicobar Islands' },
    AP: { state: 'Andhra Pradesh' },
    AR: { state: 'Arunachal Pradesh' },
    AS: { state: 'Assam' },
    BR: { state: 'Bihar' },
    CH: { state: 'Chandigarh' },
    CT: { state: 'Chhattisgarh' },
    DD: { state: 'Daman and Diu', notConfirmed: true },            // not confirmed
    DL: { state: 'Delhi' },
    DN: { state: 'Dadra and Nagar Haveli', notConfirmed: true },   // not confirmed
    GA: { state: 'Goa' },
    GJ: { state: 'Gujarat' },
    HP: { state: 'Himachal Pradesh' },
    HR: { state: 'Haryana' },
    JH: { state: 'Jharkhand' },
    JK: { state: 'Jammu and Kashmir' },
    KA: { state: 'Karnataka' },
    KL: { state: 'Kerala' },
    LD: { state: 'Lakshadweep' },
    LH: { state: 'Ladakh', notConfirmed: true },                   // not confirmed
    MH: { state: 'Maharashtra' },
    ML: { state: 'Meghalaya' },
    MN: { state: 'Manipur' },
    MP: { state: 'Madhya Pradesh' },
    MZ: { state: 'Mizoram' },
    NL: { state: 'Nagaland' },
    OD: { state: 'Odisha' },
    PB: { state: 'Punjab' },
    PY: { state: 'Puducherry' },
    RJ: { state: 'Rajasthan' },
    SK: { state: 'Sikkim', notConfirmed: true },                   // not confirmed
    TN: { state: 'Tamil Nadu' },
    TR: { state: 'Tripura' },
    TS: { state: 'Telangana' },
    UP: { state: 'Uttar Pradesh' },
    UT: { state: 'Uttarakhand' },
    WB: { state: 'West Bengal' },

    // Older codes, still seen on existing companies
    OR: { state: 'Odisha' },
    TG: { state: 'Telangana' },
    UR: { state: 'Uttarakhand' },

    // City offices
    PN: { state: 'Maharashtra', office: 'Pune' },
    TZ: { state: 'Tamil Nadu', office: 'Coimbatore' },

    // New offices, from 16 February 2026
    DC: { state: 'Delhi', office: 'Delhi-II' },
    UW: { state: 'Uttar Pradesh', office: 'Noida' },          // Uttar Pradesh-II
    MR: { state: 'Maharashtra', office: 'Navi Mumbai' },       // Mumbai-II
    WR: { state: 'West Bengal', office: 'Kolkata-II' },
    ME: { state: 'Maharashtra', office: 'Nagpur', notConfirmed: true }  // not confirmed
  },

  // Characters 13 to 15 of a CIN.
  // "isPrivate" is used for one check: a private company marked as listed.
  types: {
    PTC: { name: 'Private limited company', isPrivate: true },
    PLC: { name: 'Public limited company' },
    OPC: { name: 'One Person Company', isPrivate: true },
    NPL: { name: 'Not-for-profit company (Section 8)' },
    FTC: { name: 'Private company, subsidiary of a foreign company', isPrivate: true },
    FLC: { name: 'Public company, subsidiary of a foreign company', notConfirmed: true }, // not confirmed
    GOI: { name: 'Central Government company' },
    SGC: { name: 'State Government company' },
    GAP: { name: 'Public company limited by guarantee' },
    GAT: { name: 'Private company limited by guarantee', isPrivate: true },
    ULL: { name: 'Public company with unlimited liability' },
    ULT: { name: 'Private company with unlimited liability', isPrivate: true },
    PLN: { name: 'Nidhi company (public)' }
  },

  // Codes people often type by mistake, and what they probably meant.
  // These are only suggestions. The checker never swaps them by itself.
  commonMistakes: {
    states: { CG: 'CT', UK: 'UT', LA: 'LH' },
    types: { PVT: 'PTC' }
  }
};

if (typeof module !== 'undefined') { module.exports = CIN_CODES; }
