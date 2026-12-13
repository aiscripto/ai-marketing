// Fictional US-market demo data for the AI Marketing Suite demo video.
// Every business, person, phone number, and domain here is invented.
// Phone numbers use the 555-01xx range reserved for fiction. No real customer data.

const DAY = 86_400_000
const HOUR = 3_600_000
const now = () => Date.now()
export const ago = (ms) => new Date(now() - ms).toISOString()

export const WEIGHTS = { content: 25, conversion: 20, seo: 20, competitive: 15, brand: 10, growth: 10 }
export const weighted = (s) => Math.round(Object.entries(WEIGHTS).reduce((sum, [k, w]) => sum + (s[k] * w) / 100, 0))

export const user = {
  id: 'usr_demo', email: 'taylor@northstarmarketing.co', firstName: 'Taylor', lastName: 'Brooks',
  avatarUrl: null, role: 'owner', theme: 'light',
  notificationPreferences: { executionCompleted: true, executionFailed: true, workspaceInvites: true, weeklyDigest: true },
}

export const workspace = {
  id: 'ws_northstar', name: 'Northstar Marketing Co.', slug: 'northstar', plan: 'Agency', role: 'owner',
  companyName: 'Northstar Marketing Co.', websiteUrl: 'https://www.northstarmarketing.co', industry: 'Marketing agency',
  targetAudience: 'US small and mid-size businesses', markets: ['United States'], brandVoice: 'Clear, confident, practical',
}

export const workspaces = [
  workspace,
  { id: 'ws_inhouse', name: 'Lone Star Smile Dental', slug: 'lonestar', plan: 'Growth', role: 'admin' },
]

// ---------- Projects: one per US industry use case ----------
const P = (o) => ({ status: 'active', documents: [], ...o })
export const projectSeeds = [
  P({ id: 'peak-comfort-hvac', name: 'Peak Comfort HVAC — Denver Growth', companyName: 'Peak Comfort Heating & Air', websiteUrl: 'https://www.peakcomfortdenver.com', industry: 'Home services · HVAC', city: 'Denver, CO 80216', phone: '(303) 555-0148', targetAudience: 'Denver-metro homeowners, 30–65, needing furnace and AC repair or replacement', markets: ['Denver, CO', 'Aurora, CO', 'Lakewood, CO', 'Littleton, CO'], brandVoice: 'Friendly, honest, local, no-pressure', objectives: 'Book 40% more service calls from organic search\nRank in the Google Map Pack for "furnace repair Denver"\nGrow maintenance-plan signups before winter', description: 'Family-owned HVAC company serving the Denver metro since 2009. 14 technicians, 24/7 emergency service.', scores: { content: 62, conversion: 48, seo: 55, competitive: 60, brand: 70, growth: 58 }, tasks: 18,
    competitors: [['Mile High Air Pros', 'https://www.milehighairpros.com', 'Ranks #1 for "AC repair Denver"; strong review count'], ['Front Range Climate Co.', 'https://www.frontrangeclimate.com', 'Runs Google Local Services Ads'], ['Rocky Ridge Heating', 'https://www.rockyridgeheating.com', 'Aggressive seasonal coupons']] }),
  P({ id: 'lone-star-smile-dental', name: 'Lone Star Smile Dental — New Patients', companyName: 'Lone Star Smile Dental', websiteUrl: 'https://www.lonestarsmileatx.com', industry: 'Healthcare · Dental', city: 'Austin, TX 78704', phone: '(512) 555-0183', targetAudience: 'Austin families and young professionals looking for a new dentist', markets: ['Austin, TX', 'Round Rock, TX', 'Cedar Park, TX'], brandVoice: 'Warm, reassuring, modern', objectives: 'Increase online appointment requests\nPromote Invisalign and same-day crowns', description: 'Two-location family and cosmetic dental practice in South Austin.', scores: { content: 78, conversion: 71, seo: 74, competitive: 69, brand: 84, growth: 72 }, tasks: 14,
    competitors: [['Barton Creek Family Dentistry', 'https://www.bartoncreekfamilydental.com', ''], ['Congress Ave Dental Arts', 'https://www.congressavedentalarts.com', '']] }),
  P({ id: 'harbor-and-vine-bistro', name: 'Harbor & Vine — Reservations', companyName: 'Harbor & Vine Bistro', websiteUrl: 'https://www.harborandvinesd.com', industry: 'Restaurant · Hospitality', city: 'San Diego, CA 92101', phone: '(619) 555-0127', targetAudience: 'Gaslamp Quarter diners, tourists, and private-event planners', markets: ['San Diego, CA'], brandVoice: 'Coastal, inviting, a little playful', objectives: 'Grow weeknight reservations\nBook more private events', description: 'Seafood-forward bistro with a 60-seat patio in the Gaslamp Quarter.', scores: { content: 74, conversion: 66, seo: 63, competitive: 70, brand: 82, growth: 65 }, tasks: 9,
    competitors: [['Saltwater Social', 'https://www.saltwatersocialsd.com', ''], ['Pier 9 Kitchen', 'https://www.pier9kitchensd.com', ''], ['Bayside Table', 'https://www.baysidetablesd.com', '']] }),
  P({ id: 'brightline-realty', name: 'Brightline Realty — Seller Leads', companyName: 'Brightline Realty Group', websiteUrl: 'https://www.brightlineazhomes.com', industry: 'Real estate', city: 'Scottsdale, AZ 85251', phone: '(480) 555-0162', targetAudience: 'Scottsdale and Phoenix homeowners considering selling in the next 12 months', markets: ['Scottsdale, AZ', 'Phoenix, AZ', 'Tempe, AZ'], brandVoice: 'Polished, data-driven, local expert', objectives: 'Generate 25 seller consultations per month\nGrow the home-valuation email list', description: 'Boutique brokerage with 22 agents across the Valley.', scores: { content: 81, conversion: 76, seo: 72, competitive: 74, brand: 86, growth: 79 }, tasks: 12,
    competitors: [['Desert Key Realty', 'https://www.desertkeyrealty.com', ''], ['Camelback Home Partners', 'https://www.camelbackhomepartners.com', ''], ['Sonoran Edge Properties', 'https://www.sonoranedgeproperties.com', '']] }),
  P({ id: 'maple-street-law', name: 'Maple Street Law — Case Intake', companyName: 'Maple Street Injury Law', websiteUrl: 'https://www.maplestreetlawohio.com', industry: 'Legal services', city: 'Columbus, OH 43215', phone: '(614) 555-0139', targetAudience: 'Central Ohio residents injured in car or workplace accidents', markets: ['Columbus, OH', 'Dublin, OH', 'Westerville, OH'], brandVoice: 'Trustworthy, direct, compassionate', objectives: 'Increase qualified case inquiries\nImprove intake form completion', description: 'Personal injury firm with four attorneys. Free consultations.', scores: { content: 70, conversion: 59, seo: 68, competitive: 64, brand: 77, growth: 66 }, tasks: 8,
    competitors: [['Buckeye Accident Attorneys', 'https://www.buckeyeaccidentattorneys.com', ''], ['Scioto Legal Group', 'https://www.sciotolegalgroup.com', ''], ['Olentangy Injury Law', 'https://www.olentangyinjurylaw.com', '']] }),
  P({ id: 'ironpeak-fitness', name: 'IronPeak Fitness — Memberships', companyName: 'IronPeak Fitness', websiteUrl: 'https://www.ironpeakclt.com', industry: 'Fitness · Gym', city: 'Charlotte, NC 28202', phone: '(704) 555-0171', targetAudience: 'Uptown Charlotte professionals, 25–45', markets: ['Charlotte, NC'], brandVoice: 'Energetic, motivating, inclusive', objectives: 'Fill January membership pipeline\nPromote 7-day free pass', description: 'Strength and conditioning gym with group classes and personal training.', scores: { content: 76, conversion: 69, seo: 61, competitive: 67, brand: 80, growth: 73 }, tasks: 7,
    competitors: [['QC Strength Club', 'https://www.qcstrengthclub.com', ''], ['Uptown Forge Gym', 'https://www.uptownforgegym.com', ''], ['Queen City Athletics', 'https://www.queencityathleticsclt.com', '']] }),
  P({ id: 'evergreen-pet-wellness', name: 'Evergreen Pet Wellness — Local SEO', companyName: 'Evergreen Pet Wellness', websiteUrl: 'https://www.evergreenpetpdx.com', industry: 'Veterinary', city: 'Portland, OR 97209', phone: '(503) 555-0115', targetAudience: 'Portland pet owners looking for preventive and urgent care', markets: ['Portland, OR', 'Beaverton, OR'], brandVoice: 'Caring, knowledgeable, calm', objectives: 'Rank for "vet near me" in the Pearl District\nPromote wellness plans', description: 'Full-service animal hospital with extended evening hours.', scores: { content: 72, conversion: 70, seo: 66, competitive: 68, brand: 83, growth: 70 }, tasks: 6,
    competitors: [['Pearl District Animal Clinic', 'https://www.pearlanimalclinicpdx.com', ''], ['Willamette Vet Care', 'https://www.willamettevetcare.com', ''], ['Rose City Pet Hospital', 'https://www.rosecitypethospital.com', '']] }),
  P({ id: 'coastal-threads', name: 'Coastal Threads — Holiday E-commerce', companyName: 'Coastal Threads Boutique', websiteUrl: 'https://www.coastalthreadsshop.com', industry: 'Retail · E-commerce', city: 'Charleston, SC 29401', phone: '(843) 555-0196', targetAudience: 'Women 25–55 shopping Southern coastal fashion online', markets: ['United States'], brandVoice: 'Breezy, stylish, Southern charm', objectives: 'Grow holiday online revenue\nRecover abandoned carts with email', description: 'Women’s clothing boutique on King Street with a nationwide Shopify store.', scores: { content: 79, conversion: 64, seo: 70, competitive: 71, brand: 85, growth: 74 }, tasks: 11, status: 'active',
    competitors: [['Lowcountry Loom', 'https://www.lowcountryloom.com', ''], ['Palmetto & Pearl', 'https://www.palmettoandpearl.com', ''], ['Tidewater Style Co.', 'https://www.tidewaterstyleco.com', '']] }),
]

const agentNames = ['content', 'conversion', 'competitive', 'technical', 'strategy']

function auditFor(p, createdAt, scores = p.scores, id = `aud_${p.id}`) {
  const s = scores
  return {
    id, overallScore: weighted(s), contentScore: s.content, conversionScore: s.conversion, seoScore: s.seo,
    competitiveScore: s.competitive, brandScore: s.brand, growthScore: s.growth,
    executiveSummary: `Weighted marketing score ${weighted(s)}/100 across the six AIScripto dimensions. ${p.companyName} has a strong local reputation, but the website is leaving leads on the table: the primary call to action is weak on mobile, key service pages are missing location targeting, and competitors outrank it for high-intent searches.`,
    strengths: hvacStrengths, weaknesses: hvacWeaknesses, criticalIssues: hvacCritical, recommendations: hvacRecommendations, implementationRoadmap: hvacRecommendations,
    rawFindings: { scoreCoverage: 100, agents: Object.fromEntries(agentNames.map((a) => [a, { status: 'completed', score: { content: s.content, conversion: s.conversion, competitive: s.competitive, technical: s.seo, strategy: Math.round((s.brand + s.growth) / 2) }[a] }])), recommendations: hvacRecommendations },
    createdAt,
  }
}

const hvacStrengths = [
  '4.8-star average across 612 Google reviews is mentioned on the homepage',
  'Clear "Family-owned since 2009" story builds local trust',
  'Licensed, bonded, and insured badges are visible above the fold',
  'Service area page lists all Denver-metro cities served',
  'Financing offer (0% APR for 18 months) is easy to find',
]
const hvacWeaknesses = [
  'Phone number is not tap-to-call on mobile, where most emergency searches happen',
  'Homepage headline "Welcome to Peak Comfort" does not say what you do or where',
  'No dedicated pages for "furnace repair Aurora" or "AC installation Lakewood"',
  'Booking form asks for 11 fields before a customer can request service',
  'Missing LocalBusiness and Service schema markup',
  'Page load on mobile is 4.6 seconds; competitors average 2.1 seconds',
]
const hvacCritical = [
  { issue: 'Emergency service CTA is below the fold on mobile', severity: 'critical' },
  { issue: 'Google Business Profile is not linked from the website', severity: 'high' },
  { issue: 'Duplicate title tags on 9 service pages', severity: 'high' },
]
export const hvacRecommendations = [
  { priority: 'critical', category: 'Conversion', recommendation: 'Add a sticky "Call now: (303) 555-0148" button and a 3-field "Request service" form on every mobile page', source: 'Crawl-verified · AI recommendation' },
  { priority: 'critical', category: 'Content', recommendation: 'Rewrite the homepage headline to "Denver Furnace & AC Repair — Same-Day Service, 24/7"', source: 'AI recommendation' },
  { priority: 'high', category: 'SEO', recommendation: 'Create location pages for Aurora, Lakewood, Littleton, and Arvada with local reviews and service-area maps', source: 'Crawl-verified · AI recommendation' },
  { priority: 'high', category: 'SEO', recommendation: 'Add LocalBusiness, Service, and Review schema to win rich results', source: 'Crawl-verified' },
  { priority: 'high', category: 'Competitive', recommendation: 'Match Mile High Air Pros with a "$89 furnace tune-up" winter offer and a visible price guarantee', source: 'Competitor scan · AI recommendation' },
  { priority: 'medium', category: 'Brand', recommendation: 'Feature technician photos and names to humanize the brand', source: 'AI recommendation' },
  { priority: 'medium', category: 'Growth', recommendation: 'Launch a "Comfort Club" maintenance-plan email sequence for past customers', source: 'AI recommendation' },
  { priority: 'medium', category: 'Technical', recommendation: 'Compress hero images and lazy-load reviews to cut mobile load time under 2.5 seconds', source: 'Crawl-verified' },
]

export function buildProjects() {
  return projectSeeds.map((p, i) => ({
    id: p.id, workspaceId: workspace.id, name: p.name, description: p.description, websiteUrl: p.websiteUrl, companyName: p.companyName,
    industry: p.industry, targetAudience: p.targetAudience, markets: p.markets, brandVoice: p.brandVoice, objectives: p.objectives,
    status: p.status, createdAt: ago((60 - i * 6) * DAY), updatedAt: ago((i + 1) * 5 * HOUR),
    competitors: p.competitors.map(([name, url, notes], j) => ({ id: `cmp_${p.id}_${j}`, projectId: p.id, name, url, notes: notes || null })),
    taskCount: p.tasks, reportCount: Math.max(2, Math.round(p.tasks / 3)),
    latestAudit: auditFor(p, ago((i + 2) * DAY)),
  }))
}

export function projectDetail(projectId, state) {
  const project = buildProjects().find((p) => p.id === projectId)
  if (!project) return null
  const seed = projectSeeds.find((p) => p.id === projectId)
  const tasks = state.tasks.filter((t) => t.projectId === projectId).map((t) => ({ ...t, report: state.reports.find((r) => r.taskId === t.id) || null, auditResult: t.type === 'audit' ? project.latestAudit : null }))
  return {
    ...project, tasks,
    documents: projectId === 'peak-comfort-hvac' ? [
      { id: 'doc_1', fileName: 'Peak-Comfort-Brand-Guide-2026.pdf', mediaType: 'application/pdf', sizeBytes: 1_842_000, createdAt: ago(30 * DAY), extractedText: 'Peak Comfort Heating & Air brand guide. Voice: friendly, honest, local. Tagline: "Comfort you can count on." Service area: Denver, Aurora, Lakewood, Littleton, Arvada, Englewood.' },
      { id: 'doc_2', fileName: 'Winter-2026-Offers.md', mediaType: 'text/markdown', sizeBytes: 6_400, createdAt: ago(12 * DAY), extractedText: '$89 furnace tune-up. Free second opinion on replacements. 0% APR financing for 18 months on approved credit.' },
    ] : [],
    reports: state.reports.filter((r) => r.projectId === projectId),
    city: seed.city,
  }
}

// ---------- Tasks, executions, reports ----------
const taskTypes = [
  ['audit', 'Five-agent website audit'], ['seo', 'Local SEO intelligence'], ['competitors', 'Competitor intelligence'],
  ['social', '30-day social calendar'], ['emails', 'Lead nurture email sequence'], ['copy', 'Homepage copy refresh'],
  ['ads', 'Google & Meta ad drafts'], ['landing', 'Landing page CRO review'], ['proposal', 'Client proposal'], ['quick', 'Quick marketing audit'],
]

export function buildState() {
  const projects = buildProjects()
  const tasks = []
  const executions = []
  let n = 0
  // Spread ~70 completed runs over the last 6 months, denser in the last 2 weeks so charts look alive.
  const offsets = []
  for (let d = 0; d < 14; d += 1) for (let k = 0; k < [3, 4, 2, 5, 3, 6, 4, 2, 5, 3, 4, 6, 3, 5][d]; k += 1) offsets.push(d * DAY + k * 2.3 * HOUR + 3 * HOUR)
  for (let d = 14; d < 170; d += 4) offsets.push(d * DAY + 5 * HOUR)
  for (const off of offsets) {
    const project = projects[n % projects.length]
    const [type, label] = taskTypes[(n * 7 + 3) % taskTypes.length]
    const id = `tsk_${String(n).padStart(3, '0')}`
    const startedAt = ago(off)
    const durationMs = type === 'audit' ? 140_000 + (n % 5) * 9000 : 38_000 + (n % 7) * 4100
    tasks.push({ id, projectId: project.id, type, title: `${label} — ${project.companyName}`, status: 'completed', inputData: {}, createdAt: startedAt, updatedAt: startedAt, project: { id: project.id, name: project.name, websiteUrl: project.websiteUrl } })
    executions.push({ id: `exe_${String(n).padStart(3, '0')}`, taskId: id, status: 'completed', startedAt, completedAt: new Date(Date.parse(startedAt) + durationMs).toISOString(), durationMs, errorMessage: null,
      agentExecutions: type === 'audit' ? agentNames.map((a) => ({ id: `ag_${n}_${a}`, executionId: `exe_${n}`, agentName: a, status: 'completed', score: 60 + ((n + a.length) % 25) })) : [] })
    n += 1
  }
  // Fixed hero tasks used by the demo scenes.
  const hvac = projects[0]
  const hero = (id, type, title, off) => {
    const t = { id, projectId: hvac.id, type, title, status: 'completed', inputData: {}, createdAt: ago(off), updatedAt: ago(off), project: { id: hvac.id, name: hvac.name, websiteUrl: hvac.websiteUrl } }
    tasks.unshift(t)
    executions.unshift({ id: `exe_${id}`, taskId: id, status: 'completed', startedAt: ago(off), completedAt: ago(off - 60_000), durationMs: 61_000, errorMessage: null, agentExecutions: [] })
    return t
  }
  hero('denver-local-seo', 'seo', 'Local SEO intelligence — Peak Comfort Heating & Air', 3 * HOUR)
  hero('denver-competitors', 'competitors', 'Competitor intelligence — Denver HVAC', 5 * HOUR)
  hero('comfort-club-emails', 'emails', 'Comfort Club nurture sequence — Peak Comfort', 7 * HOUR)
  hero('winter-social-calendar', 'social', 'Winter comfort 30-day social calendar', 9 * HOUR)
  hero('peak-comfort-audit', 'audit', 'Five-agent website audit — Peak Comfort Heating & Air', 26 * HOUR)

  const reports = [
    { id: 'peak-comfort-marketing-audit', projectId: 'peak-comfort-hvac', taskId: 'peak-comfort-audit', title: 'Peak Comfort Heating & Air Marketing Audit', type: 'audit', content: hvacAuditMarkdown(), metadata: { overallScore: weighted(projectSeeds[0].scores), scoreCoverage: 100, scores: projectSeeds[0].scores }, createdAt: ago(26 * HOUR) },
    { id: 'denver-local-seo-report', projectId: 'peak-comfort-hvac', taskId: 'denver-local-seo', title: 'Denver Local SEO Opportunity Report', type: 'seo', content: hvacSeoMarkdown(), metadata: {}, createdAt: ago(3 * HOUR) },
    { id: 'denver-hvac-competitors', projectId: 'peak-comfort-hvac', taskId: 'denver-competitors', title: 'Denver HVAC Competitor Intelligence', type: 'competitors', content: hvacCompetitorMarkdown(), metadata: {}, createdAt: ago(5 * HOUR) },
    { id: 'comfort-club-sequence', projectId: 'peak-comfort-hvac', taskId: 'comfort-club-emails', title: 'Comfort Club Nurture Sequence', type: 'emails', content: '# Comfort Club Nurture Sequence\n\nFive emails that turn one-time repair customers into maintenance-plan members.', metadata: {}, createdAt: ago(7 * HOUR) },
    { id: 'winter-comfort-calendar', projectId: 'peak-comfort-hvac', taskId: 'winter-social-calendar', title: 'Winter Comfort Social Calendar', type: 'social', content: '# Winter Comfort Social Calendar\n\n30 days of LinkedIn, Facebook, and Instagram posts for December.', metadata: {}, createdAt: ago(9 * HOUR) },
    { id: 'rpt_dental_audit', projectId: 'lone-star-smile-dental', taskId: null, title: 'Lone Star Smile Dental Marketing Audit', type: 'audit', content: genericAuditMarkdown(projectSeeds[1]), metadata: { overallScore: weighted(projectSeeds[1].scores), scoreCoverage: 100, scores: projectSeeds[1].scores }, createdAt: ago(2 * DAY) },
    { id: 'rpt_realty_proposal', projectId: 'brightline-realty', taskId: null, title: 'Brightline Realty — Seller Lead Program Proposal', type: 'proposal', content: realtyProposalMarkdown(), metadata: {}, createdAt: ago(3 * DAY) },
    { id: 'rpt_bistro_social', projectId: 'harbor-and-vine-bistro', taskId: null, title: 'Harbor & Vine Holiday Events Calendar', type: 'social', content: '# Harbor & Vine Holiday Events Calendar', metadata: {}, createdAt: ago(4 * DAY) },
    { id: 'rpt_law_landing', projectId: 'maple-street-law', taskId: null, title: 'Maple Street Law — Intake Page CRO Review', type: 'landing', content: '# Intake Page CRO Review', metadata: {}, createdAt: ago(5 * DAY) },
    { id: 'rpt_fitness_ads', projectId: 'ironpeak-fitness', taskId: null, title: 'IronPeak New Year Membership Ads', type: 'ads', content: '# IronPeak New Year Membership Ads', metadata: {}, createdAt: ago(6 * DAY) },
    { id: 'rpt_vet_seo', projectId: 'evergreen-pet-wellness', taskId: null, title: 'Evergreen Pet Wellness Local SEO Report', type: 'seo', content: '# Local SEO Report', metadata: {}, createdAt: ago(8 * DAY) },
    { id: 'rpt_boutique_emails', projectId: 'coastal-threads', taskId: null, title: 'Coastal Threads Abandoned-Cart Sequence', type: 'emails', content: '# Abandoned-Cart Sequence', metadata: {}, createdAt: ago(9 * DAY) },
    { id: 'rpt_dental_audit_prev', projectId: 'lone-star-smile-dental', taskId: null, title: 'Lone Star Smile Dental Audit (September)', type: 'audit', content: genericAuditMarkdown(projectSeeds[1]), metadata: { overallScore: 63, scoreCoverage: 100, scores: { content: 66, conversion: 58, seo: 61, competitive: 60, brand: 75, growth: 62 } }, createdAt: ago(80 * DAY) },
  ].map((r) => ({ ...r, workspaceId: workspace.id, project: (() => { const p = projects.find((x) => x.id === r.projectId); return p ? { id: p.id, name: p.name } : null })(), task: r.taskId ? { id: r.taskId, status: 'completed', type: r.type } : null }))

  return { projects, tasks, executions, reports, live: {} }
}

export const notifications = () => [
  { id: 'ntf_1', type: 'success', title: 'Audit complete: Peak Comfort Heating & Air', message: 'Score 58/100. 8 prioritized fixes are ready for review.', isRead: false, createdAt: ago(26 * HOUR) },
  { id: 'ntf_2', type: 'success', title: 'Local SEO report ready', message: 'Denver Local SEO Opportunity Report saved to Reports.', isRead: false, createdAt: ago(3 * HOUR) },
  { id: 'ntf_3', type: 'success', title: 'Social calendar generated', message: '30 posts planned for Peak Comfort’s winter campaign.', isRead: false, createdAt: ago(9 * HOUR) },
  { id: 'ntf_4', type: 'warning', title: 'Review needed: Coastal Threads ad drafts', message: 'Holiday ad copy is waiting for client approval.', isRead: true, createdAt: ago(20 * HOUR) },
  { id: 'ntf_5', type: 'success', title: 'Competitor scan finished', message: '3 Denver HVAC competitors compared side by side.', isRead: true, createdAt: ago(5 * HOUR) },
  { id: 'ntf_6', type: 'info', title: 'Jamie Ortiz joined the workspace', message: 'Jamie now has Marketing Manager access.', isRead: true, createdAt: ago(2 * DAY) },
  { id: 'ntf_7', type: 'success', title: 'Proposal drafted for Brightline Realty', message: 'Seller lead program proposal is ready to send.', isRead: true, createdAt: ago(3 * DAY) },
  { id: 'ntf_8', type: 'success', title: 'Email sequence ready', message: 'Comfort Club nurture sequence (5 emails) saved.', isRead: true, createdAt: ago(7 * HOUR) },
]

export const activities = () => [
  { id: 'act_1', action: 'ran audit', resource: 'Peak Comfort Heating & Air', userName: 'Taylor Brooks', createdAt: ago(26 * HOUR) },
  { id: 'act_2', action: 'generated seo report', resource: 'Denver local SEO', userName: 'Jamie Ortiz', createdAt: ago(3 * HOUR) },
  { id: 'act_3', action: 'created social calendar', resource: 'Winter comfort', userName: 'Taylor Brooks', createdAt: ago(9 * HOUR) },
  { id: 'act_4', action: 'sent proposal', resource: 'Brightline Realty Group', userName: 'Priya Shah', createdAt: ago(3 * DAY) },
  { id: 'act_5', action: 'updated project', resource: 'Lone Star Smile Dental', userName: 'Marcus Lee', createdAt: ago(2 * DAY) },
  { id: 'act_6', action: 'exported pdf', resource: 'Harbor & Vine Bistro', userName: 'Jamie Ortiz', createdAt: ago(4 * DAY) },
]

export const members = () => [
  ['Taylor', 'Brooks', 'taylor@northstarmarketing.co', 'owner'], ['Jamie', 'Ortiz', 'jamie@northstarmarketing.co', 'marketing_manager'],
  ['Priya', 'Shah', 'priya@northstarmarketing.co', 'admin'], ['Marcus', 'Lee', 'marcus@northstarmarketing.co', 'analyst'],
  ['Dana', 'Whitfield', 'dana@northstarmarketing.co', 'viewer'],
].map(([firstName, lastName, email, role], i) => ({ id: `mem_${i}`, role, invitedAt: ago((90 - i * 10) * DAY), joinedAt: ago((89 - i * 10) * DAY), user: { id: `usr_${i}`, email, firstName, lastName } }))

export const agents = () => [
  ['content', 'Content & Messaging', 'Reviews headlines, value propositions, and copy clarity.', ['Headline clarity', 'Value proposition', 'Readability']],
  ['conversion', 'Conversion Optimization', 'Finds friction in CTAs, forms, and trust signals.', ['CTA placement', 'Form friction', 'Social proof']],
  ['competitive', 'Competitive Intelligence', 'Compares positioning, offers, and pricing with competitors.', ['Positioning', 'Offer comparison', 'Gaps']],
  ['technical', 'Technical SEO & Tracking', 'Checks metadata, schema, speed, and indexability.', ['Metadata', 'Schema', 'Core Web Vitals']],
  ['strategy', 'Brand & Growth Strategy', 'Evaluates brand trust and growth opportunities.', ['Brand trust', 'Channel mix', 'Retention']],
].map(([name, label, description, responsibilities]) => ({ name, label, description, responsibilities, instructions: '', enabled: true, additionalInstructions: '', updatedAt: ago(5 * DAY) }))

// ---------- Content calendar (December, US holidays & winter HVAC) ----------
export function calendars() {
  const start = new Date(); start.setDate(1); start.setHours(10, 0, 0, 0)
  const ideas = [
    ['Tip', 'facebook', 'Furnace making a strange noise? 3 sounds you should never ignore.'],
    ['Offer', 'instagram', '$89 furnace tune-up — book before the first big Denver freeze.'],
    ['Trust', 'linkedin', 'Meet Carlos, 12-year technician and Aurora native.'],
    ['Education', 'facebook', 'How to change your furnace filter in 60 seconds.'],
    ['Social proof', 'instagram', '"They came out at 10 p.m. on a Sunday." — Rachel M., Lakewood'],
    ['Offer', 'linkedin', 'Property managers: priority service for multi-unit buildings.'],
    ['Seasonal', 'instagram', 'Holiday guests coming? Make sure the heat keeps up.'],
    ['Tip', 'facebook', 'The ideal thermostat setting for Colorado winters.'],
    ['Community', 'instagram', 'Proud sponsor of the Littleton Winter Toy Drive.'],
    ['Education', 'linkedin', 'Heat pumps vs. furnaces in a high-altitude climate.'],
  ]
  const items = []
  for (let d = 0; d < 30; d += 1) {
    const [pillar, platform, title] = ideas[d % ideas.length]
    const date = new Date(start.getTime() + d * DAY)
    items.push({ id: `itm_${d}`, calendarId: 'cal_hvac', day: d + 1, date: date.toISOString(), platform, contentPillar: pillar, format: platform === 'instagram' ? 'Reel' : platform === 'linkedin' ? 'Article post' : 'Image post', title,
      content: `${title}\n\nPeak Comfort has kept Denver homes warm since 2009. Same-day service, upfront pricing, and technicians who treat your home like their own. Call (303) 555-0148 or book online.`,
      hashtags: ['DenverHVAC', 'FurnaceRepair', 'ColoradoWinter', 'PeakComfort'], cta: 'Book your tune-up', status: d < 12 ? 'published' : d < 20 ? 'scheduled' : 'draft' })
  }
  return [{ id: 'cal_hvac', taskId: 'winter-social-calendar', topic: 'Winter comfort & furnace tune-ups', brand: 'Peak Comfort Heating & Air', platforms: ['facebook', 'instagram', 'linkedin'], startDate: items[0].date, endDate: items.at(-1).date, createdAt: ago(9 * HOUR), items,
    task: { id: 'winter-social-calendar', title: 'Winter comfort 30-day social calendar', status: 'completed', project: { id: 'peak-comfort-hvac', name: 'Peak Comfort HVAC — Denver Growth' } } }]
}

export const hvacEmails = [
  { day: 1, name: 'Welcome to the Comfort Club', sendAfter: 'Immediately', subject: 'Thanks for choosing Peak Comfort, {{first_name}}', preview: 'Here’s how to keep your system running all winter', body: 'Hi {{first_name}},\n\nThanks for trusting Peak Comfort with your home. Our technician left your system running smoothly, and we want to keep it that way.\n\nAs a thank-you, Comfort Club members get priority scheduling, 15% off repairs, and two tune-ups a year for $14.99/month.\n\nStay warm,\nThe Peak Comfort team\n(303) 555-0148', cta: 'Join the Comfort Club' },
  { day: 3, name: 'Avoid the emergency call', sendAfter: '2 days later', subject: 'The #1 reason Denver furnaces fail in January', preview: 'It takes 60 seconds to prevent', body: 'Hi {{first_name}},\n\nMost no-heat calls we get in January start with a clogged filter. Here’s a 60-second checklist to keep your family warm…', cta: 'Download the winter checklist' },
  { day: 7, name: 'Social proof', sendAfter: '4 days later', subject: '“They came out at 10 p.m. on a Sunday”', preview: 'What 612 Denver neighbors say about us', body: 'Hi {{first_name}},\n\nRachel in Lakewood woke up to a cold house on a Sunday night. Here’s what happened next…', cta: 'Read more reviews' },
  { day: 10, name: 'Offer', sendAfter: '3 days later', subject: 'Your $89 tune-up is waiting', preview: 'Only 40 winter slots left', body: 'Hi {{first_name}},\n\nWe’ve held a winter tune-up slot for you at $89 (normally $149). Book before Dec 31.', cta: 'Book my tune-up' },
  { day: 14, name: 'Last call', sendAfter: '4 days later', subject: 'Last chance: Comfort Club pricing ends Friday', preview: 'Lock in $14.99/month', body: 'Hi {{first_name}},\n\nA quick reminder that Comfort Club founding-member pricing ends this Friday…', cta: 'Lock in my price' },
]

// ---------- Markdown reports ----------
function hvacAuditMarkdown() {
  const s = projectSeeds[0].scores
  return `# Peak Comfort Heating & Air — Marketing Audit

**Website:** peakcomfortdenver.com · **Market:** Denver metro, CO · **Overall score: ${weighted(s)}/100**

## Executive summary

Peak Comfort has an excellent reputation (4.8★ from 612 Google reviews) but the website is not turning that trust into booked calls. Mobile visitors cannot tap to call, the headline does not say what the company does or where, and three competitors outrank Peak Comfort for "furnace repair Denver."

**Biggest opportunity:** fixing the mobile call-to-action and adding city pages could recover an estimated 25–40 extra service calls per month (AI estimate based on the crawl and typical local-service conversion rates).

## Scorecard

| Category | Weight | Score |
|---|---:|---:|
| Content & messaging | 25% | ${s.content} |
| Conversion optimization | 20% | ${s.conversion} |
| SEO & discoverability | 20% | ${s.seo} |
| Competitive positioning | 15% | ${s.competitive} |
| Brand & trust | 10% | ${s.brand} |
| Growth & strategy | 10% | ${s.growth} |

## Top 5 fixes this month

1. **Sticky "Call now" button on mobile** — emergency searchers want to call, not scroll.
2. **New headline:** "Denver Furnace & AC Repair — Same-Day Service, 24/7."
3. **City pages** for Aurora, Lakewood, Littleton, and Arvada.
4. **Shorter booking form** — from 11 fields to 3 (name, phone, ZIP).
5. **$89 winter tune-up offer** to match competitors.

## 90-day roadmap

| Weeks | Focus | Owner |
|---|---|---|
| 1–2 | Mobile CTA, headline, form | Web team |
| 3–6 | City landing pages + schema | SEO |
| 7–10 | Review campaign + Comfort Club emails | Marketing |
| 11–13 | Re-audit and compare scores | Northstar |
`
}

function hvacSeoMarkdown() {
  return `# Denver Local SEO Opportunity Report

**Client:** Peak Comfort Heating & Air · **ZIP focus:** 80216, 80012, 80226, 80120

## Keyword opportunities (estimated monthly searches, Denver metro)

| Keyword | Est. volume | Current rank | Difficulty | Priority |
|---|---:|---:|---|---|
| furnace repair denver | 2,400 | 14 | Medium | 🔥 High |
| ac repair denver | 3,100 | 18 | Medium | 🔥 High |
| hvac company near me | 6,600 | Not ranking | High | High |
| furnace replacement cost denver | 880 | 22 | Low | 🔥 High |
| emergency hvac aurora co | 390 | Not ranking | Low | Quick win |
| heat pump installation lakewood | 260 | Not ranking | Low | Quick win |

*Volumes are planning estimates. Connect Google Search Console for live clicks and impressions.*

## On-page issues found (crawl-verified)

- 9 service pages share the title tag "Peak Comfort | Services"
- No LocalBusiness schema; Google can't confirm address and hours
- 14 images missing alt text
- Mobile load time 4.6s (target under 2.5s)

## Quick wins

1. Unique title tags: "Furnace Repair in Denver, CO | Peak Comfort Heating & Air"
2. Add NAP (name, address, phone) to the footer on every page
3. Link the Google Business Profile and embed a service-area map
`
}

function hvacCompetitorMarkdown() {
  return `# Denver HVAC Competitor Intelligence

| | Peak Comfort | Mile High Air Pros | Front Range Climate | Rocky Ridge Heating |
|---|---|---|---|---|
| Google rating | **4.8★ (612)** | 4.7★ (1,104) | 4.5★ (388) | 4.6★ (271) |
| Headline says city + service | ❌ | ✅ | ✅ | ❌ |
| Tap-to-call on mobile | ❌ | ✅ | ✅ | ✅ |
| Online booking | 11-field form | 3-step scheduler | Phone only | 4-field form |
| Winter offer | None visible | $79 tune-up | Free inspection | 10% off |
| Financing | ✅ 0% APR 18 mo | ✅ | ❌ | ✅ |
| City landing pages | 0 | 12 | 6 | 3 |

## Where Peak Comfort can win

- **Best reviews per technician** — lead with "Denver's highest-rated family HVAC team."
- **Faster booking** than every competitor once the form is shortened.
- **No competitor promotes a maintenance membership** — the Comfort Club is open territory.
`
}

function genericAuditMarkdown(p) {
  return `# ${p.companyName} — Marketing Audit\n\n**Website:** ${p.websiteUrl.replace('https://www.', '')} · **Market:** ${p.city} · **Overall score: ${weighted(p.scores)}/100**\n\n## Executive summary\n\nStrong brand trust and reviews. The biggest gains are in mobile conversion and location-specific search pages.\n`
}

function realtyProposalMarkdown() {
  return `# Seller Lead Program — Proposal for Brightline Realty Group

**Prepared by:** Northstar Marketing Co. · **Market:** Scottsdale, Phoenix & Tempe, AZ

## Goal
Generate 25 qualified seller consultations per month within 90 days.

## Scope
- Home-valuation landing page and lead magnet
- Neighborhood SEO pages for 12 Scottsdale ZIP codes (85250–85262)
- Google & Meta ad drafts targeting homeowners 45–70
- 6-email seller nurture sequence

## Investment

| Package | Monthly | Setup |
|---|---:|---:|
| Starter | $1,950 | $750 |
| **Growth (recommended)** | **$3,450** | **$1,250** |
| Market leader | $5,900 | $2,000 |
`
}
