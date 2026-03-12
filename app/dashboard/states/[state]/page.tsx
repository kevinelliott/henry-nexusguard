import { createClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import {
  NEXUS_DATA,
  calculateNexusStatus,
  formatCurrency,
  formatPct,
  getStatusColor,
  getStatusLabel,
} from '@/lib/nexus-engine';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, CheckCircle, Circle, AlertTriangle, TrendingUp } from 'lucide-react';

interface Props {
  params: Promise<{ state: string }>;
}

export default async function StateDetailPage({ params }: Props) {
  const { state: stateCode } = await params;
  const upperCode = stateCode.toUpperCase();

  const stateData = NEXUS_DATA[upperCode];
  if (!stateData) notFound();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const currentYear = new Date().getFullYear();
  const startOfYear = `${currentYear}-01-01`;

  // Get monthly data for this state
  const { data: monthlySales } = await supabase
    .from('sales_data')
    .select('period_start, revenue, transaction_count')
    .eq('user_id', user.id)
    .eq('state_code', upperCode)
    .gte('period_start', startOfYear)
    .order('period_start');

  // Get registration for this state
  const { data: registration } = await supabase
    .from('registrations')
    .select('*')
    .eq('user_id', user.id)
    .eq('state_code', upperCode)
    .eq('status', 'active')
    .single();

  const totalRevenue = (monthlySales || []).reduce((s, r) => s + r.revenue, 0);
  const totalTransactions = (monthlySales || []).reduce((s, r) => s + r.transaction_count, 0);
  const monthlyRevenue = (monthlySales || []).length > 0
    ? totalRevenue / (monthlySales || []).length
    : 0;

  const calc = calculateNexusStatus(
    upperCode,
    totalRevenue,
    totalTransactions,
    !!registration,
    monthlyRevenue
  );

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const monthlyData = (monthlySales || []).map((row) => ({
    month: MONTHS[new Date(row.period_start).getMonth()],
    revenue: row.revenue,
    transactions: row.transaction_count,
  }));

  const maxRevenue = Math.max(...monthlyData.map((d) => d.revenue), 1);

  const REGISTRATION_STEPS = [
    { text: `Visit ${stateData.name} Department of Revenue`, done: false },
    { text: 'Complete Business Registration form', done: false },
    { text: 'Provide your EIN / SSN and business details', done: false },
    { text: 'Select filing frequency (monthly/quarterly/annual)', done: false },
    { text: 'Pay registration fee (if applicable)', done: false },
    { text: 'Receive Sales Tax License (2-4 weeks)', done: false },
    { text: 'Configure tax collection in your store platform', done: false },
    { text: 'File first return by due date', done: false },
  ];

  if (registration) {
    REGISTRATION_STEPS[0].done = true;
    REGISTRATION_STEPS[1].done = true;
    REGISTRATION_STEPS[2].done = true;
    REGISTRATION_STEPS[3].done = true;
    REGISTRATION_STEPS[4].done = true;
    REGISTRATION_STEPS[5].done = true;
  }

  return (
    <div className="p-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link href="/dashboard" className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">{stateData.name}</h1>
          <div className="flex items-center gap-3 mt-1">
            <span className={`text-sm font-medium px-2 py-0.5 rounded border ${
              !calc ? 'text-slate-400 bg-slate-800 border-slate-700' :
              calc.status === 'exceeded' ? 'text-red-400 bg-red-500/10 border-red-500/20' :
              calc.status === 'approaching' ? 'text-amber-400 bg-amber-500/10 border-amber-500/20' :
              calc.status === 'registered' ? 'text-green-400 bg-green-500/10 border-green-500/20' :
              'text-indigo-400 bg-indigo-500/10 border-indigo-500/20'
            }`}>
              {calc ? getStatusLabel(calc.status) : 'No Data'}
            </span>
            <span className="text-sm text-slate-400 font-mono">{stateData.stateCitation}</span>
          </div>
        </div>
      </div>

      {/* Velocity Alert */}
      {calc?.daysUntilTrigger !== undefined && calc.status === 'approaching' && (
        <div className="mb-6 p-4 bg-amber-950/30 border border-amber-500/30 rounded-xl">
          <p className="text-amber-300">
            ⏱️ At your current rate of <strong className="mono-num">{formatCurrency(monthlyRevenue)}/mo</strong> in {stateData.name},
            you&apos;ll exceed the <strong className="mono-num">{formatCurrency(stateData.economicNexus.revenueThreshold || 0)}</strong> threshold
            in approximately <strong>{calc.daysUntilTrigger} days</strong>.
          </p>
        </div>
      )}

      {calc?.status === 'exceeded' && !registration && (
        <div className="mb-6 p-4 bg-red-950/30 border border-red-500/30 rounded-xl">
          <p className="text-red-300 font-semibold mb-1">🚨 You have economic nexus in {stateData.name}</p>
          <p className="text-slate-400 text-sm">
            You&apos;ve exceeded the {formatCurrency(stateData.economicNexus.revenueThreshold || 0)} threshold.
            You must register to collect and remit sales tax. Delay increases your back-tax liability.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Revenue Progress */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
            <h2 className="font-semibold text-white mb-4">Threshold Progress</h2>

            {/* Revenue Bar */}
            {stateData.economicNexus.revenueThreshold && (
              <div className="mb-5">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">Revenue vs Threshold</span>
                  <span className="text-white mono-num">
                    {formatCurrency(totalRevenue)} / {formatCurrency(stateData.economicNexus.revenueThreshold)}
                  </span>
                </div>
                <div className="h-4 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      calc?.revenuePct && calc.revenuePct >= 100
                        ? 'bg-red-500'
                        : calc?.revenuePct && calc.revenuePct >= 50
                        ? 'bg-amber-500'
                        : 'bg-indigo-500'
                    }`}
                    style={{ width: `${Math.min(calc?.revenuePct || 0, 100)}%` }}
                  />
                </div>
                <div className={`text-right text-xs mono-num mt-1 ${calc ? getStatusColor(calc.status) : 'text-slate-400'}`}>
                  {formatPct(calc?.revenuePct || 0)} of revenue threshold
                </div>
              </div>
            )}

            {/* Transaction Bar */}
            {stateData.economicNexus.transactionThreshold && (
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">Transactions vs Threshold</span>
                  <span className="text-white mono-num">
                    {totalTransactions.toLocaleString()} / {stateData.economicNexus.transactionThreshold.toLocaleString()}
                  </span>
                </div>
                <div className="h-4 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      calc?.transactionPct && calc.transactionPct >= 100 ? 'bg-red-500' :
                      calc?.transactionPct && calc.transactionPct >= 50 ? 'bg-amber-500' : 'bg-indigo-500'
                    }`}
                    style={{ width: `${Math.min(calc?.transactionPct || 0, 100)}%` }}
                  />
                </div>
                <div className="text-right text-xs text-slate-400 mono-num mt-1">
                  {formatPct(calc?.transactionPct || 0)} of transaction threshold
                  {stateData.economicNexus.combined === 'AND' && (
                    <span className="ml-2 text-amber-400">(Both required)</span>
                  )}
                  {stateData.economicNexus.combined === 'OR' && (
                    <span className="ml-2 text-indigo-400">(Either triggers nexus)</span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Monthly Revenue Chart */}
          {monthlyData.length > 0 && (
            <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
              <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-400" />
                Monthly Revenue in {stateData.name}
              </h2>
              <div className="flex items-end gap-1.5 h-32">
                {monthlyData.map((d) => (
                  <div key={d.month} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className="w-full bg-indigo-500/60 hover:bg-indigo-500 transition-colors rounded-t"
                      style={{ height: `${(d.revenue / maxRevenue) * 100}%`, minHeight: '2px' }}
                      title={`${d.month}: ${formatCurrency(d.revenue)}`}
                    />
                    <span className="text-[10px] text-slate-500">{d.month}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-xs text-slate-500 mt-2">
                <span>Total YTD: <span className="text-white mono-num">{formatCurrency(totalRevenue)}</span></span>
                <span>Avg/mo: <span className="text-white mono-num">{formatCurrency(monthlyRevenue)}</span></span>
              </div>
            </div>
          )}

          {/* Penalty Calculator */}
          {calc && calc.taxExposure && calc.taxExposure > 0 && (
            <div className="bg-red-950/20 border border-red-500/20 rounded-xl p-5">
              <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                Penalty Exposure Calculator
              </h2>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="p-3 bg-slate-800 rounded-lg text-center">
                  <div className="text-lg font-bold text-red-300 mono-num">{formatCurrency(calc.taxExposure)}</div>
                  <div className="text-xs text-slate-400 mt-1">Uncollected Tax</div>
                  <div className="text-xs text-slate-500">at {stateData.stateRate}% rate</div>
                </div>
                <div className="p-3 bg-slate-800 rounded-lg text-center">
                  <div className="text-lg font-bold text-red-300 mono-num">+{stateData.penalty.latePaymentPct}%</div>
                  <div className="text-xs text-slate-400 mt-1">Late Payment Penalty</div>
                  <div className="text-xs text-slate-500">{formatCurrency(calc.taxExposure * (stateData.penalty.latePaymentPct / 100))}</div>
                </div>
                <div className="p-3 bg-slate-800 rounded-lg text-center">
                  <div className="text-lg font-bold text-red-200 mono-num">
                    {formatCurrency(calc.taxExposure * (1 + stateData.penalty.latePaymentPct / 100))}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">Total Exposure</div>
                  <div className="text-xs text-slate-500">+{stateData.penalty.interestRateAnnual}%/yr interest</div>
                </div>
              </div>
              <p className="text-xs text-slate-500">
                Estimated based on {stateData.name} penalty rate of {stateData.penalty.latePaymentPct}% for late payment
                and {stateData.penalty.interestRateAnnual}% annual interest. Actual amount varies.
              </p>
            </div>
          )}
        </div>

        {/* Right Panel */}
        <div className="space-y-4">
          {/* Threshold Details */}
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
            <h3 className="font-semibold text-white mb-4 text-sm">Threshold Details</h3>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-slate-400 text-xs mb-0.5">Revenue Threshold</dt>
                <dd className="text-white font-medium mono-num">
                  {stateData.economicNexus.revenueThreshold
                    ? formatCurrency(stateData.economicNexus.revenueThreshold)
                    : 'N/A'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400 text-xs mb-0.5">Transaction Threshold</dt>
                <dd className="text-white font-medium">
                  {stateData.economicNexus.transactionThreshold
                    ? `${stateData.economicNexus.transactionThreshold} transactions`
                    : 'N/A'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400 text-xs mb-0.5">Threshold Logic</dt>
                <dd className="text-white font-medium">
                  {stateData.economicNexus.combined === 'AND' ? 'Both required' :
                   stateData.economicNexus.combined === 'OR' ? 'Either triggers nexus' :
                   'Revenue only'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400 text-xs mb-0.5">Effective Date</dt>
                <dd className="text-white font-medium">{stateData.economicNexus.effectiveDate}</dd>
              </div>
              <div>
                <dt className="text-slate-400 text-xs mb-0.5">State Tax Rate</dt>
                <dd className="text-white font-medium mono-num">{stateData.stateRate}%</dd>
              </div>
              <div>
                <dt className="text-slate-400 text-xs mb-0.5">Filing Frequency</dt>
                <dd className="text-white font-medium capitalize">{stateData.filingFrequencies.join(' / ')}</dd>
              </div>
            </dl>
          </div>

          {/* Statute Citation */}
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
            <h3 className="font-semibold text-white mb-2 text-sm">Statute Citation</h3>
            <p className="text-indigo-300 font-mono text-xs">{stateData.stateCitation}</p>
            {stateData.economicNexus.notes && (
              <p className="text-slate-400 text-xs mt-2">{stateData.economicNexus.notes}</p>
            )}
          </div>

          {/* Registration CTA */}
          {!registration ? (
            <a
              href={stateData.registrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-colors text-sm"
            >
              Register in {stateData.name} <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <div className="p-4 bg-green-950/20 border border-green-500/20 rounded-xl">
              <div className="flex items-center gap-2 text-green-400 font-medium text-sm mb-1">
                <CheckCircle className="w-4 h-4" /> Registered
              </div>
              {registration.registration_number && (
                <p className="text-xs text-slate-400">
                  Reg #: <span className="text-white">{registration.registration_number}</span>
                </p>
              )}
              {registration.next_filing_due && (
                <p className="text-xs text-slate-400 mt-1">
                  Next filing: <span className="text-amber-300">{registration.next_filing_due}</span>
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Registration Checklist */}
      <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
        <h2 className="font-semibold text-white mb-4">Registration Checklist</h2>
        <ol className="space-y-2">
          {REGISTRATION_STEPS.map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              {step.done ? (
                <CheckCircle className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
              ) : (
                <Circle className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
              )}
              <span className={`text-sm ${step.done ? 'text-slate-500 line-through' : 'text-slate-300'}`}>
                {step.text}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
