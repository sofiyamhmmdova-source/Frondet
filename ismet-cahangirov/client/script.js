import lessonCatalog from './src/data/lessonCatalog.json'

const COURSE_NAMES = {
  html: 'HTML',
  css: 'CSS',
  js: 'JavaScript',
  'advanced-js': 'Qabaqcıl JavaScript',
  react: 'React',
  typescript: 'TypeScript',
}

const COURSE_LEVELS = {
  html: 'Başlanğıc',
  css: 'Başlanğıc',
  js: 'Orta',
  'advanced-js': 'İrəli',
  react: 'İrəli',
  typescript: 'İrəli',
}

const AZERBAIJANI_TITLES = {
  'css-foundations': 'Şrift, fon, rəng və tipoqrafiya',
  'css-box-model': 'Box Model və mövqeləndirmə',
  'css-flexbox': 'Flexbox ilə düzülüş',
  'css-grid': 'CSS Grid',
  'css-figma': 'Maket üzrə praktika',
  'css-transform': 'Transform və filtrlər',
  'css-animation': 'CSS animasiyaları və keçidlər',
  'css-pseudo-variables': 'Pseudo seçicilər və CSS dəyişənləri',
  'css-media-queries': 'Media query-lər',
  'js-tailwind': 'Tailwind CSS-ə giriş',
  'js-variables': 'JavaScript dəyişənləri',
  'js-operators': 'JavaScript operatorları',
  'js-conditionals': 'Şərt operatorları',
  'js-dialogs': 'Dialoq pəncərələri: alert, confirm, prompt',
  'js-loops': 'Dövrlər',
  'js-strings': 'Mətn metodları və dövrlərlə praktika',
  'js-functions': 'Funksiyalar və görünmə sahəsi',
  'js-arrow-functions': 'Funksiya ifadələri və ox funksiyaları',
  'js-arrays': 'Massivlər və onların metodları',
  'js-objects': 'Obyektlər',
  'js-iteration': 'Massiv metodları ilə iterasiya',
  'advanced-array-loops': 'Massiv və obyektlərdə dövr metodları',
  'advanced-math-date': 'Math və Date obyektləri',
  'advanced-dom-1': 'DOM elementlərini seçmək',
  'advanced-dom-2': 'DOM hadisələri',
  'advanced-delegation': 'Hadisə delegasiyası və DOM',
  'advanced-window-spread': 'Destructuring, Spread, Rest və Window',
  'advanced-transform': 'Məlumatların çevrilməsi',
  'advanced-timers': 'Timer-lər, yaddaş və kukilər',
  'advanced-promises': 'Promise ilə asinxron kod',
  'advanced-async': 'Async/Await və Closure',
  'advanced-oop': 'Obyekt yönümlü proqramlaşdırma',
  'advanced-modules-regex': 'Prototype, Regex və ES Modules',
  'advanced-practice-1': 'JavaScript praktikası — 1',
  'advanced-practice-2': 'JavaScript praktikası — 2',
  'react-intro': 'Node.js-ə giriş',
  'react-components-props': 'React komponentləri, props və birləşdirmə',
  'react-effect': 'Şərti göstərim, Map, Key və useEffect',
  'react-forms': 'useRef və formaların yoxlanması',
  'react-context': 'React Context və çoxdillilik',
  'react-redux': 'Redux Toolkit ilə vəziyyətin idarəsi',
  'react-api': 'RTK Query ilə API sorğuları',
  'react-axios': 'React layihəsində Axios',
  'react-performance': 'React performansı və xüsusi Hook-lar',
  'react-router': 'React Router ilə səhifə keçidləri',
  'react-router-data': 'React Router Data və testlər',
  'react-project': 'React komponent və ikon kitabxanaları',
  'typescript-react': 'React və TypeScript',
}

const lessons = lessonCatalog.courses.flatMap((course) => course.topics.map((topic, index) => ({
  ...topic,
  index,
  courseId: course.id,
  courseTitle: COURSE_NAMES[course.id] ?? course.title,
  level: COURSE_LEVELS[course.id] ?? 'Başlanğıc',
  title: AZERBAIJANI_TITLES[topic.id] ?? topic.title,
  videoUrl: course.videoUrl ?? '',
  starterCode: course.starterCode ?? { html: '', css: '', javascript: '' },
})))
const LESSON_IDS = new Set(lessons.map((lesson) => lesson.id))

const COMPLETED_KEY = 'frondet-completed-lessons'
const THEME_KEY = 'frondet-theme'
const CHAT_KEY = 'frondet-ai-chat'
const PENDING_AI_KEY = 'frondet-ai-pending'
const CODE_PREFIX = 'frondet-code-'
const FILES = ['html', 'css', 'javascript']
const FILE_LABELS = { html: 'index.html', css: 'style.css', javascript: 'script.js' }
let storageNoticeShown = false

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value === null ? fallback : JSON.parse(value)
  } catch (error) {
    console.error(`Yerli yaddaşdan "${key}" oxunmadı.`, error)
    return fallback
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.error(`Yerli yaddaşa "${key}" yazılmadı.`, error)
    if (!storageNoticeShown) {
      storageNoticeShown = true
      showToast('Brauzer yaddaşına yazmaq mümkün olmadı. Yaddaş icazələrini yoxla.')
    }
    return false
  }
}

function getCompletedIds() {
  const value = readStorage(COMPLETED_KEY, [])
  return Array.isArray(value) ? value.filter((id) => typeof id === 'string' && LESSON_IDS.has(id)) : []
}

function showToast(message) {
  let region = document.querySelector('.toast-region')
  if (!region) {
    region = document.createElement('div')
    region.className = 'toast-region'
    region.setAttribute('role', 'status')
    region.setAttribute('aria-live', 'polite')
    document.body.append(region)
  }
  const toast = document.createElement('div')
  toast.className = 'toast'
  toast.textContent = message
  region.append(toast)
  window.setTimeout(() => toast.remove(), 4200)
}

function renderShell() {
  const page = document.body.dataset.page
  const header = document.querySelector('#site-header')
  const footer = document.querySelector('#site-footer')
  if (!header || !footer) return

  const links = [
    { href: '/index.html', label: 'Ana səhifə', page: 'home' },
    { href: '/lessons.html', label: 'Dərslər', page: 'lessons' },
    { href: '/ai.html', label: 'AI müəllim', page: 'ai' },
    { href: '/about.html', label: 'Haqqında', page: 'about' },
  ]
  const nav = links.map((link) => `<a href="${link.href}"${link.page === page ? ' aria-current="page"' : ''}>${link.label}</a>`).join('')

  header.className = 'site-header'
  header.innerHTML = `
    <div class="site-header-inner">
      <a class="brand" href="/index.html" aria-label="FRONDET — ana səhifə"><span class="brand-mark" aria-hidden="true">F</span><span>FRONDET</span></a>
      <nav class="site-nav" aria-label="Əsas naviqasiya">${nav}</nav>
      <div class="header-actions">
        <button type="button" class="theme-toggle" id="theme-toggle" aria-label="Rəng rejimini dəyiş">☼ <span class="theme-label">İşıqlı</span></button>
        <button type="button" class="icon-button menu-toggle" id="menu-toggle" aria-label="Menyunu aç" aria-expanded="false" aria-controls="mobile-navigation"><span aria-hidden="true">☰</span></button>
      </div>
      <nav id="mobile-navigation" class="mobile-nav" aria-label="Mobil naviqasiya" hidden>${nav}</nav>
    </div>`

  footer.className = 'site-footer'
  footer.innerHTML = `
    <div class="site-footer-inner">
      <a class="brand" href="/index.html"><span class="brand-mark" aria-hidden="true">F</span><span>FRONDET</span></a>
      <p>Dərslər hamıya pulsuzdur.</p>
      <nav class="footer-links" aria-label="Əlavə keçidlər"><a href="/lessons.html">Dərslər</a><a href="/ai.html">AI müəllim</a><a href="/about.html">Haqqında</a></nav>
      <span>© ${new Date().getFullYear()} FRONDET</span>
    </div>`

  let isLight = false
  try {
    isLight = localStorage.getItem(THEME_KEY) === 'light'
  } catch (error) {
    console.error('Rəng rejimini brauzer yaddaşından oxumaq mümkün olmadı.', error)
  }
  document.body.classList.toggle('theme-light', isLight)
  updateThemeButton()

  document.querySelector('#theme-toggle')?.addEventListener('click', () => {
    const nextIsLight = !document.body.classList.contains('theme-light')
    document.body.classList.toggle('theme-light', nextIsLight)
    try {
      localStorage.setItem(THEME_KEY, nextIsLight ? 'light' : 'dark')
    } catch (error) {
      console.error('Rəng rejimi yadda saxlanmadı.', error)
      showToast('Rəng rejimini yadda saxlamaq mümkün olmadı.')
    }
    updateThemeButton()
  })

  const toggle = document.querySelector('#menu-toggle')
  const mobileNav = document.querySelector('#mobile-navigation')
  toggle?.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true'
    toggle.setAttribute('aria-expanded', String(!isOpen))
    toggle.setAttribute('aria-label', isOpen ? 'Menyunu aç' : 'Menyunu bağla')
    mobileNav.hidden = isOpen
    mobileNav.classList.toggle('is-open', !isOpen)
  })
  mobileNav?.addEventListener('click', (event) => {
    if (event.target instanceof HTMLAnchorElement) closeMobileMenu(toggle, mobileNav)
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') {
      closeMobileMenu(toggle, mobileNav)
      toggle.focus()
    }
  })
}

function closeMobileMenu(toggle, nav) {
  if (!toggle || !nav) return
  toggle.setAttribute('aria-expanded', 'false')
  toggle.setAttribute('aria-label', 'Menyunu aç')
  nav.hidden = true
  nav.classList.remove('is-open')
}

function updateThemeButton() {
  const button = document.querySelector('#theme-toggle')
  if (!button) return
  const isLight = document.body.classList.contains('theme-light')
  button.innerHTML = isLight
    ? '☾ <span class="theme-label">Tünd</span>'
    : '☼ <span class="theme-label">İşıqlı</span>'
  button.setAttribute('aria-label', isLight ? 'Tünd rejimə keç' : 'İşıqlı rejimə keç')
}

function setupReveal() {
  const main = document.querySelector('main')
  if (main) main.classList.add('page-enter')
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return

  const targets = document.querySelectorAll('[data-reveal]')
  if (!targets.length) return
  document.documentElement.classList.add('reveal-ready')
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      entry.target.classList.add('is-visible')
      observer.unobserve(entry.target)
    })
  }, { threshold: 0, rootMargin: '0px 0px -5% 0px' })
  targets.forEach((target) => observer.observe(target))
}

function setProgress(track, bar, value, copy, completedCount, totalCount) {
  if (!track || !bar || !value) return
  const percent = totalCount ? Math.round((completedCount / totalCount) * 100) : 0
  bar.style.width = `${percent}%`
  value.textContent = `${percent}%`
  track.setAttribute('aria-valuenow', String(percent))
  if (copy) copy.textContent = `${completedCount} / ${totalCount} dərs tamamlanıb`
}

function renderHome() {
  const button = document.querySelector('#demo-button')
  button?.addEventListener('click', () => {
    const feedback = document.querySelector('#demo-feedback')
    if (feedback) feedback.textContent = 'İşlədi ✓'
  })

  const preview = document.querySelector('#home-lesson-preview')
  if (preview) {
    preview.replaceChildren()
    lessons.slice(0, 6).forEach((lesson, index) => {
      const link = document.createElement('a')
      link.className = 'home-lesson-row'
      link.href = `/lesson.html?id=${encodeURIComponent(lesson.id)}`
      const number = makeElement('span', 'lesson-index', String(index + 1).padStart(2, '0'))
      const details = document.createElement('span')
      const title = makeElement('strong', '', lesson.title)
      const meta = makeElement('small', '', `${lesson.courseTitle} · ${lesson.level}`)
      details.append(title, meta)
      const arrow = makeElement('span', 'row-arrow', '↗')
      arrow.setAttribute('aria-hidden', 'true')
      link.append(number, details, arrow)
      preview.append(link)
    })
  }

  const completed = getCompletedIds().length
  setProgress(
    document.querySelector('.home-progress .progress-track'),
    document.querySelector('#home-progress-bar'),
    document.querySelector('#home-progress-value'),
    document.querySelector('#home-progress-copy'),
    completed,
    lessons.length,
  )
}

function renderCatalog() {
  const grid = document.querySelector('#lesson-grid')
  if (!grid) return
  const search = document.querySelector('#lesson-search')
  const filter = document.querySelector('#level-filter')
  const count = document.querySelector('#lesson-count')
  const empty = document.querySelector('#empty-lessons')
  const completed = new Set(getCompletedIds())
  setProgress(
    document.querySelector('.catalog-progress .progress-track'),
    document.querySelector('#catalog-progress-bar'),
    document.querySelector('#catalog-progress-value'),
    document.querySelector('#catalog-progress-copy'),
    completed.size,
    lessons.length,
  )

  const draw = () => {
    const query = search.value.trim().toLocaleLowerCase('az')
    const level = filter.value
    const visible = lessons.filter((lesson) => {
      const text = `${lesson.title} ${lesson.courseTitle} ${lesson.lecture}`.toLocaleLowerCase('az')
      return (!query || text.includes(query)) && (level === 'all' || lesson.level === level)
    })
    grid.replaceChildren()
    visible.forEach((lesson) => {
      const card = document.createElement('a')
      card.className = 'lesson-card'
      card.href = `/lesson.html?id=${encodeURIComponent(lesson.id)}`
      card.dataset.reveal = ''
      const top = makeElement('span', 'lesson-card-top')
      const course = makeElement('span', 'course-pill', lesson.courseTitle)
      const levelPill = makeElement('span', 'level-pill', lesson.level)
      top.append(course, levelPill)
      const title = makeElement('h3', '', lesson.title)
      const description = makeElement('p', '', lesson.lecture)
      const bottom = makeElement('span', 'lesson-card-bottom')
      bottom.append(
        makeElement('span', '', `${String(lesson.index + 1).padStart(2, '0')} · ${lesson.courseTitle}`),
        makeElement('span', completed.has(lesson.id) ? 'lesson-completed' : '', completed.has(lesson.id) ? '✓ Tamamlanıb' : 'Dərsə keç ↗'),
      )
      card.append(top, title, description, bottom)
      grid.append(card)
    })
    count.textContent = `${visible.length} dərs`
    empty.hidden = visible.length > 0
    if (document.documentElement.classList.contains('reveal-ready')) {
      grid.querySelectorAll('[data-reveal]').forEach((target) => target.classList.add('is-visible'))
    }
  }

  search.addEventListener('input', draw)
  filter.addEventListener('change', draw)
  draw()
}

function renderLesson() {
  const id = new URLSearchParams(window.location.search).get('id')
  const lesson = lessons.find((item) => item.id === id)
  if (!lesson) {
    document.querySelector('#lesson-layout').hidden = true
    document.querySelector('#lesson-missing').hidden = false
    return
  }

  document.title = `${lesson.title} — FRONDET`
  document.querySelector('#breadcrumb-course').textContent = lesson.courseTitle
  renderLessonSidebar(lesson)

  const content = document.querySelector('#lesson-content')
  content.replaceChildren()
  const heading = makeElement('section', 'lesson-main-heading glass-panel')
  heading.dataset.reveal = ''
  heading.append(
    makeElement('p', 'eyebrow', `${lesson.courseTitle} · ${lesson.level}`),
    makeElement('h1', '', lesson.title),
    makeElement('p', '', lesson.lecture),
  )
  const meta = makeElement('div', 'lesson-meta')
  meta.append(makeElement('span', 'course-pill', lesson.courseTitle), makeElement('span', 'level-pill', lesson.level))
  heading.append(meta)

  const actions = makeElement('div', 'lesson-quick-actions')
  const askAi = makeElement('a', 'button button-primary', 'AI-dən soruş ↗')
  askAi.href = `/ai.html?lesson=${encodeURIComponent(lesson.id)}`
  const review = makeElement('button', 'button button-quiet', 'Kodumu yoxla')
  review.type = 'button'
  review.dataset.reviewCode = ''
  actions.append(askAi, review)
  heading.append(actions)
  content.append(heading)

  const article = makeElement('article', 'lesson-article glass-panel')
  article.dataset.reveal = ''
  article.append(makeElement('h2', '', 'Mövzunun izahı'), makeElement('p', '', lesson.lecture))
  article.append(makeElement('p', 'lesson-task-copy', `Tapşırıq: ${lesson.task}`))
  if (lesson.videoUrl) {
    const videoUrl = toYoutubeEmbedUrl(lesson.videoUrl)
    if (videoUrl) {
      const video = makeElement('div', 'video-wrap')
      const iframe = document.createElement('iframe')
      iframe.src = videoUrl
      iframe.title = `${lesson.courseTitle}: ${lesson.title} — video dərs`
      iframe.loading = 'lazy'
      iframe.referrerPolicy = 'strict-origin-when-cross-origin'
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
      iframe.allowFullscreen = true
      video.append(iframe)
      article.append(video)
    }
  }
  content.append(article)

  const editor = buildEditor(lesson)
  content.append(editor.element)
  const task = buildTask(lesson, editor.getCode)
  content.append(task)
  content.append(buildLessonPagination(lesson))

  review.addEventListener('click', () => {
    const code = FILES.map((file) => `// ${FILE_LABELS[file]}\n${editor.getCode()[file]}`).join('\n\n')
    if (code.length > 4_500) {
      showToast('AI yoxlaması üçün kodu 4 500 simvoldan qısa et.')
      return
    }
    try {
      sessionStorage.setItem(PENDING_AI_KEY, JSON.stringify({
        lessonId: lesson.id,
        prompt: 'Kodumu yoxla. Xətaları sadə dillə izah et, sonra düzəliş üçün əvvəlcə istiqamət göstər.',
        code,
      }))
    } catch (error) {
      console.error('Kod AI söhbətinə ötürülmədi.', error)
      showToast('Kodu AI söhbətinə ötürmək mümkün olmadı.')
      return
    }
    window.location.href = `/ai.html?lesson=${encodeURIComponent(lesson.id)}`
  })
}

function renderLessonSidebar(activeLesson) {
  const sidebar = document.querySelector('#lesson-sidebar')
  sidebar.replaceChildren(makeElement('h2', '', 'Dərs mövzuları'))
  lessonCatalog.courses.forEach((course) => {
    const courseTitle = makeElement('p', 'sidebar-course-title', COURSE_NAMES[course.id] ?? course.title)
    sidebar.append(courseTitle)
    course.topics.forEach((topic, index) => {
      const title = AZERBAIJANI_TITLES[topic.id] ?? topic.title
      const link = makeElement('a', 'sidebar-lesson')
      link.href = `/lesson.html?id=${encodeURIComponent(topic.id)}`
      if (topic.id === activeLesson.id) link.setAttribute('aria-current', 'page')
      link.append(makeElement('span', 'lesson-index', String(index + 1).padStart(2, '0')), makeElement('span', '', title))
      sidebar.append(link)
    })
  })
}

function buildEditor(lesson) {
  const panel = makeElement('section', 'editor-panel glass-panel')
  panel.dataset.reveal = ''
  const heading = makeElement('div', 'editor-heading')
  const titleCopy = document.createElement('div')
  titleCopy.append(makeElement('h2', '', 'Canlı kod redaktoru'), makeElement('p', '', 'Kodu dəyiş — nəticə ayrıca, təhlükəsiz pəncərədə yenilənəcək.'))
  const actions = makeElement('div', 'editor-actions')
  const run = makeElement('button', 'button button-primary', 'İşə sal')
  run.type = 'button'
  run.dataset.run = ''
  const copy = makeElement('button', 'button button-quiet', 'Kodu köçür')
  copy.type = 'button'
  copy.dataset.copy = ''
  const reset = makeElement('button', 'button button-quiet', 'Sıfırla')
  reset.type = 'button'
  reset.dataset.reset = ''
  actions.append(run, copy, reset)
  heading.append(titleCopy, actions)

  const tabs = makeElement('div', 'editor-tabs')
  tabs.setAttribute('role', 'tablist')
  tabs.setAttribute('aria-label', 'Kod faylları')
  const fields = {}
  const saved = readStorage(`${CODE_PREFIX}${lesson.id}`, {})
  FILES.forEach((file, index) => {
    const tab = makeElement('button', 'editor-tab', FILE_LABELS[file])
    tab.type = 'button'
    tab.id = `tab-${file}`
    tab.setAttribute('role', 'tab')
    tab.setAttribute('aria-selected', String(index === 0))
    tab.setAttribute('aria-controls', `editor-${file}`)
    tab.tabIndex = index === 0 ? 0 : -1
    tabs.append(tab)

    const textarea = document.createElement('textarea')
    textarea.className = 'editor-textarea'
    textarea.id = `editor-${file}`
    textarea.setAttribute('role', 'tabpanel')
    textarea.setAttribute('aria-labelledby', tab.id)
    textarea.setAttribute('aria-label', `${FILE_LABELS[file]} kodu`)
    textarea.spellcheck = false
    textarea.autocapitalize = 'off'
    textarea.autocomplete = 'off'
    textarea.hidden = index !== 0
    textarea.value = typeof saved[file] === 'string' ? saved[file] : lesson.starterCode[file] ?? ''
    fields[file] = textarea
  })
  const status = makeElement('span', '')
  status.id = 'editor-status'
  status.setAttribute('role', 'status')
  const bottom = makeElement('div', 'editor-bottom')
  bottom.append(makeElement('span', '', 'Kod bu brauzerdə avtomatik saxlanır.'), status)
  const resultTitle = makeElement('h2', '')
  resultTitle.style.marginTop = '22px'
  resultTitle.textContent = 'Nəticə'
  const frame = document.createElement('iframe')
  frame.className = 'preview-frame'
  frame.title = 'Yazdığın kodun nəticəsi'
  frame.setAttribute('sandbox', 'allow-scripts')
  frame.setAttribute('loading', 'lazy')
  frame.referrerPolicy = 'no-referrer'

  panel.append(heading, tabs, ...Object.values(fields), bottom, resultTitle, frame)
  let activeFile = 'html'
  let timeout

  const getCode = () => Object.fromEntries(FILES.map((file) => [file, fields[file].value]))
  const runPreview = (announce = true) => {
    const code = getCode()
    const safeScript = code.javascript.replace(/<\/script/gi, '<\\/script')
    const csp = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; frame-src 'none'"
    frame.srcdoc = `<!doctype html><html lang="az"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${code.css}</style></head><body>${code.html}<script>${safeScript}</script></body></html>`
    if (announce) status.textContent = 'Nəticə yeniləndi.'
  }
  const save = () => writeStorage(`${CODE_PREFIX}${lesson.id}`, getCode())

  tabs.addEventListener('click', (event) => {
    const tab = event.target.closest('[role="tab"]')
    if (!tab) return
    activeFile = FILES.find((file) => `tab-${file}` === tab.id) ?? 'html'
    FILES.forEach((file) => {
      const isActive = file === activeFile
      tabs.querySelector(`#tab-${file}`).setAttribute('aria-selected', String(isActive))
      tabs.querySelector(`#tab-${file}`).tabIndex = isActive ? 0 : -1
      fields[file].hidden = !isActive
    })
    fields[activeFile].focus()
  })
  tabs.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const currentIndex = FILES.indexOf(activeFile)
    const nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? FILES.length - 1
      : (currentIndex + (event.key === 'ArrowRight' ? 1 : FILES.length - 1)) % FILES.length
    tabs.querySelector(`#tab-${FILES[nextIndex]}`).click()
  })
  FILES.forEach((file) => fields[file].addEventListener('input', () => {
    save()
    status.textContent = 'Dəyişiklik saxlanır...'
    window.clearTimeout(timeout)
    timeout = window.setTimeout(() => runPreview(false), 280)
  }))
  run.addEventListener('click', () => runPreview())
  copy.addEventListener('click', async () => {
    await copyText(fields[activeFile].value, copy)
  })
  reset.addEventListener('click', () => {
    const changed = FILES.some((file) => fields[file].value !== (lesson.starterCode[file] ?? ''))
    if (changed && !window.confirm('Yazdığın dəyişikliklər silinəcək. Kodu ilkin vəziyyətə qaytarmaq istəyirsən?')) return
    FILES.forEach((file) => { fields[file].value = lesson.starterCode[file] ?? '' })
    save()
    runPreview(false)
    status.textContent = 'Kod ilkin vəziyyətə qaytarıldı.'
  })
  runPreview(false)
  return { element: panel, getCode }
}

function buildTask(lesson, getCode) {
  const panel = makeElement('section', 'task-panel glass-panel')
  panel.dataset.reveal = ''
  panel.append(makeElement('p', 'eyebrow', 'Kiçik tapşırıq'), makeElement('h2', '', 'Öyrəndiyini yoxla'), makeElement('p', '', lesson.task))
  const list = makeElement('ul', 'task-checks')
  const feedback = makeElement('p', 'task-feedback')
  feedback.setAttribute('role', 'status')
  const button = makeElement('button', 'button button-primary', 'Tapşırığı yoxla')
  button.type = 'button'
  button.addEventListener('click', () => {
    const code = getCode()
    const checks = Array.isArray(lesson.checks) ? lesson.checks : []
    list.replaceChildren()
    const passed = checks.map((check) => {
      const ok = (code[check.file] ?? '').includes(check.contains)
      const item = makeElement('li', ok ? 'is-done' : '', check.label)
      list.append(item)
      return ok
    })
    const success = passed.length > 0 && passed.every(Boolean)
    if (success) {
      const completed = new Set(getCompletedIds())
      completed.add(lesson.id)
      writeStorage(COMPLETED_KEY, [...completed])
      feedback.className = 'task-feedback success'
      feedback.textContent = 'Əla! Bütün meyarlar yerinə yetirildi. Bu dərs irəliləyişində saxlanıldı.'
    } else {
      feedback.className = 'task-feedback'
      feedback.textContent = 'Bəzi meyarlar çatışmır. Kodu düzəldib yenidən yoxla.'
    }
  })
  panel.append(list, button, feedback)
  return panel
}

function buildLessonPagination(lesson) {
  const index = lessons.findIndex((item) => item.id === lesson.id)
  const nav = makeElement('nav', 'lesson-pagination')
  nav.setAttribute('aria-label', 'Əvvəlki və növbəti dərs')
  if (index > 0) {
    const previous = lessons[index - 1]
    const link = makeElement('a', '', `← Əvvəlki: ${previous.title}`)
    link.href = `/lesson.html?id=${encodeURIComponent(previous.id)}`
    nav.append(link)
  } else {
    nav.append(makeElement('span', ''))
  }
  if (index < lessons.length - 1) {
    const next = lessons[index + 1]
    const link = makeElement('a', '', `Növbəti: ${next.title} →`)
    link.href = `/lesson.html?id=${encodeURIComponent(next.id)}`
    nav.append(link)
  }
  return nav
}

function toYoutubeEmbedUrl(urlValue) {
  try {
    const url = new URL(urlValue)
    const id = url.hostname === 'youtu.be'
      ? url.pathname.slice(1)
      : ['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)
        ? url.searchParams.get('v')
        : null
    return id && /^[\w-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : ''
  } catch (error) {
    console.error('Dərs videosunun ünvanı düzgün deyil.', error)
    return ''
  }
}

function renderAiPage() {
  const form = document.querySelector('#chat-form')
  const input = document.querySelector('#chat-input')
  const messagesEl = document.querySelector('#chat-messages')
  const typing = document.querySelector('#typing-indicator')
  const send = document.querySelector('#send-chat')
  const contextBox = document.querySelector('#lesson-context')
  const lessonId = new URLSearchParams(window.location.search).get('lesson')
  const contextLesson = lessons.find((lesson) => lesson.id === lessonId)
  if (contextLesson) {
    contextBox.hidden = false
    contextBox.textContent = `Dərs konteksti: ${contextLesson.courseTitle} — ${contextLesson.title}`
  }

  let history = readSessionMessages()
  if (history.length) history.forEach((message) => appendChatMessage(messagesEl, message))
  else appendChatMessage(messagesEl, { role: 'assistant', text: 'Salam! Mən FRONDET-in AI müəllimiyəm. HTML, CSS və JavaScript barədə sualını ver; birlikdə addım-addım baxaq.' })
  scrollChatToBottom(messagesEl)

  const setBusy = (busy) => {
    send.disabled = busy
    input.disabled = busy
    document.querySelectorAll('.quick-prompt').forEach((button) => { button.disabled = busy })
    typing.hidden = !busy
    messagesEl.setAttribute('aria-busy', String(busy))
  }

  const submitPrompt = async (prompt, code = '') => {
    const cleanPrompt = prompt.trim()
    if (!cleanPrompt || send.disabled) return
    const bodyText = code
      ? `${cleanPrompt}\n\nKodumu bu şəkildə yoxla:\n\`\`\`\n${code}\n\`\`\``
      : cleanPrompt
    const outgoing = { role: 'user', text: bodyText }
    history.push(outgoing)
    history = history.slice(-24)
    appendChatMessage(messagesEl, outgoing)
    storeSessionMessages(history)
    input.value = ''
    setBusy(true)
    scrollChatToBottom(messagesEl)

    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 25000)
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: getApiMessages(history),
          context: contextLesson ? { title: contextLesson.title, lecture: contextLesson.lecture } : null,
        }),
        signal: controller.signal,
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) {
        const message = response.status === 429
          ? 'Sorğu limiti dolub. Bir az gözlə, sonra yenidən yoxla.'
          : response.status === 503
            ? 'AI xidməti hazırda əlçatan deyil. Bir az sonra yenidən cəhd et.'
            : typeof payload.error === 'string' ? payload.error : 'Cavabı almaq mümkün olmadı. Yenidən cəhd et.'
        throw new Error(message)
      }
      if (typeof payload.answer !== 'string' || !payload.answer.trim()) {
        throw new Error('AI boş cavab göndərdi. Sualını bir az dəyişib yenidən yoxla.')
      }
      const answer = { role: 'assistant', text: payload.answer.trim() }
      history.push(answer)
      history = history.slice(-24)
      appendChatMessage(messagesEl, answer)
      storeSessionMessages(history)
    } catch (error) {
      const message = error.name === 'AbortError'
        ? 'Cavab gecikir. Bağlantını yoxla və bir az sonra yenidən cəhd et.'
        : error instanceof Error ? error.message : 'Gözlənilməz xəta baş verdi. Yenidən cəhd et.'
      const failure = { role: 'assistant', text: message }
      history.push(failure)
      history = history.slice(-24)
      appendChatMessage(messagesEl, failure)
      storeSessionMessages(history)
    } finally {
      window.clearTimeout(timeout)
      setBusy(false)
      input.focus()
      scrollChatToBottom(messagesEl)
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    submitPrompt(input.value)
  })
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault()
      form.requestSubmit()
    }
  })
  document.querySelectorAll('.quick-prompt').forEach((button) => {
    button.addEventListener('click', () => submitPrompt(button.dataset.prompt ?? ''))
  })
  document.querySelector('#clear-chat').addEventListener('click', () => {
    history = []
    messagesEl.replaceChildren()
    appendChatMessage(messagesEl, { role: 'assistant', text: 'Söhbət təmizləndi. Yeni sualını yaz, birlikdə baxaq.' })
    storeSessionMessages(history)
    input.focus()
  })

  try {
    const pending = JSON.parse(sessionStorage.getItem(PENDING_AI_KEY) ?? 'null')
    if (pending && typeof pending.prompt === 'string' && pending.lessonId === lessonId) {
      sessionStorage.removeItem(PENDING_AI_KEY)
      window.setTimeout(() => submitPrompt(pending.prompt, typeof pending.code === 'string' ? pending.code : ''), 0)
    }
  } catch (error) {
    console.error('AI-yə ötürülən kod oxunmadı.', error)
    sessionStorage.removeItem(PENDING_AI_KEY)
  }
}

function getApiMessages(history) {
  const recent = []
  let totalLength = 0
  for (let index = history.length - 1; index >= 0 && recent.length < 12; index -= 1) {
    const message = history[index]
    if (message.text.length > 6_000 || totalLength + message.text.length > 16_000) break
    recent.unshift({ role: message.role, content: message.text })
    totalLength += message.text.length
  }
  return recent
}

function readSessionMessages() {
  try {
    const value = JSON.parse(sessionStorage.getItem(CHAT_KEY) ?? '[]')
    if (!Array.isArray(value)) return []
    return value.filter((message) => message && ['user', 'assistant'].includes(message.role) && typeof message.text === 'string').slice(-24)
  } catch (error) {
    console.error('Söhbət tarixçəsi oxunmadı.', error)
    return []
  }
}

function storeSessionMessages(messages) {
  try {
    sessionStorage.setItem(CHAT_KEY, JSON.stringify(messages))
  } catch (error) {
    console.error('Söhbət tarixçəsi sessiyada saxlanmadı.', error)
    showToast('Söhbət tarixçəsini bu sessiyada saxlamaq mümkün olmadı.')
  }
}

function appendChatMessage(container, message) {
  const bubble = makeElement('article', `chat-bubble ${message.role}`)
  bubble.setAttribute('aria-label', message.role === 'user' ? 'Sənin mesajın' : 'AI müəllimin cavabı')
  if (message.role === 'user') {
    bubble.append(makeElement('p', '', message.text))
  } else {
    appendFormattedText(bubble, message.text)
  }
  container.append(bubble)
}

function appendFormattedText(container, text) {
  const codePattern = /```[^\n]*\n([\s\S]*?)```/g
  let cursor = 0
  let match
  while ((match = codePattern.exec(text)) !== null) {
    appendParagraphs(container, text.slice(cursor, match.index))
    const wrapper = makeElement('pre', 'chat-code')
    const code = document.createElement('code')
    code.textContent = match[1]
    const copy = makeElement('button', 'copy-code', 'Köçür')
    copy.type = 'button'
    copy.addEventListener('click', () => copyText(match[1], copy))
    wrapper.append(copy, code)
    container.append(wrapper)
    cursor = codePattern.lastIndex
  }
  appendParagraphs(container, text.slice(cursor))
}

function appendParagraphs(container, text) {
  text.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean).forEach((part) => {
    container.append(makeElement('p', '', part))
  })
}

function scrollChatToBottom(container) {
  window.requestAnimationFrame(() => { container.scrollTop = container.scrollHeight })
}

async function copyText(text, button) {
  try {
    await navigator.clipboard.writeText(text)
    const original = button.textContent
    button.textContent = 'Köçürüldü ✓'
    window.setTimeout(() => { button.textContent = original }, 1800)
  } catch (error) {
    console.error('Mətn mübadilə buferinə köçürülmədi.', error)
    showToast('Kopyalama icazəsi yoxdur. Səhifəni təhlükəsiz bağlantı ilə aç və yenidən yoxla.')
  }
}

function makeElement(tag, className = '', text = '') {
  const element = document.createElement(tag)
  if (className) element.className = className
  if (text) element.textContent = text
  return element
}

renderShell()
setupReveal()
renderHome()
renderCatalog()
if (document.body.dataset.page === 'lesson') renderLesson()
if (document.body.dataset.page === 'ai') renderAiPage()
