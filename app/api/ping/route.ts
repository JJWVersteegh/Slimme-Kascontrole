import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

export async function GET() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
  // Simpele query om Supabase actief te houden
  const { error } = await supabase.from('klanten').select('user_id').limit(1)
  if (error) {
    console.error('Ping: database niet bereikt:', error.message)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
  return NextResponse.json({ ok: true, time: new Date().toISOString() })
}
