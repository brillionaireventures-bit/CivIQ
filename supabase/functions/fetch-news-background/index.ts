import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

const FEEDS: { source: string; url: string; category: string }[] = [
  { source: 'Reuters', url: 'https://feeds.reuters.com/Reuters/PoliticsNews', category: 'politics' },
  { source: 'NPR', url: 'https://feeds.npr.org/1014/rss.xml', category: 'politics' },
  { source: 'PBS NewsHour', url: 'https://www.pbs.org/newshour/feeds/rss/politics', category: 'politics' },
  { source: 'The Hill', url: 'https://thehill.com/rss/syndicator/19110', category: 'politics' },
  { source: 'Congress.gov', url: 'https://www.congress.gov/rss/most-viewed-bills.xml', category: 'bills' },
]

function tag(xml: string, name: string): string | null {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)<\\/${name}>`, 'i'))
  if (!m) return null
  return m[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim()
}

function attr(xml: string, name: string, attrName: string): string | null {
  const m = xml.match(new RegExp(`<${name}[^>]*${attrName}=["']([^"']+)["']`, 'i'))
  return m ? m[1] : null
}

function stripHtml(s: string | null): string | null {
  if (!s) return null
  return s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 600) || null
}

function parseFeed(xml: string, source: string, category: string) {
  const items: any[] = []
  const itemRe = /<(item|entry)[^>]*>([\s\S]*?)<\/\1>/gi
  let m
  while ((m = itemRe.exec(xml)) !== null) {
    const body = m[2]
    const title = tag(body, 'title')
    const link = tag(body, 'link') || attr(body, 'link', 'href')
    const pub = tag(body, 'pubDate') || tag(body, 'published') || tag(body, 'updated')
    const desc = stripHtml(tag(body, 'description') || tag(body, 'summary') || tag(body, 'content'))
    const img = attr(body, 'media:content', 'url') || attr(body, 'enclosure', 'url') || attr(body, 'media:thumbnail', 'url')
    if (!title || !link) continue
    items.push({
      source,
      title: title.slice(0, 500),
      summary: desc,
      url: link,
      image_url: img,
      category,
      published_at: pub ? new Date(pub).toISOString() : null,
      tags: [category, source.toLowerCase()],
    })
  }
  return items
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  // Restrict to scheduled callers via shared secret
  const cronSecret = Deno.env.get('CRON_SECRET')
  const authHeader = req.headers.get('Authorization') ?? ''
  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }



  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )

  const results = await Promise.allSettled(
    FEEDS.map(async (f) => {
      const res = await fetch(f.url, { headers: { 'User-Agent': 'CivIQBot/1.0' } })
      if (!res.ok) throw new Error(`${f.source}: ${res.status}`)
      const xml = await res.text()
      return parseFeed(xml, f.source, f.category)
    }),
  )

  let inserted = 0
  const perFeed: Record<string, number | string> = {}
  for (let i = 0; i < results.length; i++) {
    const r = results[i]
    const name = FEEDS[i].source
    if (r.status === 'rejected') {
      perFeed[name] = `error: ${r.reason?.message ?? r.reason}`
      continue
    }
    const items = r.value
    if (!items.length) { perFeed[name] = 0; continue }
    const { data, error } = await supabase
      .from('news_articles')
      .upsert(items, { onConflict: 'url', ignoreDuplicates: true })
      .select('id')
    if (error) { perFeed[name] = `db error: ${error.message}`; continue }
    perFeed[name] = data?.length ?? 0
    inserted += data?.length ?? 0
  }

  return new Response(JSON.stringify({ inserted, perFeed }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
