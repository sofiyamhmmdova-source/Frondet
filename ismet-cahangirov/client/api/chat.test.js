import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import handler from './chat.js'

const originalFetch = globalThis.fetch
const originalApiKey = process.env.ANTHROPIC_API_KEY

afterEach(() => {
  globalThis.fetch = originalFetch
  if (originalApiKey === undefined) delete process.env.ANTHROPIC_API_KEY
  else process.env.ANTHROPIC_API_KEY = originalApiKey
})

function response() {
  return {
    code: 0,
    headers: {},
    body: null,
    setHeader(name, value) { this.headers[name] = value },
    status(code) { this.code = code; return this },
    json(body) { this.body = body; return this },
  }
}

function request(ip, messages, method = 'POST', extra = {}) {
  return {
    method,
    headers: { 'x-forwarded-for': ip, ...extra.headers },
    socket: {},
    body: { messages, ...extra.body },
  }
}

test('rejects unsupported methods and malformed or oversized messages', async () => {
  let res = response()
  await handler(request('test-method', [], 'GET'), res)
  assert.equal(res.code, 405)

  res = response()
  await handler(request('test-invalid', []), res)
  assert.equal(res.code, 400)

  res = response()
  await handler(request('test-large', [{ role: 'user', content: 'a'.repeat(6_001) }]), res)
  assert.equal(res.code, 400)

  res = response()
  await handler(request('test-payload', [{ role: 'user', content: 'Salam' }], 'POST', {
    headers: { 'content-length': String(65 * 1024) },
  }), res)
  assert.equal(res.code, 413)
})

test('keeps the key server-side and sends the fixed tutor prompt', async () => {
  process.env.ANTHROPIC_API_KEY = 'test-only-key'
  let sent
  globalThis.fetch = async (url, options) => {
    sent = { url, options }
    return { ok: true, json: async () => ({ content: [{ type: 'text', text: 'Salam!' }] }) }
  }

  const res = response()
  await handler(request('test-provider', [{ role: 'user', content: 'Salam' }], 'POST', {
    body: { context: { title: 'HTML quruluşu', lecture: 'Sənəd elementləri' } },
  }), res)

  assert.equal(res.code, 200)
  assert.equal(res.body.answer, 'Salam!')
  assert.equal(sent.url, 'https://api.anthropic.com/v1/messages')
  assert.equal(sent.options.headers['x-api-key'], 'test-only-key')
  assert.match(JSON.parse(sent.options.body).system, /Yalnız HTML, CSS, JavaScript/)
  assert.match(JSON.parse(sent.options.body).messages[0].content, /HTML quruluşu/)
  assert.equal(JSON.stringify(res.body).includes('test-only-key'), false)
})

test('returns a clear configuration error and limits repeated requests', async () => {
  delete process.env.ANTHROPIC_API_KEY
  for (let index = 0; index < 10; index += 1) {
    const res = response()
    await handler(request('test-rate-limit', [{ role: 'user', content: 'Salam' }]), res)
    assert.equal(res.code, 503)
    assert.match(res.body.error, /AI xidməti hələ qoşulmayıb/)
  }

  const res = response()
  await handler(request('test-rate-limit', [{ role: 'user', content: 'Salam' }]), res)
  assert.equal(res.code, 429)
  assert.ok(Number(res.headers['Retry-After']) > 0)
})
