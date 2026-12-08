// ─── Labor Market page data ───────────────────────────────────────────────────
// Every hand-curated number on /labor-market lives here. The page itself is
// presentation only — it reads `period` off each source block rather than
// repeating month strings in badges and chart titles, so a refresh is a single
// edit in this file.
//
// REFRESH CHECKLIST (monthly, after the BLS Employment Situation drops):
//   1. LAST_UPDATED
//   2. bls / adp / revelio / aspen — bump `period` + the metrics beneath it
//   3. bls.historical — roll the window forward, correct any revised months
//   4. revisions — fill in the two months this release revised, append the new
//      month as 'pending', recompute `summary`. Benchmark rows change once a
//      year (preliminary each September, final each February).
//   5. latestRelease + upcomingReleases
//   6. implications — rewrite the narrative to the new story
//
// The Wrap Underemployment Index is NOT here: it renders live from
// /api/bls/wui. Never hardcode a WUI reading in prose below — it will
// contradict the live number rendered further up the same page.
//
// NOTE ON JOLTS LAG: JOLTS trails the Employment Situation by one reference
// month, so during any given cycle the openings/quits/layoffs figures describe
// the month *before* the headline payroll month. Label them explicitly
// ("July JOLTS") rather than letting them read as current.

export type MetricCard = {
  label: string
  value: string
  change?: string
  trend?: 'up' | 'down' | 'flat'
  note: string
}

export type HistoricalRow = {
  month: string
  unemployment: string
  openings: string
  wages: string
  quits: string
  current?: boolean
}

export type SectorTrend = {
  sector: string
  trend: string
  direction: 'up' | 'down' | 'flat'
}

export type BarDatum = {
  sector: string
  value: number
  label: string
}

export type Implication = {
  tldr: string
  headline: string
  body: string
}

/**
 * One reference month's journey from first print to final estimate. Every
 * payroll month is published three times: the initial estimate, then two
 * revisions in the following two releases. `net` is third-minus-first.
 */
export type RevisionRow = {
  month: string
  first: string
  second: string
  /** '—' while the third estimate is still pending. */
  third: string
  net: string
  direction: 'up' | 'down' | 'pending'
}

export type BenchmarkRow = {
  benchmark: string
  preliminary: string
  final: string
  note: string
}

/**
 * Dated callouts drawn as dotted vertical lines on the WUI trend chart.
 * `month` is YYYY-MM; the line snaps to the first index month on or after it.
 * `detail` is added to the hover tooltip for that month.
 */
export type ChartMilestone = {
  month: string
  label: string
  detail: string
}

export const wuiMilestones: ChartMilestone[] = [
  { month: '2022-11', label: 'ChatGPT released', detail: 'ChatGPT released Nov 30, 2022' },
]

/** Stamped in the page header and the source footer. */
export const LAST_UPDATED = 'December 4, 2026'

// ─── Bureau of Labor Statistics ───────────────────────────────────────────────
// Employment Situation for November 2026, released Fri Dec 4. Openings, quits
// and layoffs on the cards are still OCTOBER JOLTS (released Tue Dec 1) —
// November JOLTS lands Tue Jan 5. The historical table keeps its usual
// one-month lag (November row = October JOLTS) so the column means the same
// thing in every row.
export const bls = {
  period: 'November 2026',
  metrics: [
    { label: 'Unemployment Rate', value: '4.0%',   change: '−0.1pp', trend: 'down', note: 'Participation slipped to 61.8% · U-6 down to 7.5% from 7.9%' },
    { label: 'Job Openings',      value: '7.7M',   change: '+214K',  trend: 'up',   note: 'October JOLTS · November JOLTS due Jan 5' },
    { label: 'Avg. Hourly Wage',  value: '$38.10', change: '+8¢',    trend: 'up',   note: '+3.0% YoY · October revised to $38.02' },
    { label: 'Layoffs Rate',      value: '1.0%',   change: '−90K',   trend: 'down', note: 'October JOLTS · 1.57M · Sept revised to 1.66M' },
    { label: 'Quits Rate',        value: '2.1%',   change: '−0.1pp', trend: 'down', note: 'October JOLTS · 3.3M · most of September’s jump to 2.2% held' },
    { label: 'Jobs Added (BLS)',  value: '−6K',    change: 'miss',   trend: 'flat', note: 'vs ~+86K consensus · Sept revised to +3K, Oct to +144K (−78K combined)' },
  ] satisfies MetricCard[],
  historical: [
    { month: 'Jul 2026', unemployment: '4.1%', openings: '7.2M', wages: '$37.65', quits: '2.0%' },
    { month: 'Aug 2026', unemployment: '4.1%', openings: '7.3M', wages: '$37.75', quits: '1.9%' },
    { month: 'Sep 2026', unemployment: '4.2%', openings: '7.2M', wages: '$37.86', quits: '1.9%' },
    { month: 'Oct 2026', unemployment: '4.1%', openings: '7.5M', wages: '$38.02', quits: '2.2%' },
    { month: 'Nov 2026', unemployment: '4.0%', openings: '7.7M', wages: '$38.10', quits: '2.1%', current: true },
  ] satisfies HistoricalRow[],
  historicalNote:
    'Unemployment and wages are the Employment Situation reference month. Job openings and quits come from JOLTS, which trails by one month — the November row carries October JOLTS (7.74M openings, 2.1% quits), and the October row carries September JOLTS as revised on Dec 1 (7.53M, 2.2%). October wages were revised from $38.00 to $38.02 with the November release. November JOLTS releases Jan 5.',
}

// ─── Payroll Revisions Tracker ────────────────────────────────────────────────
// Every payroll month is published three times — the first print, then two
// revisions — and the first print is the one that moves markets and headlines.
// This block tracks the gap. Figures are read straight off the archived
// Employment Situation releases at bls.gov/bls/news-release/empsit.htm; each
// release states its own headline print plus the revisions to the prior two
// months, so the chain reconstructs exactly.
//
// REFRESH: each cycle, fill in the two months the new release revised, add the
// new month at the bottom with direction 'pending', and recompute `summary`.
// Do NOT fold benchmark revisions into these rows — the benchmark is a separate
// level correction on a different schedule, tracked in `benchmarks` below.
export const revisions = {
  period: 'Jan – Nov 2026',
  rows: [
    { month: 'Jan 2026', first: '+130K', second: '+126K', third: '+160K', net: '+30K',  direction: 'up' },
    { month: 'Feb 2026', first: '−92K',  second: '−133K', third: '−156K', net: '−64K',  direction: 'down' },
    { month: 'Mar 2026', first: '+178K', second: '+185K', third: '+214K', net: '+36K',  direction: 'up' },
    { month: 'Apr 2026', first: '+115K', second: '+179K', third: '+148K', net: '+33K',  direction: 'up' },
    { month: 'May 2026', first: '+172K', second: '+129K', third: '+63K',  net: '−109K', direction: 'down' },
    { month: 'Jun 2026', first: '+57K',  second: '+20K',  third: '+31K',  net: '−26K',  direction: 'down' },
    { month: 'Jul 2026', first: '−23K',  second: '+21K',  third: '−10K',  net: '+13K',  direction: 'up' },
    { month: 'Aug 2026', first: '+162K', second: '+133K', third: '+186K', net: '+24K',  direction: 'up' },
    { month: 'Sep 2026', first: '+29K',  second: '+60K',  third: '+3K',   net: '−26K',  direction: 'down' },
    { month: 'Oct 2026', first: '+165K', second: '+144K', third: '—',     net: '−21K',  direction: 'down' },
    { month: 'Nov 2026', first: '−6K',   second: '—',     third: '—',     net: '—',     direction: 'pending' },
  ] satisfies RevisionRow[],
  summary: {
    up: 5,
    down: 4,
    headline: 'Five up, four down — net −89K across nine settled months',
    detail:
      'Across the nine months that have all three estimates in, first prints averaged +81K while the settled figures average +71K — a drag of about 10K a month, up from 8K last cycle. September did the damage: first printed at +29K, revised up to +60K, then cut to +3K on its third estimate, so it finished 26K below where it started. October’s strong +165K has already lost 21K on its second estimate. That is the third cycle running in which the second estimate pointed the wrong way — July looked like an upward revision and landed negative, August looked like a downward one and landed positive, and September looked like an upward one and landed negative. The central tendency is still mildly negative, and the lesson is still about noise more than bias: the second estimate tells you little about the third.',
  },
  // The annual benchmark recounts payrolls against actual unemployment-insurance
  // tax records. This — not the monthly revisions — is where the large downward
  // corrections of 2024 and 2025 actually lived.
  benchmarks: [
    { benchmark: 'March 2024', preliminary: '−818K', final: '−598K', note: 'Final came in less negative than the preliminary' },
    { benchmark: 'March 2025', preliminary: '−911K', final: '−898K', note: 'Largest since 2002 · cut 2025 growth from +584K to +181K' },
    { benchmark: 'March 2026', preliminary: '−79K',  final: 'Feb 2027', note: 'Smallest since 2021 · −0.1% vs a 10-yr absolute average of 0.2%' },
  ] satisfies BenchmarkRow[],
  takeaway:
    'Two mechanisms drive the drag, and both are conditional on the cycle rather than constant. First, collection: the initial print rests on about 55% of the survey sample, the second on 91%, the third on 93%, and late reporters skew smaller and more distressed. Second, the birth-death model, which imputes jobs at new firms net of closures and keeps adding them when business formation stalls. Both bite hardest at a turning point. That is why the big corrections of 2024 and 2025 came through the annual benchmark — −598K and −898K — while the March 2026 benchmark produced just −79K. The Cleveland Fed tested for a structural break in 2026 and found none: recent revisions ran above the historical mean but stayed inside the normal range. So this is not a thumb on the scale, and the revisions are published on a known schedule. It is a measurement lag that runs against you when hiring is decelerating. The practical response is to treat any single first print as an estimate with a wide error bar, and to wait for the third before moving headcount.',
  sourceUrl: 'https://www.bls.gov/bls/news-release/empsit.htm',
  note: 'Monthly figures from the archived Employment Situation releases. Net revision is third estimate minus first print; the summary averages cover only the months with all three estimates published. The March 2026 benchmark is preliminary and will be folded into the official series with the January 2027 report in February 2027, so early-2026 months will move once more.',
}

// ─── ADP ──────────────────────────────────────────────────────────────────────
// National Employment Report for November 2026, released Wed Dec 2 — two days
// ahead of the BLS November report, so for now this block runs a month ahead of
// the BLS block. Since the August overhaul ADP publishes base pay alongside
// gross pay. The cards below track GROSS pay, the series the page has always
// shown — base pay runs roughly 1.4–2.9pp lower (stayers 3.0%, changers 4.8%,
// all 3.3% in November).
export const adp = {
  period: 'November 2026',
  reportUrl: 'https://adpemploymentreport.com',
  metrics: [
    { label: 'Private Jobs Added',     value: '76K',  note: 'November 2026 · October revised down to 67K from 86K' },
    { label: 'Job-Stayer Pay Growth',  value: '4.4%', note: 'YoY gross · flat for an eighth straight month (base pay 3.0%)' },
    { label: 'Job-Changer Pay Growth', value: '7.7%', note: 'YoY gross · up from 7.6% in October (base pay 4.8%)' },
    { label: 'Annual Pay (All)',       value: '4.8%', note: 'YoY gross pay growth, November 2026 (base pay 3.3%)' },
  ] satisfies MetricCard[],
  // Single source of truth for the pay-growth chart — keep in lockstep with the
  // two pay-growth cards above.
  payGrowth: {
    stayer: 4.4,
    changer: 7.7,
    caption: 'Switching premium widens again to 3.3pp, up from 3.2pp in October.',
  },
  // Goods-producing +3K: construction +12K offset by mining −4K and
  // manufacturing −5K. Services +73K, almost all from education/health (+40K),
  // leisure/hospitality (+18K) and financial activities (+13K). Prof/Business
  // fell again (−5K) after −27K in October.
  sectors: [
    { sector: 'Education & Health',           value: 40,  label: '+40K' },
    { sector: 'Leisure & Hospitality',        value: 18,  label: '+18K' },
    { sector: 'Financial Activities',         value: 13,  label: '+13K' },
    { sector: 'Construction',                 value: 12,  label: '+12K' },
    { sector: 'Information',                  value: 3,   label: '+3K' },
    { sector: 'Trade, Transport & Utilities', value: 2,   label: '+2K' },
    { sector: 'Other Services',               value: 2,   label: '+2K' },
    { sector: 'Natural Resources & Mining',   value: -4,  label: '−4K' },
    { sector: 'Manufacturing',                value: -5,  label: '−5K' },
    { sector: 'Professional & Business Svcs', value: -5,  label: '−5K' },
  ] satisfies BarDatum[],
}

// ─── Revelio Labs ─────────────────────────────────────────────────────────────
// RPLS for November 2026, released Thu Dec 3 (the day before Jobs Friday).
// Revelio revises its prior-month baselines every cycle — postings, the
// hiring/attrition rates and the WARN count all moved for October — so quote
// the deltas from the current release, not differences against last cycle's
// numbers. This release names the sector leaders/laggards but only publishes a
// figure for the top one (Public Administration).
export const revelio = {
  period: 'November 2026',
  reportUrl: 'https://www.reveliolabs.com/public-labor-statistics/',
  metrics: [
    { label: 'RPLS Jobs Gained (November)', value: '+37.6K', note: 'Fourth straight monthly gain · up from +26K in October' },
    { label: 'Active Job Postings',         value: '~19.5M', note: '+0.1% MoM · +6.6% YoY · up from ~17.6M in January' },
    { label: 'Hiring / Attrition Rate',     value: '20.2% / 19.9%', note: 'Both down (−0.1pp / −0.3pp) · "low hire, low fire" holding' },
    { label: 'WARN Layoff Notices',         value: '~15K',   note: 'Lowest monthly total since mid-2022 · manufacturing ~4.2K' },
  ] satisfies MetricCard[],
  sectors: [
    { sector: 'Public Administration',           trend: 'Growing (+26.7K, largest gain)', direction: 'up' },
    { sector: 'Health Care & Social Assistance', trend: 'Growing (+162K over the year)',  direction: 'up' },
    { sector: 'Construction',                    trend: 'Growing',                        direction: 'up' },
    { sector: 'Leisure & Hospitality',           trend: 'Declining (largest loss)',       direction: 'down' },
    { sector: 'Information',                     trend: 'Declining',                      direction: 'down' },
    { sector: 'Educational Services',            trend: 'Declining',                      direction: 'down' },
  ] satisfies SectorTrend[],
}

// ─── Aspen Tech Labs — JobMarketPulse ─────────────────────────────────────────
// Demand-side lens: job-posting counts scraped daily from 300k+ employer career
// sites (225k+ U.S.). Quarterly, so it refreshes on its own cadence — `note`
// flags when the next report is due so a lagging quarter doesn't read as stale.
// Q3 2026 read Dec 1 straight off the report page (aspentechlabs.com 403s to
// WebFetch but renders in a browser). Headline postings figure is September;
// YoY is September vs September (the Q3 average was +3.6%).
export const aspen = {
  period: 'Q3 2026',
  note: 'Latest available — Q4 report expected early 2027',
  reportUrl: 'https://aspentechlabs.com/jobmarketpulse-reports/2026/jobmarketpulse-report-q3-2026',
  metrics: [
    { label: 'U.S. Job Postings',       value: '6.74M',   note: '+5.7% YoY · every month of Q3 above 6.7M, a one-year high' },
    { label: 'Median Full-Time Salary', value: '$61,495', note: '+5.6% YoY · +$3,255 · flat since June' },
    { label: 'Salary Transparency',     value: '54.8%',   note: '+4.6pp YoY · a new high every month of Q3' },
    { label: 'White-Collar Demand',     value: '+11.5%',  note: 'YoY · nearly double Q2’s 6.3% · Engineering, IT, Business Svcs' },
    { label: 'Blue-Collar Demand',      value: '+4.7%',   note: 'YoY · Warehouse, Transportation, Production' },
    { label: 'Healthcare Demand',       value: '+0.8%',   note: 'YoY · cooled as direct nursing postings fell' },
  ] satisfies MetricCard[],
  // Category growth — YoY % change. `value` drives the bar, `label` is displayed.
  categoryGrowth: [
    { sector: 'Engineering',            value: 28.4, label: '+28.4%' },
    { sector: 'Information Technology', value: 20.4, label: '+20.4%' },
    { sector: 'Business Services',      value: 16.3, label: '+16.3%' },
    { sector: 'Production',             value: 16.3, label: '+16.3%' },
    { sector: 'Transportation',         value: 14.4, label: '+14.4%' },
    { sector: 'Warehouse',              value: 13.6, label: '+13.6%' },
    { sector: 'Education',              value: 0.7,  label: '+0.7%' },
    { sector: 'Restaurants',            value: -1.0, label: '−1.0%' },
  ] satisfies BarDatum[],
  topCategories: [
    { category: 'Restaurants',            postings: '819,323', yoy: '−1.0%',  direction: 'down' },
    { category: 'Retail',                 postings: '773,392', yoy: '+1.8%',  direction: 'up' },
    { category: 'Healthcare',             postings: '581,475', yoy: '+2.0%',  direction: 'up' },
    { category: 'Nursing',                postings: '522,075', yoy: '−1.7%',  direction: 'down' },
    { category: 'Business Services',      postings: '301,323', yoy: '+16.3%', direction: 'up' },
    { category: 'Education',              postings: '290,045', yoy: '+0.7%',  direction: 'up' },
    { category: 'Sales',                  postings: '261,662', yoy: '−2.0%',  direction: 'down' },
    { category: 'Maintenance',            postings: '233,753', yoy: '+6.9%',  direction: 'up' },
    { category: 'Transportation',         postings: '232,864', yoy: '+14.4%', direction: 'up' },
    { category: 'Information Technology', postings: '207,274', yoy: '+20.4%', direction: 'up' },
  ] as { category: string; postings: string; yoy: string; direction: 'up' | 'down' | 'flat' }[],
}

// ─── Latest Release ───────────────────────────────────────────────────────────
// Hero callout for the most recent data drop — surfaces fresh numbers above
// the fold. Refresh every release cycle.
export const latestRelease = {
  source: 'BLS Employment Situation',
  period: 'November 2026',
  releasedOn: 'Fri Dec 4, 2026',
  headline: 'Payrolls slip by 6K against a consensus near +86K, September and October are revised down 78K, and unemployment edges down to 4.0% — a weak payroll count from a household survey that looked steadier',
  stats: [
    { label: 'Nonfarm Payrolls', value: '−6K',    detail: 'private +6K · government −12K' },
    { label: 'Prior Revisions',  value: '−78K',   detail: 'September to +3K · October to +144K' },
    { label: 'Unemployment',     value: '4.0%',   detail: '−0.1pp · participation down to 61.8%' },
    { label: 'Avg. Hourly Wage', value: '$38.10', detail: '+8¢ MoM · +3.0% YoY' },
  ],
  takeaway: 'November undid most of October’s good news. Payrolls fell by 6K against a consensus near +86K, and the revisions turned negative again: September went from +60K to +3K and October from +165K to +144K, 78K between them. The three-month average drops to about +47K, back to where it sat for most of the year. Private employers added just 6K and government shed 12K. Health care (+17K), manufacturing (+13K) and professional and business services (+17K, mostly temp help) gained; leisure and hospitality (−31K), transportation and warehousing (−13K, couriers −22K), retail (−6K) and financial activities (−5K) lost ground. The household survey was steadier. Unemployment edged down to 4.0%, the number of unemployed fell by 200K, U-6 fell to 7.5% from 7.9%, and part-time-for-economic-reasons dropped 384K. But participation slipped to 61.8%, so part of the lower rate is people leaving the labor force. Wage growth eased to 3.0% YoY. This time the private data ran hotter than BLS: ADP had +76K private and Revelio +37.6K, against BLS private +6K.',
}

// ─── Upcoming Releases ────────────────────────────────────────────────────────
// Surfaces the next-on-the-calendar BLS/ADP/JOLTS releases so readers know
// when fresher data lands. Curated manually — refresh dates each cycle.
export const upcomingReleases = [
  { date: 'Tue Jan 5', source: 'BLS JOLTS',      what: 'November 2026 job openings, hires, quits' },
  { date: 'Wed Jan 6', source: 'ADP NER',        what: 'December 2026 private payrolls + pay growth' },
  { date: 'Fri Jan 8', source: 'BLS Employment', what: 'December 2026 nonfarm payrolls + unemployment' },
]

// ─── HR Implications ──────────────────────────────────────────────────────────
export const implications: Implication[] = [
  {
    tldr: 'October’s strong month did not repeat: payrolls fell 6K in November and the revisions went negative again',
    headline: 'This is the reversal the wait-for-the-third rule exists for',
    body: 'Last month we said not to treat October’s +165K as the all-clear on one print. November shows why. Payrolls fell by 6K, October was cut to +144K, and September — first printed at +29K and revised up to +60K — finished at +3K. The three-month average is back to about +47K, the same subdued pace the series has run at for most of 2026. Nothing here says the market is breaking: the household survey improved, layoffs are low, and openings rose in October. But it does say October was a high reading in a slow year, not a turn. If you re-opened only the hard-to-fill and revenue-adjacent reqs, hold that line. If you re-opened broadly, this is the point to check those reqs against your own pipeline before adding more. December’s report on Jan 8 will also carry annual revisions to the household survey data.',
  },
  {
    tldr: 'The payroll counts flipped: BLS is now the low reading, and the professional-services gap has mostly closed',
    headline: 'For November, ADP and Revelio ran hotter than BLS',
    body: 'In October, BLS was the high reading at +165K against ADP’s 86K (since revised to 67K) and Revelio’s +26K. In November it flipped. BLS has private payrolls at just +6K, while ADP has +76K and Revelio +37.6K. The sector disagreement that mattered most last month has also narrowed. BLS had professional and business services at +70K in October against ADP’s −27K. In November BLS has the sector at +17K, most of it temporary help (+11K), and ADP has it at −5K. That is a much smaller gap, and both now point to flat-to-soft white-collar demand rather than a recovery. Temp help leading the gain is worth noting: employers adding flexible headcount rather than permanent roles is typical of a market that is not yet confident. Keep weighting your own pipeline data — application volume, offer acceptance, time to fill — above any of the three national reads.',
  },
  {
    tldr: 'Unemployment fell to 4.0% and underemployment improved, but participation slipped',
    headline: 'The household survey was the steadier half of the report',
    body: 'The unemployment rate edged down to 4.0% from 4.1%, and the number of unemployed fell by 200K to 6.9M. Unlike October, the broader measure moved the right way too. U-6, which counts part-timers who want full-time work and people only loosely attached to the labor force, fell from 7.9% to 7.5%. The number working part-time for economic reasons dropped 384K to 4.5M. The caution is participation, which slipped to 61.8% from 61.9%, so part of the lower unemployment rate is people leaving the labor force rather than finding work. The employment-population ratio held at 59.3%. For hourly and frontline hiring, fewer candidates are stuck in involuntary part-time work than a month ago, so the pool of people looking for more hours is a little thinner. Schedule stability still matters, but expect it to buy you less than it did in October.',
  },
  {
    tldr: 'Job-changer pay hit 7.7% while BLS wage growth eased to 3.0%',
    headline: 'The switching premium keeps widening even as headline wage growth cools',
    body: 'Average hourly earnings rose 8 cents to $38.10 in November, and annual growth eased to 3.0% from 3.1%. ADP tells a different story for people who move. Job-stayer gross pay has been flat at 4.4% for eight straight months, while job-changer pay rose again to 7.7%, from 7.6% in October and 7.3% in September. The switching premium is now 3.3pp, up from 2.9pp two months ago. On ADP’s base-pay series the gap is 4.8% vs 3.0%. Quits support this: September JOLTS had the quits rate jump to 2.2% (revised), its biggest monthly move since 2023, and it held at 2.1% in October. Workers have noticed that leaving pays and are starting to act on it again. If you set merit budgets on the 3% headline this year, expect regretted attrition to show up in Q1 among people whose market rate tracks the 7.7% figure. Off-cycle adjustments for those roles are cheaper than replacing them.',
  },
  {
    tldr: 'Openings rose to 7.74M and layoffs fell, even though November payrolls did not follow',
    headline: 'Demand is coming back on postings, and Aspen and JOLTS now agree on it',
    body: 'October JOLTS, released Dec 1, had openings up 214K to 7.74M, ahead of a 7.45M consensus, after September jumped 333K. Layoffs fell to 1.57M, and Revelio’s count of WARN notices fell to about 15K in November, the lowest monthly total since mid-2022. Aspen’s Q3 JobMarketPulse, now published, points the same way. U.S. postings were 6.74M in September, up 5.7% YoY, and every month of Q3 held above any month of the prior year. White-collar demand rose 11.5%, nearly double Q2’s pace, led by Engineering (+28.4%) and IT (+20.4%), with defense contractors, Big Tech, and bank technology teams driving it. Revelio’s active postings were roughly flat in November (+0.1%) at about 19.5M, up 6.6% YoY. Hiring has lagged openings all year, with October hires slipping to 5.37M, so not every posting will turn into a hire — November’s flat payroll count is the clearest example yet. Still, demand on the posting side has turned. If you recruit engineers or technologists, competition for candidates is getting tougher. Plan Q1 sourcing budgets for a tighter market than the one you had over the summer.',
  },
  {
    tldr: 'Salary transparency hit 54.8% and agency nursing postings are up 64%',
    headline: 'Two structural shifts in the Aspen data matter more than the quarterly numbers',
    body: 'Aspen has 54.8% of U.S. postings disclosing a pay range in September, a new high in every month of Q3 and up 4.6pp in a year. Massachusetts rose 24.6pp after its disclosure law took effect. In Washington, New York, California, and Colorado, more than four in five postings now list pay. So candidates increasingly see your range before they apply. If your ranges are stale, you lose applicants before a recruiter ever talks to them. The second shift is staffing. Agency postings rose 15.3% YoY to 1.57M, and agency nursing postings jumped 64.4% even as nurse postings direct from employers fell. Healthcare employers are turning to agencies to fill clinical roles they cannot fill directly, at agency margins. If you are in healthcare, that is a cost line to model now. If you sell to healthcare, it is a sign that direct-sourcing and internal-mobility tools have a budget case right now.',
  },
]
