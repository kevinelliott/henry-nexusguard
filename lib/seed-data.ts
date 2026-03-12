// Realistic 12-month seed data for a ~$600K/year Shopify store
// This creates realistic nexus tension: exceeded $100K thresholds but not $500K thresholds

export interface SeedEntry {
  state_code: string;
  annual_revenue: number;
  annual_transactions: number;
}

export const SEED_DATA: SeedEntry[] = [
  { state_code: 'CA', annual_revenue: 89000, annual_transactions: 534 },
  { state_code: 'NY', annual_revenue: 67000, annual_transactions: 419 },
  { state_code: 'TX', annual_revenue: 52000, annual_transactions: 347 },
  { state_code: 'FL', annual_revenue: 48000, annual_transactions: 320 },
  { state_code: 'PA', annual_revenue: 38000, annual_transactions: 253 },
  { state_code: 'IL', annual_revenue: 31000, annual_transactions: 207 },
  { state_code: 'WA', annual_revenue: 28000, annual_transactions: 187 },
  { state_code: 'OH', annual_revenue: 24000, annual_transactions: 160 },
  { state_code: 'GA', annual_revenue: 22000, annual_transactions: 147 },
  { state_code: 'CO', annual_revenue: 19000, annual_transactions: 127 },
  { state_code: 'MA', annual_revenue: 17000, annual_transactions: 113 },
  { state_code: 'NC', annual_revenue: 16000, annual_transactions: 107 },
  { state_code: 'NJ', annual_revenue: 14000, annual_transactions: 93 },
  { state_code: 'VA', annual_revenue: 13000, annual_transactions: 87 },
  { state_code: 'MI', annual_revenue: 11000, annual_transactions: 73 },
  { state_code: 'AZ', annual_revenue: 9000, annual_transactions: 60 },
  { state_code: 'MN', annual_revenue: 8000, annual_transactions: 53 },
  { state_code: 'TN', annual_revenue: 7500, annual_transactions: 50 },
  { state_code: 'MD', annual_revenue: 7000, annual_transactions: 47 },
  { state_code: 'WI', annual_revenue: 6500, annual_transactions: 43 },
  { state_code: 'MO', annual_revenue: 6000, annual_transactions: 40 },
  { state_code: 'IN', annual_revenue: 5500, annual_transactions: 37 },
  { state_code: 'OR', annual_revenue: 5000, annual_transactions: 33 },
  { state_code: 'NV', annual_revenue: 4500, annual_transactions: 30 },
  { state_code: 'CT', annual_revenue: 4000, annual_transactions: 27 },
  { state_code: 'UT', annual_revenue: 3500, annual_transactions: 23 },
  { state_code: 'KY', annual_revenue: 3000, annual_transactions: 20 },
  { state_code: 'SC', annual_revenue: 2800, annual_transactions: 19 },
  { state_code: 'OK', annual_revenue: 2500, annual_transactions: 17 },
  { state_code: 'IA', annual_revenue: 2200, annual_transactions: 15 },
  { state_code: 'KS', annual_revenue: 2000, annual_transactions: 13 },
  { state_code: 'AR', annual_revenue: 1800, annual_transactions: 12 },
  { state_code: 'MS', annual_revenue: 1600, annual_transactions: 11 },
  { state_code: 'NE', annual_revenue: 1400, annual_transactions: 9 },
  { state_code: 'NM', annual_revenue: 1200, annual_transactions: 8 },
  { state_code: 'ME', annual_revenue: 1100, annual_transactions: 7 },
  { state_code: 'SD', annual_revenue: 1000, annual_transactions: 7 },
  { state_code: 'ND', annual_revenue: 900, annual_transactions: 6 },
];

// Generate monthly distribution — slightly random but realistic
// Month weights: Jan-Feb slow, Mar-Apr pick up, May-Aug peak, Sep-Nov build, Dec peak
const MONTH_WEIGHTS = [0.06, 0.06, 0.07, 0.07, 0.08, 0.09, 0.09, 0.09, 0.08, 0.09, 0.10, 0.12];

export function generateMonthlySeedData(userId: string, fiscalYearStart: number = 1) {
  const now = new Date();
  const currentYear = now.getFullYear();
  const records = [];

  for (const entry of SEED_DATA) {
    for (let month = 0; month < 12; month++) {
      const weight = MONTH_WEIGHTS[month];
      const monthRevenue = Math.round(entry.annual_revenue * weight);
      const monthTransactions = Math.round(entry.annual_transactions * weight);

      const year = currentYear;
      const monthNum = ((fiscalYearStart - 1 + month) % 12) + 1;
      const adjustedYear = monthNum < fiscalYearStart ? year : year;

      const periodStart = new Date(year, month, 1);
      const periodEnd = new Date(year, month + 1, 0);

      records.push({
        user_id: userId,
        state_code: entry.state_code,
        period_start: periodStart.toISOString().split('T')[0],
        period_end: periodEnd.toISOString().split('T')[0],
        revenue: monthRevenue,
        transaction_count: monthTransactions,
        source: 'seed',
      });
    }
  }

  return records;
}
