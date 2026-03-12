'use client';

import { useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { NEXUS_DATA } from '@/lib/nexus-engine';
import Papa from 'papaparse';
import { Upload, CheckCircle, AlertTriangle, FileText, X, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

type Platform = 'shopify' | 'amazon' | 'etsy' | 'generic';

interface ParsedRow {
  state_code: string;
  date: string;
  revenue: number;
  order_count: number;
  valid: boolean;
  error?: string;
}

const STATE_MAP: Record<string, string> = {
  // Full names
  'alabama': 'AL', 'alaska': 'AK', 'arizona': 'AZ', 'arkansas': 'AR', 'california': 'CA',
  'colorado': 'CO', 'connecticut': 'CT', 'delaware': 'DE', 'florida': 'FL', 'georgia': 'GA',
  'hawaii': 'HI', 'idaho': 'ID', 'illinois': 'IL', 'indiana': 'IN', 'iowa': 'IA',
  'kansas': 'KS', 'kentucky': 'KY', 'louisiana': 'LA', 'maine': 'ME', 'maryland': 'MD',
  'massachusetts': 'MA', 'michigan': 'MI', 'minnesota': 'MN', 'mississippi': 'MS', 'missouri': 'MO',
  'montana': 'MT', 'nebraska': 'NE', 'nevada': 'NV', 'new hampshire': 'NH', 'new jersey': 'NJ',
  'new mexico': 'NM', 'new york': 'NY', 'north carolina': 'NC', 'north dakota': 'ND', 'ohio': 'OH',
  'oklahoma': 'OK', 'oregon': 'OR', 'pennsylvania': 'PA', 'rhode island': 'RI', 'south carolina': 'SC',
  'south dakota': 'SD', 'tennessee': 'TN', 'texas': 'TX', 'utah': 'UT', 'vermont': 'VT',
  'virginia': 'VA', 'washington': 'WA', 'west virginia': 'WV', 'wisconsin': 'WI', 'wyoming': 'WY',
  'district of columbia': 'DC', 'washington dc': 'DC', 'washington d.c.': 'DC',
};

function normalizeState(input: string): string | null {
  if (!input) return null;
  const cleaned = input.trim().toUpperCase();
  if (cleaned.length === 2 && NEXUS_DATA[cleaned]) return cleaned;
  const lower = input.trim().toLowerCase();
  return STATE_MAP[lower] || null;
}

function detectPlatform(headers: string[]): Platform {
  const lowerHeaders = headers.map(h => h.toLowerCase());
  if (lowerHeaders.includes('billing state') || lowerHeaders.includes('shipping state')) return 'shopify';
  if (lowerHeaders.includes('ship-state') || lowerHeaders.includes('item-price')) return 'amazon';
  if (lowerHeaders.includes('sale date') && lowerHeaders.includes('item total')) return 'etsy';
  return 'generic';
}

function parseShopifyRow(row: Record<string, string>): Partial<ParsedRow> {
  const state = row['Billing State'] || row['Shipping State'] || row['billing state'] || row['shipping state'] || '';
  const total = row['Total'] || row['Subtotal'] || row['total'] || '';
  const date = row['Created at'] || row['created at'] || row['Date'] || '';
  return {
    state_code: normalizeState(state) || state,
    revenue: parseFloat(total.replace(/[$,]/g, '')) || 0,
    date: date.split('T')[0] || new Date().toISOString().split('T')[0],
    order_count: 1,
  };
}

function parseAmazonRow(row: Record<string, string>): Partial<ParsedRow> {
  const state = row['ship-state'] || row['Ship-State'] || row['recipient-state'] || '';
  const price = row['item-price'] || row['total'] || '0';
  const date = row['purchase-date'] || row['Purchase Date'] || '';
  return {
    state_code: normalizeState(state) || state,
    revenue: parseFloat(price.replace(/[$,]/g, '')) || 0,
    date: date.split('T')[0] || new Date().toISOString().split('T')[0],
    order_count: 1,
  };
}

function parseGenericRow(row: Record<string, string>): Partial<ParsedRow> {
  const stateKey = Object.keys(row).find(k => k.toLowerCase().includes('state')) || '';
  const revKey = Object.keys(row).find(k => ['revenue', 'total', 'amount', 'sales', 'price'].some(v => k.toLowerCase().includes(v))) || '';
  const dateKey = Object.keys(row).find(k => k.toLowerCase().includes('date')) || '';
  const countKey = Object.keys(row).find(k => ['order', 'count', 'quantity', 'qty', 'transactions'].some(v => k.toLowerCase().includes(v))) || '';

  return {
    state_code: normalizeState(row[stateKey] || '') || (row[stateKey] || ''),
    revenue: parseFloat((row[revKey] || '0').replace(/[$,]/g, '')) || 0,
    date: (row[dateKey] || '').split('T')[0] || new Date().toISOString().split('T')[0],
    order_count: parseInt(row[countKey] || '1') || 1,
  };
}

function aggregateByStateMonth(rows: ParsedRow[]): Array<{
  state_code: string;
  period_start: string;
  period_end: string;
  revenue: number;
  transaction_count: number;
}> {
  const aggregated: Record<string, { revenue: number; transaction_count: number }> = {};

  for (const row of rows) {
    if (!row.valid) continue;
    const d = new Date(row.date);
    const yearMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const key = `${row.state_code}::${yearMonth}`;
    if (!aggregated[key]) {
      aggregated[key] = { revenue: 0, transaction_count: 0 };
    }
    aggregated[key].revenue += row.revenue;
    aggregated[key].transaction_count += row.order_count;
  }

  return Object.entries(aggregated).map(([key, val]) => {
    const [stateCode, yearMonth] = key.split('::');
    const [year, month] = yearMonth.split('-').map(Number);
    const lastDay = new Date(year, month, 0).getDate();
    return {
      state_code: stateCode,
      period_start: `${yearMonth}-01`,
      period_end: `${yearMonth}-${String(lastDay).padStart(2, '0')}`,
      ...val,
    };
  });
}

export default function ImportPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [platform, setPlatform] = useState<Platform>('generic');
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [stage, setStage] = useState<'upload' | 'preview' | 'importing' | 'done'>('upload');
  const [importStats, setImportStats] = useState({ inserted: 0, states: 0 });
  const [error, setError] = useState('');

  const handleFileDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.name.endsWith('.csv')) {
      processFile(droppedFile);
    }
  }, []);

  function processFile(f: File) {
    setFile(f);
    setError('');
    Papa.parse(f, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const headers = Object.keys((results.data[0] as Record<string, string>) || {});
        const detected = detectPlatform(headers);
        setPlatform(detected);

        const rows: ParsedRow[] = (results.data as Record<string, string>[]).map((row) => {
          let parsed: Partial<ParsedRow>;
          if (detected === 'shopify') parsed = parseShopifyRow(row);
          else if (detected === 'amazon') parsed = parseAmazonRow(row);
          else parsed = parseGenericRow(row);

          const valid = !!(
            parsed.state_code &&
            parsed.state_code.length === 2 &&
            NEXUS_DATA[parsed.state_code] &&
            parsed.revenue &&
            parsed.revenue > 0
          );

          return {
            state_code: parsed.state_code || '',
            date: parsed.date || '',
            revenue: parsed.revenue || 0,
            order_count: parsed.order_count || 1,
            valid,
            error: !valid ? (
              !parsed.state_code || parsed.state_code.length !== 2
                ? 'Invalid state'
                : !parsed.revenue || parsed.revenue <= 0
                ? 'Missing/invalid revenue'
                : 'Unknown error'
            ) : undefined,
          };
        });

        setParsedRows(rows);
        setStage('preview');
      },
      error: (err) => {
        setError(`Parse error: ${err.message}`);
      },
    });
  }

  async function handleImport() {
    setStage('importing');
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const validRows = parsedRows.filter((r) => r.valid);
    const aggregated = aggregateByStateMonth(validRows);

    // Insert in batches
    const batchSize = 50;
    let inserted = 0;
    for (let i = 0; i < aggregated.length; i += batchSize) {
      const batch = aggregated.slice(i, i + batchSize).map((r) => ({
        ...r,
        user_id: user.id,
        source: 'csv_import',
      }));
      const { error: insertErr } = await supabase.from('sales_data').insert(batch);
      if (!insertErr) inserted += batch.length;
    }

    // Fire webhook check
    const { data: profile } = await supabase
      .from('profiles')
      .select('webhook_url')
      .eq('id', user.id)
      .single();

    if (profile?.webhook_url) {
      // Check for threshold crossings and fire webhook
      const statesInData = [...new Set(validRows.map((r) => r.state_code))];
      for (const stateCode of statesInData) {
        // This would normally be handled server-side but we'll queue it
        await supabase.from('nexus_alerts').insert({
          user_id: user.id,
          state_code: stateCode,
          alert_type: 'import_check',
          threshold_pct: null,
          current_revenue: validRows.filter(r => r.state_code === stateCode).reduce((s, r) => s + r.revenue, 0),
          webhook_fired: false,
        });
      }
    }

    const uniqueStates = new Set(validRows.map((r) => r.state_code)).size;
    setImportStats({ inserted, states: uniqueStates });
    setStage('done');
  }

  const validCount = parsedRows.filter((r) => r.valid).length;
  const invalidCount = parsedRows.filter((r) => !r.valid).length;

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Import CSV Data</h1>
        <p className="text-slate-400 mt-1">
          Upload your Shopify, Amazon, Etsy, or custom CSV to calculate your real nexus exposure
        </p>
      </div>

      {stage === 'upload' && (
        <div className="space-y-6">
          {/* Supported formats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                name: 'Shopify',
                desc: 'Export from Orders → Export All',
                cols: 'Billing State, Total, Created at',
              },
              {
                name: 'Amazon',
                desc: 'Download order report from Seller Central',
                cols: 'ship-state, item-price, purchase-date',
              },
              {
                name: 'Generic / Etsy',
                desc: 'Any CSV with state, revenue, date columns',
                cols: 'state, revenue, date, order_count',
              },
            ].map((fmt) => (
              <div key={fmt.name} className="p-4 bg-slate-800/50 border border-slate-700 rounded-xl">
                <div className="font-medium text-white mb-1">{fmt.name}</div>
                <div className="text-xs text-slate-400 mb-2">{fmt.desc}</div>
                <div className="text-xs text-slate-500 font-mono">{fmt.cols}</div>
              </div>
            ))}
          </div>

          {/* Drop zone */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleFileDrop}
            className="border-2 border-dashed border-slate-600 hover:border-indigo-500 rounded-xl p-12 text-center transition-colors cursor-pointer"
            onClick={() => document.getElementById('file-input')?.click()}
          >
            <Upload className="w-10 h-10 text-slate-500 mx-auto mb-4" />
            <p className="text-white font-medium mb-1">Drop your CSV here</p>
            <p className="text-slate-400 text-sm mb-4">or click to browse</p>
            <input
              id="file-input"
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && processFile(e.target.files[0])}
            />
            <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm transition-colors">
              Choose File
            </button>
          </div>

          {error && (
            <div className="p-4 bg-red-950/50 border border-red-500/30 rounded-xl text-red-400">
              {error}
            </div>
          )}
        </div>
      )}

      {stage === 'preview' && (
        <div className="space-y-6">
          {/* File info */}
          <div className="flex items-center justify-between p-4 bg-slate-900 border border-slate-700 rounded-xl">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-indigo-400" />
              <div>
                <div className="font-medium text-white">{file?.name}</div>
                <div className="text-sm text-slate-400">
                  Detected: <span className="text-indigo-400 capitalize">{platform}</span> format
                </div>
              </div>
            </div>
            <button onClick={() => setStage('upload')} className="p-2 hover:bg-slate-800 rounded-lg">
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-slate-900 border border-slate-700 rounded-xl text-center">
              <div className="text-2xl font-bold text-white mono-num">{parsedRows.length}</div>
              <div className="text-xs text-slate-400 mt-1">Total Rows</div>
            </div>
            <div className="p-4 bg-green-950/20 border border-green-500/20 rounded-xl text-center">
              <div className="text-2xl font-bold text-green-400 mono-num">{validCount}</div>
              <div className="text-xs text-slate-400 mt-1">Valid Rows</div>
            </div>
            <div className="p-4 bg-red-950/20 border border-red-500/20 rounded-xl text-center">
              <div className="text-2xl font-bold text-red-400 mono-num">{invalidCount}</div>
              <div className="text-xs text-slate-400 mt-1">Skipped (Errors)</div>
            </div>
          </div>

          {/* Preview Table */}
          <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-700">
              <h3 className="font-semibold text-white">Preview (first 20 rows)</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="text-left py-2 px-4 text-xs text-slate-400">State</th>
                    <th className="text-left py-2 px-4 text-xs text-slate-400">Date</th>
                    <th className="text-right py-2 px-4 text-xs text-slate-400">Revenue</th>
                    <th className="text-right py-2 px-4 text-xs text-slate-400">Orders</th>
                    <th className="text-center py-2 px-4 text-xs text-slate-400">Valid</th>
                  </tr>
                </thead>
                <tbody>
                  {parsedRows.slice(0, 20).map((row, i) => (
                    <tr key={i} className={`border-b border-slate-800/50 ${!row.valid ? 'opacity-50' : ''}`}>
                      <td className="py-2 px-4 font-medium text-white">{row.state_code || '—'}</td>
                      <td className="py-2 px-4 text-slate-400 mono-num">{row.date}</td>
                      <td className="py-2 px-4 text-right mono-num text-slate-300">
                        ${row.revenue.toFixed(2)}
                      </td>
                      <td className="py-2 px-4 text-right mono-num text-slate-400">{row.order_count}</td>
                      <td className="py-2 px-4 text-center">
                        {row.valid ? (
                          <CheckCircle className="w-3.5 h-3.5 text-green-400 inline" />
                        ) : (
                          <span className="text-red-400 text-xs">{row.error}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {validCount === 0 ? (
            <div className="p-4 bg-red-950/30 border border-red-500/30 rounded-xl">
              <p className="text-red-400 font-medium">No valid rows found</p>
              <p className="text-slate-400 text-sm mt-1">
                Check that your CSV has state codes or state names, and revenue/total columns.
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <button
                onClick={handleImport}
                className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-colors"
              >
                Import {validCount} Rows <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setStage('upload')}
                className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition-colors"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}

      {stage === 'importing' && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-white font-medium">Importing your data...</p>
          <p className="text-slate-400 text-sm mt-1">Aggregating by state and month</p>
        </div>
      )}

      {stage === 'done' && (
        <div className="text-center py-12">
          <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Import Complete!</h2>
          <p className="text-slate-400 mb-6">
            Imported data for <strong className="text-white">{importStats.states} states</strong>.
            Your nexus dashboard has been updated.
          </p>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-colors"
          >
            View Updated Dashboard →
          </button>
        </div>
      )}
    </div>
  );
}
