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

/** Stamped in the page header and the source footer. */
export const LAST_UPDATED = 'December 1, 2026'

// ─── Bureau of Labor Statistics ───────────────────────────────────────────────
// Employment Situation for October 2026, released Fri Nov 6. This cycle the
// cards carry OCTOBER JOLTS (released Tue Dec 1), which happened to land before
// the November jobs report — so JOLTS and payrolls share a reference month on
// the cards. The historical table keeps its usual one-month lag (October row =
// revised September JOLTS) so the column means the same thing in every row.
export const bls = {
  period: 'October 2026',
  metrics: [
    { label: 'Unemployment Rate', value: '4.1%',   change: '−0.1pp', trend: 'down', note: 'Fell even as participation rose to 61.9% · U-6 up to 7.9%' },
    { label: 'Job Openings',      value: '7.7M',   change: '+214K',  trend: 'up',   note: 'October JOLTS · beat 7.45M consensus · Sept 7.53M' },
    { label: 'Avg. Hourly Wage',  value: '$38.00', change: '+14¢',   trend: 'up',   note: '+3.1% YoY · up from 3.0% in September' },
    { label: 'Layoffs Rate',      value: '1.0%',   change: '−90K',   trend: 'down', note: 'October JOLTS · 1.57M · Sept revised to 1.66M' },
    { label: 'Quits Rate',        value: '2.1%',   change: '−0.1pp', trend: 'down', note: 'October JOLTS · 3.3M · most of September’s jump to 2.2% held' },
    { label: 'Jobs Added (BLS)',  value: '+165K',  change: 'strong', trend: 'up',   note: 'August revised to +186K, September to +60K (+84K combined)' },
  ] satisfies MetricCard[],
  historical: [
    { month: 'Jun 2026', unemployment: '4.2%', openings: '7.4M', wages: '$37.60', quits: '2.0%' },
    { month: 'Jul 2026', unemployment: '4.1%', openings: '7.2M', wages: '$37.65', quits: '2.0%' },
    { month: 'Aug 2026', unemployment: '4.1%', openings: '7.3M', wages: '$37.75', quits: '1.9%' },
    { month: 'Sep 2026', unemployment: '4.2%', openings: '7.2M', wages: '$37.86', quits: '1.9%' },
    { month: 'Oct 2026', unemployment: '4.1%', openings: '7.5M', wages: '$38.00', quits: '2.2%', current: true },
  ] satisfies HistoricalRow[],
  historicalNote:
    'Unemployment and wages are the Employment Situation reference month. Job openings and quits come from JOLTS, which trails by one month — the October row carries September JOLTS as revised on Dec 1 (openings 7.53M, quits 2.2%), and the September row carries August JOLTS revised to 7.19M. September wages were revised to $37.86. October JOLTS (7.74M openings, 2.1% quits) is on the cards above and moves into the November row next cycle.',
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
  period: 'Jan – Oct 2026',
  rows: [
    { month: 'Jan 2026', first: '+130K', second: '+126K', third: '+160K', net: '+30K',  direction: 'up' },
    { month: 'Feb 2026', first: '−92K',  second: '−133K', third: '−156K', net: '−64K',  direction: 'down' },
    { month: 'Mar 2026', first: '+178K', second: '+185K', third: '+214K', net: '+36K',  direction: 'up' },
    { month: 'Apr 2026', first: '+115K', second: '+179K', third: '+148K', net: '+33K',  direction: 'up' },
    { month: 'May 2026', first: '+172K', second: '+129K', third: '+63K',  net: '−109K', direction: 'down' },
    { month: 'Jun 2026', first: '+57K',  second: '+20K',  third: '+31K',  net: '−26K',  direction: 'down' },
    { month: 'Jul 2026', first: '−23K',  second: '+21K',  third: '−10K',  net: '+13K',  direction: 'up' },
    { month: 'Aug 2026', first: '+162K', second: '+133K', third: '+186K', net: '+24K',  direction: 'up' },
    { month: 'Sep 2026', first: '+29K',  second: '+60K',  third: '—',     net: '+31K',  direction: 'up' },
    { month: 'Oct 2026', first: '+165K', second: '—',     third: '—',     net: '—',     direction: 'pending' },
  ] satisfies RevisionRow[],
  summary: {
    up: 5,
    down: 3,
    headline: 'Five up, three down — net −63K across eight settled months',
    detail:
      'Across the eight months that have all three estimates in, first prints averaged +87K while the settled figures average +80K — a drag of about 8K a month, narrower than the 12K we measured last cycle. August did the work: cut from +162K to +133K on its second estimate, it then landed at +186K, 24K above where it started. September is following the same path so far, revised from +29K to +60K. That is the second cycle running in which the story reversed between releases — July looked like a clean upward revision and landed negative, August looked like a downward one and landed positive. The central tendency is still slightly negative, but this month’s lesson is about noise, not bias: the second estimate tells you little about the third.',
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
// National Employment Report for October 2026, released Wed Nov 4. Since the
// August overhaul ADP publishes base pay alongside gross pay. The cards below
// track GROSS pay, the series the page has always shown — base pay runs roughly
// 1.4–2.8pp lower (stayers 3.0%, changers 4.8%, all 3.2% in October).
export const adp = {
  period: 'October 2026',
  reportUrl: 'https://adpemploymentreport.com',
  metrics: [
    { label: 'Private Jobs Added',     value: '86K',  note: 'October 2026 · beat 69K consensus · September revised to 86K' },
    { label: 'Job-Stayer Pay Growth',  value: '4.4%', note: 'YoY gross · flat for a seventh straight month (base pay 3.0%)' },
    { label: 'Job-Changer Pay Growth', value: '7.6%', note: 'YoY gross · fastest since March 2024 (base pay 4.8%)' },
    { label: 'Annual Pay (All)',       value: '4.7%', note: 'YoY gross pay growth, October 2026 (base pay 3.2%)' },
  ] satisfies MetricCard[],
  // Single source of truth for the pay-growth chart — keep in lockstep with the
  // two pay-growth cards above.
  payGrowth: {
    stayer: 4.4,
    changer: 7.6,
    caption: 'Switching premium widens to 3.2pp as job-changer pay hits its fastest pace since March 2024.',
  },
  // Goods-producing barely moved (+4K): construction +13K offset by mining −8K
  // and manufacturing −1K. Services (+82K) were led by trade/transport/utilities
  // (+39K). Prof/Business fell 27K, its third straight loss — and the sharpest
  // disagreement with BLS, which had the same sector at +70K.
  sectors: [
    { sector: 'Trade, Transport & Utilities', value: 39,  label: '+39K' },
    { sector: 'Education & Health',           value: 28,  label: '+28K' },
    { sector: 'Leisure & Hospitality',        value: 19,  label: '+19K' },
    { sector: 'Financial Activities',         value: 15,  label: '+15K' },
    { sector: 'Construction',                 value: 13,  label: '+13K' },
    { sector: 'Other Services',               value: 10,  label: '+10K' },
    { sector: 'Manufacturing',                value: -1,  label: '−1K' },
    { sector: 'Information',                  value: -2,  label: '−2K' },
    { sector: 'Natural Resources & Mining',   value: -8,  label: '−8K' },
    { sector: 'Professional & Business Svcs', value: -27, label: '−27K' },
  ] satisfies BarDatum[],
}

// ─── Revelio Labs ─────────────────────────────────────────────────────────────
// RPLS for October 2026, released Nov 5 (WARN figure updated Nov 15). Revelio
// went back to publishing national hiring/attrition RATES this cycle, and
// revised the September baseline (now 20.6% / 20.1%) — use the current page's
// values, not the archived September ones.
export const revelio = {
  period: 'October 2026',
  reportUrl: 'https://www.reveliolabs.com/public-labor-statistics/',
  metrics: [
    { label: 'RPLS Jobs Gained (October)', value: '+26.0K', note: 'Third straight gain · September revised up to +67.6K' },
    { label: 'Active Job Postings',        value: '18.35M', note: '−2.4% MoM · +1.1% YoY · Transport/Warehousing −13.1% YoY' },
    { label: 'Hiring / Attrition Rate',    value: '20.9% / 20.7%', note: 'Both up (+0.3pp / +0.6pp) · attrition off a series low' },
    { label: 'WARN Layoff Notices',        value: '~16.6K', note: 'Lowest monthly total since 2022 · down from ~30K in September' },
  ] satisfies MetricCard[],
  sectors: [
    { sector: 'Health Care & Social Assistance', trend: 'Growing (+17.7K, largest gain)', direction: 'up' },
    { sector: 'Retail',                          trend: 'Growing (+10.9K)',               direction: 'up' },
    { sector: 'Public Administration',           trend: 'Growing (+9.5K)',                direction: 'up' },
    { sector: 'Leisure & Hospitality',           trend: 'Declining (−4.2K)',              direction: 'down' },
    { sector: 'Information',                     trend: 'Declining (−4.1K)',              direction: 'down' },
    { sector: 'Professional & Business Svcs',    trend: 'Declining (−3.4K)',              direction: 'down' },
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
  period: 'October 2026',
  releasedOn: 'Fri Nov 6, 2026',
  headline: 'Payrolls rebound to +165K, August and September are revised up 84K, and unemployment slips to 4.1% while more people are looking — the best report of the year, with ADP and Revelio both running cooler',
  stats: [
    { label: 'Nonfarm Payrolls', value: '+165K',  detail: 'private +159K · government +6K' },
    { label: 'Prior Revisions',  value: '+84K',   detail: 'August to +186K · September to +60K' },
    { label: 'Unemployment',     value: '4.1%',   detail: '−0.1pp · participation up to 61.9%' },
    { label: 'Avg. Hourly Wage', value: '$38.00', detail: '+14¢ MoM · +3.1% YoY' },
  ],
  takeaway: 'October beat a consensus of roughly +60K by more than 100K, and the revisions finally broke the other way: August went from +133K to +186K and September from +29K to +60K, 84K between them. The three-month average is now about +137K, against +48K over the prior twelve months. The gains were broad and private — professional and business services +70K, health care +42K, transportation and warehousing +25K, manufacturing +19K — while government added only 6K. Unemployment fell to 4.1% even as participation rose to 61.9%, which is the good version of a falling rate: more people looking and more of them finding work. Wage growth ticked back up to 3.1% YoY. Two cautions. ADP had +86K and Revelio +26K, so the private-data reads are well below BLS again, and the biggest gap is in the sector that matters most to HR tech buyers — BLS has professional and business services at +70K, ADP at −27K. And U-6 rose to 7.9% from 7.6%, so underemployment did not improve with the headline. October JOLTS, out Dec 1, backs the stronger read: openings up 214K to 7.74M, layoffs down to 1.57M.',
}

// ─── Upcoming Releases ────────────────────────────────────────────────────────
// Surfaces the next-on-the-calendar BLS/ADP/JOLTS releases so readers know
// when fresher data lands. Curated manually — refresh dates each cycle.
export const upcomingReleases = [
  { date: 'Wed Dec 2', source: 'ADP NER',        what: 'November 2026 private payrolls + pay growth' },
  { date: 'Fri Dec 4', source: 'BLS Employment', what: 'November 2026 nonfarm payrolls + unemployment' },
  { date: 'Tue Jan 5', source: 'BLS JOLTS',      what: 'November 2026 job openings, hires, quits' },
]

// ─── HR Implications ──────────────────────────────────────────────────────────
export const implications: Implication[] = [
  {
    tldr: 'October was the strongest month of 2026, and the revisions went up for once',
    headline: 'A genuinely good report, which is exactly when the wait-for-the-third rule matters most',
    body: 'Payrolls rose 165K in October, and August and September were revised up by a combined 84K. After a summer of first prints that kept getting cut, that is a real change in tone, and the three-month average of roughly +137K is the healthiest the series has looked all year. It is tempting to treat this as the all-clear and re-open every frozen req. Do not do it on one print. The revisions tracker shows why: August was cut by 29K on its second estimate and then revised up by 53K on its third, so the second read told you almost nothing about where it would land. A strong first print in a decelerating year is exactly the kind of number that can come back down. The practical move is to re-open the reqs you would regret losing if hiring really is turning, such as hard-to-fill and revenue-adjacent roles, and to hold the rest until the November and December reports confirm the trend.',
  },
  {
    tldr: 'BLS says professional services added 70K, ADP says it lost 27K',
    headline: 'The three payroll counts disagree most in the sector that buys HR tech',
    body: 'BLS has +165K, ADP +86K, and Revelio +26K. That is a wider spread than last month, and BLS is now the high outlier again after running low in September. The sector detail is where it gets uncomfortable. BLS shows professional and business services up 70K — professional and technical services +33K, administrative support +28K. ADP shows the same sector down 27K, its third straight monthly loss, and Revelio has it down 3.4K. Those cannot all be right. Professional services is the core buyer base for HR tech and a large share of the white-collar roles your recruiters fill, so this disagreement matters more than the headline one. Until the revisions settle it, treat white-collar demand as unresolved rather than recovering, and weight your own pipeline data — application volume, offer acceptance, time to fill — above any of the three national reads.',
  },
  {
    tldr: 'Unemployment fell to 4.1% for the right reason, but underemployment rose',
    headline: 'The headline rate improved while the broader measure moved the other way',
    body: 'The unemployment rate fell 0.1pp to 4.1% while participation rose 0.1pp to 61.9%. That is the good version of a falling rate: more people in the labor force and more of them employed. Last month the rate rose for the healthy reason, people re-entering, and this month those re-entrants appear to be landing. Your applicant pools should be deeper than they were in the spring. The caution is U-6, the broad underemployment measure that counts part-timers who want full-time work and people only loosely attached to the labor force. It rose from 7.6% to 7.9%. So the gains are not reaching everyone, and part of the new supply is people taking hours they did not choose. For hourly and frontline hiring, expect more candidates who are already working part-time elsewhere and are looking for full-time hours. Lead with schedule stability, not just the rate.',
  },
  {
    tldr: 'Job-changer pay hit 7.6%, its fastest since March 2024, while stayers sit at 4.4%',
    headline: 'The switching premium is widening, not just holding',
    body: 'Average hourly earnings rose 14 cents to $38.00, and annual growth ticked up to 3.1% from 3.0%. ADP has job-stayer gross pay flat at 4.4% for a seventh straight month, while job-changer pay rose to 7.6% from 7.3%, the fastest since March 2024. The switching premium is now 3.2pp, up from 2.9pp last month, so it has gone from holding steady to growing. On ADP’s base-pay series the gap is 4.8% vs 3.0%. Quits support this: September JOLTS had the quits rate jump to 2.2% (revised), its biggest monthly move since 2023, and it held at 2.1% in October. Workers have noticed that leaving pays and are starting to act on it again. If you set merit budgets on the 3% headline this year, expect regretted attrition to show up in Q1 among people whose market rate tracks the 7.6% figure. Off-cycle adjustments for those roles are cheaper than replacing them.',
  },
  {
    tldr: 'Openings rose to 7.74M and layoffs fell, so the freeze is thawing from both sides',
    headline: 'Demand is coming back on postings, and Aspen and JOLTS now agree on it',
    body: 'October JOLTS, released Dec 1, had openings up 214K to 7.74M, ahead of a 7.45M consensus, after September jumped 333K. Layoffs fell to 1.57M, and Revelio’s count of WARN notices fell to about 16.6K, the lowest monthly total since 2022. Aspen’s Q3 JobMarketPulse, now published, points the same way. U.S. postings were 6.74M in September, up 5.7% YoY, and every month of Q3 held above any month of the prior year. White-collar demand rose 11.5%, nearly double Q2’s pace, led by Engineering (+28.4%) and IT (+20.4%), with defense contractors, Big Tech, and bank technology teams driving it. Revelio’s active postings fell 2.4% on the month but are still up 1.1% YoY. Hiring has lagged openings all year, with October hires slipping to 5.37M, so not every posting will turn into a hire. Still, the direction has changed. If you recruit engineers or technologists, competition for candidates is getting tougher. Plan Q1 sourcing budgets for a tighter market than the one you had over the summer.',
  },
  {
    tldr: 'Salary transparency hit 54.8% and agency nursing postings are up 64%',
    headline: 'Two structural shifts in the Aspen data matter more than the quarterly numbers',
    body: 'Aspen has 54.8% of U.S. postings disclosing a pay range in September, a new high in every month of Q3 and up 4.6pp in a year. Massachusetts rose 24.6pp after its disclosure law took effect. In Washington, New York, California, and Colorado, more than four in five postings now list pay. So candidates increasingly see your range before they apply. If your ranges are stale, you lose applicants before a recruiter ever talks to them. The second shift is staffing. Agency postings rose 15.3% YoY to 1.57M, and agency nursing postings jumped 64.4% even as nurse postings direct from employers fell. Healthcare employers are turning to agencies to fill clinical roles they cannot fill directly, at agency margins. If you are in healthcare, that is a cost line to model now. If you sell to healthcare, it is a sign that direct-sourcing and internal-mobility tools have a budget case right now.',
  },
]
