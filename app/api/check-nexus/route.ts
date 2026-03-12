import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { NEXUS_DATA, calculateNexusStatus } from '@/lib/nexus-engine';

// POST /api/check-nexus — checks all states and fires webhooks as needed
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get profile (for webhook URL)
    const { data: profile } = await supabase
      .from('profiles')
      .select('webhook_url')
      .eq('id', user.id)
      .single();

    if (!profile?.webhook_url) {
      return NextResponse.json({ message: 'No webhook configured' });
    }

    // Get sales data
    const currentYear = new Date().getFullYear();
    const { data: salesData } = await supabase
      .from('sales_data')
      .select('state_code, revenue, transaction_count')
      .eq('user_id', user.id)
      .gte('period_start', `${currentYear}-01-01`);

    // Aggregate by state
    const stateAggregates: Record<string, { revenue: number; transactions: number }> = {};
    for (const row of salesData || []) {
      if (!stateAggregates[row.state_code]) {
        stateAggregates[row.state_code] = { revenue: 0, transactions: 0 };
      }
      stateAggregates[row.state_code].revenue += row.revenue;
      stateAggregates[row.state_code].transactions += row.transaction_count;
    }

    // Get registrations
    const { data: registrations } = await supabase
      .from('registrations')
      .select('state_code')
      .eq('user_id', user.id);
    const registeredStates = new Set((registrations || []).map((r) => r.state_code));

    const webhooksFired: string[] = [];

    for (const [stateCode, agg] of Object.entries(stateAggregates)) {
      const stateData = NEXUS_DATA[stateCode];
      if (!stateData?.hasSalesTax) continue;

      const calc = calculateNexusStatus(
        stateCode,
        agg.revenue,
        agg.transactions,
        registeredStates.has(stateCode)
      );
      if (!calc) continue;

      let alertType: string | null = null;
      if (calc.thresholdPct >= 100 && calc.status === 'exceeded') {
        alertType = 'exceeded_100';
      } else if (calc.thresholdPct >= 75 && calc.status === 'approaching') {
        alertType = 'approaching_75';
      }

      if (!alertType) continue;

      // Check if we've already fired this alert recently
      const { data: existingAlert } = await supabase
        .from('nexus_alerts')
        .select('id')
        .eq('user_id', user.id)
        .eq('state_code', stateCode)
        .eq('alert_type', alertType)
        .eq('webhook_fired', true)
        .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
        .single();

      if (existingAlert) continue; // Already fired this week

      // Fire webhook
      const payload = {
        alert_type: alertType,
        state: stateCode,
        state_name: stateData.name,
        threshold: stateData.economicNexus.revenueThreshold,
        current_revenue: agg.revenue,
        threshold_pct: calc.thresholdPct,
        action: alertType === 'exceeded_100' ? 'Register immediately' : 'Monitor closely and prepare to register',
        registration_url: stateData.registrationUrl,
        statute: stateData.stateCitation,
        timestamp: new Date().toISOString(),
      };

      let webhookFired = false;
      let responseCode = 0;

      try {
        const response = await fetch(profile.webhook_url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'NexusGuard/1.0',
            'X-NexusGuard-Event': alertType,
          },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(10000),
        });
        webhookFired = response.ok;
        responseCode = response.status;
      } catch {
        webhookFired = false;
      }

      // Log the alert
      await supabase.from('nexus_alerts').insert({
        user_id: user.id,
        state_code: stateCode,
        alert_type: alertType,
        threshold_pct: calc.thresholdPct,
        current_revenue: agg.revenue,
        webhook_fired: webhookFired,
        webhook_response_code: responseCode || null,
      });

      if (webhookFired) webhooksFired.push(stateCode);
    }

    return NextResponse.json({
      message: `Nexus check complete. ${webhooksFired.length} webhooks fired.`,
      webhooksFired,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
