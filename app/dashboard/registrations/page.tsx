'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { NEXUS_DATA, formatCurrency } from '@/lib/nexus-engine';
import { CheckCircle, Plus, X, ExternalLink, Clock, AlertTriangle } from 'lucide-react';

interface Registration {
  id: string;
  state_code: string;
  registration_number: string | null;
  registered_date: string | null;
  filing_frequency: string | null;
  next_filing_due: string | null;
  status: string;
}

const FILING_FREQUENCIES = ['monthly', 'quarterly', 'annual'];

function AddRegistrationModal({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: () => void;
}) {
  const [stateCode, setStateCode] = useState('');
  const [regNumber, setRegNumber] = useState('');
  const [registeredDate, setRegisteredDate] = useState(new Date().toISOString().split('T')[0]);
  const [filingFreq, setFilingFreq] = useState('quarterly');
  const [nextFilingDue, setNextFilingDue] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from('registrations').insert({
      user_id: user.id,
      state_code: stateCode.toUpperCase(),
      registration_number: regNumber || null,
      registered_date: registeredDate || null,
      filing_frequency: filingFreq,
      next_filing_due: nextFilingDue || null,
      status: 'active',
    });

    setLoading(false);
    onAdd();
    onClose();
  }

  const salesTaxStates = Object.values(NEXUS_DATA).filter((s) => s.hasSalesTax);

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-white">Add Registration</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-lg">
            <X className="w-4 h-4 text-slate-400" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-slate-300 mb-2">State</label>
            <select
              required
              value={stateCode}
              onChange={(e) => setStateCode(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="">Select state...</option>
              {salesTaxStates.map((s) => (
                <option key={s.code} value={s.code}>{s.name} ({s.code})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-slate-300 mb-2">Registration Number (Optional)</label>
            <input
              type="text"
              value={regNumber}
              onChange={(e) => setRegNumber(e.target.value)}
              placeholder="e.g., ST-123456"
              className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-300 mb-2">Registration Date</label>
            <input
              type="date"
              value={registeredDate}
              onChange={(e) => setRegisteredDate(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-300 mb-2">Filing Frequency</label>
            <select
              value={filingFreq}
              onChange={(e) => setFilingFreq(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-indigo-500"
            >
              {FILING_FREQUENCIES.map((f) => (
                <option key={f} value={f} className="capitalize">{f.charAt(0).toUpperCase() + f.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-slate-300 mb-2">Next Filing Due Date</label>
            <input
              type="date"
              value={nextFilingDue}
              onChange={(e) => setNextFilingDue(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
          >
            {loading ? 'Adding...' : 'Add Registration'}
          </button>
        </form>
      </div>
    </div>
  );
}

function daysUntil(dateStr: string): number {
  const target = new Date(dateStr);
  const now = new Date();
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export default function RegistrationsPage() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedState, setSelectedState] = useState<string | null>(null);

  async function loadRegistrations() {
    const supabase = createClient();
    const { data } = await supabase
      .from('registrations')
      .select('*')
      .order('created_at', { ascending: false });
    setRegistrations(data || []);
    setLoading(false);
  }

  useEffect(() => {
    loadRegistrations();
  }, []);

  async function removeRegistration(id: string) {
    const supabase = createClient();
    await supabase.from('registrations').delete().eq('id', id);
    loadRegistrations();
  }

  const upcomingFilings = registrations
    .filter((r) => r.next_filing_due && daysUntil(r.next_filing_due) <= 30)
    .sort((a, b) => daysUntil(a.next_filing_due!) - daysUntil(b.next_filing_due!));

  const selectedStateData = selectedState ? NEXUS_DATA[selectedState] : null;

  return (
    <div className="p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Registration Tracker</h1>
          <p className="text-slate-400 mt-1">Track your state tax registrations and filing due dates</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Add Registration
        </button>
      </div>

      {/* Upcoming Filings */}
      {upcomingFilings.length > 0 && (
        <div className="mb-6 p-4 bg-amber-950/20 border border-amber-500/20 rounded-xl">
          <h3 className="text-amber-400 font-semibold mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4" /> Upcoming Filing Deadlines (Next 30 Days)
          </h3>
          <div className="space-y-2">
            {upcomingFilings.map((r) => {
              const days = daysUntil(r.next_filing_due!);
              return (
                <div key={r.id} className="flex items-center justify-between">
                  <span className="text-slate-300 text-sm">
                    {NEXUS_DATA[r.state_code]?.name || r.state_code} — {r.filing_frequency}
                  </span>
                  <span className={`text-sm mono-num font-medium ${days <= 7 ? 'text-red-400' : 'text-amber-400'}`}>
                    {days <= 0 ? 'OVERDUE' : `${days} days`} ({r.next_filing_due})
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-400">Loading registrations...</div>
      ) : registrations.length === 0 ? (
        <div className="text-center py-16 bg-slate-900 border border-slate-700 rounded-xl">
          <CheckCircle className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No registrations yet</h3>
          <p className="text-slate-400 text-sm mb-6">
            Add the states where you&apos;re registered to track filing deadlines
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm"
          >
            Add First Registration
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {registrations.map((reg) => {
            const state = NEXUS_DATA[reg.state_code];
            const days = reg.next_filing_due ? daysUntil(reg.next_filing_due) : null;
            return (
              <div key={reg.id} className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="font-semibold text-white">{state?.name || reg.state_code}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                      <span className="text-xs text-green-400">Registered</span>
                      {reg.registration_number && (
                        <span className="text-xs text-slate-500 mono-num">#{reg.registration_number}</span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => removeRegistration(reg.id)}
                    className="p-1.5 hover:bg-slate-800 rounded text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                  <div>
                    <div className="text-xs text-slate-400 mb-0.5">Registered</div>
                    <div className="text-slate-300">{reg.registered_date || '—'}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 mb-0.5">Filing Frequency</div>
                    <div className="text-slate-300 capitalize">{reg.filing_frequency || '—'}</div>
                  </div>
                </div>

                {reg.next_filing_due && (
                  <div className={`p-3 rounded-lg flex items-center justify-between ${
                    days !== null && days <= 7
                      ? 'bg-red-950/30 border border-red-500/20'
                      : days !== null && days <= 30
                      ? 'bg-amber-950/30 border border-amber-500/20'
                      : 'bg-slate-800/50 border border-slate-700'
                  }`}>
                    <div>
                      <div className="text-xs text-slate-400">Next Filing Due</div>
                      <div className="font-medium text-white mono-num">{reg.next_filing_due}</div>
                    </div>
                    {days !== null && (
                      <span className={`text-sm font-semibold mono-num ${
                        days <= 0 ? 'text-red-400' : days <= 7 ? 'text-red-300' : days <= 30 ? 'text-amber-400' : 'text-slate-400'
                      }`}>
                        {days <= 0 ? 'OVERDUE' : `${days}d`}
                      </span>
                    )}
                  </div>
                )}

                {state && (
                  <a
                    href={state.registrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                  >
                    {state.name} Tax Portal <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Registration Checklist Generator */}
      <div className="mt-8 bg-slate-900 border border-slate-700 rounded-xl p-5">
        <h2 className="font-semibold text-white mb-4">Generate Registration Checklist</h2>
        <div className="flex gap-3 mb-4">
          <select
            value={selectedState || ''}
            onChange={(e) => setSelectedState(e.target.value || null)}
            className="flex-1 px-4 py-2.5 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-indigo-500 text-sm"
          >
            <option value="">Select a state...</option>
            {Object.values(NEXUS_DATA)
              .filter((s) => s.hasSalesTax)
              .map((s) => (
                <option key={s.code} value={s.code}>{s.name}</option>
              ))}
          </select>
        </div>

        {selectedStateData && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-white">{selectedStateData.name} Registration Steps</h3>
              <a
                href={selectedStateData.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300"
              >
                Open Portal <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <ol className="space-y-2 text-sm text-slate-300">
              {[
                `Go to: ${selectedStateData.registrationUrl}`,
                `Register your business for sales tax collection`,
                `Provide your EIN and business address`,
                `Choose filing frequency (${selectedStateData.filingFrequencies.join(' / ')})`,
                `Note your sales tax permit number when issued`,
                `Configure ${selectedStateData.name} tax collection in your store`,
                `File first return within 30 days of registration`,
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-slate-700 text-slate-400 flex items-center justify-center text-xs shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <div className="p-3 bg-slate-800 rounded-lg">
              <div className="text-xs text-slate-400 mb-1">Statute</div>
              <div className="text-xs text-indigo-300 font-mono">{selectedStateData.stateCitation}</div>
            </div>
          </div>
        )}
      </div>

      {showAddModal && (
        <AddRegistrationModal
          onClose={() => setShowAddModal(false)}
          onAdd={loadRegistrations}
        />
      )}
    </div>
  );
}
