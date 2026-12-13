export const metrics = [
  ['40+', 'Properties put online', 'A Next.js and Supabase listings website with an admin CMS for adding and editing listings.'],
  ['600+', 'Leads handled a month', 'Across 5 Meta ad accounts, saved by a webhook the moment a form is submitted.'],
  ['+1,767%', 'Google impressions', '859 impressions and 42 clicks in 28 days on parmarproperties.in, with 51 pages indexed (Google Search Console).'],
]
export const WA = 'https://wa.me/919819486535?text=Hi%20Adish%2C%20I%20saw%20your%20portfolio%20and%20I%27d%20like%20to%20talk.'
export const CV = '/assets/Adish-Shah-Resume.pdf'

/* Detail cards shown beside each result (side: l or r). */
export const extras = [
  [{ side: 'r', title: 'How a listing goes live',
    steps: [['Fill the admin form', 'Price, area, photos, amenities'], ['Photos upload', 'Resized and stored on Vercel Blob'], ['Published with SEO', 'Page, sitemap entry and structured data']],
    tags: ['Next.js', 'Supabase', 'Vercel Blob'] }],
  [{ side: 'l', title: 'What happens to a lead',
    steps: [['Form submitted', 'On any of 5 Meta ad accounts'], ['Saved in seconds', 'Webhook writes it to Supabase'], ['WhatsApp bot replies', 'Stops on a reply, STOP or 3 ignored messages'], ['Staff take the hot ones', 'Unanswered questions go to a person']],
    tags: ['Meta Graph API', 'WhatsApp Cloud API', 'Gemini'] }],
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
