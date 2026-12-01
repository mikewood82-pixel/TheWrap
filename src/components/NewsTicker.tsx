const headlines = [
  { text: 'SAP · agrees to buy TechWolf to put live skills data into SuccessFactors', url: 'https://www.cio.com/article/4231753/sap-to-acquire-techwolf-to-augment-its-successfactors-hcm-platform.html' },
  { text: 'ADP · acquires ZenBusiness to add AI business formation for small businesses', url: 'https://finviz.com/news/425446/adp-acquires-zenbusiness' },
  { text: 'Workday · Q3 FY27 revenue up 11% to $2.7B; subscription revenue up 13%', url: 'https://www.sec.gov/Archives/edgar/data/0001327811/000132781126000057/wday-10312026x991.htm' },
  { text: 'California · No Robo Bosses Act signed: humans must review AI-driven firings from July 2027', url: 'https://www.gibsondunn.com/artificial-intelligence-in-employment-newsletter-october-2026/' },
  { text: 'Personio · buys Circula to unite payroll, expenses and benefits', url: 'https://www.staffingindustry.com/news/global-daily-news/personio-buys-spend-management-partner-circula' },
  { text: 'Dayforce · unveils its Agentic HCM Platform at Discover', url: 'https://www.financialcontent.com/article/gnwcq-2026-10-27-dayforce-unveils-the-agentic-hcm-platform' },
  { text: 'Gusto · launches a PEO for growing small businesses', url: 'https://www.hr-brew.com/stories/gusto-new-offerings-business-compliance' },
  { text: 'Revelio Labs · acquires job-posting data provider SourceStack', url: 'https://www.reveliolabs.com/blog/revelio-labs-acquires-sourcestack' },
]

export default function NewsTicker() {
  const items = [...headlines, ...headlines] // duplicate for seamless loop

  return (
    <div className="bg-brand-dark text-white text-xs py-2 overflow-hidden">
      <div className="flex whitespace-nowrap animate-[ticker_40s_linear_infinite] hover:[animation-play-state:paused]">
        {items.map((item, i) => (
          <span key={i} className="inline-flex items-center">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 text-white/70 hover:text-white transition-colors cursor-pointer"
            >
              {item.text}
            </a>
            <span className="text-white/30">·</span>
          </span>
        ))}
      </div>
      <style>{`
        @keyframes ticker {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  )
}
