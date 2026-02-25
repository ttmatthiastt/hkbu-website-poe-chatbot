
import dotenv from 'dotenv';
dotenv.config(); 

import express from 'express';
import cors from 'cors';
import * as cheerio from 'cheerio';



const fetchImpl = globalThis.fetch ?? (await import('node-fetch')).default;

const app = express();
app.use(cors());
app.use(express.json());


const PORT        = process.env.PORT || 3001;
const POE_API_KEY = process.env.POE_API_KEY; 
const POE_API_URL = process.env.POE_API_URL || 'https://api.poe.com/v1/chat/completions';
const POE_BOT     = 'buddybu'; 

// HKBU scraping config
const HKBU_NEWS_URL = 'https://www.hkbu.edu.hk/en/whats-new.html';
const HKBU_BASE     = 'https://www.hkbu.edu.hk';


const toAbsolute = (href = '') =>
  href.startsWith('http') ? href : `${HKBU_BASE}${href.startsWith('/') ? href : `/${href}`}`;


async function fetchHKBULatestNews(limit = 5) {
  const resp = await fetchImpl(HKBU_NEWS_URL, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  if (!resp.ok) throw new Error(`HKBU request failed: ${resp.status}`);
  const html = await resp.text();
  const $ = cheerio.load(html);

  const items = [];


  $('div.views-row div.views-field-title a').each((_, el) => {
    if (items.length >= limit) return false;
    const title = $(el).text().trim().replace(/\s+/g, ' ');
    const href  = $(el).attr('href') || '';
    if (title && href) items.push({ title, url: toAbsolute(href) });
  });


  if (items.length === 0) {
    $('a.slider--item').each((_, el) => {
      if (items.length >= limit) return false;
      const title = $(el).text().trim().replace(/\s+/g, ' ');
      const href  = $(el).attr('href') || '';
      if (title && href) items.push({ title, url: toAbsolute(href) });
    });
  }

  return items;
}


function stripBracketCitations(text = '') {
  return text.replace(/\[\[\d+\]\](?:\[doc_\d+\])?/g, '').replace(/\s{2,}/g, ' ').trim();
}


app.get('/', (_req, res) => res.json({ ok: true }));


app.get('/hkbu-news', async (req, res) => {
  try {
    const limit = Number(req.query.limit || 5);
    const items = await fetchHKBULatestNews(limit);

    if (items.length === 0) {
      return res.json({ ok: true, message: 'No recent news found on the HKBU website.' });
    }

    const message = `Here are the latest ${items.length} news published by the HKBU website:\n\n` +
      items.map((n, i) => `${i + 1}. ${n.title}\n   ${n.url}`).join('\n\n');

    return res.json({ ok: true, message, items });
  } catch (err) {
    console.error('HKBU news error:', err);
    return res.status(500).json({ ok: false, error: 'Failed to fetch HKBU news' });
  }
});



app.post('/ask', async (req, res) => {
  try {
    if (!POE_API_KEY) {
      return res.status(500).json({ answer: 'POE_API_KEY is not configured on the server.' });
    }

    const question = req.body?.question ?? req.body?.prompt ?? req.body?.q ?? '';
    if (!question || typeof question !== 'string') {
      return res.status(400).json({ answer: 'Missing "question" (string) in request body.' });
    }

   
    if (/latest\s+(hkbu\s+)?news|what'?s\s*new/i.test(question)) {
      const news = await fetchHKBULatestNews(5);
      const answer = news.length
        ? news.map((n, i) => `${i + 1}. ${n.title}\n   ${n.url}`).join('\n')
        : 'I couldn’t find recent HKBU news right now.';
      return res.json({ answer });
    }

  
    const body = {
      model: POE_BOT,
      messages: [
        { role: 'system', content: 'You are BuddyBU, a helpful assistant.' },
        { role: 'user',   content: question }
      ]
    };

    const resp = await fetchImpl(POE_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${POE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

  
    const raw = await resp.text();

    if (!resp.ok) {
      console.error('Poe upstream error:', resp.status, raw);
      return res.status(502).json({
        answer: `Upstream Poe error ${resp.status}`,
        detail: raw
      });
    }

    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      console.error('Invalid JSON from Poe:', raw);
      return res.status(502).json({ answer: 'Invalid JSON from Poe', detail: raw });
    }

    const answerRaw =
      data?.choices?.[0]?.message?.content ??
      data?.choices?.[0]?.text ??
      '';

    const answer = stripBracketCitations(answerRaw);
    return res.json({ answer });
  } catch (err) {
    console.error('Server crash in /ask:', err);
    return res.status(500).json({ answer: 'Server error', error: String(err) });
  }
});


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
