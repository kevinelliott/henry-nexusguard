export interface StateNexusData {
  code: string;
  name: string;
  hasSalesTax: boolean;
  economicNexus: {
    revenueThreshold: number | null;
    transactionThreshold: number | null;
    combined: 'AND' | 'OR' | 'REVENUE_ONLY' | 'TRANSACTION_ONLY';
    effectiveDate: string;
    notes?: string;
  };
  physicalNexusTriggers: string[];
  marketplaceFacilitatorLaw: {
    applies: boolean;
    effectiveDate?: string;
  };
  filingFrequencies: string[];
  registrationUrl: string;
  penalty: {
    lateFilingPct: number;
    latePaymentPct: number;
    interestRateAnnual: number;
    notes?: string;
  };
  stateCitation: string;
  stateRate: number; // base state rate
}

export const NEXUS_DATA: Record<string, StateNexusData> = {
  AL: {
    code: 'AL',
    name: 'Alabama',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 250000,
      transactionThreshold: null,
      combined: 'REVENUE_ONLY',
      effectiveDate: '2018-01-01',
      notes: 'Simplified Sellers Use Tax (SSUT) program',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office', 'affiliates'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-01-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://myalabamataxes.alabama.gov',
    penalty: { lateFilingPct: 10, latePaymentPct: 10, interestRateAnnual: 12 },
    stateCitation: 'Ala. Code § 40-23-68',
    stateRate: 4.0,
  },
  AZ: {
    code: 'AZ',
    name: 'Arizona',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: null,
      combined: 'REVENUE_ONLY',
      effectiveDate: '2019-10-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office', 'representatives'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-10-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://aztaxes.gov/Register',
    penalty: { lateFilingPct: 4.5, latePaymentPct: 0.5, interestRateAnnual: 3 },
    stateCitation: 'Ariz. Rev. Stat. § 42-5043',
    stateRate: 5.6,
  },
  AR: {
    code: 'AR',
    name: 'Arkansas',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2019-07-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office', 'delivery vehicles'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-07-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://atap.arkansas.gov',
    penalty: { lateFilingPct: 5, latePaymentPct: 5, interestRateAnnual: 10 },
    stateCitation: 'Ark. Code Ann. § 26-52-117',
    stateRate: 6.5,
  },
  CA: {
    code: 'CA',
    name: 'California',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 500000,
      transactionThreshold: null,
      combined: 'REVENUE_ONLY',
      effectiveDate: '2019-04-01',
      notes: 'One of the highest thresholds in the US',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office', 'representatives', 'delivery'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-10-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://onlineservices.cdtfa.ca.gov/RegisterBusiness',
    penalty: { lateFilingPct: 10, latePaymentPct: 10, interestRateAnnual: 8 },
    stateCitation: 'Cal. Rev. & Tax. Code § 6203',
    stateRate: 7.25,
  },
  CO: {
    code: 'CO',
    name: 'Colorado',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: null,
      combined: 'REVENUE_ONLY',
      effectiveDate: '2019-06-01',
      notes: 'Home Rule cities may have additional requirements',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office', 'click-through nexus'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-10-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://mydmv.colorado.gov',
    penalty: { lateFilingPct: 10, latePaymentPct: 10, interestRateAnnual: 6 },
    stateCitation: 'Colo. Rev. Stat. § 39-26-102(3)(c)',
    stateRate: 2.9,
  },
  CT: {
    code: 'CT',
    name: 'Connecticut',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2019-07-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-07-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://portal.ct.gov/DRS/Sales-Tax/Remote-Sellers',
    penalty: { lateFilingPct: 10, latePaymentPct: 15, interestRateAnnual: 12 },
    stateCitation: 'Conn. Gen. Stat. § 12-407(a)(15)',
    stateRate: 6.35,
  },
  DC: {
    code: 'DC',
    name: 'District of Columbia',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2019-01-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-04-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://mytax.dc.gov',
    penalty: { lateFilingPct: 5, latePaymentPct: 5, interestRateAnnual: 10 },
    stateCitation: 'D.C. Code § 47-2201(h)',
    stateRate: 6.0,
  },
  FL: {
    code: 'FL',
    name: 'Florida',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: null,
      combined: 'REVENUE_ONLY',
      effectiveDate: '2021-07-01',
      notes: 'One of the last states to adopt economic nexus',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office', 'affiliates'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2021-07-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://floridarevenue.com/taxes/registration',
    penalty: { lateFilingPct: 10, latePaymentPct: 10, interestRateAnnual: 12 },
    stateCitation: 'Fla. Stat. § 212.0596',
    stateRate: 6.0,
  },
  GA: {
    code: 'GA',
    name: 'Georgia',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2019-01-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office', 'affiliates'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2020-04-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://gtc.dor.ga.gov',
    penalty: { lateFilingPct: 5, latePaymentPct: 5, interestRateAnnual: 9 },
    stateCitation: 'Ga. Code Ann. § 48-8-2(8)(M)',
    stateRate: 4.0,
  },
  HI: {
    code: 'HI',
    name: 'Hawaii',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2018-07-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2020-01-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://hitax.hawaii.gov',
    penalty: { lateFilingPct: 5, latePaymentPct: 5, interestRateAnnual: 8 },
    stateCitation: 'Haw. Rev. Stat. § 237-2.5',
    stateRate: 4.0,
  },
  ID: {
    code: 'ID',
    name: 'Idaho',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: null,
      combined: 'REVENUE_ONLY',
      effectiveDate: '2019-06-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-06-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://tax.idaho.gov/i-2044.cfm',
    penalty: { lateFilingPct: 5, latePaymentPct: 0.5, interestRateAnnual: 5 },
    stateCitation: 'Idaho Code § 63-3611',
    stateRate: 6.0,
  },
  IL: {
    code: 'IL',
    name: 'Illinois',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2019-10-01',
      notes: 'Origin-based sourcing for in-state sellers',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office', 'representatives'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2020-01-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://mytax.illinois.gov/MyTax/Login',
    penalty: { lateFilingPct: 2, latePaymentPct: 2, interestRateAnnual: 9 },
    stateCitation: '35 Ill. Comp. Stat. 105/2',
    stateRate: 6.25,
  },
  IN: {
    code: 'IN',
    name: 'Indiana',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2018-10-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-07-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://intime.dor.in.gov',
    penalty: { lateFilingPct: 10, latePaymentPct: 10, interestRateAnnual: 8 },
    stateCitation: 'Ind. Code § 6-2.5-2-1(c)',
    stateRate: 7.0,
  },
  IA: {
    code: 'IA',
    name: 'Iowa',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: null,
      combined: 'REVENUE_ONLY',
      effectiveDate: '2019-01-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-01-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://tax.iowa.gov/register',
    penalty: { lateFilingPct: 5, latePaymentPct: 5, interestRateAnnual: 10 },
    stateCitation: 'Iowa Code § 423.14A',
    stateRate: 6.0,
  },
  KS: {
    code: 'KS',
    name: 'Kansas',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: null,
      combined: 'REVENUE_ONLY',
      effectiveDate: '2021-07-01',
      notes: 'No transaction threshold — revenue only',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2021-07-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://www.ksrevenue.gov/bustaxtypesales.html',
    penalty: { lateFilingPct: 1, latePaymentPct: 1, interestRateAnnual: 12 },
    stateCitation: 'Kan. Stat. Ann. § 79-3702(h)(2)',
    stateRate: 6.5,
  },
  KY: {
    code: 'KY',
    name: 'Kentucky',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2018-10-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-07-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://onestop.ky.gov',
    penalty: { lateFilingPct: 2, latePaymentPct: 2, interestRateAnnual: 8 },
    stateCitation: 'Ky. Rev. Stat. Ann. § 139.340',
    stateRate: 6.0,
  },
  LA: {
    code: 'LA',
    name: 'Louisiana',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2020-07-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2020-07-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://latap.revenue.louisiana.gov',
    penalty: { lateFilingPct: 5, latePaymentPct: 10, interestRateAnnual: 12 },
    stateCitation: 'La. Rev. Stat. Ann. § 47:301(4)(m)',
    stateRate: 4.45,
  },
  ME: {
    code: 'ME',
    name: 'Maine',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2018-10-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2020-01-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://www.maine.gov/revenue/taxes/sales-service-use-taxes',
    penalty: { lateFilingPct: 1, latePaymentPct: 1, interestRateAnnual: 7 },
    stateCitation: 'Me. Rev. Stat. Ann. tit. 36, § 1951-B',
    stateRate: 5.5,
  },
  MD: {
    code: 'MD',
    name: 'Maryland',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2018-10-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-10-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://interactive.marylandtaxes.gov',
    penalty: { lateFilingPct: 10, latePaymentPct: 10, interestRateAnnual: 9 },
    stateCitation: 'Md. Code Ann., Tax-Gen. § 11-701(b)(2)',
    stateRate: 6.0,
  },
  MA: {
    code: 'MA',
    name: 'Massachusetts',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: null,
      combined: 'REVENUE_ONLY',
      effectiveDate: '2019-10-01',
      notes: 'Previously had $500K threshold — changed Oct 2019',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office', 'cookies/software'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-10-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://mtc.dor.state.ma.us',
    penalty: { lateFilingPct: 1, latePaymentPct: 1, interestRateAnnual: 14 },
    stateCitation: 'Mass. Gen. Laws ch. 64H, § 1',
    stateRate: 6.25,
  },
  MI: {
    code: 'MI',
    name: 'Michigan',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2018-10-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2020-01-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://www.michigan.gov/treasury/business',
    penalty: { lateFilingPct: 5, latePaymentPct: 5, interestRateAnnual: 8.2 },
    stateCitation: 'Mich. Comp. Laws § 205.52b',
    stateRate: 6.0,
  },
  MN: {
    code: 'MN',
    name: 'Minnesota',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2019-10-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-10-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://www.revenue.state.mn.us/register-business',
    penalty: { lateFilingPct: 5, latePaymentPct: 5, interestRateAnnual: 5 },
    stateCitation: 'Minn. Stat. § 297A.66',
    stateRate: 6.875,
  },
  MS: {
    code: 'MS',
    name: 'Mississippi',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 250000,
      transactionThreshold: null,
      combined: 'REVENUE_ONLY',
      effectiveDate: '2018-09-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2020-07-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://tap.dor.ms.gov',
    penalty: { lateFilingPct: 10, latePaymentPct: 10, interestRateAnnual: 12 },
    stateCitation: 'Miss. Code Ann. § 27-65-9',
    stateRate: 7.0,
  },
  MO: {
    code: 'MO',
    name: 'Missouri',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: null,
      combined: 'REVENUE_ONLY',
      effectiveDate: '2023-01-01',
      notes: 'One of the last states to adopt economic nexus',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2023-01-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://mytax.mo.gov',
    penalty: { lateFilingPct: 5, latePaymentPct: 5, interestRateAnnual: 6 },
    stateCitation: 'Mo. Rev. Stat. § 144.605(3)(b)',
    stateRate: 4.225,
  },
  NE: {
    code: 'NE',
    name: 'Nebraska',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2019-01-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-04-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://revenue.nebraska.gov/businesses/business-registration',
    penalty: { lateFilingPct: 10, latePaymentPct: 10, interestRateAnnual: 14 },
    stateCitation: 'Neb. Rev. Stat. § 77-2701.04',
    stateRate: 5.5,
  },
  NV: {
    code: 'NV',
    name: 'Nevada',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2019-10-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-10-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://www.nvsilverflume.gov/businessRegistration',
    penalty: { lateFilingPct: 10, latePaymentPct: 10, interestRateAnnual: 10 },
    stateCitation: 'Nev. Rev. Stat. § 372.724',
    stateRate: 6.85,
  },
  NJ: {
    code: 'NJ',
    name: 'New Jersey',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2018-11-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office', 'affiliates'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2018-11-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://www.njportal.com/DOR/BusinessRegistration',
    penalty: { lateFilingPct: 5, latePaymentPct: 5, interestRateAnnual: 10 },
    stateCitation: 'N.J. Stat. Ann. § 54:32B-2(i)(3)',
    stateRate: 6.625,
  },
  NM: {
    code: 'NM',
    name: 'New Mexico',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: null,
      combined: 'REVENUE_ONLY',
      effectiveDate: '2019-07-01',
      notes: 'Gross Receipts Tax (GRT) — not technically sales tax',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-07-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://tap.state.nm.us',
    penalty: { lateFilingPct: 2, latePaymentPct: 2, interestRateAnnual: 12 },
    stateCitation: 'N.M. Stat. Ann. § 7-9-10.2',
    stateRate: 5.125,
  },
  NY: {
    code: 'NY',
    name: 'New York',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 500000,
      transactionThreshold: 100,
      combined: 'AND',
      effectiveDate: '2019-06-01',
      notes: 'BOTH thresholds must be met — one of the strictest in the US',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office', 'affiliates', 'click-through'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-06-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://www.tax.ny.gov/pubs_and_bulls/tg_bulletins/st/vendor_registration.htm',
    penalty: { lateFilingPct: 10, latePaymentPct: 10, interestRateAnnual: 10.5 },
    stateCitation: 'N.Y. Tax Law § 1101(b)(8)(vi)',
    stateRate: 4.0,
  },
  NC: {
    code: 'NC',
    name: 'North Carolina',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2018-11-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2020-02-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://www.ncdor.gov/taxes-forms/sales-and-use-tax/registration',
    penalty: { lateFilingPct: 5, latePaymentPct: 10, interestRateAnnual: 10 },
    stateCitation: 'N.C. Gen. Stat. § 105-164.8(b)',
    stateRate: 4.75,
  },
  ND: {
    code: 'ND',
    name: 'North Dakota',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2018-10-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-07-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://apps.nd.gov/tax/taprd/pub/main.aspx',
    penalty: { lateFilingPct: 5, latePaymentPct: 5, interestRateAnnual: 12 },
    stateCitation: 'N.D. Cent. Code § 57-40.2-01(9)',
    stateRate: 5.0,
  },
  OH: {
    code: 'OH',
    name: 'Ohio',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2019-08-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-09-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://gateway.ohio.gov',
    penalty: { lateFilingPct: 10, latePaymentPct: 5, interestRateAnnual: 5 },
    stateCitation: 'Ohio Rev. Code Ann. § 5741.01(H)(3)',
    stateRate: 5.75,
  },
  OK: {
    code: 'OK',
    name: 'Oklahoma',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: null,
      combined: 'REVENUE_ONLY',
      effectiveDate: '2018-11-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2020-07-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://oktap.tax.ok.gov',
    penalty: { lateFilingPct: 5, latePaymentPct: 1.25, interestRateAnnual: 15 },
    stateCitation: 'Okla. Stat. tit. 68, § 1354.22',
    stateRate: 4.5,
  },
  PA: {
    code: 'PA',
    name: 'Pennsylvania',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: null,
      combined: 'REVENUE_ONLY',
      effectiveDate: '2019-07-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office', 'affiliates'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2018-04-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://www.pa.gov/guides/starting-a-business',
    penalty: { lateFilingPct: 5, latePaymentPct: 5, interestRateAnnual: 3 },
    stateCitation: '72 Pa. Cons. Stat. § 7201(b)',
    stateRate: 6.0,
  },
  RI: {
    code: 'RI',
    name: 'Rhode Island',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2019-07-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-07-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://www.ri.gov/taxation/business',
    penalty: { lateFilingPct: 10, latePaymentPct: 1, interestRateAnnual: 18 },
    stateCitation: 'R.I. Gen. Laws § 44-18.2-1',
    stateRate: 7.0,
  },
  SC: {
    code: 'SC',
    name: 'South Carolina',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: null,
      combined: 'REVENUE_ONLY',
      effectiveDate: '2019-11-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-04-26' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://dor.sc.gov/tax/sales',
    penalty: { lateFilingPct: 5, latePaymentPct: 5, interestRateAnnual: 12 },
    stateCitation: 'S.C. Code Ann. § 12-36-2691',
    stateRate: 6.0,
  },
  SD: {
    code: 'SD',
    name: 'South Dakota',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: null,
      combined: 'REVENUE_ONLY',
      effectiveDate: '2018-11-01',
      notes: 'The Wayfair case — originally had 200 transaction threshold; removed in 2023',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-03-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://apps.sd.gov/rv23cedar/portal',
    penalty: { lateFilingPct: 10, latePaymentPct: 10, interestRateAnnual: 12 },
    stateCitation: 'S.D. Codified Laws § 10-64-2',
    stateRate: 4.5,
  },
  TN: {
    code: 'TN',
    name: 'Tennessee',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: null,
      combined: 'REVENUE_ONLY',
      effectiveDate: '2020-10-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2020-10-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://www.tn.gov/revenue/businesses/new-businesses.html',
    penalty: { lateFilingPct: 5, latePaymentPct: 5, interestRateAnnual: 10 },
    stateCitation: 'Tenn. Code Ann. § 67-6-524',
    stateRate: 7.0,
  },
  TX: {
    code: 'TX',
    name: 'Texas',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 500000,
      transactionThreshold: null,
      combined: 'REVENUE_ONLY',
      effectiveDate: '2019-10-01',
      notes: 'High threshold — same as California',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office', 'representatives'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-10-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://comptroller.texas.gov/taxes/sales/registration.php',
    penalty: { lateFilingPct: 5, latePaymentPct: 1, interestRateAnnual: 8 },
    stateCitation: 'Tex. Tax Code Ann. § 151.107(a)(6)',
    stateRate: 6.25,
  },
  UT: {
    code: 'UT',
    name: 'Utah',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2019-01-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-10-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://tap.utah.gov',
    penalty: { lateFilingPct: 2, latePaymentPct: 2, interestRateAnnual: 6 },
    stateCitation: 'Utah Code Ann. § 59-12-107(1)(b)',
    stateRate: 4.85,
  },
  VT: {
    code: 'VT',
    name: 'Vermont',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2018-07-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-07-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://myvtax.vermont.gov',
    penalty: { lateFilingPct: 5, latePaymentPct: 5, interestRateAnnual: 9 },
    stateCitation: 'Vt. Stat. Ann. tit. 32, § 9701(9)(I)',
    stateRate: 6.0,
  },
  VA: {
    code: 'VA',
    name: 'Virginia',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2019-07-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office', 'affiliates'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-07-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://www.business.virginia.gov/register-your-business',
    penalty: { lateFilingPct: 6, latePaymentPct: 6, interestRateAnnual: 6 },
    stateCitation: 'Va. Code Ann. § 58.1-612(D)',
    stateRate: 4.3,
  },
  WA: {
    code: 'WA',
    name: 'Washington',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: null,
      combined: 'REVENUE_ONLY',
      effectiveDate: '2018-10-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office', 'affiliates'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2018-01-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://dor.wa.gov/open-business/apply-business-license',
    penalty: { lateFilingPct: 9, latePaymentPct: 9, interestRateAnnual: 8 },
    stateCitation: 'Wash. Rev. Code § 82.08.053',
    stateRate: 6.5,
  },
  WV: {
    code: 'WV',
    name: 'West Virginia',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2019-01-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-07-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://mytaxes.wv.gov',
    penalty: { lateFilingPct: 5, latePaymentPct: 5, interestRateAnnual: 9 },
    stateCitation: 'W. Va. Code § 11-15B-2(b)(2)',
    stateRate: 6.0,
  },
  WI: {
    code: 'WI',
    name: 'Wisconsin',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: null,
      combined: 'REVENUE_ONLY',
      effectiveDate: '2018-10-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2020-01-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://tap.revenue.wi.gov/Register',
    penalty: { lateFilingPct: 5, latePaymentPct: 5, interestRateAnnual: 12 },
    stateCitation: 'Wis. Stat. § 77.51(13g)(b)2',
    stateRate: 5.0,
  },
  WY: {
    code: 'WY',
    name: 'Wyoming',
    hasSalesTax: true,
    economicNexus: {
      revenueThreshold: 100000,
      transactionThreshold: 200,
      combined: 'OR',
      effectiveDate: '2019-02-01',
    },
    physicalNexusTriggers: ['inventory', 'employees', 'office'],
    marketplaceFacilitatorLaw: { applies: true, effectiveDate: '2019-07-01' },
    filingFrequencies: ['monthly', 'quarterly', 'annual'],
    registrationUrl: 'https://efts.wyo.gov',
    penalty: { lateFilingPct: 10, latePaymentPct: 10, interestRateAnnual: 10 },
    stateCitation: 'Wyo. Stat. Ann. § 39-15-501(c)(i)',
    stateRate: 4.0,
  },
  // No sales tax states
  AK: {
    code: 'AK', name: 'Alaska', hasSalesTax: false,
    economicNexus: { revenueThreshold: null, transactionThreshold: null, combined: 'REVENUE_ONLY', effectiveDate: '' },
    physicalNexusTriggers: [],
    marketplaceFacilitatorLaw: { applies: false },
    filingFrequencies: [],
    registrationUrl: '',
    penalty: { lateFilingPct: 0, latePaymentPct: 0, interestRateAnnual: 0 },
    stateCitation: 'No state sales tax',
    stateRate: 0,
  },
  DE: {
    code: 'DE', name: 'Delaware', hasSalesTax: false,
    economicNexus: { revenueThreshold: null, transactionThreshold: null, combined: 'REVENUE_ONLY', effectiveDate: '' },
    physicalNexusTriggers: [],
    marketplaceFacilitatorLaw: { applies: false },
    filingFrequencies: [],
    registrationUrl: '',
    penalty: { lateFilingPct: 0, latePaymentPct: 0, interestRateAnnual: 0 },
    stateCitation: 'No state sales tax',
    stateRate: 0,
  },
  MT: {
    code: 'MT', name: 'Montana', hasSalesTax: false,
    economicNexus: { revenueThreshold: null, transactionThreshold: null, combined: 'REVENUE_ONLY', effectiveDate: '' },
    physicalNexusTriggers: [],
    marketplaceFacilitatorLaw: { applies: false },
    filingFrequencies: [],
    registrationUrl: '',
    penalty: { lateFilingPct: 0, latePaymentPct: 0, interestRateAnnual: 0 },
    stateCitation: 'No state sales tax',
    stateRate: 0,
  },
  NH: {
    code: 'NH', name: 'New Hampshire', hasSalesTax: false,
    economicNexus: { revenueThreshold: null, transactionThreshold: null, combined: 'REVENUE_ONLY', effectiveDate: '' },
    physicalNexusTriggers: [],
    marketplaceFacilitatorLaw: { applies: false },
    filingFrequencies: [],
    registrationUrl: '',
    penalty: { lateFilingPct: 0, latePaymentPct: 0, interestRateAnnual: 0 },
    stateCitation: 'No state sales tax',
    stateRate: 0,
  },
  OR: {
    code: 'OR', name: 'Oregon', hasSalesTax: false,
    economicNexus: { revenueThreshold: null, transactionThreshold: null, combined: 'REVENUE_ONLY', effectiveDate: '' },
    physicalNexusTriggers: [],
    marketplaceFacilitatorLaw: { applies: false },
    filingFrequencies: [],
    registrationUrl: '',
    penalty: { lateFilingPct: 0, latePaymentPct: 0, interestRateAnnual: 0 },
    stateCitation: 'No state sales tax',
    stateRate: 0,
  },
};

export type NexusStatus = 'exceeded' | 'approaching' | 'safe' | 'registered' | 'no_tax';

export interface NexusCalculation {
  stateCode: string;
  stateName: string;
  revenue: number;
  transactionCount: number;
  revenueThreshold: number | null;
  transactionThreshold: number | null;
  revenuePct: number;
  transactionPct: number;
  thresholdPct: number; // the one that determines status
  status: NexusStatus;
  isRegistered: boolean;
  daysUntilTrigger?: number;
  monthlyRevenue?: number;
  penaltyExposure?: number;
  taxExposure?: number;
}

export function calculateNexusStatus(
  stateCode: string,
  revenue: number,
  transactionCount: number,
  isRegistered: boolean = false,
  monthlyRevenue?: number
): NexusCalculation | null {
  const state = NEXUS_DATA[stateCode];
  if (!state || !state.hasSalesTax) return null;

  const { economicNexus } = state;
  const revThreshold = economicNexus.revenueThreshold ?? 0;
  const txnThreshold = economicNexus.transactionThreshold ?? 0;

  const revPct = revThreshold > 0 ? (revenue / revThreshold) * 100 : 0;
  const txnPct = txnThreshold > 0 ? (transactionCount / txnThreshold) * 100 : 0;

  let thresholdPct: number;
  switch (economicNexus.combined) {
    case 'AND':
      thresholdPct = Math.min(revPct, txnPct);
      break;
    case 'OR':
      thresholdPct = Math.max(revPct, txnPct);
      break;
    case 'REVENUE_ONLY':
      thresholdPct = revPct;
      break;
    case 'TRANSACTION_ONLY':
      thresholdPct = txnPct;
      break;
    default:
      thresholdPct = revPct;
  }

  let status: NexusStatus;
  if (isRegistered) {
    status = 'registered';
  } else if (thresholdPct >= 100) {
    status = 'exceeded';
  } else if (thresholdPct >= 50) {
    status = 'approaching';
  } else {
    status = 'safe';
  }

  let daysUntilTrigger: number | undefined;
  if (monthlyRevenue && monthlyRevenue > 0 && revThreshold > 0 && revenue < revThreshold) {
    const remaining = revThreshold - revenue;
    daysUntilTrigger = Math.round((remaining / monthlyRevenue) * 30);
  }

  // Estimate tax exposure (uncollected taxes)
  const taxExposure = Math.max(0, revenue - Math.max(revThreshold, 0)) * (state.stateRate / 100);
  // Penalty exposure
  const penaltyExposure = taxExposure * (state.penalty.latePaymentPct / 100);

  return {
    stateCode,
    stateName: state.name,
    revenue,
    transactionCount,
    revenueThreshold: economicNexus.revenueThreshold,
    transactionThreshold: economicNexus.transactionThreshold,
    revenuePct: revPct,
    transactionPct: txnPct,
    thresholdPct,
    status,
    isRegistered,
    daysUntilTrigger,
    monthlyRevenue,
    penaltyExposure,
    taxExposure,
  };
}

export function getStatusColor(status: NexusStatus): string {
  switch (status) {
    case 'exceeded': return 'text-red-400';
    case 'approaching': return 'text-amber-400';
    case 'safe': return 'text-indigo-400';
    case 'registered': return 'text-green-400';
    case 'no_tax': return 'text-slate-500';
    default: return 'text-slate-400';
  }
}

export function getStatusBg(status: NexusStatus): string {
  switch (status) {
    case 'exceeded': return 'bg-red-500/10 border-red-500/20';
    case 'approaching': return 'bg-amber-500/10 border-amber-500/20';
    case 'safe': return 'bg-indigo-500/10 border-indigo-500/20';
    case 'registered': return 'bg-green-500/10 border-green-500/20';
    case 'no_tax': return 'bg-slate-800/50 border-slate-700';
    default: return 'bg-slate-800/50 border-slate-700';
  }
}

export function getStatusLabel(status: NexusStatus): string {
  switch (status) {
    case 'exceeded': return 'Register Now';
    case 'approaching': return 'Monitor';
    case 'safe': return 'Safe';
    case 'registered': return 'Registered';
    case 'no_tax': return 'No Sales Tax';
    default: return 'Unknown';
  }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPct(pct: number): string {
  return `${Math.min(pct, 999).toFixed(1)}%`;
}

export const SALES_TAX_STATES = Object.values(NEXUS_DATA).filter(s => s.hasSalesTax);
export const NO_TAX_STATES = Object.values(NEXUS_DATA).filter(s => !s.hasSalesTax);
