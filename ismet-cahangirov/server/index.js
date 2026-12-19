require('dotenv').config()
const express = require('express')
const cors = require('cors')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { Pool } = require('pg')
const { v4: uuidv4 } = require('uuid')

const app = express()
const PORT = process.env.PORT || 5000
const JWT_SECRET = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? '' : 'ismet-cahangirov-secret-key')
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1)
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET production mühitində təyin edilməlidir')
}

const AI_MAX_HISTORY_MESSAGES = 12
const AI_MAX_MESSAGE_LENGTH = 2_000
const AI_MAX_IMAGE_BYTES = 8 * 1024 * 1024
const AI_IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const GROQ_MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b'
const GROQ_VISION_MODEL = process.env.GROQ_VISION_MODEL || 'qwen/qwen3.8-27b'

const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL })
  : null
if (!pool && process.env.NODE_ENV === 'production') {
  throw new Error('DATABASE_URL production mühitində təyin edilməlidir')
}

app.use(cors())
app.use('/api/ai/chat', express.json({ limit: '12mb' }))
app.use(express.json())

const users = pool ? null : [
  {
    id: 'admin-1',
    name: 'Admin',
    email: 'admin@ismet.dev',
    password: bcrypt.hashSync('admin123', 10),
    role: 'admin',
  },
]

const normalizeEmail = (email) => String(email).trim().toLowerCase()

const findUserByEmail = async (email) => {
  const normalizedEmail = normalizeEmail(email)
  if (!pool) {
    return users.find((user) => user.email.toLowerCase() === normalizedEmail)
  }

  const result = await pool.query(
    'SELECT id, name, email, password_hash AS password, role FROM users WHERE email = $1',
    [normalizedEmail],
  )
  return result.rows[0]
}

const createUser = async (user) => {
  if (!pool) {
    users.push(user)
    return
  }

  await pool.query(
    'INSERT INTO users (id, name, email, password_hash, role) VALUES ($1, $2, $3, $4, $5)',
    [user.id, user.name, normalizeEmail(user.email), user.password, user.role],
  )
}

const getUsers = async () => {
  if (!pool) return users.map(sanitizeUser)

  const result = await pool.query(
    'SELECT id, name, email, role FROM users ORDER BY created_at DESC',
  )
  return result.rows
}

const getUserCount = async () => {
  if (!pool) return users.length

  const result = await pool.query('SELECT COUNT(*) AS count FROM users')
  return Number(result.rows[0].count)
}

const setUserRole = async (id, role) => {
  if (!pool) {
    const user = users.find((item) => item.id === id)
    if (user) user.role = role
    return user
  }

  const result = await pool.query(
    'UPDATE users SET role = $2 WHERE id = $1 RETURNING id, name, email, role',
    [id, role],
  )
  return result.rows[0]
}

const initializeDatabase = async () => {
  if (!pool) return

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'student')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `)

  const adminEmail = process.env.ADMIN_EMAIL
  const adminPassword = process.env.ADMIN_PASSWORD
  if (adminEmail && adminPassword && !(await findUserByEmail(adminEmail))) {
    await createUser({
      id: uuidv4(),
      name: process.env.ADMIN_NAME || 'Admin',
      email: adminEmail,
      password: bcrypt.hashSync(adminPassword, 10),
      role: 'admin',
    })
  }
}

const courses = [
  {
    id: 'html',
    title: 'HTML',
    category: 'HTML',
    level: 'Başlanğıc',
    duration: '6 dərs',
    description: 'HTML structure, semantic tags, forms, accessibility, and practical layout foundations.',
    progress: 82,
    color: 'from-cyan-500 to-blue-600',
    videoUrl: 'https://youtu.be/wQVMi8F-H38?si=tL7lvRK-LXLgvy4_',
    lessons: ['Dərs 1', 'Dərs 2', 'Dərs 3', 'Dərs 4', 'Dərs 5', 'Dərs 6'],
  },
  {
    id: 'css',
    title: 'CSS',
    category: 'CSS',
    level: 'Başlanğıc',
    duration: '9 dərs',
    description: 'Typography, colors, Box Model, Flexbox, Grid, animations, media queries, variables, and responsive design.',
    progress: 76,
    color: 'from-violet-500 to-indigo-600',
    videoUrl: 'https://www.youtube.com/watch?v=K1FzMTpEjGM',
    lessons: ['Font, Background', 'Box Model', 'Flexbox', 'Grid', 'Figma Practice', 'Transforms', 'Animation', 'Pseudo', 'Media Queries'],
  },
  {
    id: 'js',
    title: 'JavaScript',
    category: 'JavaScript',
    level: 'Orta',
    duration: '12 dərs',
    description: 'Variables, loops, conditions, arrays, objects, functions, DOM interaction, and problem-solving exercises.',
    progress: 68,
    color: 'from-amber-500 to-orange-600',
    videoUrl: 'https://youtu.be/Ws5RJnX637k?si=7FwHjRpgLvZge-MH',
    lessons: ['Tailwind CSS', 'JS Variables', 'JS operatorlar', 'if-else / switch-case / ternary operator', 'alert, confirm, prompt', 'JS loops', 'JS string methods / loops practice', 'JS scope and function declaration', 'JS function expression and arrow function', 'Array and some array methods', 'JS object', 'JS array loop methods lesson 2'],
  },
  {
    id: 'advanced-js',
    title: 'Advanced JavaScript',
    category: 'Advanced JavaScript',
    level: 'İrəli',
    duration: '14 dərs',
    description: 'Array and object methods, Math and Date, DOM, event delegation, asynchronous JavaScript, and practice.',
    progress: 59,
    color: 'from-emerald-500 to-teal-600',
    videoUrl: 'https://www.youtube.com/watch?v=Cmmpqcz0omU',
    lessons: ['Array and Object Loop Methods', 'JS Math and Date', 'JS DOM lesson 1', 'JS DOM lesson 2', 'JS Event Delegation and Advanced DOM', 'JS Destructuring, Spread, Rest and Window Object', 'JS Data Transformation', 'Timers, Storage and Cookies', 'JS Promise', 'JS Async/Await and Closure', 'JS OOP', 'JS Prototype, Regex and ES Modules', 'JS Praktika 1', 'JS Praktika 2'],
  },
  {
    id: 'react',
    title: 'React',
    category: 'React',
    level: 'İrəli',
    duration: '12 dərs',
    description: 'Node.js, React, Redux Toolkit, RTK Query, React Router, and component libraries.',
    progress: 73,
    color: 'from-sky-500 to-blue-700',
    videoUrl: 'https://youtu.be/fzC1GsoxhNQ?si=-JmDKjthRCaaPPXw',
    lessons: ['Node.js', 'React VDOM, Components, Props', 'Conditional Rendering, Map, Key, useEffect', 'useRef and Form Validation', 'React Context and i18n', 'Redux Toolkit', 'RTK Query', 'Axios', 'Performance Optimization and Custom Hooks', 'React Router Declarative Mode', 'React Router Data Mode and Testing Library', 'React Component and Icon Libraries'],
  },
  {
    id: 'typescript',
    title: 'TypeScript',
    category: 'TypeScript',
    level: 'İrəli',
    duration: '2 dərs',
    description: 'Core TypeScript concepts, types, interfaces, and React + TypeScript integration for scalable apps.',
    progress: 55,
    color: 'from-blue-600 to-indigo-800',
    videoUrl: 'https://youtu.be/yBRSd5W5Pzk?si=TCBPHXqFsnbBHCMg',
    lessons: ['Fundamentals', 'React + TypeScript'],
  },
]

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
})

const getToken = (user) => jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' })

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null

  if (!token) {
    return res.status(401).json({ message: 'Token tapılmadı' })
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    req.user = decoded
    next()
  } catch (error) {
    return res.status(401).json({ message: 'Token etibarsızdır' })
  }
}

const adminMiddleware = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Admin icazəsi tələb olunur' })
  }
  next()
}

app.get('/api/health', async (_, res) => {
  if (pool) await pool.query('SELECT 1')
  res.json({
    status: 'ok',
    app: 'Fronded',
    aiProvider: 'groq',
    aiConfigured: Boolean(process.env.GROQ_API_KEY),
    aiModel: GROQ_MODEL,
    aiVisionModel: GROQ_VISION_MODEL,
  })
})

app.post('/api/ai/chat', async (req, res) => {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    return res.status(503).json({
      code: 'AI_NOT_CONFIGURED',
      message: 'Groq API is not configured on the server.',
    })
  }

  const { question, history = [], image } = req.body || {}
  const hasImage = image !== undefined
  const validImageShape = !hasImage || (
    typeof image === 'object'
    && image !== null
    && !Array.isArray(image)
    && typeof image.mimeType === 'string'
    && AI_IMAGE_MIME_TYPES.has(image.mimeType)
    && typeof image.data === 'string'
    && image.data.length > 0
    && image.data.length <= Math.ceil(AI_MAX_IMAGE_BYTES / 3) * 4
  )
  const imageBytes = validImageShape && hasImage ? Buffer.from(image.data, 'base64') : null
  if (imageBytes && imageBytes.length > AI_MAX_IMAGE_BYTES) {
    return res.status(413).json({
      code: 'AI_IMAGE_TOO_LARGE',
      message: 'Images must be no larger than 8 MB.',
    })
  }
  if (hasImage && (!validImageShape || !imageBytes?.length || imageBytes.toString('base64') !== image.data)) {
    return res.status(400).json({
      code: 'INVALID_AI_IMAGE',
      message: 'The image must be a valid JPEG, PNG, or WebP file.',
    })
  }

  const validHistory = Array.isArray(history)
    && history.length <= AI_MAX_HISTORY_MESSAGES
    && history.every((message, index) => (
      typeof message?.text === 'string'
      && message.text.trim().length > 0
      && message.text.length <= AI_MAX_MESSAGE_LENGTH
      && message.role === (index % 2 === 0 ? 'user' : 'assistant')
    ))
  if (
    typeof question !== 'string'
    || !question.trim()
    || question.length > AI_MAX_MESSAGE_LENGTH
    || !validHistory
  ) {
    return res.status(400).json({
      code: 'INVALID_AI_REQUEST',
      message: 'A question and valid conversation history are required.',
    })
  }

  const model = hasImage ? GROQ_VISION_MODEL : GROQ_MODEL
  if (!/^[\w./-]+$/.test(model)) {
    console.error('Groq model configuration contains unsupported characters.')
    return res.status(500).json({
      code: 'AI_UPSTREAM_ERROR',
      message: 'Groq model configuration is invalid.',
    })
  }

  const messages = [{
    role: 'system',
    content: 'You are FRONDED’s educational AI assistant. Answer in the same language as the latest question. Help with frontend development, programming, and FRONDED courses in HTML, CSS, JavaScript, Advanced JavaScript, React, and TypeScript. Be clear, accurate, and concise. If a question is unrelated, politely explain that you focus on frontend learning.',
  }, ...history.map((message) => ({
    role: message.role,
    content: message.text.trim(),
  }))]
  const userContent = [{ type: 'text', text: question.trim() }]
  if (hasImage) {
    userContent.push({
      type: 'image_url',
      image_url: { url: `data:${image.mimeType};base64,${image.data}` },
    })
  }
  messages.push({ role: 'user', content: hasImage ? userContent : question.trim() })

  let response
  try {
    response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        max_completion_tokens: 1_024,
        stream: false,
      }),
      signal: AbortSignal.timeout(30_000),
    })
  } catch (error) {
    console.error('Groq API request failed:', error)
    return res.status(502).json({
      code: 'AI_NETWORK_ERROR',
      message: 'Groq could not be reached.',
    })
  }

  let result
  try {
    result = await response.json()
  } catch (error) {
    console.error('Groq API returned invalid JSON:', error)
    return res.status(502).json({
      code: 'AI_PROVIDER_ERROR',
      message: 'Groq returned an invalid response.',
    })
  }

  if (!response.ok) {
    console.error(`Groq API returned HTTP ${response.status}:`, result?.error?.message || 'Unknown provider error')
    if (response.status === 429) {
      return res.status(429).json({
        code: 'AI_QUOTA_EXCEEDED',
        message: 'Groq API quota or rate limit was reached.',
      })
    }
    if (response.status === 401 || response.status === 403) {
      return res.status(503).json({
        code: 'AI_AUTH_FAILED',
        message: 'Groq rejected the configured API key.',
      })
    }
    if (response.status >= 500) {
      return res.status(502).json({
        code: 'AI_PROVIDER_ERROR',
        message: 'Groq returned a server error.',
      })
    }
    return res.status(502).json({
      code: 'AI_UPSTREAM_ERROR',
      message: 'Groq could not generate a response.',
    })
  }

  const responseContent = result.choices?.[0]?.message?.content
  const answer = typeof responseContent === 'string'
    ? responseContent.trim()
    : Array.isArray(responseContent)
      ? responseContent.map((part) => typeof part?.text === 'string' ? part.text : '').join('').trim()
      : ''
  if (!answer) {
    console.error('Groq API response contained no text candidate.')
    return res.status(502).json({
      code: 'AI_UPSTREAM_ERROR',
      message: 'Groq returned no text response.',
    })
  }

  res.json({ answer })
})

app.post('/api/auth/register', async (req, res, next) => {
  const { name, email, password } = req.body || {}
  const displayName = typeof name === 'string' ? name.trim() : ''
  const emailAddress = typeof email === 'string' ? normalizeEmail(email) : ''

  if (!displayName || !emailAddress || typeof password !== 'string' || !password) {
    return res.status(400).json({ message: 'Ad, email və şifrə mütləqdir' })
  }

  const existing = await findUserByEmail(emailAddress)
  if (existing) {
    return res.status(409).json({ message: 'Bu email artıq qeydiyyatdan keçib' })
  }

  const newUser = {
    id: uuidv4(),
    name: displayName,
    email: emailAddress,
    password: bcrypt.hashSync(password, 10),
    role: 'student',
  }

  try {
    await createUser(newUser)
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ message: 'Bu email artıq qeydiyyatdan keçib' })
    }
    return next(error)
  }

  res.status(201).json({
    token: getToken(newUser),
    user: sanitizeUser(newUser),
  })
})

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {}

  if (!email || !password) {
    return res.status(400).json({ message: 'Email və şifrə tələb olunur' })
  }

  const user = await findUserByEmail(email)
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ message: 'Email və ya şifrə yanlışdır' })
  }

  res.json({
    token: getToken(user),
    user: sanitizeUser(user),
  })
})

app.get('/api/courses', (_, res) => {
  res.json(courses)
})

app.get('/api/courses/:id', (req, res) => {
  const course = courses.find((item) => item.id === req.params.id)
  if (!course) {
    return res.status(404).json({ message: 'Dərs tapılmadı' })
  }
  res.json(course)
})

app.get('/api/dashboard', authMiddleware, async (req, res) => {
  const stats = [
    { label: 'Ümumi tələbə', value: String(await getUserCount()) },
    { label: 'Aktiv dərslər', value: String(courses.length) },
    { label: 'Admin', value: req.user.role === 'admin' ? 'Aktiv' : 'Məhdud' },
    { label: 'Status', value: 'Hazır' },
  ]

  res.json({
    stats,
    recentUsers: (await getUsers()).slice(0, 5),
  })
})

app.get('/api/admin/users', authMiddleware, adminMiddleware, async (_, res) => {
  res.json(await getUsers())
})

app.patch('/api/admin/users/:id/role', authMiddleware, adminMiddleware, async (req, res) => {
  const { role } = req.body || {}
  if (!['admin', 'student'].includes(role)) {
    return res.status(400).json({ message: 'Yanlış rol' })
  }

  const target = await setUserRole(req.params.id, role)
  if (!target) return res.status(404).json({ message: 'İstifadəçi tapılmadı' })

  res.json({ message: 'Rol dəyişdirildi', user: sanitizeUser(target) })
})

app.use((error, _, res, next) => {
  console.error('API sorğusu uğursuz oldu:', error)
  if (res.headersSent) return next(error)
  res.status(500).json({ message: 'Server xətası' })
})

const startServer = async () => {
  await initializeDatabase()
  return app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`)
  })
}

if (require.main === module) {
  startServer().catch(async (error) => {
    console.error('Server başlatmaq mümkün olmadı:', error)
    if (pool) await pool.end()
    process.exitCode = 1
  })
}

module.exports = { app, startServer }
