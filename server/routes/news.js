const express = require('express');
const router = express.Router();
const Parser = require('rss-parser');
const fetch = require('node-fetch');

const parser = new Parser({
  timeout: 10000,
  headers: { 'User-Agent': 'DigitalCareerAI/1.0' }
});

// Trusted tech/career RSS feeds
const FEEDS = [
  { name: 'MIT Technology Review', url: 'https://www.technologyreview.com/feed/', category: 'AI & Innovation' },
  { name: 'World Economic Forum', url: 'https://www.weforum.org/agenda/feed', category: 'Labor Market' },
  { name: 'TechCrunch', url: 'https://techcrunch.com/feed/', category: 'Technology' },
  { name: 'The Verge', url: 'https://www.theverge.com/rss/index.xml', category: 'Technology' },
  { name: 'Hacker News', url: 'https://hnrss.org/frontpage', category: 'Technology' }
];

// In-memory cache
let cache = { items: [], timestamp: 0 };
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes

async function fetchAllFeeds() {
  const results = [];
  for (const feed of FEEDS) {
    try {
      const parsed = await parser.parseURL(feed.url);
      const items = (parsed.items || []).slice(0, 8).map(item => ({
        title: item.title || 'Untitled',
        summary: (item.contentSnippet || item.content || item.summary || '').replace(/<[^>]+>/g, '').slice(0, 220),
        link: item.link || item.guid || '#',
        date: item.pubDate || item.isoDate || new Date().toISOString(),
        source: feed.name,
        category: feed.category
      }));
      results.push(...items);
    } catch (err) {
      console.warn(`Failed to fetch ${feed.name}:`, err.message);
    }
  }
  // Sort by date descending
  results.sort((a, b) => new Date(b.date) - new Date(a.date));
  return results.slice(0, 40);
}

router.get('/', async (req, res) => {
  try {
    const now = Date.now();
    if (cache.items.length && (now - cache.timestamp) < CACHE_TTL) {
      return res.json({ items: cache.items, cached: true, mode: 'live' });
    }

    const items = await fetchAllFeeds();
    if (items.length > 0) {
      cache = { items, timestamp: now };
      return res.json({ items, cached: false, mode: 'live' });
    }

    // Fallback static demo news if all feeds fail
    const demo = getDemoNews();
    res.json({ items: demo, cached: false, mode: 'demo', note: 'Live feeds unavailable – showing demonstration articles with real source links.' });
  } catch (err) {
    console.error(err);
    res.json({ items: getDemoNews(), mode: 'demo', error: 'Feed error' });
  }
});

function getDemoNews() {
  return [
    {
      title: 'World Economic Forum: Future of Jobs Report highlights rising demand for AI and data skills',
      summary: 'The latest Future of Jobs Report emphasizes that AI, big data, and cybersecurity skills will be among the most in-demand by 2030 across global labor markets.',
      link: 'https://www.weforum.org/publications/the-future-of-jobs-report-2023/',
      date: '2023-05-01',
      source: 'World Economic Forum',
      category: 'Labor Market'
    },
    {
      title: 'OECD: Digital transformation continues to reshape employment patterns',
      summary: 'OECD analysis shows strong growth in digital professions while underscoring the need for continuous upskilling and lifelong learning.',
      link: 'https://www.oecd.org/digital/',
      date: '2024-01-15',
      source: 'OECD',
      category: 'Labor Market'
    },
    {
      title: 'ILO: Skills for a greener and digital future',
      summary: 'International Labour Organization discusses how digital and green transitions create new opportunities and require targeted skills development.',
      link: 'https://www.ilo.org/global/topics/future-of-work/lang--en/index.htm',
      date: '2023-11-20',
      source: 'International Labour Organization',
      category: 'Labor Market'
    },
    {
      title: 'How generative AI is changing software engineering roles',
      summary: 'Developers are increasingly using AI coding assistants, shifting the focus toward system design, prompt engineering, and higher-level problem solving.',
      link: 'https://www.technologyreview.com/',
      date: '2024-06-10',
      source: 'MIT Technology Review',
      category: 'AI & Innovation'
    },
    {
      title: 'Cybersecurity talent shortage remains critical worldwide',
      summary: 'Industry reports continue to highlight a significant gap between demand for cybersecurity specialists and available skilled professionals.',
      link: 'https://www.isc2.org/',
      date: '2024-03-05',
      source: 'Industry Report',
      category: 'Cybersecurity'
    },
    {
      title: 'Cloud computing and DevOps skills drive enterprise digital transformation',
      summary: 'Organizations accelerating cloud adoption create sustained demand for Cloud Engineers and DevOps practitioners who can manage modern infrastructure.',
      link: 'https://www.gartner.com/',
      date: '2024-02-18',
      source: 'Industry Analysis',
      category: 'Technology'
    },
    {
      title: 'UX/UI design evolves with AI-powered tools and accessibility focus',
      summary: 'Designers are integrating AI assistance while placing greater emphasis on inclusive, accessible digital experiences.',
      link: 'https://www.nngroup.com/',
      date: '2024-04-22',
      source: 'Nielsen Norman Group',
      category: 'Design'
    },
    {
      title: 'Data science and analytics remain core to business decision-making',
      summary: 'Companies continue to invest heavily in data talent as analytics and machine learning become standard across industries.',
      link: 'https://www.kdnuggets.com/',
      date: '2024-05-12',
      source: 'KDNuggets',
      category: 'Data'
    }
  ];
}

module.exports = router;
