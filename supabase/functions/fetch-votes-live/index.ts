import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

const API_KEY = Deno.env.get('API_DATA_GOV_KEY')!
const BASE = 'https://api.congress.gov/v3'

async function getJson(url: string) {
  const u = url.includes('?') ? `${url}&api_key=${API_KEY}&format=json` : `${url}?api_key=${API_KEY}&format=json`
  const r = await fetch(u, { headers: { Accept: 'application/json' } })
  if (!r.ok) throw new Error(`${url} -> ${r.status}`)
  return r.json()
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )

  let summary: any = { processedVotes: 0, insertedRows: 0, notifications: 0, errors: [] as string[] }

  try {
    const list = await getJson(`${BASE}/vote?limit=20&sort=date+desc`)
    const votes: any[] = list?.votes ?? list?.results ?? []

    for (const v of votes) {
      try {
        const detailUrl = v.url || v.href
        if (!detailUrl) continue
        const detail = await getJson(detailUrl)
        const vote = detail?.vote ?? detail
        const congress = vote.congress ?? vote.congressNumber ?? null
        const bill = vote.bill ?? {}
        const billNumber = bill.number ? `${bill.type ?? ''}${bill.number}` : (vote.question || vote.rollCallNumber?.toString() || null)
        const billTitle = bill.title ?? vote.question ?? null
        const billSummary = bill.summary ?? null
        const voteDate = vote.date ?? vote.startDate ?? null
        const result = vote.result ?? null
        const yea = vote.yeaCount ?? vote.totals?.yea ?? null
        const nay = vote.nayCount ?? vote.totals?.nay ?? null
        const category = vote.category ?? null

        const members: any[] = vote.members ?? vote.positions ?? []
        if (!members.length) {
          // fall back to single aggregate row
          const row = {
            congress, bill_number: billNumber, bill_title: billTitle, bill_summary: billSummary,
            vote_date: voteDate ? new Date(voteDate).toISOString() : null,
            result, yea_count: yea, nay_count: nay, category,
            bioguide_id: null, rep_name: null, rep_party: null, rep_state: null, rep_vote: null,
          }
          const { error } = await supabase.from('votes_live').upsert([row], { ignoreDuplicates: true })
          if (error) summary.errors.push(`vote ${billNumber}: ${error.message}`)
          summary.processedVotes++
          continue
        }

        const rows = members.map((m) => ({
          congress, bill_number: billNumber, bill_title: billTitle, bill_summary: billSummary,
          vote_date: voteDate ? new Date(voteDate).toISOString() : null,
          result, yea_count: yea, nay_count: nay, category,
          bioguide_id: m.bioguideId ?? m.bioguide_id ?? null,
          rep_name: m.fullName ?? m.name ?? null,
          rep_party: m.party ?? m.partyCode ?? null,
          rep_state: m.state ?? null,
          rep_vote: m.voteCast ?? m.vote ?? m.position ?? null,
        })).filter((r) => r.bioguide_id)

        if (!rows.length) { summary.processedVotes++; continue }

        const { data: inserted, error } = await supabase
          .from('votes_live')
          .upsert(rows, { ignoreDuplicates: true })
          .select('id, bioguide_id, rep_name, rep_vote, bill_number, bill_title')

        if (error) { summary.errors.push(`votes upsert: ${error.message}`); continue }
        summary.insertedRows += inserted?.length ?? 0

        if (inserted?.length) {
          const bioguides = [...new Set(inserted.map((r: any) => r.bioguide_id))]
          const { data: followers } = await supabase
            .from('follows')
            .select('user_id, bioguide_id')
            .in('bioguide_id', bioguides)

          if (followers?.length) {
            const byBio = new Map<string, any[]>()
            for (const r of inserted) {
              const arr = byBio.get(r.bioguide_id) ?? []
              arr.push(r); byBio.set(r.bioguide_id, arr)
            }
            const notifs = followers.flatMap((f: any) => {
              const rs = byBio.get(f.bioguide_id) ?? []
              return rs.map((r) => ({
                user_id: f.user_id,
                type: 'vote',
                title: `${r.rep_name} voted ${r.rep_vote} on ${r.bill_number ?? 'a bill'}`,
                body: r.bill_title,
                metadata: { vote_id: r.id, bioguide_id: r.bioguide_id, bill_number: r.bill_number },
              }))
            })
            if (notifs.length) {
              const { error: nErr } = await supabase.from('notifications').insert(notifs)
              if (nErr) summary.errors.push(`notif insert: ${nErr.message}`)
              else summary.notifications += notifs.length
            }
          }
        }
        summary.processedVotes++
      } catch (inner) {
        summary.errors.push(`vote err: ${(inner as Error).message}`)
      }
    }
  } catch (e) {
    summary.errors.push((e as Error).message)
  }

  return new Response(JSON.stringify(summary), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
