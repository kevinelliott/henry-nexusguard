'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  NEXUS_DATA,
  SALES_TAX_STATES,
  calculateNexusStatus,
  getStatusColor,
  getStatusBg,
  getStatusLabel,
  formatCurrency,
  formatPct,
  type NexusStatus,
  type NexusCalculation,
} from '@/lib/nexus-engine';
import { Shield, AlertTriangle, ChevronRight, X, ArrowLeft, ExternalLink, CheckCircle } from 'lucide-react';

// Pre-loaded demo data for a $450K/year Shopify store
const DEMO_DATA: Record<string, { revenue: number; transactions: number; monthlyRevenue: number }> = {
  CA: { revenue: 78000, transactions: 468, monthlyRevenue: 6500 },
  NY: { revenue: 58000, transactions: 363, monthlyRevenue: 4833 },
  TX: { revenue: 44000, transactions: 293, monthlyRevenue: 3667 },
  FL: { revenue: 41000, transactions: 273, monthlyRevenue: 3417 },
  PA: { revenue: 32000, transactions: 213, monthlyRevenue: 2667 },
  IL: { revenue: 26000, transactions: 173, monthlyRevenue: 2167 },
  WA: { revenue: 24000, transactions: 160, monthlyRevenue: 2000 },
  OH: { revenue: 20000, transactions: 133, monthlyRevenue: 1667 },
  GA: { revenue: 19000, transactions: 127, monthlyRevenue: 1583 },
  CO: { revenue: 16000, transactions: 107, monthlyRevenue: 1333 },
  MA: { revenue: 14000, transactions: 93, monthlyRevenue: 1167 },
  NC: { revenue: 13500, transactions: 90, monthlyRevenue: 1125 },
  NJ: { revenue: 12000, transactions: 80, monthlyRevenue: 1000 },
  VA: { revenue: 11000, transactions: 73, monthlyRevenue: 917 },
  MI: { revenue: 9500, transactions: 63, monthlyRevenue: 792 },
  AZ: { revenue: 7800, transactions: 52, monthlyRevenue: 650 },
  MN: { revenue: 6800, transactions: 45, monthlyRevenue: 567 },
  TN: { revenue: 6200, transactions: 41, monthlyRevenue: 517 },
  MD: { revenue: 5800, transactions: 39, monthlyRevenue: 483 },
  WI: { revenue: 5400, transactions: 36, monthlyRevenue: 450 },
  MO: { revenue: 5000, transactions: 33, monthlyRevenue: 417 },
  IN: { revenue: 4600, transactions: 31, monthlyRevenue: 383 },
  NV: { revenue: 3900, transactions: 26, monthlyRevenue: 325 },
  CT: { revenue: 3400, transactions: 23, monthlyRevenue: 283 },
  UT: { revenue: 2900, transactions: 19, monthlyRevenue: 242 },
  KY: { revenue: 2500, transactions: 17, monthlyRevenue: 208 },
  SC: { revenue: 2300, transactions: 15, monthlyRevenue: 192 },
  OK: { revenue: 2100, transactions: 14, monthlyRevenue: 175 },
  IA: { revenue: 1900, transactions: 13, monthlyRevenue: 158 },
  KS: { revenue: 1700, transactions: 11, monthlyRevenue: 142 },
  AR: { revenue: 1500, transactions: 10, monthlyRevenue: 125 },
  MS: { revenue: 1300, transactions: 9, monthlyRevenue: 108 },
  NE: { revenue: 1100, transactions: 7, monthlyRevenue: 92 },
  NM: { revenue: 950, transactions: 6, monthlyRevenue: 79 },
  ME: { revenue: 850, transactions: 6, monthlyRevenue: 71 },
  SD: { revenue: 780, transactions: 5, monthlyRevenue: 65 },
  ND: { revenue: 650, transactions: 4, monthlyRevenue: 54 },
  WY: { revenue: 520, transactions: 3, monthlyRevenue: 43 },
};

const DEMO_REGISTRATIONS = new Set(['WA', 'PA']); // Demo has already registered in these 2 states

function getDemoNexusData(): NexusCalculation[] {
  const results: NexusCalculation[] = [];
  for (const [stateCode, data] of Object.entries(DEMO_DATA)) {
    const isRegistered = DEMO_REGISTRATIONS.has(stateCode);
    const calc = calculateNexusStatus(
      stateCode,
      data.revenue,
      data.transactions,
      isRegistered,
      data.monthlyRevenue
    );
    if (calc) results.push(calc);
  }
  results.sort((a, b) => b.thresholdPct - a.thresholdPct);
  return results;
}

function StatusBadge({ status }: { status: NexusStatus }) {
  const colors: Record<NexusStatus, string> = {
    exceeded: 'bg-red-500/20 text-red-400 border-red-500/30',
    approaching: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    safe: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
    registered: 'bg-green-500/20 text-green-400 border-green-500/30',
    no_tax: 'bg-slate-700/50 text-slate-500 border-slate-600',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${colors[status]}`}>
      {getStatusLabel(status)}
    </span>
  );
}

function StateDetailModal({
  calc,
  onClose,
}: {
  calc: NexusCalculation;
  onClose: () => void;
}) {
  const state = NEXUS_DATA[calc.stateCode];
  if (!state) return null;

  const REGISTRATION_STEPS = [
    `Visit ${state.name} Department of Revenue website`,
    'Click "Register a New Business"',
    'Complete sales tax registration form',
    'Provide FEIN / SSN and business details',
    'Select filing frequency (quarterly recommended for most)',
    'Receive your Sales Tax License (typically 2-4 weeks)',
    'Begin collecting tax on all ${state.name} sales',
    'File your first return by the due date',
  ];

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-white">{state.name}</h2>
              <StatusBadge status={calc.status} />
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-lg">
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>

          {/* Revenue Progress */}
          <div className="mb-6">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-400">Revenue vs Threshold</span>
              <span className="text-white mono-num">
                {formatCurrency(calc.revenue)} / {formatCurrency(calc.revenueThreshold || 0)}
              </span>
            </div>
            <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  calc.revenuePct >= 100
                    ? 'bg-red-500'
                    : calc.revenuePct >= 50
                    ? 'bg-amber-500'
                    : 'bg-indigo-500'
                }`}
                style={{ width: `${Math.min(calc.revenuePct, 100)}%` }}
              />
            </div>
            <div className="text-right text-xs text-slate-400 mt-1 mono-num">
              {formatPct(calc.revenuePct)} of threshold
            </div>
          </div>

          {/* Transaction count if applicable */}
          {state.economicNexus.transactionThreshold && (
            <div className="mb-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-400">Transactions vs Threshold</span>
                <span className="text-white mono-num">
                  {calc.transactionCount.toLocaleString()} / {state.economicNexus.transactionThreshold.toLocaleString()}
                </span>
              </div>
              <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    calc.transactionPct >= 100 ? 'bg-red-500' : calc.transactionPct >= 50 ? 'bg-amber-500' : 'bg-indigo-500'
                  }`}
                  style={{ width: `${Math.min(calc.transactionPct, 100)}%` }}
                />
              </div>
              <div className="text-xs text-slate-400 mt-1">
                {state.economicNexus.combined === 'AND' ? '⚠️ Both thresholds required' : 'Either threshold triggers nexus'}
              </div>
            </div>
          )}

          {/* Penalty Exposure */}
          {calc.taxExposure && calc.taxExposure > 0 && (
            <div className="p-4 bg-red-950/30 border border-red-500/20 rounded-xl mb-6">
              <h3 className="text-sm font-semibold text-red-400 mb-3">⚠️ Penalty Exposure (Estimated)</h3>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <div className="text-lg font-bold text-red-300 mono-num">{formatCurrency(calc.taxExposure)}</div>
                  <div className="text-xs text-slate-500">Uncollected Tax</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-red-300 mono-num">+{state.penalty.latePaymentPct}%</div>
                  <div className="text-xs text-slate-500">Penalty Rate</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-red-200 mono-num">{formatCurrency((calc.taxExposure || 0) * 1.2)}</div>
                  <div className="text-xs text-slate-500">Total Exposure</div>
                </div>
              </div>
            </div>
          )}

          {/* Velocity Prediction */}
          {calc.daysUntilTrigger !== undefined && calc.status !== 'exceeded' && calc.status !== 'registered' && (
            <div className="p-4 bg-amber-950/30 border border-amber-500/20 rounded-xl mb-6">
              <p className="text-amber-300 text-sm">
                🕐 At your current rate of {formatCurrency(calc.monthlyRevenue || 0)}/mo in {state.name},
                you&apos;ll exceed the {formatCurrency(calc.revenueThreshold || 0)} threshold in approximately{' '}
                <strong>{calc.daysUntilTrigger} days</strong>.
              </p>
            </div>
          )}

          {/* Threshold Details */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="p-3 bg-slate-800 rounded-lg">
              <div className="text-xs text-slate-400 mb-1">Revenue Threshold</div>
              <div className="font-semibold text-white mono-num">
                {calc.revenueThreshold ? formatCurrency(calc.revenueThreshold) : 'N/A'}
              </div>
            </div>
            <div className="p-3 bg-slate-800 rounded-lg">
              <div className="text-xs text-slate-400 mb-1">Transaction Threshold</div>
              <div className="font-semibold text-white mono-num">
                {state.economicNexus.transactionThreshold
                  ? `${state.economicNexus.transactionThreshold} transactions`
                  : 'N/A'}
              </div>
            </div>
            <div className="p-3 bg-slate-800 rounded-lg">
              <div className="text-xs text-slate-400 mb-1">Filing Frequency</div>
              <div className="font-semibold text-white capitalize">
                {state.filingFrequencies.join(' / ')}
              </div>
            </div>
            <div className="p-3 bg-slate-800 rounded-lg">
              <div className="text-xs text-slate-400 mb-1">Effective Since</div>
              <div className="font-semibold text-white">{state.economicNexus.effectiveDate}</div>
            </div>
          </div>

          {/* Citation */}
          <div className="p-3 bg-slate-800 rounded-lg mb-6">
            <div className="text-xs text-slate-400 mb-1">Statute Citation</div>
            <div className="text-sm text-indigo-300 font-mono">{state.stateCitation}</div>
          </div>

          {/* Registration Steps */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-white mb-3">Registration Steps</h3>
            <ol className="space-y-2">
              {REGISTRATION_STEPS.slice(0, 5).map((step, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-400">
                  <span className="w-5 h-5 rounded-full bg-slate-700 text-slate-300 flex items-center justify-center text-xs shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>

          {/* CTA */}
          <a
            href={state.registrationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg transition-colors"
          >
            Register in {state.name} <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}

export default function DemoPage() {
  const [selectedState, setSelectedState] = useState<NexusCalculation | null>(null);
  const nexusData = getDemoNexusData();

  const exceeded = nexusData.filter((s) => s.status === 'exceeded');
  const approaching = nexusData.filter((s) => s.status === 'approaching');
  const registered = nexusData.filter((s) => s.status === 'registered');
  const safe = nexusData.filter((s) => s.status === 'safe');

  const totalRevenue = Object.values(DEMO_DATA).reduce((sum, d) => sum + d.revenue, 0);
  const totalTaxExposure = exceeded.reduce((sum, s) => sum + (s.taxExposure || 0), 0);

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <div className="border-b border-slate-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-indigo-400" />
              <span className="font-bold text-white">NexusGuard</span>
              <span className="text-slate-500">/</span>
              <span className="text-slate-300">Live Demo</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full">
              Demo — Pre-loaded Shopify Store ($450K/yr)
            </span>
            <Link
              href="/auth/signup"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Use My Real Data →
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Alert Banner */}
        {exceeded.length > 0 && (
          <div className="mb-6 p-4 bg-red-950/30 border border-red-500/30 rounded-xl flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-red-400 font-semibold">
                🚨 Nexus exceeded in {exceeded.length} states — immediate action required
              </p>
              <p className="text-slate-400 text-sm mt-1">
                Estimated uncollected tax exposure: <strong className="text-red-300 mono-num">{formatCurrency(totalTaxExposure)}</strong>.
                Register now to limit back-tax liability.
              </p>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="p-4 bg-slate-900 border border-slate-700 rounded-xl">
            <div className="text-2xl font-bold text-white mono-num">{formatCurrency(totalRevenue)}</div>
            <div className="text-xs text-slate-400 mt-1">YTD Revenue (All States)</div>
          </div>
          <div className="p-4 bg-red-950/30 border border-red-500/20 rounded-xl">
            <div className="text-2xl font-bold text-red-400 mono-num">{exceeded.length}</div>
            <div className="text-xs text-slate-400 mt-1">States Exceeded</div>
          </div>
          <div className="p-4 bg-amber-950/30 border border-amber-500/20 rounded-xl">
            <div className="text-2xl font-bold text-amber-400 mono-num">{approaching.length}</div>
            <div className="text-xs text-slate-400 mt-1">States Approaching</div>
          </div>
          <div className="p-4 bg-green-950/30 border border-green-500/20 rounded-xl">
            <div className="text-2xl font-bold text-green-400 mono-num">{registered.length}</div>
            <div className="text-xs text-slate-400 mt-1">States Registered</div>
          </div>
        </div>

        {/* State Table */}
        <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-700">
            <h2 className="font-semibold text-white">Nexus Status by State</h2>
            <p className="text-xs text-slate-400 mt-0.5">Click any state for details, registration steps, and penalty exposure</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left py-3 px-4 text-xs text-slate-400 font-medium">State</th>
                  <th className="text-right py-3 px-4 text-xs text-slate-400 font-medium">Revenue YTD</th>
                  <th className="text-right py-3 px-4 text-xs text-slate-400 font-medium">Threshold</th>
                  <th className="text-left py-3 px-4 text-xs text-slate-400 font-medium">Progress</th>
                  <th className="text-right py-3 px-4 text-xs text-slate-400 font-medium">%</th>
                  <th className="text-center py-3 px-4 text-xs text-slate-400 font-medium">Status</th>
                  <th className="text-right py-3 px-4 text-xs text-slate-400 font-medium">Days to Trigger</th>
                  <th className="py-3 px-4 w-8"></th>
                </tr>
              </thead>
              <tbody>
                {nexusData.map((calc) => (
                  <tr
                    key={calc.stateCode}
                    onClick={() => setSelectedState(calc)}
                    className="border-b border-slate-800/50 hover:bg-slate-800/30 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="font-medium text-white">{calc.stateName}</div>
                      <div className="text-xs text-slate-500 mono-num">{calc.stateCode}</div>
                    </td>
                    <td className="py-3 px-4 text-right mono-num text-slate-300">
                      {formatCurrency(calc.revenue)}
                    </td>
                    <td className="py-3 px-4 text-right mono-num text-slate-400 text-sm">
                      {calc.revenueThreshold ? formatCurrency(calc.revenueThreshold) : '—'}
                    </td>
                    <td className="py-3 px-4 min-w-[120px]">
                      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            calc.status === 'exceeded' || calc.status === 'registered'
                              ? calc.status === 'registered' ? 'bg-green-500' : 'bg-red-500'
                              : calc.status === 'approaching'
                              ? 'bg-amber-500'
                              : 'bg-indigo-500'
                          }`}
                          style={{ width: `${Math.min(calc.thresholdPct, 100)}%` }}
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right mono-num text-sm">
                      <span className={getStatusColor(calc.status)}>
                        {formatPct(calc.thresholdPct)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <StatusBadge status={calc.status} />
                    </td>
                    <td className="py-3 px-4 text-right text-sm mono-num text-slate-400">
                      {calc.daysUntilTrigger !== undefined && calc.status !== 'exceeded' && calc.status !== 'registered'
                        ? `${calc.daysUntilTrigger}d`
                        : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <ChevronRight className="w-4 h-4 text-slate-600" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-8 p-6 bg-indigo-900/20 border border-indigo-500/20 rounded-xl text-center">
          <h3 className="text-lg font-semibold text-white mb-2">Ready to track your real data?</h3>
          <p className="text-slate-400 text-sm mb-4">
            Import your Shopify, Amazon, or Etsy CSV to see your actual nexus exposure.
          </p>
          <Link
            href="/auth/signup"
            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg transition-colors"
          >
            Start Free — Import My Data →
          </Link>
        </div>
      </div>

      {/* State Detail Modal */}
      {selectedState && (
        <StateDetailModal calc={selectedState} onClose={() => setSelectedState(null)} />
      )}
    </div>
  );
}
