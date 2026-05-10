import {
  CAMPAIGN_SYSTEM_PROMPT,
  GPT_MODEL,
  IMAGE_MODEL,
  OPENAI_API_BASE,
} from './openaiConstants'

export async function streamChatCompletion(
  body: Record<string, unknown>,
  onChunk: (text: string) => void,
): Promise<string> {
  const res = await fetch(`${OPENAI_API_BASE}/v1/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(errText || `OpenAI error ${res.status}`)
  }

  const reader = res.body?.getReader()
  const decoder = new TextDecoder()
  if (!reader) throw new Error('No response body')

  let full = ''
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''

    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed.startsWith('data:')) continue
      const data = trimmed.slice(5).trim()
      if (data === '[DONE]') continue
      try {
        const json = JSON.parse(data) as {
          choices?: { delta?: { content?: string } }[]
        }
        const piece = json.choices?.[0]?.delta?.content ?? ''
        if (piece) {
          full += piece
          onChunk(piece)
        }
      } catch {
        /* ignore partial JSON */
      }
    }
  }

  return full
}

export function parseCampaignOutput(text: string): {
  hook?: string
  script?: string
  caption?: string
  hashtags?: string
  postingTime?: string
} {
  const out: ReturnType<typeof parseCampaignOutput> = {}
  const hookM = text.match(/HOOK:\s*(.+?)(?=\n\s*SCRIPT:|\nSCRIPT:)/is)
  if (hookM) out.hook = hookM[1].trim()
  const scriptM = text.match(/SCRIPT:\s*([\s\S]+?)(?=\n\s*CAPTION:|\nCAPTION:)/i)
  if (scriptM) out.script = scriptM[1].trim()
  const capM = text.match(/CAPTION:\s*([\s\S]+?)(?=\n\s*HASHTAGS:|\nHASHTAGS:)/i)
  if (capM) out.caption = capM[1].trim()
  const hashM = text.match(/HASHTAGS:\s*([\s\S]+?)(?=\n\s*POSTING TIME:|\nPOSTING TIME:)/i)
  if (hashM) out.hashtags = hashM[1].trim()
  const timeM = text.match(/POSTING TIME:\s*([\s\S]+)$/i)
  if (timeM) out.postingTime = timeM[1].trim()
  return out
}

export function extractScene1Visual(script?: string): string {
  if (!script) {
    return 'sunlit Italian boulevard travelers boarding a modern green coach'
  }
  const line =
    script
      .split('\n')
      .find((l) => /Scene\s*1/i.test(l)) ?? script.split('\n')[0] ?? ''
  const visual = line.split('|')[0] ?? line
  return visual.replace(/Scene\s*1\s*\[[^\]]+\]\s*:\s*/i, '').trim() || visual
}

/** Single DALL·E prompt aligned with streamed HOOK + SCRIPT scene 1 + CAPTION (no on-image text). */
export function buildCampaignPreviewPrompt(parsed: {
  hook?: string
  script?: string
  caption?: string
}): string {
  const hook = (parsed.hook ?? '').replace(/"/g, "'").trim().slice(0, 140)
  const scene = extractScene1Visual(parsed.script)
  const cap = (parsed.caption ?? '').replace(/"/g, "'").trim().slice(0, 280)
  return [
    'Vertical 9:16 photoreal still for an European intercity bus travel brand: modern green coaches, diverse young travelers, stations or roadsides optional.',
    hook ? `Primary hook to express visually (no text in image): ${hook}` : '',
    `Opening-shot action and setting: ${scene}`,
    cap ? `Mood and story from the post (no text in image): ${cap}` : '',
    'Bright cinematic travel photography, Italian summer colors, natural light, shallow depth of field, authentic social-video first frame.',
    'No letters, numbers, logos, watermarks, app UI, or captions rendered in the picture.',
  ]
    .filter(Boolean)
    .join(' ')
}

/**
 * Preview still for /generate phone mockup. Uses b64_json so the browser does not rely on ephemeral CDN URLs.
 */
export async function generatePortraitImage(
  parsed: Parameters<typeof buildCampaignPreviewPrompt>[0],
): Promise<string> {
  const prompt = buildCampaignPreviewPrompt(parsed)

  const res = await fetch(`${OPENAI_API_BASE}/v1/images/generations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: IMAGE_MODEL,
      prompt: prompt.replace(/\s+/g, ' ').trim(),
      size: '1024x1792',
      quality: 'hd',
      n: 1,
      response_format: 'b64_json',
    }),
  })

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(errText || `Image API error ${res.status}`)
  }

  const json = (await res.json()) as {
    data?: { url?: string; b64_json?: string }[]
  }
  const row = json.data?.[0]
  if (row?.b64_json) {
    return `data:image/png;base64,${row.b64_json}`
  }
  const url = row?.url
  if (!url) throw new Error('No image data returned')
  return url
}

/** Square feed card art — caption-driven scene for dashboard posts. */
export async function generateFeedThumbnail(args: {
  caption: string
  productName: string
  platform: 'instagram' | 'tiktok'
}): Promise<string> {
  const excerpt = args.caption.replace(/"/g, "'").slice(0, 320)
  const prompt = `Editorial photograph for an European intercity bus travel brand (modern green coaches, stations optional). 
Creative mood inspired by this social post idea — do NOT render any text, letters, numbers, logos, watermarks, or UI in the image: ${excerpt}
Product line: ${args.productName}. 
${args.platform === 'tiktok' ? 'Style: punchy short-form energy, slightly wide-angle, traveler POV, golden hour or vibrant daylight.' : 'Style: polished lifestyle / travel Instagram Reel still, cinematic color grade, aspirational.'}
Photorealistic, high detail, 1:1 composition safe for square crop.`

  const res = await fetch(`${OPENAI_API_BASE}/v1/images/generations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: IMAGE_MODEL,
      prompt: prompt.replace(/\s+/g, ' ').trim(),
      size: '1024x1024',
      n: 1,
    }),
  })

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(errText || `Image API error ${res.status}`)
  }

  const json = (await res.json()) as { data?: { url?: string }[] }
  const url = json.data?.[0]?.url
  if (!url) throw new Error('No image URL returned')
  return url
}

export function buildCampaignMessages() {
  return [
    { role: 'system' as const, content: CAMPAIGN_SYSTEM_PROMPT },
    {
      role: 'user' as const,
      content:
        'Generate the campaign now. Be innovative: mix POV traveler memes, route-drop energy, and values-led eco framing. No fake awards or statistics.',
    },
  ]
}

export async function runCampaignStream(onChunk: (text: string) => void): Promise<string> {
  return streamChatCompletion(
    {
      model: GPT_MODEL,
      messages: buildCampaignMessages(),
      stream: true,
      temperature: 0.9,
    },
    onChunk,
  )
}
