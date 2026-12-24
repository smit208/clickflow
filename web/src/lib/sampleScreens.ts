/**
 * ClickFlow - Sample Screen Generator
 * Generates ultra-crisp, high-resolution SVG screenshots of modern SaaS interfaces.
 */

function svgToDataUrl(svgString: string): string {
  const cleanSvg = svgString.replace(/\n\s*/g, ' ').trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(cleanSvg)}`;
}

/**
 * 1. Stripe Billing Sample Screens
 */
export const stripeScreen1 = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="3200" height="2000">
  <rect width="1600" height="1000" fill="#0b0f19"/>
  <!-- Top Bar -->
  <rect width="1600" height="70" fill="#111827" border-bottom="1px solid #1f2937"/>
  <circle cx="45" cy="35" r="14" fill="#6366f1"/>
  <text x="75" y="42" fill="#ffffff" font-family="-apple-system, BlinkMacSystemFont, sans-serif" font-weight="700" font-size="19">Acme Billing Hub</text>
  <rect x="300" y="20" width="360" height="32" rx="6" fill="#1f2937"/>
  <text x="320" y="41" fill="#6b7280" font-family="-apple-system, BlinkMacSystemFont, sans-serif" font-size="13">Search customers, invoices, products...</text>
  <circle cx="1540" cy="35" r="18" fill="#374151"/>
  
  <!-- Sidebar -->
  <rect y="70" width="240" height="930" fill="#0d1322"/>
  <text x="30" y="115" fill="#9ca3af" font-family="-apple-system, sans-serif" font-weight="600" font-size="12">MAIN MENU</text>
  
  <rect x="16" y="135" width="208" height="40" rx="8" fill="#1e293b"/>
  <text x="50" y="160" fill="#60a5fa" font-family="-apple-system, sans-serif" font-weight="600" font-size="14">⚡ Overview</text>
  
  <text x="50" y="205" fill="#94a3b8" font-family="-apple-system, sans-serif" font-weight="500" font-size="14">💳 Subscriptions</text>
  <text x="50" y="250" fill="#94a3b8" font-family="-apple-system, sans-serif" font-weight="500" font-size="14">📄 Invoices</text>
  <text x="50" y="295" fill="#94a3b8" font-family="-apple-system, sans-serif" font-weight="500" font-size="14">👥 Customers</text>
  <text x="50" y="340" fill="#94a3b8" font-family="-apple-system, sans-serif" font-weight="500" font-size="14">📊 Financial Reports</text>
  
  <!-- Content Area -->
  <text x="280" y="125" fill="#ffffff" font-family="-apple-system, sans-serif" font-weight="800" font-size="28">Billing Overview</text>
  <text x="280" y="152" fill="#64748b" font-family="-apple-system, sans-serif" font-size="14">Monitor recurring revenue, churn metrics, and active subscribers.</text>
  
  <!-- Action Button (Hotspot Target: ~ 85%, 13%) -->
  <rect x="1330" y="105" width="210" height="46" rx="8" fill="#6366f1"/>
  <text x="1360" y="134" fill="#ffffff" font-family="-apple-system, sans-serif" font-weight="700" font-size="15">+ Create Subscription</text>
  
  <!-- Stat Cards -->
  <rect x="280" y="185" width="380" height="130" rx="12" fill="#131d33" stroke="#1e293b" stroke-width="1"/>
  <text x="310" y="225" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="14">Monthly Recurring Revenue</text>
  <text x="310" y="275" fill="#f8fafc" font-family="-apple-system, sans-serif" font-weight="800" font-size="34">$48,250.00</text>
  <text x="495" y="275" fill="#10b981" font-family="-apple-system, sans-serif" font-weight="600" font-size="14">▲ 14.2%</text>

  <rect x="680" y="185" width="380" height="130" rx="12" fill="#131d33" stroke="#1e293b" stroke-width="1"/>
  <text x="710" y="225" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="14">Active Subscribers</text>
  <text x="710" y="275" fill="#f8fafc" font-family="-apple-system, sans-serif" font-weight="800" font-size="34">1,842</text>
  <text x="820" y="275" fill="#10b981" font-family="-apple-system, sans-serif" font-weight="600" font-size="14">▲ 8.1%</text>

  <rect x="1080" y="185" width="460" height="130" rx="12" fill="#131d33" stroke="#1e293b" stroke-width="1"/>
  <text x="1110" y="225" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="14">Net Volume (30 days)</text>
  <text x="1110" y="275" fill="#f8fafc" font-family="-apple-system, sans-serif" font-weight="800" font-size="34">$142,890.00</text>
  
  <!-- Chart Card -->
  <rect x="280" y="340" width="1260" height="340" rx="12" fill="#131d33" stroke="#1e293b" stroke-width="1"/>
  <text x="310" y="380" fill="#f8fafc" font-family="-apple-system, sans-serif" font-weight="700" font-size="18">Revenue Growth</text>
  <!-- Chart Line -->
  <path d="M 320 620 Q 550 560 750 490 T 1150 420 T 1480 390" fill="none" stroke="#6366f1" stroke-width="4"/>
  <path d="M 320 620 Q 550 560 750 490 T 1150 420 T 1480 390 L 1480 640 L 320 640 Z" fill="url(#blueGrad)" opacity="0.15"/>
  <defs>
    <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#6366f1"/>
      <stop offset="100%" stop-color="#6366f1" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <!-- Recent Transactions Table -->
  <rect x="280" y="705" width="1260" height="260" rx="12" fill="#131d33" stroke="#1e293b" stroke-width="1"/>
  <text x="310" y="745" fill="#f8fafc" font-family="-apple-system, sans-serif" font-weight="700" font-size="18">Recent Subscriptions</text>
  <line x1="310" y1="765" x2="1510" y2="765" stroke="#1e293b" stroke-width="1"/>
  <text x="310" y="805" fill="#f1f5f9" font-family="-apple-system, sans-serif" font-weight="600" font-size="14">Acme AI Labs</text>
  <text x="650" y="805" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="14">Enterprise Plan ($299/mo)</text>
  <text x="1100" y="805" fill="#10b981" font-family="-apple-system, sans-serif" font-weight="600" font-size="14">● Active</text>
  <text x="1440" y="805" fill="#f8fafc" font-family="-apple-system, sans-serif" font-weight="700" font-size="15">$299.00</text>
</svg>
`);

export const stripeScreen2 = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="3200" height="2000">
  <rect width="1600" height="1000" fill="#090d16"/>
  <!-- Dimmed background of previous dashboard -->
  <rect width="1600" height="1000" fill="#000000" opacity="0.6"/>

  <!-- Modal Dialog -->
  <rect x="420" y="120" width="760" height="740" rx="16" fill="#111827" stroke="#374151" stroke-width="1.5"/>
  
  <!-- Modal Header -->
  <text x="470" y="175" fill="#ffffff" font-family="-apple-system, sans-serif" font-weight="800" font-size="24">Create New Subscription</text>
  <text x="470" y="205" fill="#9ca3af" font-family="-apple-system, sans-serif" font-size="14">Choose an existing customer and select a recurring plan tier.</text>
  
  <!-- Step 1: Customer Input -->
  <text x="470" y="250" fill="#d1d5db" font-family="-apple-system, sans-serif" font-weight="600" font-size="13">SELECT CUSTOMER</text>
  <rect x="470" y="265" width="660" height="48" rx="8" fill="#1f2937" stroke="#4b5563" stroke-width="1"/>
  <circle cx="495" cy="289" r="12" fill="#818cf8"/>
  <text x="520" y="294" fill="#ffffff" font-family="-apple-system, sans-serif" font-weight="600" font-size="14">sarah.connor@cyberdyne.io (Sarah Connor)</text>

  <!-- Step 2: Pricing Tier Options -->
  <text x="470" y="350" fill="#d1d5db" font-family="-apple-system, sans-serif" font-weight="600" font-size="13">SELECT PRICING PLAN</text>
  
  <!-- Option A: Starter -->
  <rect x="470" y="370" width="315" height="110" rx="10" fill="#1a2234" stroke="#374151" stroke-width="1"/>
  <text x="495" y="405" fill="#ffffff" font-family="-apple-system, sans-serif" font-weight="700" font-size="16">Starter Tier</text>
  <text x="495" y="430" fill="#9ca3af" font-family="-apple-system, sans-serif" font-size="13">For small teams & makers</text>
  <text x="495" y="460" fill="#f8fafc" font-family="-apple-system, sans-serif" font-weight="800" font-size="20">$29 <tspan font-size="13" font-weight="400" fill="#9ca3af">/month</tspan></text>

  <!-- Option B: Pro Scale (Selected) -->
  <rect x="815" y="370" width="315" height="110" rx="10" fill="#1e1b4b" stroke="#6366f1" stroke-width="2"/>
  <text x="840" y="405" fill="#a5b4fc" font-family="-apple-system, sans-serif" font-weight="700" font-size="16">Pro Scale (Recommended)</text>
  <text x="840" y="430" fill="#cbd5e1" font-family="-apple-system, sans-serif" font-size="13">High throughput & analytics</text>
  <text x="840" y="460" fill="#ffffff" font-family="-apple-system, sans-serif" font-weight="800" font-size="20">$99 <tspan font-size="13" font-weight="400" fill="#a5b4fc">/month</tspan></text>

  <!-- Billing Cycle Toggle -->
  <text x="470" y="525" fill="#d1d5db" font-family="-apple-system, sans-serif" font-weight="600" font-size="13">BILLING CYCLE</text>
  <rect x="470" y="540" width="320" height="42" rx="8" fill="#1f2937"/>
  <rect x="473" y="543" width="154" height="36" rx="6" fill="#374151"/>
  <text x="510" y="566" fill="#ffffff" font-family="-apple-system, sans-serif" font-weight="600" font-size="13">Monthly</text>
  <text x="655" y="566" fill="#9ca3af" font-family="-apple-system, sans-serif" font-weight="500" font-size="13">Yearly (Save 20%)</text>

  <!-- Payment Method preview -->
  <text x="470" y="625" fill="#d1d5db" font-family="-apple-system, sans-serif" font-weight="600" font-size="13">DEFAULT PAYMENT METHOD</text>
  <rect x="470" y="640" width="660" height="52" rx="8" fill="#1a2234" stroke="#374151" stroke-width="1"/>
  <rect x="490" y="654" width="36" height="24" rx="4" fill="#0057b8"/>
  <text x="500" y="670" fill="#ffffff" font-weight="700" font-size="10">VISA</text>
  <text x="540" y="671" fill="#f8fafc" font-family="-apple-system, sans-serif" font-size="14">Visa ending in •••• 4242</text>
  <text x="1050" y="671" fill="#10b981" font-family="-apple-system, sans-serif" font-weight="600" font-size="13">Verified ✓</text>

  <!-- Modal Action Buttons (Hotspot Target on "Confirm & Activate Subscription") -->
  <rect x="470" y="770" width="120" height="46" rx="8" fill="#374151"/>
  <text x="505" y="798" fill="#d1d5db" font-family="-apple-system, sans-serif" font-weight="600" font-size="14">Cancel</text>

  <rect x="850" y="770" width="280" height="46" rx="8" fill="#6366f1"/>
  <text x="880" y="798" fill="#ffffff" font-family="-apple-system, sans-serif" font-weight="700" font-size="15">Confirm & Activate Plan ➔</text>
</svg>
`);

export const stripeScreen3 = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="3200" height="2000">
  <rect width="1600" height="1000" fill="#0b0f19"/>
  <!-- Top Bar -->
  <rect width="1600" height="70" fill="#111827"/>
  <circle cx="45" cy="35" r="14" fill="#10b981"/>
  <text x="75" y="42" fill="#ffffff" font-family="-apple-system, sans-serif" font-weight="700" font-size="19">Acme Billing Hub</text>
  
  <!-- Success Banner -->
  <rect x="300" y="120" width="1000" height="120" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="1.5"/>
  <circle cx="350" cy="180" r="28" fill="#10b981"/>
  <text x="340" y="188" fill="#ffffff" font-family="-apple-system, sans-serif" font-weight="900" font-size="24">✓</text>
  <text x="400" y="165" fill="#ecfdf5" font-family="-apple-system, sans-serif" font-weight="800" font-size="22">Subscription Successfully Activated!</text>
  <text x="400" y="195" fill="#a7f3d0" font-family="-apple-system, sans-serif" font-size="15">Customer sarah.connor@cyberdyne.io is now active on the Pro Scale tier.</text>
  
  <!-- Details Card -->
  <rect x="300" y="270" width="1000" height="480" rx="14" fill="#111827" stroke="#1f2937" stroke-width="1"/>
  <text x="340" y="325" fill="#ffffff" font-family="-apple-system, sans-serif" font-weight="800" font-size="20">Subscription Details & Webhook Status</text>
  <line x1="340" y1="350" x2="1260" y2="350" stroke="#1f2937" stroke-width="1"/>

  <text x="340" y="400" fill="#9ca3af" font-family="-apple-system, sans-serif" font-size="14">Subscription ID</text>
  <text x="340" y="430" fill="#f8fafc" font-family="monospace" font-size="16">sub_1P8mY2Lkd0s923jK201a</text>

  <text x="800" y="400" fill="#9ca3af" font-family="-apple-system, sans-serif" font-size="14">Next Billing Date</text>
  <text x="800" y="430" fill="#f8fafc" font-family="-apple-system, sans-serif" font-weight="600" font-size="16">December 1, 2026 ($99.00)</text>

  <text x="340" y="490" fill="#9ca3af" font-family="-apple-system, sans-serif" font-size="14">Webhook Event Delivery</text>
  <rect x="340" y="510" width="600" height="38" rx="6" fill="#1f2937"/>
  <circle cx="360" cy="529" r="6" fill="#10b981"/>
  <text x="380" y="534" fill="#34d399" font-family="monospace" font-size="13">customer.subscription.created - 200 OK (42ms)</text>

  <!-- Interactive Action (Hotspot Target: Send Customer Portal Link) -->
  <rect x="340" y="640" width="300" height="50" rx="8" fill="#6366f1"/>
  <text x="380" y="671" fill="#ffffff" font-family="-apple-system, sans-serif" font-weight="700" font-size="15">Launch Customer Portal ↗</text>

  <rect x="660" y="640" width="220" height="50" rx="8" fill="#1f2937" stroke="#374151" stroke-width="1"/>
  <text x="705" y="671" fill="#e5e7eb" font-family="-apple-system, sans-serif" font-weight="600" font-size="14">Download PDF Invoice</text>
</svg>
`);

/**
 * 2. Linear AI Sprint Automation Sample Screens
 */
export const linearScreen1 = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="3200" height="2000">
  <rect width="1600" height="1000" fill="#0e1017"/>
  <!-- Top Bar -->
  <rect width="1600" height="55" fill="#141721" border-bottom="1px solid #232738"/>
  <text x="40" y="34" fill="#ffffff" font-family="-apple-system, sans-serif" font-weight="700" font-size="16">Linear AI Studio</text>
  <text x="220" y="34" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="14">Sprint 42 • Active</text>
  
  <!-- Right Top "+ New Issue" Button (Hotspot Target) -->
  <rect x="1420" y="12" width="140" height="32" rx="6" fill="#5e6ad2"/>
  <text x="1445" y="33" fill="#ffffff" font-family="-apple-system, sans-serif" font-weight="600" font-size="13">+ New Issue</text>
  
  <!-- Columns -->
  <!-- Col 1: Backlog -->
  <rect x="40" y="80" width="350" height="880" rx="10" fill="#121520"/>
  <text x="60" y="115" fill="#94a3b8" font-family="-apple-system, sans-serif" font-weight="600" font-size="14">Backlog (12)</text>
  <rect x="55" y="135" width="320" height="90" rx="8" fill="#1b1f2e" stroke="#2a3045" stroke-width="1"/>
  <text x="75" y="165" fill="#f1f5f9" font-family="-apple-system, sans-serif" font-weight="600" font-size="14">Optimize vector embeddings</text>
  <text x="75" y="195" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="12">LIN-302 • AI Agent</text>

  <!-- Col 2: In Progress -->
  <rect x="420" y="80" width="350" height="880" rx="10" fill="#121520"/>
  <text x="440" y="115" fill="#f59e0b" font-family="-apple-system, sans-serif" font-weight="600" font-size="14">In Progress (4)</text>
  <rect x="435" y="135" width="320" height="110" rx="8" fill="#1b1f2e" stroke="#5e6ad2" stroke-width="1.5"/>
  <text x="455" y="165" fill="#f1f5f9" font-family="-apple-system, sans-serif" font-weight="600" font-size="14">Screen Studio auto-zoom engine</text>
  <text x="455" y="190" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="12">High-performance canvas 60fps</text>
  <rect x="455" y="205" width="60" height="20" rx="4" fill="#312e81"/>
  <text x="465" y="219" fill="#c7d2fe" font-size="11" font-weight="600">Urgent</text>

  <!-- Col 3: Review -->
  <rect x="800" y="80" width="350" height="880" rx="10" fill="#121520"/>
  <text x="820" y="115" fill="#60a5fa" font-family="-apple-system, sans-serif" font-weight="600" font-size="14">In Review (3)</text>
  
  <!-- Col 4: Done -->
  <rect x="1180" y="80" width="380" height="880" rx="10" fill="#121520"/>
  <text x="1200" y="115" fill="#10b981" font-family="-apple-system, sans-serif" font-weight="600" font-size="14">Done (18)</text>
</svg>
`);

export const linearScreen2 = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="3200" height="2000">
  <rect width="1600" height="1000" fill="#090a0f"/>
  <rect width="1600" height="1000" fill="#000000" opacity="0.65"/>
  
  <!-- Linear AI Issue Creator Modal -->
  <rect x="380" y="140" width="840" height="680" rx="12" fill="#151824" stroke="#2c3247" stroke-width="1.5"/>
  
  <!-- Issue Title Input -->
  <text x="420" y="200" fill="#ffffff" font-family="-apple-system, sans-serif" font-weight="700" font-size="22">Issue Title</text>
  <rect x="420" y="220" width="760" height="46" rx="8" fill="#1d2233"/>
  <text x="440" y="250" fill="#f8fafc" font-family="-apple-system, sans-serif" font-size="15">Auto-generate interactive demos from screen recordings</text>
  
  <!-- AI Assist Card -->
  <rect x="420" y="290" width="760" height="110" rx="8" fill="#201f3d" stroke="#5e6ad2" stroke-width="1"/>
  <text x="445" y="325" fill="#c7d2fe" font-family="-apple-system, sans-serif" font-weight="700" font-size="15">✨ AI Co-pilot Decomposition</text>
  <text x="445" y="355" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="13">Break down into: 1) Chrome Extension Recorder, 2) Slide Canvas Editor, 3) Canvas Video Exporter.</text>
  <text x="445" y="380" fill="#818cf8" font-family="-apple-system, sans-serif" font-weight="600" font-size="12">Applied 3 sub-tasks automatically.</text>

  <!-- Assignee & Priority -->
  <text x="420" y="440" fill="#94a3b8" font-size="13" font-weight="600">ASSIGNEE</text>
  <rect x="420" y="455" width="220" height="42" rx="6" fill="#1d2233"/>
  <circle cx="445" cy="476" r="10" fill="#10b981"/>
  <text x="465" y="481" fill="#f8fafc" font-size="13">Autonomous Agent</text>

  <text x="680" y="440" fill="#94a3b8" font-size="13" font-weight="600">PRIORITY</text>
  <rect x="680" y="455" width="180" height="42" rx="6" fill="#1d2233"/>
  <text x="705" y="481" fill="#ef4444" font-size="13" font-weight="700">🔴 Urgent</text>

  <!-- Submit Button (Hotspot Target) -->
  <rect x="960" y="740" width="220" height="46" rx="8" fill="#5e6ad2"/>
  <text x="1000" y="768" fill="#ffffff" font-family="-apple-system, sans-serif" font-weight="700" font-size="15">Create & Run Task 🚀</text>
</svg>
`);
