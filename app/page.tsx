'use client';

import { useState } from 'react';
import Link from 'next/link';
import { NEXUS_DATA, SALES_TAX_STATES, formatCurrency } from '@/lib/nexus-engine';
import {
  Shield,
  AlertTriangle,
  TrendingUp,
  FileText,
  Bell,
  Upload,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Zap,
  Map,
  BarChart3,
} from 'lucide-react';

function NexusCalculator() {
  const [revenue, setRevenue] = useState('');
  const [states, setStates] = useState('');
  const [avgOrder, setAvgOrder] = useState('');
  const [result, setResult] = useState<{
    statesExceeded: number;
    statesApproaching: number;
    taxExposure: number;
    penaltyExposure: number;
    totalRisk: number;
  } | null>(null);

  function calculate() {
    const rev = parseFloat(revenue) || 0;
    const numStates = parseInt(states) || 0;
    const avg = parseFloat(avgOrder) || 0;

    if (rev <= 0 || numStates <= 0) return;

    // Distribute revenue across states (simplified model)
    const stateRevenues = SALES_TAX_STATES.slice(0, numStates).map((s) => {
      // Simulate Pareto distribution
      const rank = SALES_TAX_STATES.indexOf(s) + 1;
      const share = (1 / rank) / Math.log(numStates + 1);
      return { state: s, revenue: rev * share };
    });

    let statesExceeded = 0;
    let statesApproaching = 0;
    let taxExposure = 0;
    let penaltyExposure = 0;

    for (const { state, revenue: stateRev } of stateRevenues) {
      if (!state.economicNexus.revenueThreshold) continue;
      const pct = (stateRev / state.economicNexus.revenueThreshold) * 100;
      if (pct >= 100) {
        statesExceeded++;
        const uncollected = (stateRev - state.economicNexus.revenueThreshold) * (state.stateRate / 100);
        taxExposure += uncollected;
        penaltyExposure += uncollected * (state.penalty.latePaymentPct / 100);
      } else if (pct >= 50) {
        statesApproaching++;
      }
    }

    setResult({
      statesExceeded,
      statesApproaching,
      taxExposure: Math.round(taxExposure),
      penaltyExposure: Math.round(penaltyExposure),
      totalRisk: Math.round(taxExposure + penaltyExposure),
    });
  }

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-2xl p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-amber-500/10 rounded-lg">
          <Zap className="w-5 h-5 text-amber-400" />
        </div>
        <h3 className="text-xl font-bold text-white">Nexus Exposure Calculator</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-sm text-slate-400 mb-2">Annual Revenue ($)</label>
          <input
            type="number"
            placeholder="600000"
            value={revenue}
            onChange={(e) => setRevenue(e.target.value)}
            className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
          />
        </div>
        <div>
          <label className="block text-sm text-slate-400 mb-2">States You Sell To</label>
          <input
            type="number"
            placeholder="38"
            value={states}
            onChange={(e) => setStates(e.target.value)}
            className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
          />
        </div>
        <div>
          <label className="block text-sm text-slate-400 mb-2">Avg Order Value ($)</label>
          <input
            type="number"
            placeholder="85"
            value={avgOrder}
            onChange={(e) => setAvgOrder(e.target.value)}
            className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
          />
        </div>
      </div>

      <button
        onClick={calculate}
        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg transition-colors mb-6"
      >
        Calculate My Risk →
      </button>

      {result && (
        <div className="border border-red-500/30 bg-red-950/30 rounded-xl p-6">
          <p className="text-red-400 font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Your Nexus Exposure Estimate
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-red-400 mono-num">{result.statesExceeded}</div>
              <div className="text-xs text-slate-400 mt-1">States Exceeded</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-amber-400 mono-num">{result.statesApproaching}</div>
              <div className="text-xs text-slate-400 mt-1">States Approaching</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-red-300 mono-num">{formatCurrency(result.taxExposure)}</div>
              <div className="text-xs text-slate-400 mt-1">Est. Tax Exposure</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-red-200 mono-num">{formatCurrency(result.totalRisk)}</div>
              <div className="text-xs text-slate-400 mt-1">Total Risk (w/ Penalties)</div>
            </div>
          </div>
          <div className="mt-4 p-3 bg-red-900/30 rounded-lg">
            <p className="text-sm text-red-300">
              ⚠️ This is an estimate based on typical revenue distribution. Your actual exposure may be higher.
              <Link href="/auth/signup" className="text-indigo-400 hover:underline ml-1">
                Import your real data →
              </Link>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

const FAQ_ITEMS = [
  {
    q: "What is economic nexus?",
    a: "Economic nexus means you have a tax obligation in a state based on your sales volume there — even without any physical presence. After the 2018 Wayfair v. South Dakota Supreme Court decision, states can require remote sellers to collect sales tax once they exceed revenue or transaction thresholds.",
  },
  {
    q: "What happened in Wayfair v. South Dakota?",
    a: "In 2018, the Supreme Court ruled 5-4 in favor of South Dakota, allowing states to require out-of-state sellers to collect sales tax based on economic activity alone. This overturned the 1992 Quill decision and triggered a wave of state economic nexus laws. Today, 45 states + DC have sales tax, and virtually all of them have economic nexus laws.",
  },
  {
    q: "What if I sell on Amazon or Shopify — am I protected?",
    a: "Marketplace facilitator laws mean Amazon, Etsy, and eBay collect and remit tax on your behalf for those platform sales. BUT if you also sell on your own website (Shopify, WooCommerce), you're still responsible for collecting tax in states where you have nexus.",
  },
  {
    q: "What happens if I'm already over the threshold?",
    a: "You need to register in that state immediately, then either voluntarily disclose (which may reduce penalties) or start collecting going forward. Back taxes are owed plus penalties (typically 5-25%) plus interest. States are actively auditing e-commerce sellers — don't wait.",
  },
  {
    q: "How is NexusGuard different from TaxJar or Avalara?",
    a: "NexusGuard is specifically a nexus TRACKING and ALERTING tool — we tell you when you're approaching or exceeding thresholds and guide you through registration. TaxJar and Avalara are full compliance platforms that also file your returns. We're $19/mo vs their $99-499/mo. Use NexusGuard to know when you need to act.",
  },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-slate-700 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-800/50 transition-colors"
      >
        <span className="font-medium text-white">{q}</span>
        {open ? (
          <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
        )}
      </button>
      {open && (
        <div className="px-5 pb-5 text-slate-400 text-sm leading-relaxed border-t border-slate-700 pt-4">
          {a}
        </div>
      )}
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950">
      {/* Nav */}
      <nav className="border-b border-slate-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-indigo-400" />
            <span className="text-lg font-bold text-white">NexusGuard</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm text-slate-400">
            <Link href="/demo" className="hover:text-white transition-colors">Live Demo</Link>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/login" className="text-sm text-slate-400 hover:text-white transition-colors">
              Sign In
            </Link>
            <Link
              href="/auth/signup"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Start Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 py-20 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-500/10 border border-red-500/20 rounded-full text-red-400 text-sm mb-6">
          <AlertTriangle className="w-3.5 h-3.5" />
          Post-Wayfair enforcement is up 340% — are you protected?
        </div>
        <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
          Your Sales Are Crossing
          <br />
          <span className="text-indigo-400">State Lines.</span>
          <br />
          Are You Compliant?
        </h1>
        <p className="text-xl text-slate-400 max-w-3xl mx-auto mb-8">
          After the 2018 Wayfair decision, 45 states can now tax your online sales the moment
          you exceed their threshold. Missing registration means back taxes + 15-25% penalties +
          interest. NexusGuard tracks every state, fires alerts before you cross, and shows you
          exactly how to register.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-4">
          <Link
            href="/auth/signup"
            className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            Start Free — 5 States <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/demo"
            className="px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl transition-colors border border-slate-600"
          >
            See Live Demo
          </Link>
        </div>
        <p className="text-sm text-slate-500">No credit card required. Pro plan at $19/mo.</p>

        {/* Stats banner */}
        <div className="mt-16 grid grid-cols-3 gap-8 max-w-2xl mx-auto">
          <div>
            <div className="text-3xl font-bold text-white mono-num">45</div>
            <div className="text-sm text-slate-400 mt-1">States with nexus laws</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-amber-400 mono-num">15-25%</div>
            <div className="text-sm text-slate-400 mt-1">Average penalty rate</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-red-400 mono-num">340%</div>
            <div className="text-sm text-slate-400 mt-1">Enforcement increase</div>
          </div>
        </div>
      </section>

      {/* Calculator */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <NexusCalculator />
      </section>

      {/* Features */}
      <section className="bg-slate-900/50 border-y border-slate-800 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-white text-center mb-4">
            Everything You Need to Stay Compliant
          </h2>
          <p className="text-slate-400 text-center max-w-2xl mx-auto mb-12">
            NexusGuard combines real nexus data, velocity predictions, and registration guidance
            into one tool.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: <BarChart3 className="w-5 h-5 text-indigo-400" />,
                title: "Real-Time Nexus Tracking",
                desc: "Monitor your revenue and transaction counts against each state's actual threshold. Updated as you import data.",
              },
              {
                icon: <Map className="w-5 h-5 text-indigo-400" />,
                title: "All 45 State Thresholds",
                desc: "Every state's exact nexus rules, statute citations, and registration URLs. Not generic info — real compliance data.",
              },
              {
                icon: <TrendingUp className="w-5 h-5 text-amber-400" />,
                title: "Velocity Predictions",
                desc: "\"At your current rate, you'll exceed PA's threshold in 47 days.\" Countdown timers before you trigger nexus.",
              },
              {
                icon: <AlertTriangle className="w-5 h-5 text-amber-400" />,
                title: "Penalty Exposure Calculator",
                desc: "See exactly what non-compliance costs. State-specific penalty rates × uncollected tax = your real risk.",
              },
              {
                icon: <Upload className="w-5 h-5 text-indigo-400" />,
                title: "CSV Import",
                desc: "Import directly from Shopify, Amazon, or Etsy exports. We parse the format automatically.",
              },
              {
                icon: <Bell className="w-5 h-5 text-amber-400" />,
                title: "Webhook Alerts",
                desc: "Get a POST to your URL when you hit 75% or 100% of any threshold. Integrate with Slack, Zapier, anything.",
              },
            ].map((feature) => (
              <div key={feature.title} className="p-6 bg-slate-800/50 border border-slate-700 rounded-xl">
                <div className="p-2 bg-slate-700/50 rounded-lg w-fit mb-4">{feature.icon}</div>
                <h3 className="font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Competitor comparison */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-white text-center mb-4">
          Why Pay 5-25x More?
        </h2>
        <p className="text-slate-400 text-center max-w-2xl mx-auto mb-12">
          Full compliance platforms charge enterprise prices. NexusGuard gives you the critical
          piece: knowing when you have nexus and what to do about it.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-slate-400 text-sm font-medium">Feature</th>
                <th className="py-3 px-4 text-slate-400 text-sm font-medium">TaxJar</th>
                <th className="py-3 px-4 text-slate-400 text-sm font-medium">Avalara</th>
                <th className="py-3 px-4 text-slate-400 text-sm font-medium">CPA / Manual</th>
                <th className="py-3 px-4 text-indigo-400 text-sm font-bold">NexusGuard</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Price', '$99-499/mo', '$50+/mo', '$200/hr', '$19/mo'],
                ['Nexus tracking', '✓', '✓', '✗', '✓'],
                ['State-by-state thresholds', '✓', '✓', 'Sometimes', '✓'],
                ['Velocity predictions', '✗', '✗', '✗', '✓'],
                ['Webhook alerts', '✗', 'Enterprise', '✗', '✓'],
                ['CSV import', '✓', '✓', '✗', '✓'],
                ['Return filing', '✓', '✓', '✓', '✗'],
                ['Registration guidance', 'Basic', 'Basic', '✓', '✓'],
              ].map(([feature, taxjar, avalara, cpa, nexus]) => (
                <tr key={feature as string} className="border-b border-slate-800">
                  <td className="py-3 px-4 text-sm text-slate-300">{feature}</td>
                  <td className="py-3 px-4 text-sm text-slate-400 text-center">{taxjar}</td>
                  <td className="py-3 px-4 text-sm text-slate-400 text-center">{avalara}</td>
                  <td className="py-3 px-4 text-sm text-slate-400 text-center">{cpa}</td>
                  <td className="py-3 px-4 text-sm text-indigo-400 font-medium text-center bg-indigo-500/5">
                    {nexus}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-slate-900/50 border-y border-slate-800 py-20">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-white text-center mb-4">Simple Pricing</h2>
          <p className="text-slate-400 text-center max-w-xl mx-auto mb-12">
            Start free with 5 states. Upgrade when you need the full picture.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Free',
                price: '$0',
                period: 'forever',
                features: ['5 state tracking', 'Manual data entry', 'Basic threshold alerts', 'State reference data'],
                cta: 'Get Started',
                href: '/auth/signup',
                highlight: false,
              },
              {
                name: 'Pro',
                price: '$19',
                period: 'per month',
                features: ['All 45 states + DC', 'CSV import (Shopify, Amazon, Etsy)', 'Velocity predictions', 'Webhook alerts', 'Penalty exposure calculator', 'Registration checklists'],
                cta: 'Start Pro',
                href: '/auth/signup',
                highlight: true,
              },
              {
                name: 'Business',
                price: '$39',
                period: 'per month',
                features: ['Everything in Pro', 'Multiple store profiles', 'API access', 'Priority support', 'Audit trail export', 'Custom webhook templates'],
                cta: 'Start Business',
                href: '/auth/signup',
                highlight: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl p-6 border ${
                  plan.highlight
                    ? 'border-indigo-500 bg-indigo-500/10 relative'
                    : 'border-slate-700 bg-slate-800/50'
                }`}
              >
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-indigo-600 text-white text-xs font-semibold rounded-full">
                    Most Popular
                  </div>
                )}
                <h3 className="text-lg font-bold text-white mb-1">{plan.name}</h3>
                <div className="mb-4">
                  <span className="text-3xl font-bold text-white mono-num">{plan.price}</span>
                  <span className="text-slate-400 text-sm ml-1">{plan.period}</span>
                </div>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-slate-300">
                      <CheckCircle className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.href}
                  className={`block w-full py-3 text-center font-semibold rounded-lg transition-colors ${
                    plan.highlight
                      ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                      : 'bg-slate-700 hover:bg-slate-600 text-white'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-3xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-white text-center mb-12">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {FAQ_ITEMS.map((item) => (
            <FAQItem key={item.q} {...item} />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-slate-800 py-20">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Don&apos;t Wait for an Audit
          </h2>
          <p className="text-slate-400 mb-8">
            Every month you&apos;re unregistered while over the threshold is another month of
            back taxes, penalties, and interest accruing. Start tracking today.
          </p>
          <Link
            href="/auth/signup"
            className="inline-flex items-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-colors"
          >
            Start Free — 5 States <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-indigo-400" />
            <span className="font-semibold text-white">NexusGuard</span>
          </div>
          <p className="text-sm text-slate-500">
            © 2026 NexusGuard. Not tax advice — consult a CPA for filing requirements.
          </p>
          <div className="flex gap-4 text-sm text-slate-500">
            <Link href="/demo" className="hover:text-slate-300">Demo</Link>
            <Link href="/auth/login" className="hover:text-slate-300">Login</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
