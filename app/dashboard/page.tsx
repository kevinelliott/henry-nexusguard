import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import {
  NEXUS_DATA,
  calculateNexusStatus,
  formatCurrency,
  formatPct,
  getStatusColor,
  getStatusLabel,
  type NexusCalculation,
} from '@/lib/nexus-engine';
import { generateMonthlySeedData } from '@/lib/seed-data';
import Link from 'next/link';
import { AlertTriangle, CheckCircle, Clock, TrendingUp, ChevronRight, Plus } from 'lucide-react';

async function getSeededDashboardData(userId: string, supabase: Awaited<ReturnType<typeof createClient>>) {
  // Check if user already has data
  const { data: existing } = await supabase
    .from('sales_data')
    .select('id')
    .eq('user_id', userId)
    .limit(1);

  if (!existing || existing.length === 0) {
    // Seed data for first login
    const seedRecords = generateMonthlySeedData(userId);
    // Insert in batches
    const batchSize = 50;
    for (let i = 0; i < seedRecords.length; i += batchSize) {
      await supabase.from('sales_data').insert(seedRecords.slice(i, i + batchSize));
    }
  }
}

async function getDashboardData(userId: string, supabase: Awaited<ReturnType<typeof createClient>>) {
  await getSeededDashboardData(userId, supabase);

  // Get sales data aggregated by state for current year
  const currentYear = new Date().getFullYear();
  const startOfYear = `${currentYear}-01-01`;

  const { data: salesData } = await supabase
    .from('sales_data')
    .select('state_code, revenue, transaction_count, period_start')
    .eq('user_id', userId)
    .gte('period_start', startOfYear);

  // Get registrations
  const { data: registrations } = await supabase
    .from('registrations')
    .select('state_code, status')
    .eq('user_id', userId);

  const registeredStates = new Set(
    (registrations || []).filter((r) => r.status === 'active').map((r) => r.state_code)
  );

  // Aggregate by state
  const stateAggregates: Record<string, { revenue: number; transactions: number; monthlyRevenues: number[] }> = {};
  for (const row of salesData || []) {
    if (!stateAggregates[row.state_code]) {
      stateAggregates[row.state_code] = { revenue: 0, transactions: 0, monthlyRevenues: [] };
    }
    stateAggregates[row.state_code].revenue += row.revenue;
    stateAggregates[row.state_code].transactions += row.transaction_count;
    stateAggregates[row.state_code].monthlyRevenues.push(row.revenue);
  }

  // Calculate nexus status for each state
  const nexusResults: NexusCalculation[] = [];
  for (const [stateCode, agg] of Object.entries(stateAggregates)) {
    if (!NEXUS_DATA[stateCode]?.hasSalesTax) continue;
    const monthlyRevenue = agg.monthlyRevenues.length > 0
      ? agg.monthlyRevenues.reduce((a, b) => a + b, 0) / agg.monthlyRevenues.length
      : 0;
    const calc = calculateNexusStatus(
      stateCode,
      agg.revenue,
      agg.transactions,
      registeredStates.has(stateCode),
      monthlyRevenue
    );
    if (calc) nexusResults.push(calc);
  }

  nexusResults.sort((a, b) => b.thresholdPct - a.thresholdPct);

  return {
    nexusResults,
    totalRevenue: Object.values(stateAggregates).reduce((s, a) => s + a.revenue, 0),
    registeredCount: registeredStates.size,
  };
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  const { nexusResults, totalRevenue, registeredCount } = await getDashboardData(user.id, supabase);

  const exceeded = nexusResults.filter((s) => s.status === 'exceeded');
  const approaching = nexusResults.filter((s) => s.status === 'approaching');
  const registered = nexusResults.filter((s) => s.status === 'registered');
  const safe = nexusResults.filter((s) => s.status === 'safe');

  const totalTaxExposure = exceeded.reduce((s, r) => s + (r.taxExposure || 0), 0);
  const totalPenaltyExposure = exceeded.reduce((s, r) => s + (r.penaltyExposure || 0), 0);

  const regCompletionPct = exceeded.length + registered.length > 0
    ? Math.round((registered.length / (exceeded.length + registered.length)) * 100)
    : 100;

  // Top alerts (approaching states sorted by days until trigger)
  const topAlerts = [...approaching, ...exceeded.slice(0, 5)]
    .sort((a, b) => (a.daysUntilTrigger || 999) - (b.daysUntilTrigger || 999))
    .slice(0, 5);

  return (
    <div className="p-6 max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">
          {profile?.business_name || 'Your Store'} Dashboard
        </h1>
        <p className="text-slate-400 mt-1">Sales tax nexus risk summary — {new Date().getFullYear()} YTD</p>
      </div>

      {/* Alert Banner */}
      {exceeded.length > 0 && (
        <div className="mb-6 p-4 bg-red-950/30 border border-red-500/30 rounded-xl flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-red-400 font-semibold">
              🚨 Action Required: Nexus exceeded in {exceeded.length} unregistered state{exceeded.length !== 1 ? 's' : ''}
            </p>
            <p className="text-slate-400 text-sm mt-0.5">
              Estimated back-tax exposure: <span className="text-red-300 mono-num font-semibold">{formatCurrency(totalTaxExposure + totalPenaltyExposure)}</span>.
              {' '}Register immediately to stop the clock.
            </p>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="p-5 bg-slate-900 border border-slate-700 rounded-xl">
          <div className="text-2xl font-bold text-white mono-num">{formatCurrency(totalRevenue)}</div>
          <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Total Revenue YTD
          </div>
        </div>
        <div className="p-5 bg-red-950/20 border border-red-500/20 rounded-xl">
          <div className="text-2xl font-bold text-red-400 mono-num">{exceeded.length}</div>
          <div className="text-xs text-slate-400 mt-1">States Exceeded</div>
          {exceeded.length > 0 && (
            <div className="text-xs text-red-400 mt-0.5 mono-num">{formatCurrency(totalTaxExposure)} exposure</div>
          )}
        </div>
        <div className="p-5 bg-amber-950/20 border border-amber-500/20 rounded-xl">
          <div className="text-2xl font-bold text-amber-400 mono-num">{approaching.length}</div>
          <div className="text-xs text-slate-400 mt-1">States Approaching</div>
          {topAlerts[0]?.daysUntilTrigger !== undefined && (
            <div className="text-xs text-amber-400 mt-0.5">
              Closest: {topAlerts[0].daysUntilTrigger}d
            </div>
          )}
        </div>
        <div className="p-5 bg-green-950/20 border border-green-500/20 rounded-xl">
          <div className="text-2xl font-bold text-green-400 mono-num">{registeredCount}</div>
          <div className="text-xs text-slate-400 mt-1">States Registered</div>
          <div className="text-xs text-slate-400 mt-0.5">{regCompletionPct}% compliance</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Top Alerts */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-700 rounded-xl">
          <div className="p-4 border-b border-slate-700">
            <h2 className="font-semibold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              Top Alerts
            </h2>
          </div>
          <div className="divide-y divide-slate-800">
            {topAlerts.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-sm">
                <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
                No urgent alerts
              </div>
            ) : (
              topAlerts.map((alert) => (
                <Link
                  key={alert.stateCode}
                  href={`/dashboard/states/${alert.stateCode}`}
                  className="flex items-center justify-between p-4 hover:bg-slate-800/50 transition-colors"
                >
                  <div>
                    <div className="text-sm font-medium text-white">{alert.stateName}</div>
                    {alert.status === 'exceeded' ? (
                      <div className="text-xs text-red-400 mt-0.5">
                        🚨 Register Now — {formatPct(alert.thresholdPct)} of threshold
                      </div>
                    ) : (
                      <div className="text-xs text-amber-400 mt-0.5">
                        ⏱ {alert.daysUntilTrigger !== undefined
                          ? `${alert.daysUntilTrigger} days to trigger`
                          : `${formatPct(alert.thresholdPct)} of threshold`}
                      </div>
                    )}
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Nexus Status Grid */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-700 rounded-xl">
          <div className="p-4 border-b border-slate-700 flex items-center justify-between">
            <h2 className="font-semibold text-white">Nexus Status</h2>
            <div className="flex gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-500 inline-block" /> Exceeded</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> Approaching</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-indigo-500 inline-block" /> Safe</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-500 inline-block" /> Registered</span>
            </div>
          </div>
          <div className="p-4 grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
            {nexusResults.map((s) => {
              const colorMap: Record<string, string> = {
                exceeded: 'bg-red-500/20 border-red-500/40 text-red-400',
                approaching: 'bg-amber-500/20 border-amber-500/40 text-amber-400',
                safe: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400',
                registered: 'bg-green-500/10 border-green-500/20 text-green-400',
                no_tax: 'bg-slate-800 border-slate-700 text-slate-600',
              };
              return (
                <Link
                  key={s.stateCode}
                  href={`/dashboard/states/${s.stateCode}`}
                  className={`aspect-square flex flex-col items-center justify-center rounded-lg border text-xs font-medium transition-all hover:scale-105 ${colorMap[s.status]}`}
                  title={`${s.stateName}: ${formatPct(s.thresholdPct)}`}
                >
                  <span>{s.stateCode}</span>
                  <span className="text-[10px] opacity-70 mono-num">{Math.round(s.thresholdPct)}%</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* State Table */}
      <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-700 flex items-center justify-between">
          <h2 className="font-semibold text-white">All States — Revenue Breakdown</h2>
          <Link
            href="/dashboard/import"
            className="flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300"
          >
            <Plus className="w-3.5 h-3.5" /> Import CSV
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="text-left py-3 px-4 text-xs text-slate-400 font-medium">State</th>
                <th className="text-right py-3 px-4 text-xs text-slate-400 font-medium">Revenue YTD</th>
                <th className="text-right py-3 px-4 text-xs text-slate-400 font-medium">Threshold</th>
                <th className="text-left py-3 px-4 text-xs text-slate-400 font-medium min-w-[100px]">Progress</th>
                <th className="text-center py-3 px-4 text-xs text-slate-400 font-medium">Status</th>
                <th className="text-right py-3 px-4 text-xs text-slate-400 font-medium">Tax Exposure</th>
                <th className="py-3 px-4 w-8"></th>
              </tr>
            </thead>
            <tbody>
              {nexusResults.map((calc) => (
                <tr
                  key={calc.stateCode}
                  className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                >
                  <td className="py-3 px-4">
                    <Link href={`/dashboard/states/${calc.stateCode}`} className="hover:text-indigo-400">
                      <div className="font-medium text-white text-sm">{calc.stateName}</div>
                      <div className="text-xs text-slate-500 mono-num">{calc.stateCode}</div>
                    </Link>
                  </td>
                  <td className="py-3 px-4 text-right mono-num text-slate-300 text-sm">
                    {formatCurrency(calc.revenue)}
                  </td>
                  <td className="py-3 px-4 text-right mono-num text-slate-500 text-sm">
                    {calc.revenueThreshold ? formatCurrency(calc.revenueThreshold) : '—'}
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          calc.status === 'registered' ? 'bg-green-500' :
                          calc.status === 'exceeded' ? 'bg-red-500' :
                          calc.status === 'approaching' ? 'bg-amber-500' : 'bg-indigo-500'
                        }`}
                        style={{ width: `${Math.min(calc.thresholdPct, 100)}%` }}
                      />
                    </div>
                    <div className={`text-xs mono-num mt-0.5 ${getStatusColor(calc.status)}`}>
                      {formatPct(calc.thresholdPct)}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded border ${
                      calc.status === 'exceeded' ? 'text-red-400 bg-red-500/10 border-red-500/20' :
                      calc.status === 'approaching' ? 'text-amber-400 bg-amber-500/10 border-amber-500/20' :
                      calc.status === 'registered' ? 'text-green-400 bg-green-500/10 border-green-500/20' :
                      'text-indigo-400 bg-indigo-500/10 border-indigo-500/20'
                    }`}>
                      {getStatusLabel(calc.status)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right mono-num text-sm">
                    {calc.taxExposure && calc.taxExposure > 0 ? (
                      <span className="text-red-400">{formatCurrency(calc.taxExposure)}</span>
                    ) : (
                      <span className="text-slate-600">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <Link href={`/dashboard/states/${calc.stateCode}`}>
                      <ChevronRight className="w-4 h-4 text-slate-600 hover:text-slate-400" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
