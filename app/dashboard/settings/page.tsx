'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { CheckCircle, Bell, Webhook, Save } from 'lucide-react';

const PLATFORMS = [
  { value: 'shopify', label: 'Shopify' },
  { value: 'amazon_fba', label: 'Amazon FBA' },
  { value: 'etsy', label: 'Etsy' },
  { value: 'woocommerce', label: 'WooCommerce' },
  { value: 'bigcommerce', label: 'BigCommerce' },
  { value: 'other', label: 'Other' },
];

const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

export default function SettingsPage() {
  const [businessName, setBusinessName] = useState('');
  const [platform, setPlatform] = useState('shopify');
  const [annualRevenue, setAnnualRevenue] = useState('');
  const [fiscalYearStart, setFiscalYearStart] = useState(1);
  const [webhookUrl, setWebhookUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [webhookTesting, setWebhookTesting] = useState(false);
  const [webhookTestResult, setWebhookTestResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    async function loadProfile() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profile) {
        setBusinessName(profile.business_name || '');
        setPlatform(profile.platform || 'shopify');
        setAnnualRevenue(profile.annual_revenue_estimate?.toString() || '');
        setFiscalYearStart(profile.fiscal_year_start || 1);
        setWebhookUrl(profile.webhook_url || '');
      }
    }
    loadProfile();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from('profiles').upsert({
      id: user.id,
      business_name: businessName,
      platform,
      annual_revenue_estimate: parseFloat(annualRevenue) || null,
      fiscal_year_start: fiscalYearStart,
      webhook_url: webhookUrl || null,
    });

    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  async function testWebhook() {
    if (!webhookUrl) return;
    setWebhookTesting(true);
    setWebhookTestResult(null);

    try {
      const response = await fetch('/api/webhook-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webhookUrl }),
      });
      const data = await response.json();
      setWebhookTestResult({ success: data.success, message: data.message });
    } catch {
      setWebhookTestResult({ success: false, message: 'Failed to reach webhook URL' });
    }

    setWebhookTesting(false);
  }

  return (
    <div className="p-6 max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-slate-400 mt-1">Manage your business profile and notification preferences</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Business Profile */}
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
          <h2 className="font-semibold text-white mb-4">Business Profile</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-slate-300 mb-2">Business Name</label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-2">Primary Sales Platform</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-indigo-500"
              >
                {PLATFORMS.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-2">Annual Revenue Estimate ($)</label>
              <input
                type="number"
                value={annualRevenue}
                onChange={(e) => setAnnualRevenue(e.target.value)}
                placeholder="600000"
                className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-2">Fiscal Year Start Month</label>
              <select
                value={fiscalYearStart}
                onChange={(e) => setFiscalYearStart(parseInt(e.target.value))}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-indigo-500"
              >
                {MONTHS.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Webhook Settings */}
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
          <h2 className="font-semibold text-white mb-1 flex items-center gap-2">
            <Webhook className="w-4 h-4 text-indigo-400" />
            Webhook Alerts
          </h2>
          <p className="text-slate-400 text-sm mb-4">
            NexusGuard will POST to your URL when you cross 75% or 100% of any state&apos;s nexus threshold.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-slate-300 mb-2">Webhook URL</label>
              <input
                type="url"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://hooks.zapier.com/..."
                className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono text-sm"
              />
              <p className="text-xs text-slate-500 mt-1.5">
                Compatible with Zapier, Slack webhooks, Make (Integromat), or any HTTP endpoint
              </p>
            </div>

            {webhookUrl && (
              <div>
                <button
                  type="button"
                  onClick={testWebhook}
                  disabled={webhookTesting}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm transition-colors disabled:opacity-50"
                >
                  {webhookTesting ? 'Testing...' : 'Send Test Webhook'}
                </button>
                {webhookTestResult && (
                  <div className={`mt-2 p-3 rounded-lg text-sm ${
                    webhookTestResult.success
                      ? 'bg-green-950/30 border border-green-500/20 text-green-400'
                      : 'bg-red-950/30 border border-red-500/20 text-red-400'
                  }`}>
                    {webhookTestResult.success ? '✓' : '✗'} {webhookTestResult.message}
                  </div>
                )}
              </div>
            )}

            {/* Webhook payload example */}
            <div className="p-4 bg-slate-800 rounded-lg">
              <div className="text-xs text-slate-400 mb-2">Example Webhook Payload</div>
              <pre className="text-xs text-slate-300 font-mono whitespace-pre-wrap">
{`{
  "alert_type": "exceeded_100",
  "state": "PA",
  "state_name": "Pennsylvania",
  "threshold": 100000,
  "current_revenue": 108500,
  "threshold_pct": 108.5,
  "action": "Register immediately",
  "registration_url": "https://...",
  "timestamp": "2026-03-12T06:00:00Z"
}`}
              </pre>
            </div>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Bell className="w-4 h-4 text-indigo-400" />
            Notification Preferences
          </h2>
          <div className="space-y-3">
            {[
              { label: 'Alert when a state reaches 75% of threshold', defaultChecked: true },
              { label: 'Alert when a state exceeds 100% of threshold', defaultChecked: true },
              { label: 'Monthly nexus summary report', defaultChecked: true },
              { label: 'Filing deadline reminders (7 days before)', defaultChecked: true },
            ].map((pref) => (
              <label key={pref.label} className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  defaultChecked={pref.defaultChecked}
                  className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-sm text-slate-300">{pref.label}</span>
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors"
        >
          {saved ? (
            <>
              <CheckCircle className="w-4 h-4" /> Saved!
            </>
          ) : (
            <>
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Settings'}
            </>
          )}
        </button>
      </form>
    </div>
  );
}
