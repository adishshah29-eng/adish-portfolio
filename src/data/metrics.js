export const metrics = [
  ['26', 'Projects built', 'Picked from 55 GitHub repositories. 19 are live on the web, and each one says what I used and what I did.'],
  ['519', 'Commits across my projects', '75 of them in the Parmar Properties company repo. Some were written with Claude Code in my sessions, and the project cards say which.'],
  ['+1,767%', 'Google impressions', '859 impressions and 42 clicks in 28 days on parmarproperties.in, with 51 pages indexed (Google Search Console).'],
]
export const WA = 'https://wa.me/919819486535?text=Hi%20Adish%2C%20I%20saw%20your%20portfolio%20and%20I%27d%20like%20to%20talk.'
export const CV = '/assets/Adish-Shah-Resume.pdf'

/* Detail cards shown beside each result (side: l or r). */
export const extras = [
  [{ side: 'r', title: 'What is in the 26',
    steps: [['AI agents and ML', 'A data analyst agent, health-risk models, a B-roll finder'], ['CRMs and lead bots', 'Meta Ads CRM, LeadOS, a WhatsApp bot'], ['Sites and apps', 'A store, club sites, 3D landing pages']],
    tags: ['Python', 'Next.js', 'Supabase'] }],
  [{ side: 'l', title: 'Where the commits are',
    tiles: [['519', 'my commits'], ['75', 'company repo'], ['26', 'projects'], ['19', 'live sites']],
    tags: ['Code is open on GitHub'] }],
  [{ side: 'l', title: 'Search Console, 28 days',
    tiles: [['859', 'impressions'], ['42', 'clicks'], ['51', 'pages indexed'], ['28', 'days']],
    tags: ['parmarproperties.in'] },
   { side: 'r', title: 'What moved the number',
    steps: [['A page for every property', 'Each listing is its own indexable page'], ['Structured data and a sitemap', 'Search engines can read every page'], ['Fast, secure pages', 'Speed and security audit on Vercel']],
    tags: ['SEO', 'Next.js'] }],
]

/* Home page "Best work" list: one pick per area. */
export const bestWork = [
  { tag: 'AI agent', name: 'Autonomous Data Analysis Agent', line: 'Four agents write and run pandas code on any CSV' },
  { tag: 'CRM + bot', name: 'LeadOS and Meta Ads CRM', line: 'Leads from 5 ad accounts, answered on WhatsApp' },
  { tag: 'ML', name: 'AarogyaDrishti AI', line: 'Four ML models, one comorbidity risk index' },
  { tag: 'Full stack', name: 'Parmar Properties platform', line: 'Listings site and admin CMS · 75 commits' },
  { tag: 'Frontend', name: 'DJS ASTRA and Neuron', line: '3D robots and a neural-space scroll story' },
]
