import { createContext, useContext, useEffect, useRef, useState, type FormEvent } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import Editor from '@monaco-editor/react'
import { ArrowRight, BookOpen, Bot, CheckCircle2, Code2, ExternalLink, Eye, EyeOff, ImagePlus, LogIn, LogOut, Menu, Moon, Play, RotateCcw, Send, Sparkles, Sun, X } from 'lucide-react'
import type { RootState } from './app/store'
import { logout, setCredentials } from './features/auth/authSlice'
import { useAskAiMutation, useGetCoursesQuery, useGetDashboardQuery, useLoginMutation, useRegisterMutation } from './features/courses/coursesApi'
import { courseResources, courses, type Course } from './data/courseData'
import lessonCatalog from './data/lessonCatalog.json'
import { lessonVideoUrls, videoLessonsByCourse } from './data/lessonVideos'
import { formatLessonCount, isLocale, translate, type Locale, type TranslationKey } from './data/translations'

type LessonCatalogCourse = typeof lessonCatalog.courses[number]
type LessonTopic = LessonCatalogCourse['topics'][number]
type EditorFile = keyof LessonCatalogCourse['starterCode']
type AiMessage = { role: 'user' | 'assistant'; text: string; imagePreviewUrl?: string }
const COMPLETED_LESSONS_KEY = 'frondet-completed-lessons'
const LAST_LESSON_KEY = 'frondet-last-lesson'
const AI_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const AI_MAX_IMAGE_BYTES = 8 * 1024 * 1024
const CURRENT_YEAR = new Date().getFullYear()
const LocaleContext = createContext<Locale>('az')

function useLocale() {
  return useContext(LocaleContext)
}

function t(locale: Locale, key: TranslationKey) {
  return translate(locale, key)
}

function getApiErrorMessage(error: unknown, fallback: string, unavailable: string) {
  if (typeof error !== 'object' || error === null) return fallback

  if ('data' in error && typeof error.data === 'object' && error.data !== null
    && 'message' in error.data && typeof error.data.message === 'string') {
    return error.data.message
  }

  if ('message' in error && typeof error.message === 'string') return error.message
  if ('status' in error && (error.status === 'FETCH_ERROR' || error.status === 'PARSING_ERROR' || error.status === 404)) {
    return unavailable
  }

  return fallback
}

function getAiErrorMessage(error: unknown, locale: Locale) {
  if (typeof error === 'object' && error !== null && 'data' in error
    && typeof error.data === 'object' && error.data !== null
    && 'code' in error.data && typeof error.data.code === 'string') {
    if (error.data.code === 'AI_NOT_CONFIGURED') return t(locale, 'aiNotConfigured')
    if (error.data.code === 'AI_QUOTA_EXCEEDED') return t(locale, 'aiQuotaExceeded')
    if (error.data.code === 'AI_AUTH_FAILED') return t(locale, 'aiAuthFailed')
    if (error.data.code === 'AI_PROVIDER_ERROR') return t(locale, 'aiProviderError')
    if (error.data.code === 'AI_NETWORK_ERROR') return t(locale, 'aiNetworkError')
  }

  if (typeof error === 'object' && error !== null && 'status' in error) {
    if (error.status === 'FETCH_ERROR') return t(locale, 'aiNetworkError')
    if (typeof error.status === 'number' && error.status >= 500) return t(locale, 'aiProviderError')
  }

  return getApiErrorMessage(error, t(locale, 'aiError'), t(locale, 'apiUnavailable'))
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Image file could not be read as a data URL.'))
        return
      }

      const separatorIndex = reader.result.indexOf(',')
      if (separatorIndex === -1) {
        reject(new Error('Image file returned an invalid data URL.'))
        return
      }

      resolve(reader.result.slice(separatorIndex + 1))
    }
    reader.onerror = () => reject(reader.error ?? new Error('Image file could not be read.'))
    reader.readAsDataURL(file)
  })
}

function DataNotice({ message, onRetry }: { message: string; onRetry: () => void }) {
  const locale = useLocale()
  return (
    <div className="data-notice" role="alert">
      <span>{message}</span>
      <button type="button" onClick={onRetry}>{t(locale, 'retry')}</button>
    </div>
  )
}

function readLocale(): Locale {
  const stored = localStorage.getItem('frondet-language')
  return stored && isLocale(stored) ? stored : 'az'
}

function readCompletedLessonIds(): string[] {
  const stored = localStorage.getItem(COMPLETED_LESSONS_KEY)
  if (!stored) return []

  try {
    const parsed: unknown = JSON.parse(stored)
    return Array.isArray(parsed) && parsed.every((id) => typeof id === 'string') ? parsed : []
  } catch (error) {
    console.error('Saxlanmış dərs irəliləyişi oxunmadı.', error)
    return []
  }
}

function readLastLessonId() {
  const stored = localStorage.getItem(LAST_LESSON_KEY)
  return stored && lessonCatalog.courses.some((course) => course.topics.some((topic) => topic.id === stored))
    ? stored
    : null
}

function getYoutubeEmbedUrl(videoUrl: string) {
  const url = new URL(videoUrl)
  const videoId = url.hostname === 'youtu.be'
    ? url.pathname.slice(1)
    : ['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)
      ? url.searchParams.get('v')
      : null

  if (!videoId || !/^[\w-]{11}$/.test(videoId)) {
    throw new Error(`Unsupported YouTube video URL: ${videoUrl}`)
  }

  return `https://www.youtube-nocookie.com/embed/${videoId}`
}

function App() {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('frondet-theme') === 'dark')
  const [locale, setLocale] = useState<Locale>(readLocale)
  const auth = useSelector((state: RootState) => state.auth)

  useEffect(() => {
    localStorage.setItem('frondet-theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  useEffect(() => {
    localStorage.setItem('frondet-language', locale)
    document.documentElement.lang = locale
    document.title = t(locale, 'siteTitle')
  }, [locale])

  return (
    <BrowserRouter>
      <div className={`frondet-app${darkMode ? ' theme-dark' : ''}`}>
        <LocaleContext.Provider value={locale}>
          <AppLayout darkMode={darkMode} setDarkMode={setDarkMode} setLocale={setLocale} user={auth.user} />
        </LocaleContext.Provider>
      </div>
    </BrowserRouter>
  )
}

function AppLayout({ darkMode, setDarkMode, setLocale, user }: { darkMode: boolean; setDarkMode: (value: boolean) => void; setLocale: (value: Locale) => void; user: RootState['auth']['user'] }) {
  const dispatch = useDispatch()
  const location = useLocation()
  const locale = useLocale()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        menuButton.current?.focus()
      }
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [menuOpen])

  useEffect(() => {
    const main = document.querySelector<HTMLElement>('.frondet-main')
    const page = main?.firstElementChild
    if (!main || !page) return

    page.classList.add('route-enter')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof IntersectionObserver === 'undefined') {
      return () => page.classList.remove('route-enter')
    }

    const revealTargets = main.querySelectorAll<HTMLElement>(
      '.home-syllabus, .learning-section, .course-groups, .home-ai-callout, .home-playground, .page-intro, .catalog-course, .course-detail-heading, .course-video-layout, .lesson-workspace-layout, .lesson-workspace-content article, .ai-assistant-card, .auth-form, .register-intro, .admin-dashboard > .grid, .not-found',
    )
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('reveal-visible')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0, rootMargin: '0px 0px -6% 0px' })

    revealTargets.forEach((target, index) => {
      target.style.setProperty('--reveal-delay', `${(index % 4) * 70}ms`)
      target.classList.add('reveal-pending')
      observer.observe(target)
    })

    return () => {
      observer.disconnect()
      revealTargets.forEach((target) => {
        target.classList.remove('reveal-pending', 'reveal-visible')
        target.style.removeProperty('--reveal-delay')
      })
      page.classList.remove('route-enter')
    }
  }, [location.pathname])

  const closeMenu = () => setMenuOpen(false)
  const navClass = ({ isActive }: { isActive: boolean }) => `site-navlink${isActive ? ' active' : ''}`
  const languageSelect = (id: string) => (
    <label className="locale-control" htmlFor={id}>
      <span className="sr-only">{t(locale, 'language')}</span>
      <select id={id} className="locale-select" value={locale} onChange={(event) => {
        const nextLocale = event.currentTarget.value
        if (isLocale(nextLocale)) setLocale(nextLocale)
      }}>
        <option value="az">AZ</option>
        <option value="en">EN</option>
        <option value="ru">RU</option>
      </select>
    </label>
  )
  const navLinks = (
    <>
      <NavLink to="/" end className={navClass} onClick={closeMenu}>{t(locale, 'home')}</NavLink>
      <NavLink to="/courses" className={navClass} onClick={closeMenu}>{t(locale, 'courses')}</NavLink>
      <NavLink to="/ai" className={navClass} onClick={closeMenu}>{t(locale, 'aiAssistant')}</NavLink>
      {user?.role === 'admin' && <NavLink to="/dashboard" className={navClass} onClick={closeMenu}>{t(locale, 'dashboard')}</NavLink>}
    </>
  )

  return (
    <>
      <a className="skip-link" href="#main-content">{t(locale, 'skip')}</a>
      <header className="site-header">
        <div className="site-header-inner">
          <NavLink to="/" className="brand" aria-label={`FRONDET — ${t(locale, 'home').toLocaleLowerCase(locale)}`} onClick={closeMenu}>
            <span className="brand-mark" aria-hidden="true">F</span>
            <span>FRONDET</span>
          </NavLink>

          <nav className="desktop-nav" aria-label={t(locale, 'primaryNavigation')}>{navLinks}</nav>

          <div className="header-actions">
            {languageSelect('desktop-language')}
            <button type="button" onClick={() => setDarkMode(!darkMode)} className="icon-button" aria-label={darkMode ? t(locale, 'themeLight') : t(locale, 'themeDark')}>
              {darkMode ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            {user ? (
              <button type="button" onClick={() => dispatch(logout())} className="button button-secondary header-auth">
                <LogOut size={17} /> {t(locale, 'logout')}
              </button>
            ) : (
              <div className="desktop-auth">
                <NavLink to="/login" className="header-login"><LogIn size={17} /> {t(locale, 'login')}</NavLink>
                <NavLink to="/register" className="button button-primary">{t(locale, 'register')}</NavLink>
              </div>
            )}
            <button
              ref={menuButton}
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="icon-button menu-toggle"
              aria-label={menuOpen ? t(locale, 'menuClose') : t(locale, 'menuOpen')}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav id="mobile-navigation" className="mobile-nav" aria-label={t(locale, 'primaryNavigation')}>
            {languageSelect('mobile-language')}
            {navLinks}
            {user
              ? <button type="button" onClick={() => { dispatch(logout()); closeMenu() }} className="button button-secondary">{t(locale, 'logout')}</button>
              : <><NavLink to="/login" className="button button-secondary" onClick={closeMenu}>{t(locale, 'login')}</NavLink><NavLink to="/register" className="button button-primary" onClick={closeMenu}>{t(locale, 'register')}</NavLink></>}
          </nav>
        )}
      </header>

      <main id="main-content" className="frondet-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/courses" element={<CoursesPage darkMode={darkMode} />} />
          <Route path="/courses/:courseId" element={<CourseLessonPage darkMode={darkMode} />} />
          <Route path="/courses/:courseId/lessons/:lessonIndex" element={<CourseLessonPage darkMode={darkMode} />} />
          <Route path="/ders/:id" element={<LessonTopicPage darkMode={darkMode} />} />
          <Route path="/about" element={<Navigate to="/" replace />} />
          <Route path="/ai" element={<AiAssistantPage darkMode={darkMode} />} />
          <Route path="/contact" element={<Navigate to="/ai" replace />} />
          <Route path="/login" element={<LoginPage darkMode={darkMode} />} />
          <Route path="/register" element={<RegisterPage darkMode={darkMode} />} />
          <Route path="/dashboard" element={user?.role === 'admin' ? <DashboardPage darkMode={darkMode} /> : <Navigate to="/login" replace state={{ from: location }} />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <div className="site-footer-inner">
          <Link to="/" className="brand"><span className="brand-mark" aria-hidden="true">F</span><span>FRONDET</span></Link>
          <p>{t(locale, 'freeLessons')}</p>
          <span>© {CURRENT_YEAR} FRONDET</span>
          <Link to="/courses">{t(locale, 'courses')}</Link>
          <Link to="/ai">{t(locale, 'aiAssistant')}</Link>
        </div>
      </footer>
    </>
  )
}

function HomePage() {
  const locale = useLocale()
  const { data: courseData, isError: coursesError, refetch } = useGetCoursesQuery(undefined)
  const list = courseData ?? courses
  const [completedLessonIds] = useState(readCompletedLessonIds)
  const resumeLessonId = readLastLessonId()
  const introductoryTopics = lessonCatalog.courses
    .flatMap((course) => course.topics.map((topic) => ({ course, topic })))
    .slice(0, 5)

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-hero-copy">
          <h1>{t(locale, 'learn')} <span className="hero-verb">{t(locale, 'build')}<svg viewBox="0 0 170 18" aria-hidden="true" focusable="false"><path d="M3 12C40 3 98 3 166 10" /></svg></span> <span className="hero-wrap">{t(locale, 'openPath')}</span></h1>
          <p>{t(locale, 'lead')}</p>
          <div className="hero-actions">
            <NavLink to={resumeLessonId ? `/ders/${resumeLessonId}` : '/ders/html-structure'} className="button button-primary">{resumeLessonId ? t(locale, 'resume') : t(locale, 'start')} <ArrowRight size={18} /></NavLink>
            <NavLink to="/courses" className="button button-secondary">{t(locale, 'allCourses')}</NavLink>
          </div>
        </div>
        <div className="home-hero-visual">
          <img
            src="/images/home-learning-tech.png"
            width={1075}
            height={768}
            alt={t(locale, 'homeVisualAlt')}
            decoding="async"
          />
        </div>
      </section>

      <HomePlayground />

      {coursesError && <DataNotice message={t(locale, 'usingLocalCourses')} onRetry={refetch} />}

      <section className="home-syllabus" aria-labelledby="syllabus-heading">
        <div className="section-heading">
          <h2 id="syllabus-heading">{t(locale, 'syllabus')}</h2>
          <NavLink to="/courses" className="text-link">{t(locale, 'allCourses')} <ArrowRight size={16} /></NavLink>
        </div>
        <div className="lesson-list">
          {introductoryTopics.map(({ course, topic }, index) => (
            <NavLink className="lesson-row" to={`/ders/${topic.id}`} key={topic.id}>
              <span className="lesson-order">{String(index + 1).padStart(2, '0')}</span>
              <span className="lesson-topic" lang="az">{course.title}</span>
              <span className="lesson-title" lang="az">{topic.title}</span>
              <span className="lesson-completion-slot">{completedLessonIds.includes(topic.id) && <CheckCircle2 className="lesson-complete" size={18} aria-label="Tamamlanıb" />}</span>
              <ArrowRight className="lesson-arrow" size={18} />
            </NavLink>
          ))}
        </div>
      </section>

      <section className="learning-section">
        <div className="learning-inner">
          <div className="learning-story">
            <p className="eyebrow">{t(locale, 'teachingApproach')}</p>
            <h2>{t(locale, 'today')}</h2>
            <p className="learning-copy">{t(locale, 'learningCopy')}</p>
            <ol className="learning-steps">
              <li><span>01</span><strong>{t(locale, 'understand')}</strong><span>{t(locale, 'understandCopy')}</span></li>
              <li><span>02</span><strong>{t(locale, 'try')}</strong><span>{t(locale, 'tryCopy')}</span></li>
              <li><span>03</span><strong>{t(locale, 'reinforce')}</strong><span>{t(locale, 'reinforceCopy')}</span></li>
            </ol>
          </div>
        </div>
      </section>

      <section className="course-groups">
        <div className="section-heading">
          <div><p className="eyebrow">{t(locale, 'learningPath')}</p><h2>{t(locale, 'coursesTitle')}</h2></div>
          <NavLink to="/courses" className="text-link">{t(locale, 'courseProgram')} <ArrowRight size={16} /></NavLink>
        </div>
        {(['beginner', 'intermediate', 'advanced'] as const).map((levelKey) => {
          const level = t(locale, levelKey)
          const sourceLevel = { beginner: 'Başlanğıc', intermediate: 'Orta', advanced: 'İrəli' }[levelKey]
          const levelCourses = list.filter((course: Course) => course.level === sourceLevel)
          if (!levelCourses.length) return null
          return (
            <div className="course-level" key={level}>
              <h3>{level}</h3>
              <div className="course-level-list">
                {levelCourses.map((course: Course) => {
                  const topicCount = lessonCatalog.courses.find((item) => item.id === course.id)?.topics.length ?? course.lessons.length
                  return (
                    <NavLink to={`/courses/${course.id}`} className="course-list-row" key={course.id}>
                      <span><strong>{course.title}</strong><small lang={courseData ? 'en' : 'az'}>{course.description}</small></span>
                      <span className="course-count">{formatLessonCount(locale, topicCount)}</span>
                      <ArrowRight className="lesson-arrow" size={18} />
                    </NavLink>
                  )
                })}
              </div>
            </div>
          )
        })}
      </section>

      <section className="home-ai-callout" aria-labelledby="home-ai-heading">
        <span className="home-ai-icon" aria-hidden="true"><Bot size={24} strokeWidth={1.7} /></span>
        <div className="home-ai-copy">
          <p className="eyebrow">{t(locale, 'aiEyebrow')}</p>
          <h2 id="home-ai-heading">{t(locale, 'aiTitle')}</h2>
          <p>{t(locale, 'aiDescription')}</p>
        </div>
        <NavLink to="/ai" className="button button-primary">
          {t(locale, 'aiAssistant')} <ArrowRight size={18} />
        </NavLink>
      </section>
    </div>
  )
}

function CoursesPage({ darkMode }: { darkMode: boolean }) {
  const locale = useLocale()
  const { data, isError: coursesError, refetch } = useGetCoursesQuery(undefined)
  const list: Course[] = data ?? courses
  const descriptionLanguage = data ? 'en' : 'az'
  const [activeCourse, setActiveCourse] = useState(list[0]?.id ?? '')
  const [completedLessonIds] = useState(readCompletedLessonIds)

  useEffect(() => {
    const sections = list
      .map((course: Course) => document.getElementById(course.id))
      .filter((section): section is HTMLElement => section !== null)
    if (!sections.length) return

    const observer = new IntersectionObserver((entries) => {
      const visibleSection = entries
        .filter((entry) => entry.isIntersecting)
        .sort((first, second) => first.boundingClientRect.top - second.boundingClientRect.top)[0]
      if (visibleSection) setActiveCourse(visibleSection.target.id)
    }, { rootMargin: '-15% 0px -70% 0px' })

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [list])

  return (
    <div className={`catalog-page${darkMode ? ' catalog-dark' : ''}`}>
      <header className="page-intro">
        <p className="eyebrow">{t(locale, 'learningPath')}</p>
        <h1>{t(locale, 'courseProgram')}</h1>
        <p>{t(locale, 'catalogIntro')}</p>
      </header>
      {coursesError && <DataNotice message={t(locale, 'usingLocalCourses')} onRetry={refetch} />}
      <details className="catalog-mobile-index">
        <summary>{t(locale, 'chooseCourse')}</summary>
        <nav aria-label={t(locale, 'courseProgram')}>
          {list.map((course: Course) => {
            const count = lessonCatalog.courses.find((item) => item.id === course.id)?.topics.length ?? course.lessons.length
            return <a key={course.id} href={`#${course.id}`}><span>{course.category}</span><small>{count}</small></a>
          })}
        </nav>
      </details>
      <div className="catalog-layout">
        <nav className="course-index" aria-label={t(locale, 'courseProgram')}>
          <h2>{t(locale, 'program')}</h2>
          {list.map((course: Course) => {
            const count = lessonCatalog.courses.find((item) => item.id === course.id)?.topics.length ?? course.lessons.length
            return <a className={activeCourse === course.id ? 'index-active' : ''} key={course.id} href={`#${course.id}`} aria-current={activeCourse === course.id ? 'location' : undefined} onClick={() => setActiveCourse(course.id)}><span>{course.category}</span><small>{count}</small></a>
          })}
        </nav>
        <div className="catalog-courses">
          {list.map((course: Course) => {
            const topics = lessonCatalog.courses.find((item) => item.id === course.id)?.topics ?? []
            return (
              <section className="catalog-course" id={course.id} key={course.id} onMouseEnter={() => setActiveCourse(course.id)}>
                <div className="catalog-course-heading">
                  <div>                  <p className="eyebrow">{course.category}</p><h2><NavLink to={`/courses/${course.id}`}>{course.title}</NavLink></h2></div>
                  <span>{formatLessonCount(locale, topics.length || course.lessons.length)}</span>
                </div>
                <p className="catalog-description" lang={descriptionLanguage}>{course.description}</p>
                <div className="lesson-list">
                  {topics.length ? topics.map((topic, index) => (
                    <NavLink className="lesson-row catalog-lesson-row" to={`/ders/${topic.id}`} key={topic.id}>
                      <span className="lesson-order">{String(index + 1).padStart(2, '0')}</span>
                      <span className="lesson-title" lang="az">{topic.title}</span>
                      <span className="catalog-lesson-meta">
                        {completedLessonIds.includes(topic.id) && <CheckCircle2 className="lesson-complete" size={18} aria-label="Tamamlanıb" />}
                        {lessonVideoUrls[topic.id] && <span className="video-available">{t(locale, 'videoLesson')}</span>}
                      </span>
                      <ArrowRight className="lesson-arrow" size={18} />
                    </NavLink>
                  )) : course.lessons.map((lesson, index) => (
                    <NavLink className="lesson-row catalog-lesson-row" to={`/courses/${course.id}/lessons/${index}`} key={lesson}>
                      <span className="lesson-order">{String(index + 1).padStart(2, '0')}</span>
                      <span className="lesson-title">{lesson}</span>
                      <span className="catalog-lesson-meta" />
                      <ArrowRight className="lesson-arrow" size={18} />
                    </NavLink>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function HomePlayground() {
  const locale = useLocale()
  const [ran, setRan] = useState(false)

  return (
    <section className="home-playground" aria-label={t(locale, 'codeDemo')}>
      <div className="demo-editor">
        <div className="demo-toolbar"><span>index.html</span><span>style.css</span></div>
        <pre><code><span className="code-tag">&lt;button</span> <span className="code-attr">class</span>=<span className="code-string">"demo"</span><span className="code-tag">&gt;</span>{'\n  '}Sına{'\n'}<span className="code-tag">&lt;/button&gt;</span>{'\n\n'}<span className="code-selector">.demo</span> {'{'}{'\n  '}<span className="code-property">background</span>: <span className="code-string">#07543f</span>;{'\n  '}<span className="code-property">color</span>: <span className="code-string">white</span>;{'\n'}{'}'}</code></pre>
        <span className="demo-readonly">{t(locale, 'readOnlySample')}</span>
      </div>
      <div className="demo-output">
        <div className="demo-toolbar"><span>{t(locale, 'result')}</span><span className="output-dot" aria-hidden="true" /></div>
        <div className="demo-canvas">
          <button type="button" className="demo-button" onClick={() => setRan(true)}>Sına</button>
          <p aria-live="polite" className="demo-status">{ran ? t(locale, 'demoWorked') : t(locale, 'demoIdle')}</p>
        </div>
      </div>
    </section>
  )
}

function NotFoundPage() {
  const locale = useLocale()
  return (
    <section className="not-found">
      <p className="eyebrow">{t(locale, 'notFoundEyebrow')}</p>
      <h1>{t(locale, 'notFoundTitle')}</h1>
      <p>{t(locale, 'notFoundCopy')}</p>
      <div className="hero-actions">
        <NavLink to="/" className="button button-primary">{t(locale, 'homeLink')}</NavLink>
        <NavLink to="/courses" className="button button-secondary">{t(locale, 'courseProgram')}</NavLink>
      </div>
    </section>
  )
}

function LessonTopicPage({ darkMode }: { darkMode: boolean }) {
  const { id } = useParams()
  const entry = lessonCatalog.courses
    .flatMap((course) => course.topics.map((topic) => ({ course, topic })))
    .find((item) => item.topic.id === id)

  if (!entry) return <Navigate to="/courses" replace />

  return <LessonWorkspace key={entry.topic.id} darkMode={darkMode} course={entry.course} topic={entry.topic} />
}

function LessonWorkspace({ darkMode, course, topic }: { darkMode: boolean; course: LessonCatalogCourse; topic: LessonTopic }) {
  const locale = useLocale()
  const [activeTab, setActiveTab] = useState<'lecture' | 'editor' | 'task'>('lecture')
  const [activePlaygroundPanel, setActivePlaygroundPanel] = useState<'code' | 'result'>('code')
  const [code, setCode] = useState<Record<EditorFile, string>>({ ...course.starterCode })
  const [activeFile, setActiveFile] = useState<EditorFile>('html')
  const [preview, setPreview] = useState('')
  const [runStatus, setRunStatus] = useState('')
  const [checkResult, setCheckResult] = useState<{ results: boolean[]; passed: boolean } | null>(null)
  const [completedLessonIds, setCompletedLessonIds] = useState(readCompletedLessonIds)
  const videoUrl = lessonVideoUrls[topic.id]
  const files = Object.keys(code) as EditorFile[]
  const completed = completedLessonIds.includes(topic.id)
  const topicIndex = course.topics.findIndex((item) => item.id === topic.id)
  const previousTopic = course.topics[topicIndex - 1]
  const nextTopic = course.topics[topicIndex + 1]

  useEffect(() => {
    localStorage.setItem(LAST_LESSON_KEY, topic.id)
  }, [topic.id])

  useEffect(() => {
    localStorage.setItem(COMPLETED_LESSONS_KEY, JSON.stringify(completedLessonIds))
  }, [completedLessonIds])

  const runCode = () => {
    const safeStyles = code.css.replace(/<\/style/gi, '<\\/style')
    const safeScript = code.javascript.replace(/<\/script/gi, '<\\/script')
    setPreview(`<!doctype html><html lang="az"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${safeStyles}</style></head><body>${code.html}<script>${safeScript}</script></body></html>`)
    setRunStatus(t(locale, 'resultUpdated'))
  }

  const resetCode = () => {
    const hasEdits = files.some((file) => code[file] !== course.starterCode[file])
    if (hasEdits && !window.confirm(t(locale, 'resetConfirm'))) return
    setCode({ ...course.starterCode })
    setActiveFile('html')
    setPreview('')
    setCheckResult(null)
    setRunStatus(t(locale, 'resetDone'))
  }

  const checkTask = () => {
    const results = topic.checks.map((check) => code[check.file as EditorFile].toLowerCase().includes(check.contains.toLowerCase()))
    setCheckResult({ results, passed: results.every(Boolean) })
    if (results.every(Boolean)) {
      setCompletedLessonIds((current) => current.includes(topic.id) ? current : [...current, topic.id])
    }
  }

  const courseTopics = course.topics
  const tabs: { id: 'lecture' | 'editor' | 'task'; title: string; icon: typeof BookOpen }[] = [
    { id: 'lecture', title: t(locale, 'lecture'), icon: BookOpen },
    { id: 'editor', title: t(locale, 'editor'), icon: Code2 },
    { id: 'task', title: t(locale, 'task'), icon: CheckCircle2 },
  ]

  return (
    <div className="lesson-workspace-layout">
      <aside className="lesson-syllabus" aria-label={`${course.title} dərs proqramı`}>
        <h2>{course.title} proqramı</h2>
        <nav>
          {courseTopics.map((item, index) => (
            <NavLink to={`/ders/${item.id}`} key={item.id} className={({ isActive }) => `lesson-syllabus-link${isActive ? ' active' : ''}`} aria-current={item.id === topic.id ? 'page' : undefined}>
              <span className="lesson-order">{String(index + 1).padStart(2, '0')}</span>
              <span>{item.title}</span>
              {completedLessonIds.includes(item.id) && <CheckCircle2 size={16} aria-label="Tamamlanıb" />}
            </NavLink>
          ))}
        </nav>
      </aside>
      <details className="lesson-syllabus-mobile">
        <summary>{course.title} dərsləri</summary>
        <nav aria-label={`${course.title} dərs proqramı`}>
          {courseTopics.map((item, index) => (
            <NavLink to={`/ders/${item.id}`} key={item.id} aria-current={item.id === topic.id ? 'page' : undefined}>
              <span className="lesson-order">{String(index + 1).padStart(2, '0')}</span>
              <span>{item.title}</span>
              {completedLessonIds.includes(item.id) && <CheckCircle2 size={16} aria-label="Tamamlanıb" />}
            </NavLink>
          ))}
        </nav>
      </details>
      <div className="lesson-workspace-content space-y-6">
      <div>
        <NavLink to="/courses" className="text-sm font-semibold text-blue-500 hover:text-blue-600">{t(locale, 'lessonList')}</NavLink>
        <p className="mt-4 text-sm font-semibold uppercase tracking-[0.2em] text-blue-500">{course.title}</p>
        <h1 className="mt-1 text-3xl font-black sm:text-4xl">{topic.title}</h1>
      </div>

      <div className={darkMode ? 'overflow-hidden rounded-3xl border border-slate-800 bg-slate-900' : 'overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg'}>
        <div role="tablist" aria-label={`${topic.title} dərs bölmələri`} className={darkMode ? 'grid grid-cols-3 border-b border-slate-800 bg-slate-950/40' : 'grid grid-cols-3 border-b border-slate-200 bg-slate-50'}>
          {tabs.map(({ id: tabId, title, icon: Icon }) => (
            <button
              key={tabId}
              id={`tab-${tabId}`}
              type="button"
              role="tab"
              aria-selected={activeTab === tabId}
              aria-controls={`panel-${tabId}`}
              onClick={() => setActiveTab(tabId)}
              className={`flex min-h-14 items-center justify-center gap-2 border-b-2 px-2 py-3 text-center text-xs font-semibold transition sm:text-sm ${activeTab === tabId ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 hover:text-blue-500'}`}
            >
              <Icon size={17} /> {title}
            </button>
          ))}
        </div>

        <div id="panel-lecture" role="tabpanel" aria-labelledby="tab-lecture" hidden={activeTab !== 'lecture'} className="space-y-6 p-4 sm:p-6">
          <article lang="az" className={darkMode ? 'rounded-2xl bg-slate-800/70 p-4 sm:p-6' : 'rounded-2xl bg-slate-50 p-4 sm:p-6'}>
            <h2 className="text-xl font-bold">{topic.title}</h2>
            <p className={darkMode ? 'mt-3 leading-7 text-slate-300' : 'mt-3 leading-7 text-slate-700'}>{topic.lecture}</p>
          </article>
          <section>
            <h2 className="mb-3 text-lg font-bold">{t(locale, 'videoLesson')}</h2>
            {videoUrl ? (
              <>
                <div className="aspect-video overflow-hidden rounded-2xl bg-black">
                  <iframe
                    src={getYoutubeEmbedUrl(videoUrl)}
                    title={`${topic.title} video dərsi`}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
                <a href={videoUrl} target="_blank" rel="noreferrer" className="text-link video-link">{t(locale, 'youtube')} <ExternalLink size={15} /></a>
              </>
            ) : <p className="text-sm text-slate-500">{t(locale, 'videoUnavailable')}</p>}
          </section>
          {topic.materialFile && (
            <section>
              <h2 className="mb-3 text-lg font-bold">Mühazirə materialı</h2>
              <LectureViewer key={topic.materialFile} material={{ title: topic.title, fileName: topic.materialFile }} />
            </section>
          )}
        </div>

        <div id="panel-editor" role="tabpanel" aria-labelledby="tab-editor" hidden={activeTab !== 'editor'} className="space-y-4 p-3 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold">VS Code tipli redaktor</h2>
              <p className="text-xs text-slate-500">{t(locale, 'codeDescription')}</p>
            </div>
            <p role="status" aria-live="polite" className="text-sm text-slate-500">{runStatus}</p>
            <button type="button" onClick={runCode} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
              <Play size={16} /> {t(locale, 'run')}
            </button>
            <button type="button" onClick={resetCode} className="inline-flex items-center gap-2 rounded-xl border border-slate-600 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-700">
              <RotateCcw size={16} /> {t(locale, 'reset')}
            </button>
          </div>
          <div className="playground-mobile-tabs" role="tablist" aria-label="Kod və nəticə">
            <button id="lesson-code-tab" type="button" role="tab" aria-selected={activePlaygroundPanel === 'code'} aria-controls="lesson-code-panel" onClick={() => setActivePlaygroundPanel('code')}>{t(locale, 'code')}</button>
            <button id="lesson-result-tab" type="button" role="tab" aria-selected={activePlaygroundPanel === 'result'} aria-controls="lesson-result-panel" onClick={() => setActivePlaygroundPanel('result')}>{t(locale, 'result')}</button>
          </div>
          <div className={`lesson-playground-layout panel-${activePlaygroundPanel}`}>
          <div id="lesson-code-panel" role="tabpanel" aria-labelledby="lesson-code-tab" className="lesson-code-panel overflow-hidden rounded-xl border border-slate-700">
            <div className="flex overflow-x-auto bg-[#252526]">
              {files.map((file) => (
                <button
                  key={file}
                  type="button"
                  onClick={() => setActiveFile(file)}
                  className={`shrink-0 border-r border-slate-700 px-4 py-2 font-mono text-xs ${activeFile === file ? 'border-t-2 border-t-blue-400 bg-[#1e1e1e] text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  {file === 'javascript' ? 'script.js' : file === 'css' ? 'style.css' : 'index.html'}
                </button>
              ))}
            </div>
            <div onKeyDownCapture={(event) => {
              if (event.key === 'Escape' && event.target instanceof HTMLElement) event.target.blur()
            }}>
              <Editor
                height="min(52vh, 480px)"
                language={activeFile === 'javascript' ? 'javascript' : activeFile}
                theme="vs-dark"
                value={code[activeFile]}
                onChange={(value) => {
                  setCode((current) => ({ ...current, [activeFile]: value ?? '' }))
                  setCheckResult(null)
                }}
                options={{
                  automaticLayout: true,
                  minimap: { enabled: false },
                  fontSize: 13,
                  scrollBeyondLastLine: false,
                  wordWrap: 'on',
                  padding: { top: 12 },
                }}
              />
            </div>
          </div>
          <section id="lesson-result-panel" role="tabpanel" aria-labelledby="lesson-result-tab" className="lesson-result-panel overflow-hidden rounded-xl border border-slate-700 bg-white">
            <h3 className="border-b border-slate-200 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">{t(locale, 'result')}</h3>
            {preview
              ? <iframe title={`${topic.title} kod nəticəsi`} sandbox="allow-scripts" srcDoc={preview} className="h-72 w-full" />
              : <p className="p-6 text-sm text-slate-500">{t(locale, 'runHint')}</p>}
          </section>
          </div>
        </div>

        <div id="panel-task" role="tabpanel" aria-labelledby="tab-task" hidden={activeTab !== 'task'} className="space-y-5 p-4 sm:p-6">
          <section className={darkMode ? 'rounded-2xl border border-slate-800 bg-slate-800/70 p-5' : 'rounded-2xl border border-slate-200 bg-slate-50 p-5'}>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-500">{t(locale, 'task')}</p>
            <h2 className="mt-2 text-xl font-bold">{topic.title}</h2>
            <p className={darkMode ? 'mt-3 leading-7 text-slate-300' : 'mt-3 leading-7 text-slate-700'}>{topic.task}</p>
          </section>
          <div className="space-y-3">
            <h3 className="font-semibold">{t(locale, 'taskCriteria')}</h3>
            {topic.checks.map((check, index) => (
              <div key={`${check.file}-${check.contains}`} className="flex items-start gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                {checkResult
                  ? <CheckCircle2 size={18} className={checkResult.results[index] ? 'mt-0.5 shrink-0 text-emerald-500' : 'mt-0.5 shrink-0 text-slate-400'} />
                  : <span className="mt-0.5 h-[18px] w-[18px] shrink-0 rounded-full border border-slate-400" />}
                <span className="text-sm">{check.label}</span>
              </div>
            ))}
          </div>
          {checkResult && (
            <p role="status" className={`rounded-xl p-4 text-sm font-semibold ${checkResult.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}`}>
              {checkResult.passed ? t(locale, 'taskPassed') : t(locale, 'taskIncomplete')}
            </p>
          )}
          {completed && <p className="lesson-completion-status" role="status"><CheckCircle2 size={18} /> {t(locale, 'savedInBrowser')}</p>}
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={checkTask} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
              <CheckCircle2 size={16} /> {t(locale, 'checkTask')}
            </button>
            <button type="button" onClick={() => setActiveTab('editor')} className={darkMode ? 'rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold hover:bg-slate-800' : 'rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50'}>
              {t(locale, 'editor')}
            </button>
          </div>
        </div>
        <nav className="lesson-pagination" aria-label="Dərs naviqasiyası">
          {previousTopic
            ? <NavLink to={`/ders/${previousTopic.id}`} className="lesson-pagination-link">← {previousTopic.title}</NavLink>
            : <span aria-hidden="true" />}
          {nextTopic && <NavLink to={`/ders/${nextTopic.id}`} className="lesson-pagination-link">{nextTopic.title} →</NavLink>}
        </nav>
      </div>
      </div>
    </div>
  )
}

function CourseLessonPage({ darkMode }: { darkMode: boolean }) {
  const locale = useLocale()
  const { courseId, lessonIndex } = useParams()
  const { data, isError: coursesError, refetch } = useGetCoursesQuery(undefined)
  const descriptionLanguage = data ? 'en' : 'az'
  const course = (data ?? courses).find((item: Course) => item.id === courseId)
  const resources = course ? courseResources[course.id] ?? { materials: [], tasks: [] } : { materials: [], tasks: [] }
  const videos = course ? videoLessonsByCourse[course.id] ?? [] : []
  const [videoSelection, setVideoSelection] = useState({ courseId: courseId ?? '', index: 0 })
  const [indexMode, setIndexMode] = useState<'topics' | 'videos'>('topics')

  if (!course) return <Navigate to="/courses" replace />

  const syllabusTopics = lessonCatalog.courses.find((item) => item.id === course.id)?.topics ?? []
  const selectedIndex = lessonIndex === undefined ? -1 : Number(lessonIndex)
  const invalidLessonIndex = lessonIndex !== undefined
    && (!/^\d+$/.test(lessonIndex) || !Number.isSafeInteger(selectedIndex) || selectedIndex >= resources.materials.length)
  if (invalidLessonIndex) return <Navigate to={`/courses/${course.id}`} replace />
  const selectedMaterial = Number.isInteger(selectedIndex) && selectedIndex >= 0 && selectedIndex < resources.materials.length
    ? resources.materials[selectedIndex]
    : undefined
  const selectedVideoIndex = videoSelection.courseId === courseId ? videoSelection.index : 0
  const selectedVideo = videos[selectedVideoIndex] ?? videos[0]
  const selectedVideoMatchesTopic = (topicId: string) => selectedVideo?.topicId === topicId || selectedVideo?.topicIds?.includes(topicId)
  const courseHeading = locale === 'ru'
    ? `${t(locale, 'coursePrefix')} ${course.title}`
    : `${course.title} ${t(locale, 'courseSuffix')}`

  return (
    <div className="space-y-8 course-detail-page">
      {coursesError && <DataNotice message={t(locale, 'usingLocalCourses')} onRetry={refetch} />}
      <div className="course-detail-heading flex flex-wrap items-center gap-4">
        <div>
          <NavLink to="/courses" className="text-sm font-semibold text-blue-500 hover:text-blue-600">{t(locale, 'backCourses')}</NavLink>
          <h1 className="mt-3 text-3xl font-black">{courseHeading}</h1>
          <p lang={descriptionLanguage} className={darkMode ? 'mt-2 text-slate-300' : 'mt-2 text-slate-600'}>{course.description}</p>
        </div>
      </div>

      <section className={`course-video-layout${darkMode ? ' course-video-dark' : ''}`}>
        <div className="course-video-player">
          <div className="section-heading">
            <h2>{selectedVideo?.title ?? `${course.title} video dərsi`}</h2>
            {selectedVideo && <a href={selectedVideo.url} target="_blank" rel="noreferrer" className="text-link">{t(locale, 'youtube')} <ExternalLink size={15} /></a>}
          </div>
          <div className="aspect-video overflow-hidden rounded-2xl bg-black">
            <iframe
              src={getYoutubeEmbedUrl(selectedVideo?.url ?? course.videoUrl)}
              title={`${selectedVideo?.title ?? course.title} video dərsi`}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>
        <aside className="course-video-index" aria-label={`${course.title} dərs proqramı`}>
          <h2>{t(locale, 'courseProgram')}</h2>
          <div className="course-index-tabs" role="group" aria-label={t(locale, 'program')}>
            <button type="button" onClick={() => setIndexMode('topics')} aria-pressed={indexMode === 'topics'}>{t(locale, 'topics')}</button>
            <button type="button" onClick={() => setIndexMode('videos')} aria-pressed={indexMode === 'videos'}>{t(locale, 'videos')}</button>
          </div>
          <div className="video-lesson-list">
            {indexMode === 'topics' ? syllabusTopics.map((topic, index) => (
              <NavLink
                to={`/ders/${topic.id}`}
                key={topic.id}
                className={selectedVideoMatchesTopic(topic.id) ? 'video-lesson active' : 'video-lesson'}
                aria-current={selectedVideoMatchesTopic(topic.id) ? 'location' : undefined}
              >
                <span className="lesson-order">{String(index + 1).padStart(2, '0')}</span>
                <span>{topic.title}</span>
              </NavLink>
            )) : videos.map((video, index) => (
              <button
                type="button"
                key={`${video.url}-${index}`}
                className={selectedVideoIndex === index ? 'video-lesson active' : 'video-lesson'}
                onClick={() => setVideoSelection({ courseId: course.id, index })}
                aria-pressed={selectedVideoIndex === index}
              >
                <span className="lesson-order">{String(index + 1).padStart(2, '0')}</span>
                <span>{video.title}</span>
              </button>
            ))}
          </div>
        </aside>
      </section>

      <section className={darkMode ? 'rounded-3xl border border-slate-800 bg-slate-900 p-6' : 'rounded-3xl border border-slate-200 bg-white p-6 shadow-lg'}>
        <div className="flex items-center gap-3">
          <BookOpen className="text-blue-500" size={24} />
          <div>
            <h2 className="text-xl font-bold">{t(locale, 'lessonsAndLectures')}</h2>
            <p className="text-sm text-slate-500">{t(locale, 'freeOrder')}</p>
          </div>
        </div>
        {resources.materials.length ? (
          <div className="mt-5 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {resources.materials.map((material, index) => (
                <NavLink
                  key={material.fileName}
                  aria-pressed={selectedMaterial?.fileName === material.fileName}
                  to={`/courses/${course.id}/lessons/${index}`}
                  className={`${darkMode ? 'border-slate-700 bg-slate-800 hover:border-blue-500' : 'border-slate-200 bg-slate-50 hover:border-blue-400'} flex items-center justify-between gap-3 rounded-2xl border p-4 text-left ${selectedMaterial?.fileName === material.fileName ? 'ring-2 ring-blue-500' : ''}`}
                >
                  <span className="font-semibold">{material.title}</span>
                  <BookOpen size={18} className="shrink-0 text-blue-500" />
                </NavLink>
              ))}
            </div>
            {selectedMaterial && (
              <>
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                  <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 font-semibold text-slate-800">
                    {selectedMaterial.title}
                  </div>
                  <LectureViewer key={selectedMaterial.fileName} material={selectedMaterial} />
                </div>
                <nav className="lesson-pagination" aria-label="Mühazirə naviqasiyası">
                  {selectedIndex > 0
                    ? <NavLink to={`/courses/${course.id}/lessons/${selectedIndex - 1}`} className="lesson-pagination-link">← Əvvəlki mühazirə</NavLink>
                    : <span aria-hidden="true" />}
                  {selectedIndex < resources.materials.length - 1 && <NavLink to={`/courses/${course.id}/lessons/${selectedIndex + 1}`} className="lesson-pagination-link">Növbəti mühazirə →</NavLink>}
                </nav>
              </>
            )}
            {!selectedMaterial && (
              <p className={darkMode ? 'rounded-xl bg-slate-800 p-4 text-sm text-slate-300' : 'rounded-xl bg-slate-50 p-4 text-sm text-slate-600'}>
                {t(locale, 'selectLesson')}
              </p>
            )}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-500">Bu kurs üçün mühazirə faylı hələ əlavə edilməyib.</p>
        )}
      </section>

      <section id="code-editor" className="overflow-hidden rounded-3xl border border-slate-700 bg-[#1e1e1e] text-slate-100 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 bg-[#252526] px-5 py-4">
          <div className="flex items-center gap-3">
            <Code2 size={21} className="text-blue-400" />
            <div>
              <h2 className="font-bold">{t(locale, 'editor')}</h2>
              <p className="text-xs text-slate-400">{t(locale, 'codeDescription')}</p>
            </div>
          </div>
        </div>
        <CodeEditor />
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-500">{t(locale, 'practice')}</p>
          <h2 className="mt-1 text-2xl font-black">{t(locale, 'tasks')}</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {resources.tasks.map((task, index) => (
            <article key={task} className={darkMode ? 'rounded-3xl border border-slate-800 bg-slate-900 p-5' : 'rounded-3xl border border-slate-200 bg-white p-5 shadow-sm'}>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">{index + 1}</span>
              <p className="mt-3 leading-7">{task}</p>
              <a href="#code-editor" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-500 hover:text-blue-600">
                <Code2 size={16} /> {t(locale, 'solveInEditor')}
              </a>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

function LectureViewer({ material }: { material: { title: string; fileName: string } }) {
  const contentRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const isPdf = material.fileName.toLowerCase().endsWith('.pdf')

  useEffect(() => {
    if (isPdf) return

    let active = true
    const loadLecture = async () => {
      try {
        const response = await fetch(encodeURI(`/lectures/${material.fileName}`))
        if (!response.ok) throw new Error(`Mühazirə yüklənmədi (HTTP ${response.status}).`)

        const html = await response.text()
        const parsed = new DOMParser().parseFromString(html, 'text/html')
        const host = contentRef.current
        if (!host) throw new Error('Mühazirə göstərilə bilmədi.')

        const shadow = host.shadowRoot ?? host.attachShadow({ mode: 'open' })
        shadow.replaceChildren()

        const baseUrl = new URL(`/lectures/${material.fileName}`, window.location.origin)
        const styles = [...parsed.head.querySelectorAll('style')].map((source) => {
          const style = document.createElement('style')
          style.textContent = (source.textContent ?? '')
            .replace(/:root/g, ':host')
            .replace(/(^|[,{]\s*)(html|body)(?=[\s.#:[>+~,{])/gm, '$1:host')
          return style
        })

        const content = document.createElement('article')
        content.innerHTML = parsed.body.innerHTML
        content.querySelectorAll('script, iframe, object, embed, form').forEach((element) => element.remove())
        content.querySelectorAll('*').forEach((element) => {
          for (const attribute of [...element.attributes]) {
            if (attribute.name.toLowerCase().startsWith('on')) element.removeAttribute(attribute.name)
            if (['src', 'poster'].includes(attribute.name) && attribute.value) {
              element.setAttribute(attribute.name, new URL(attribute.value, baseUrl).href)
            }
            if (attribute.name === 'href' && /^\s*javascript:/i.test(attribute.value)) element.removeAttribute('href')
          }
        })

        shadow.append(...styles, content)
        if (active) setLoading(false)
      } catch (cause) {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'Mühazirə yüklənərkən xəta baş verdi.')
          setLoading(false)
        }
      }
    }

    void loadLecture()
    return () => { active = false }
  }, [isPdf, material.fileName])

  if (isPdf) {
    return (
      <iframe
        src={encodeURI(`/lectures/${material.fileName}`)}
        title={material.title}
        className="h-[70vh] min-h-[480px] w-full bg-white"
      />
    )
  }

  return (
    <div className="min-h-32">
      {loading && <p className="p-6 text-slate-600">Mühazirə yüklənir...</p>}
      {error && <p role="alert" className="p-6 text-red-600">{error}</p>}
      <div ref={contentRef} className={loading || error ? 'hidden' : 'block'} />
    </div>
  )
}

function CodeEditor() {
  const locale = useLocale()
  const sample = {
    'index.html': '<h1>Salam, dünya!</h1>\n<p>İlk səhifəni redaktə et.</p>\n<button id="hello">Kliklə</button>\n<p id="result"></p>',
    'style.css': 'body {\n  font-family: Arial, sans-serif;\n  padding: 24px;\n  color: #1e293b;\n}\n\nbutton {\n  padding: 8px 14px;\n  cursor: pointer;\n}',
    'script.js': "document.querySelector('#hello').addEventListener('click', () => {\n  document.querySelector('#result').textContent = 'Əla! Kod işləyir.'\n})",
  }
  const [activeFile, setActiveFile] = useState<keyof typeof sample>('index.html')
  const [activePlaygroundPanel, setActivePlaygroundPanel] = useState<'code' | 'result'>('code')
  const [code, setCode] = useState(sample)
  const [preview, setPreview] = useState('')
  const [runStatus, setRunStatus] = useState('')

  const runCode = () => {
    const safeScript = code['script.js'].replace(/<\/script/gi, '<\\/script')
    setPreview(`<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><style>${code['style.css']}</style></head><body>${code['index.html']}<script>${safeScript}</script></body></html>`)
    setRunStatus(t(locale, 'resultUpdated'))
  }

  const resetCode = () => {
    const hasEdits = Object.keys(sample).some((file) => code[file as keyof typeof sample] !== sample[file as keyof typeof sample])
    if (hasEdits && !window.confirm(t(locale, 'resetConfirm'))) return
    setCode(sample)
    setPreview('')
    setRunStatus(t(locale, 'resetDone'))
  }

  return (
    <div className="flex flex-wrap items-center gap-2 p-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-400">{t(locale, 'codeSeparate')}</p>
        <div className="flex gap-2">
          <button type="button" onClick={runCode} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
            <Play size={15} /> {t(locale, 'run')}
          </button>
          <button type="button" onClick={resetCode} className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-700">
            <RotateCcw size={15} /> {t(locale, 'reset')}
          </button>
        </div>
      </div>
      <p className="w-full text-sm text-slate-400" role="status" aria-live="polite">{runStatus}</p>
      <div className="playground-mobile-tabs" role="tablist" aria-label="Kod və nəticə">
        <button id="course-code-tab" type="button" role="tab" aria-selected={activePlaygroundPanel === 'code'} aria-controls="course-code-panel" onClick={() => setActivePlaygroundPanel('code')}>{t(locale, 'code')}</button>
        <button id="course-result-tab" type="button" role="tab" aria-selected={activePlaygroundPanel === 'result'} aria-controls="course-result-panel" onClick={() => setActivePlaygroundPanel('result')}>{t(locale, 'result')}</button>
      </div>
      <div className={`course-playground-layout panel-${activePlaygroundPanel}`}>
        <div id="course-code-panel" role="tabpanel" aria-labelledby="course-code-tab" className="course-code-panel overflow-hidden rounded-xl border border-slate-700">
          <div className="flex overflow-x-auto bg-[#252526]">
            {(Object.keys(sample) as (keyof typeof sample)[]).map((file) => (
              <button key={file} type="button" onClick={() => setActiveFile(file)} className={`shrink-0 border-r border-slate-700 px-4 py-2 text-sm ${activeFile === file ? 'border-t-2 border-t-blue-400 bg-[#1e1e1e] text-white' : 'text-slate-400 hover:text-white'}`}>
                {file}
              </button>
            ))}
          </div>
          <label className="sr-only" htmlFor="code-input">{activeFile} kodu</label>
          <textarea
            id="code-input"
            spellCheck={false}
            value={code[activeFile]}
            onChange={(event) => setCode({ ...code, [activeFile]: event.target.value })}
            className="min-h-72 w-full resize-y bg-[#1e1e1e] p-4 font-mono text-sm leading-6 text-slate-100 outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
          />
        </div>
        <div id="course-result-panel" role="tabpanel" aria-labelledby="course-result-tab" className="course-result-panel overflow-hidden rounded-xl border border-slate-700 bg-white">
          <div className="border-b border-slate-200 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">{t(locale, 'result')}</div>
          {preview ? (
            <iframe title={t(locale, 'result')} sandbox="allow-scripts" srcDoc={preview} className="h-72 w-full bg-white" />
          ) : (
            <div className="flex h-72 items-center justify-center px-6 text-center text-sm text-slate-500">{t(locale, 'runHint')}</div>
          )}
        </div>
      </div>
    </div>
  )
}

function AiAssistantPage({ darkMode }: { darkMode: boolean }) {
  const locale = useLocale()
  const [askAi, { isLoading }] = useAskAiMutation()
  const [messages, setMessages] = useState<AiMessage[]>([])
  const [question, setQuestion] = useState('')
  const [selectedImage, setSelectedImage] = useState<{ file: File; previewUrl: string } | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const questionInput = useRef<HTMLTextAreaElement>(null)
  const imagePreviewUrls = useRef<string[]>([])
  const suggestions = [
    t(locale, 'aiSuggestionCourses'),
    t(locale, 'aiSuggestionJavaScript'),
    t(locale, 'aiSuggestionReact'),
  ]

  useEffect(() => () => {
    imagePreviewUrls.current.forEach((previewUrl) => URL.revokeObjectURL(previewUrl))
  }, [])

  const discardSelectedImage = () => {
    if (selectedImage) {
      URL.revokeObjectURL(selectedImage.previewUrl)
      imagePreviewUrls.current = imagePreviewUrls.current.filter((previewUrl) => previewUrl !== selectedImage.previewUrl)
    }
    setSelectedImage(null)
  }

  const selectImage = (file: File | undefined) => {
    if (!file) return
    if (!AI_IMAGE_MIME_TYPES.includes(file.type)) {
      discardSelectedImage()
      setErrorMessage(t(locale, 'aiImageUnsupported'))
      return
    }
    if (file.size > AI_MAX_IMAGE_BYTES) {
      discardSelectedImage()
      setErrorMessage(t(locale, 'aiImageTooLarge'))
      return
    }

    discardSelectedImage()
    const previewUrl = URL.createObjectURL(file)
    imagePreviewUrls.current.push(previewUrl)
    setSelectedImage({ file, previewUrl })
    setErrorMessage('')
  }

  const submitQuestion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = question.trim() || (selectedImage ? t(locale, 'aiImageOnlyPrompt') : '')
    if (!text || isLoading) return

    setErrorMessage('')
    const imageSelection = selectedImage
    let image: { mimeType: string; data: string } | undefined
    if (imageSelection) {
      try {
        image = {
          mimeType: imageSelection.file.type,
          data: await readFileAsBase64(imageSelection.file),
        }
      } catch (error) {
        console.error('AI image could not be read.', error)
        setErrorMessage(t(locale, 'aiImageReadFailed'))
        return
      }
    }

    try {
      const history = messages.slice(-12).map(({ role, text: messageText }) => ({ role, text: messageText }))
      const { answer } = await askAi({ question: text, history, ...(image ? { image } : {}) }).unwrap()
      setMessages((current) => [
        ...current,
        { role: 'user', text, ...(imageSelection ? { imagePreviewUrl: imageSelection.previewUrl } : {}) },
        { role: 'assistant', text: answer },
      ])
      setQuestion('')
      setSelectedImage(null)
    } catch (error) {
      setErrorMessage(getAiErrorMessage(error, locale))
      questionInput.current?.focus()
    }
  }

  return (
    <section className="mx-auto max-w-4xl">
      <div className="ai-assistant-card overflow-hidden rounded-2xl border">
        <header className="border-b border-slate-200 p-6 dark:border-slate-800 sm:p-8">
          <div className="flex items-center gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white"><Sparkles size={24} /></span>
            <div>
              <p className="eyebrow">{t(locale, 'aiEyebrow')}</p>
              <h1 className="text-2xl font-black sm:text-3xl">{t(locale, 'aiTitle')}</h1>
            </div>
          </div>
          <p className={darkMode ? 'mt-4 text-slate-300' : 'mt-4 text-slate-600'}>{t(locale, 'aiDescription')}</p>
        </header>

        <div className="ai-chat-scroll-area max-h-[55vh] min-h-72 space-y-4 overflow-y-auto p-5 sm:p-8" aria-live="polite">
          {messages.length === 0 ? (
            <div className="flex min-h-56 flex-col items-center justify-center text-center">
              <Bot size={34} className="text-blue-500" aria-hidden="true" />
              <h2 className="mt-4 text-xl font-bold">{t(locale, 'aiWelcome')}</h2>
              <p className="mt-2 max-w-lg text-sm text-slate-500">{t(locale, 'aiWelcomeText')}</p>
              <div className="mt-6 flex w-full flex-wrap justify-center gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    className={darkMode ? 'rounded-full border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:border-blue-500' : 'rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:border-blue-500'}
                    key={suggestion}
                    onClick={() => {
                      setQuestion(suggestion)
                      questionInput.current?.focus()
                    }}
                    type="button"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : messages.map((message, index) => (
            <div className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`} key={`${message.role}-${index}`}>
              {message.role === 'assistant' && <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white"><Bot size={18} /></span>}
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === 'user' ? 'bg-blue-600 text-white' : `ai-assistant-message ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}`}>
                {message.imagePreviewUrl && <img src={message.imagePreviewUrl} alt={t(locale, 'aiAttachedImage')} className="mb-2 max-h-56 max-w-full rounded-lg object-contain" />}
                <p className="whitespace-pre-wrap">{message.text}</p>
              </div>
            </div>
          ))}
          {isLoading && <p className="text-sm text-slate-500" role="status">{t(locale, 'aiThinking')}</p>}
        </div>

        <div className="border-t border-slate-200 p-5 dark:border-slate-800 sm:p-6">
          {errorMessage && <p className="mb-3 text-sm text-red-600" role="alert">{errorMessage}</p>}
          <form onSubmit={submitQuestion}>
            {selectedImage && (
              <div className="mb-3 flex items-center gap-3 rounded-xl border border-slate-200 p-2 dark:border-slate-700">
                <img src={selectedImage.previewUrl} alt={t(locale, 'aiAttachedImage')} className="size-14 rounded-lg object-cover" />
                <span className="min-w-0 flex-1 truncate text-sm">{selectedImage.file.name}</span>
                <button
                  type="button"
                  className="icon-button"
                  aria-label={t(locale, 'aiRemoveImage')}
                  onClick={() => {
                    discardSelectedImage()
                    setErrorMessage('')
                  }}
                  disabled={isLoading}
                >
                  <X size={18} />
                </button>
              </div>
            )}
            <label className="sr-only" htmlFor="ai-question">{t(locale, 'aiQuestionLabel')}</label>
            <textarea
              className={darkMode ? 'w-full resize-y rounded-xl border border-slate-700 bg-slate-950 p-4 text-slate-100 outline-none focus:border-blue-500' : 'w-full resize-y rounded-xl border border-slate-200 bg-white p-4 text-slate-900 outline-none focus:border-blue-500'}
              id="ai-question"
              disabled={isLoading}
              maxLength={2000}
              onChange={(event) => setQuestion(event.currentTarget.value)}
              placeholder={t(locale, 'aiQuestionPlaceholder')}
              ref={questionInput}
              rows={3}
              value={question}
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <label className="button button-secondary inline-flex cursor-pointer items-center gap-2">
                  <ImagePlus size={16} /> {t(locale, 'aiAttachImage')}
                  <input
                    className="sr-only"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={isLoading}
                    onChange={(event) => {
                      selectImage(event.currentTarget.files?.[0])
                      event.currentTarget.value = ''
                    }}
                  />
                </label>
                <span className="text-xs text-slate-500">{t(locale, 'aiInputHint')}</span>
              </div>
              <button className="button button-primary inline-flex items-center gap-2" disabled={isLoading || (!question.trim() && !selectedImage)} type="submit">
                {isLoading ? t(locale, 'aiThinking') : t(locale, 'aiSend')} <Send size={16} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}

function LoginPage({ darkMode }: { darkMode: boolean }) {
  const locale = useLocale()
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useDispatch()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [login, { isLoading }] = useLoginMutation()

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setErrorMessage('')
    try {
      const result = await login(form).unwrap()
      dispatch(setCredentials({ token: result.token, user: result.user }))
      const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname
      const destination = result.user.role === 'admin'
        ? from ?? '/dashboard'
        : from && from !== '/dashboard' ? from : '/courses'
      navigate(destination, { replace: true })
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, t(locale, 'loginFailed'), t(locale, 'apiUnavailable')))
    }
  }

  return (
    <div className={`auth-page login-page${darkMode ? ' auth-dark' : ''}`}>
      <form onSubmit={submit} className="auth-form">
        <p className="eyebrow">{t(locale, 'welcomeBack')}</p>
        <h1>{t(locale, 'login')}</h1>
        <div className="auth-fields">
          <div>
            <label htmlFor="login-email">{t(locale, 'email')}</label>
            <input id="login-email" name="email" autoComplete="email" required type="email" aria-invalid={Boolean(errorMessage)} aria-describedby={errorMessage ? 'login-error' : undefined} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label htmlFor="login-password">{t(locale, 'password')}</label>
            <div className="password-field">
              <input id="login-password" name="password" autoComplete="current-password" required type={showPassword ? 'text' : 'password'} aria-invalid={Boolean(errorMessage)} aria-describedby={errorMessage ? 'login-error' : undefined} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? t(locale, 'hidePassword') : t(locale, 'showPassword')} aria-pressed={showPassword}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          {errorMessage && <p id="login-error" className="form-error" role="alert">{errorMessage}</p>}
          <button type="submit" disabled={isLoading} className="button button-primary auth-submit">{isLoading ? t(locale, 'waiting') : t(locale, 'signIn')}</button>
        </div>
        <p className="auth-switch">{t(locale, 'noAccount')} <NavLink to="/register">{t(locale, 'registerLink')}</NavLink></p>
      </form>
    </div>
  )
}

function RegisterPage({ darkMode }: { darkMode: boolean }) {
  const locale = useLocale()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [register, { isLoading }] = useRegisterMutation()

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setErrorMessage('')
    try {
      const result = await register(form).unwrap()
      dispatch(setCredentials({ token: result.token, user: result.user }))
      navigate('/courses', { replace: true })
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, t(locale, 'registerFailed'), t(locale, 'apiUnavailable')))
    }
  }

  return (
    <div className={`auth-register-page${darkMode ? ' auth-dark' : ''}`}>
      <aside className="register-intro">
        <p className="eyebrow">{t(locale, 'registerIntro')}</p>
        <h1>{t(locale, 'buildYourPath')}</h1>
        <ul>
          <li>{t(locale, 'benefitLessons')}</li>
          <li>{t(locale, 'benefitPractice')}</li>
          <li>{t(locale, 'benefitFree')}</li>
        </ul>
      </aside>
      <form onSubmit={submit} className="auth-form">
        <h1>{t(locale, 'createAccount')}</h1>
        <div className="auth-fields">
          <div>
            <label htmlFor="register-name">{t(locale, 'name')}</label>
            <input id="register-name" name="name" autoComplete="name" required type="text" aria-invalid={Boolean(errorMessage)} aria-describedby={errorMessage ? 'register-error' : undefined} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label htmlFor="register-email">{t(locale, 'email')}</label>
            <input id="register-email" name="email" autoComplete="email" required type="email" aria-invalid={Boolean(errorMessage)} aria-describedby={errorMessage ? 'register-error' : undefined} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label htmlFor="register-password">{t(locale, 'password')}</label>
            <div className="password-field">
              <input id="register-password" name="password" autoComplete="new-password" required type={showPassword ? 'text' : 'password'} aria-invalid={Boolean(errorMessage)} aria-describedby={errorMessage ? 'register-error' : undefined} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? t(locale, 'hidePassword') : t(locale, 'showPassword')} aria-pressed={showPassword}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          {errorMessage && <p id="register-error" className="form-error" role="alert">{errorMessage}</p>}
          <button type="submit" disabled={isLoading} className="button button-primary auth-submit">{isLoading ? t(locale, 'registering') : t(locale, 'createAccount')}</button>
        </div>
        <p className="auth-switch">{t(locale, 'haveAccount')} <NavLink to="/login">{t(locale, 'signInLink')}</NavLink></p>
      </form>
    </div>
  )
}

function DashboardPage({ darkMode }: { darkMode: boolean }) {
  const locale = useLocale()
  const auth = useSelector((state: RootState) => state.auth)
  const { data, isError, refetch } = useGetDashboardQuery(undefined, { skip: !auth.token })

  return (
    <div className="space-y-8 admin-dashboard">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-500">{t(locale, 'dashboard')}</p>
          <h1 className="mt-2 text-3xl font-black">{t(locale, 'adminWelcome')}</h1>
        </div>
      </div>

      {isError && <DataNotice message={t(locale, 'dashboardLoadFailed')} onRetry={refetch} />}

      <div className="dashboard-stats grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {(data?.stats ?? []).map((item: { label: string; value: string }) => (
          <div key={item.label} className={darkMode ? 'rounded-3xl border border-slate-800 bg-slate-900 p-6' : 'rounded-3xl border border-slate-200 bg-white p-6 shadow-lg'}>
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className="mt-3 text-3xl font-black">{item.value}</p>
          </div>
        ))}
      </div>

      <div className={darkMode ? 'dashboard-users rounded-3xl border border-slate-800 bg-slate-900 p-6' : 'dashboard-users rounded-3xl border border-slate-200 bg-white p-6 shadow-lg'}>
        <h2 className="text-2xl font-bold">{t(locale, 'recentUsers')}</h2>
        <div className="mt-5 space-y-3">
          {(data?.recentUsers ?? []).map((user: { id: string; name: string; email: string; role: string }) => (
            <div key={user.id} className="flex items-center justify-between rounded-2xl bg-slate-100 p-4 dark:bg-slate-800">
              <div>
                <p className="font-semibold">{user.name}</p>
                <p className="text-sm text-slate-500">{user.email}</p>
              </div>
              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold uppercase text-blue-700">{user.role}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default App
