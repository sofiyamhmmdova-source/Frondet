const WINDOW_MS = 60_000
const MAX_REQUESTS = 10
const MAX_MESSAGES = 12
const MAX_MESSAGE_LENGTH = 6_000
const MAX_TOTAL_LENGTH = 16_000
const MAX_BODY_BYTES = 64 * 1024
const MAX_TRACKED_IPS = 2_000
const rateBuckets = new Map()

const SYSTEM_PROMPT = 'Sən FRONDET saytının frontend müəllimisən. Yalnız HTML, CSS, JavaScript haqqında cavab ver. Cavabları qısa, sadə və Azərbaycan dilində yaz. Həll yolunu birbaşa vermək əvəzinə əvvəlcə istiqamət göstər.'

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for']
  const firstForwarded = Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0]
  return firstForwarded?.trim() || req.socket?.remoteAddress || 'unknown'
}

function takeRateLimit(ip, now = Date.now()) {
  const cutoff = now - WINDOW_MS
  for (const [key, timestamps] of rateBuckets) {
    const active = timestamps.filter((timestamp) => timestamp > cutoff)
    if (active.length) rateBuckets.set(key, active)
    else rateBuckets.delete(key)
  }

  if (!rateBuckets.has(ip) && rateBuckets.size >= MAX_TRACKED_IPS) {
    return { allowed: false, retryAfter: 60 }
  }
  const timestamps = (rateBuckets.get(ip) ?? []).filter((timestamp) => timestamp > cutoff)
  if (timestamps.length >= MAX_REQUESTS) {
    return { allowed: false, retryAfter: Math.max(1, Math.ceil((timestamps[0] + WINDOW_MS - now) / 1000)) }
  }
  timestamps.push(now)
  rateBuckets.set(ip, timestamps)
  return { allowed: true, retryAfter: 0 }
}

function readBody(body) {
  if (typeof body === 'string') {
    try {
      return JSON.parse(body)
    } catch {
      return null
    }
  }
  return body && typeof body === 'object' && !Array.isArray(body) ? body : null
}

function validateMessages(value) {
  if (!Array.isArray(value) || value.length < 1 || value.length > MAX_MESSAGES) return null
  let totalLength = 0
  const messages = []
  for (const item of value) {
    if (!item || !['user', 'assistant'].includes(item.role) || typeof item.content !== 'string') return null
    const content = item.content.trim()
    if (!content || content.length > MAX_MESSAGE_LENGTH) return null
    totalLength += content.length
    if (totalLength > MAX_TOTAL_LENGTH) return null
    messages.push({ role: item.role, content })
  }
  if (messages[messages.length - 1].role !== 'user') return null
  return messages
}

function lessonContext(value) {
  if (!value || typeof value !== 'object') return ''
  const title = typeof value.title === 'string' ? value.title.trim().slice(0, 160) : ''
  const lecture = typeof value.lecture === 'string' ? value.lecture.trim().slice(0, 1_200) : ''
  if (!title && !lecture) return ''
  return `\n\nDərs konteksti (yalnız mövzuya uyğun olduqda istifadə et):\n${title}\n${lecture}`
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Bu ünvan yalnız POST sorğularını qəbul edir.' })
  }

  const contentLength = Number(req.headers['content-length'] ?? 0)
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return res.status(413).json({ error: 'Sorğu çox böyükdür. Mesajı qısaldıb yenidən göndər.' })
  }

  const limit = takeRateLimit(getClientIp(req))
  if (!limit.allowed) {
    res.setHeader('Retry-After', String(limit.retryAfter))
    return res.status(429).json({ error: 'Sorğu limiti dolub. Bir az gözlə və yenidən cəhd et.' })
  }

  const body = readBody(req.body)
  const messages = validateMessages(body?.messages)
  if (!messages) {
    return res.status(400).json({ error: 'Mesaj boşdur, həddən artıq uzundur və ya formatı düzgün deyil.' })
  }

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    return res.status(503).json({ error: 'AI xidməti hələ qoşulmayıb. Bir az sonra yenidən yoxla.' })
  }

  const context = lessonContext(body.context)
  const requestMessages = messages.map((message, index) => (
    index === messages.length - 1 && context
      ? { ...message, content: `${message.content}${context}` }
      : message
  ))
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 20_000)

  try {
    const response = await globalThis.fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'anthropic-version': '2023-06-01',
        'x-api-key': apiKey,
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5',
        max_tokens: 800,
        system: SYSTEM_PROMPT,
        messages: requestMessages,
      }),
      signal: controller.signal,
    })

    if (!response.ok) {
      if (response.status === 429) {
        res.setHeader('Retry-After', '30')
        return res.status(429).json({ error: 'AI sorğu limiti müvəqqəti dolub. Bir az sonra yenidən yoxla.' })
      }
      console.error(`Anthropic API sorğusu uğursuz oldu: HTTP ${response.status}`)
      return res.status(503).json({ error: 'AI cavab verə bilmədi. Bir az sonra yenidən cəhd et.' })
    }

    const result = await response.json()
    const answer = Array.isArray(result.content)
      ? result.content.filter((part) => part.type === 'text').map((part) => part.text).join('\n').trim()
      : ''
    if (!answer) {
      return res.status(502).json({ error: 'AI boş cavab göndərdi. Sualını bir az dəyişib yenidən yoxla.' })
    }
    return res.status(200).json({ answer })
  } catch (error) {
    if (error?.name === 'AbortError') {
      return res.status(504).json({ error: 'AI cavabı gecikir. Bir az sonra yenidən cəhd et.' })
    }
    console.error('Anthropic API ilə əlaqə qurmaq mümkün olmadı.')
    return res.status(503).json({ error: 'AI xidməti ilə əlaqə qurmaq mümkün olmadı. Bir az sonra yenidən cəhd et.' })
  } finally {
    clearTimeout(timeout)
  }
}
