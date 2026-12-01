import { NextResponse } from 'next/server'

const apiBase = 'https://gen.pollinations.ai'
type ModelRecord = { id?: string; name?: string; category?: string; paid_only?: boolean; free?: boolean; supported_endpoints?: string[] }

async function getModels(): Promise<ModelRecord[]> {
  const response = await fetch(`${apiBase}/v1/models?free=true`, { headers: process.env.POLLINATIONS_API_KEY ? { Authorization: `Bearer ${process.env.POLLINATIONS_API_KEY}` } : {}, next: { revalidate: 3600 } })
  if (!response.ok) throw new Error(`Pollinations model catalog returned ${response.status}`)
  const payload = await response.json() as { data?: ModelRecord[]; models?: ModelRecord[] }
  return payload.data ?? payload.models ?? []
}

function getFreeTextModels(records: ModelRecord[]) {
  return records.filter((item) => (item.free === true || item.paid_only === false) && (item.category === 'text' || item.supported_endpoints?.includes('/v1/chat/completions')))
}

export async function GET() {
  try {
    const available = getFreeTextModels(await getModels())
    return NextResponse.json({ models: available.map((item) => item.id ?? item.name).filter(Boolean).slice(0, 30) })
  } catch {
    return NextResponse.json({ models: [], error: 'Model discovery is currently unavailable.' }, { status: 503 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as { messages?: { role: 'user' | 'assistant'; content: string }[]; lesson?: string; topic?: string }
    if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 10 || body.messages.some((m) => !['user', 'assistant'].includes(m.role) || typeof m.content !== 'string' || m.content.length > 3000)) {
      return NextResponse.json({ error: 'Please send a valid question (up to 3,000 characters).' }, { status: 400 })
    }
    const selected = getFreeTextModels(await getModels()).find((item) => item.id || item.name)
    const model = selected?.id ?? selected?.name
    if (!model) return NextResponse.json({ error: 'Pollinations has no available free text models right now.' }, { status: 503 })
    const system = `You are a careful, supportive Grade 10 chemistry tutor. The student is currently studying “${String(body.lesson ?? 'Chemistry').slice(0, 100)}” in ${String(body.topic ?? 'Chemistry 10').slice(0, 100)}. Explain at a Grade 10 level with clear steps, units, and balanced equations. When the student asks for an answer or is stuck, give a useful hint first and invite them to reason it out before revealing the solution. If they explicitly ask for the full answer, show it step by step. Be accurate and do not guess: say when you are uncertain or when information is missing. Use plain text, readable chemical formulas, and distinguish coefficients from subscripts.`
    const response = await fetch(`${apiBase}/v1/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(process.env.POLLINATIONS_API_KEY ? { Authorization: `Bearer ${process.env.POLLINATIONS_API_KEY}` } : {}) },
      body: JSON.stringify({ model, messages: [{ role: 'system', content: system }, ...body.messages], temperature: 0.35, max_tokens: 700 }),
      signal: AbortSignal.timeout(25000),
    })
    if (!response.ok) return NextResponse.json({ error: response.status === 401 || response.status === 403 ? 'Pollinations requires authentication. Add POLLINATIONS_API_KEY to your Vercel project environment variables, then try again.' : `Tutor service returned ${response.status}. Please try again shortly.` }, { status: 502 })
    const result = await response.json() as { choices?: { message?: { content?: string } }[] }
    const answer = result.choices?.[0]?.message?.content
    if (!answer) return NextResponse.json({ error: 'The tutor returned an empty answer. Please try again.' }, { status: 502 })
    return NextResponse.json({ answer })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error && error.name === 'TimeoutError' ? 'The tutor took too long to respond. Please try again.' : 'The tutor service is unavailable right now. Your lessons and practice still work.' }, { status: 503 })
  }
}
