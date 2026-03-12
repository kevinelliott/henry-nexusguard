import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { webhookUrl } = await request.json();

    if (!webhookUrl || !webhookUrl.startsWith('http')) {
      return NextResponse.json({ success: false, message: 'Invalid webhook URL' }, { status: 400 });
    }

    const payload = {
      alert_type: 'test',
      message: 'NexusGuard webhook test — your integration is working!',
      state: 'PA',
      state_name: 'Pennsylvania',
      threshold: 100000,
      current_revenue: 108500,
      threshold_pct: 108.5,
      action: 'Register immediately',
      registration_url: 'https://www.pa.gov/guides/starting-a-business',
      timestamp: new Date().toISOString(),
    };

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'NexusGuard/1.0',
        'X-NexusGuard-Event': 'test',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });

    return NextResponse.json({
      success: response.ok,
      message: response.ok
        ? `Webhook fired successfully (HTTP ${response.status})`
        : `Webhook returned HTTP ${response.status}`,
      status: response.status,
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}
