import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

const BASE = 'https://api.congress.gov/v3'

async function getJson(url: string, apiKey: string) {
  const u = url.includes('?') ? `${url}&api_key=${apiKey}&format=json` : `${url}?api_key=${apiKey}&format=json`
  const r = await fetch(u, { headers: { Accept: 'application/json' } })
  if (!r.ok) throw new Error(`${url} -> ${r.status}`)
  return r.json()
}

// Congress.gov currently exposes `/v3/house-vote` (aggregate party totals only).
// We persist one aggregate row per roll-call so the votes feed populates;
// member-level rollups can be layered in later from clerk.house.gov XML.
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  const cronSecret = Deno.env.get('CRON_SECRET')
  const authHeader = req.headers.get('Authorization') ?? ''
  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }



  const apiKey = Deno.env.get('API_DATA_GOV_KEY')
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'API_DATA_GOV_KEY not configured' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )

  const summary: any = { processed: 0, inserted: 0, errors: [] as string[] }

  try {
    const list = await getJson(`${BASE}/house-vote?limit=20&sort=updateDate+desc`, apiKey)
    const votes: any[] = list?.houseRollCallVotes ?? []

    const rows: any[] = []
    for (const v of votes) {
      try {
        const congress = v.congress ?? null
        const billNumber = v.legislationType && v.legislationNumber
          ? `${v.legislationType}${v.legislationNumber}`
          : (v.rollCallNumber ? `Roll ${v.rollCallNumber}` : null)

        const totals = (v.votePartyTotal ?? []) as any[]
        const yea = totals.reduce((a, t) => a + (t.yeaTotal ?? 0), 0)
        const nay = totals.reduce((a, t) => a + (t.nayTotal ?? 0), 0)

        let billTitle: string | null = null
        let billSummary: string | null = null
        if (v.legislationType && v.legislationNumber && congress) {
          try {
            const t = v.legislationType.toLowerCase()
            const map: Record<string, string> = { hr: 'hr', s: 's', hjres: 'hjres', sjres: 'sjres', hconres: 'hconres', sconres: 'sconres', hres: 'hres', sres: 'sres' }
            const slug = map[t] ?? t
            const billJson = await getJson(`${BASE}/bill/${congress}/${slug}/${v.legislationNumber}`, apiKey)
            billTitle = billJson?.bill?.title ?? null
          } catch { /* non-fatal */ }
        }

        rows.push({
          congress,
          bill_number: billNumber,
          bill_title: billTitle,
          bill_summary: billSummary,
          vote_date: v.startDate ? new Date(v.startDate).toISOString() : null,
          result: v.result ?? null,
          yea_count: yea,
          nay_count: nay,
          category: 'house',
          bioguide_id: null,
          rep_name: null,
          rep_party: null,
          rep_state: null,
          rep_vote: null,
        })
        summary.processed++
      } catch (e) {
        summary.errors.push(`row: ${(e as Error).message}`)
      }
    }

    if (rows.length) {
      // Pull existing identifiers in this window to dedupe (table has no unique constraint yet).
      const keys = rows.map(r => `${r.congress}|${r.bill_number}|${r.vote_date}`)
      const { data: existing } = await supabase
        .from('votes_live')
        .select('congress, bill_number, vote_date')
        .in('bill_number', rows.map(r => r.bill_number).filter(Boolean))
      const seen = new Set((existing ?? []).map((r: any) => `${r.congress}|${r.bill_number}|${r.vote_date}`))
      const fresh = rows.filter((r, i) => !seen.has(keys[i]))

      if (fresh.length) {
        const { data: ins, error } = await supabase.from('votes_live').insert(fresh).select('id')
        if (error) summary.errors.push(`insert: ${error.message}`)
        else summary.inserted = ins?.length ?? 0
      }
    }
  } catch (e) {
    summary.errors.push((e as Error).message)
  }

  return new Response(JSON.stringify(summary), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
