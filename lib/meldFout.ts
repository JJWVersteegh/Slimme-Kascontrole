// Mailt de beheerder als er bij een klant iets misgaat. Alleen aanroepen vanaf de server.
export async function meldFout(onderdeel: string, fout: unknown, userId?: string | null) {
  try {
    if (!process.env.RESEND_API_KEY) return
    const { Resend } = await import('resend')
    const melding = fout instanceof Error ? fout.message : String(fout)
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: 'Slimme Kascontrole <noreply@vertras.nl>',
      to: process.env.FOUTMELDING_EMAIL || 'info@vertras.nl',
      subject: `Fout op de site: ${onderdeel}`,
      text: `Onderdeel: ${onderdeel}\nTijdstip: ${new Date().toLocaleString('nl-NL', { timeZone: 'Europe/Amsterdam' })}\nGebruiker-ID: ${userId || 'onbekend'}\n\nMelding:\n${melding.slice(0, 2000)}`,
    })
    if (error) console.error('Foutmelding mailen mislukt:', error.message)
  } catch (e) {
    console.error('Foutmelding mailen mislukt:', e)
  }
}
