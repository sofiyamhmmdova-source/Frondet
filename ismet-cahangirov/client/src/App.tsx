import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  BrowserRouter,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import Editor from "@monaco-editor/react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  ExternalLink,
  Eye,
  EyeOff,
  Languages,
  LockKeyhole,
  LogIn,
  LogOut,
  Mail,
  Menu,
  Moon,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  UserPlus,
  UserRound,
  X,
} from "lucide-react";
import type { RootState } from "./app/store";
import { logout, setCredentials } from "./features/auth/authSlice";
import {
  useGetCoursesQuery,
  useGetDashboardQuery,
  useLoginMutation,
  useRegisterMutation,
} from "./features/courses/coursesApi";
import { courseResources, courses, type Course } from "./data/courseData";
import { htmlLectures } from "./data/htmlLectures";
import lessonCatalog from "./data/lessonCatalog.json";
import { translate, type Language } from "./data/translations";

type LessonCatalogCourse = (typeof lessonCatalog.courses)[number];
type LessonTopic = LessonCatalogCourse["topics"][number];
type EditorFile = keyof LessonCatalogCourse["starterCode"];
type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("LanguageContext is missing");
  return context;
}

function useTranslator() {
  const { language } = useLanguage();
  return (text: string) => translate(language, text);
}

function getRequestErrorMessage(
  error: FetchBaseQueryError | { message?: string } | undefined,
) {
  if (!error) return null;
  if ("status" in error && error.status === "FETCH_ERROR") {
    return "Serverlə əlaqə qurulmadı. Backend serverinin 5000 portunda işlədiyini yoxlayın.";
  }
  if (
    "data" in error &&
    typeof error.data === "object" &&
    error.data !== null &&
    "message" in error.data &&
    typeof error.data.message === "string"
  ) {
    return error.data.message;
  }
  return "Sorğu uğursuz oldu. Yenidən cəhd edin.";
}

function getYoutubeEmbedUrl(videoUrl: string) {
  const url = new URL(videoUrl);
  const videoId =
    url.hostname === "youtu.be"
      ? url.pathname.slice(1)
      : ["youtube.com", "www.youtube.com", "m.youtube.com"].includes(
            url.hostname,
          )
        ? url.searchParams.get("v")
        : null;

  if (!videoId || !/^[\w-]{11}$/.test(videoId)) {
    throw new Error(`Unsupported YouTube video URL: ${videoUrl}`);
  }

  return `https://www.youtube-nocookie.com/embed/${videoId}`;
}

function highlightCode(source: string) {
  const pattern =
    /(<!--.*?-->|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|<\/?[a-zA-Z][\w-]*|#[\da-fA-F]{3,8}\b|\b(?:const|let|var|function|return|if|else|new|class|async|await|true|false)\b|\b(?:color|background|background-color|font-family|padding|margin|display|position|border|width|height)(?=\s*:))/g;

  return source.split(pattern).map((token, index) => {
    let tokenClass = "";
    if (/^(<!--|\/\/)/.test(token)) tokenClass = "code-comment";
    else if (/^<\/?[a-zA-Z]/.test(token)) tokenClass = "code-tag";
    else if (/^["'`]/.test(token)) tokenClass = "code-string";
    else if (/^#/.test(token)) tokenClass = "code-value";
    else if (
      /^(const|let|var|function|return|if|else|new|class|async|await|true|false)$/.test(
        token,
      )
    ) {
      tokenClass = "code-keyword";
    } else if (
      /^(color|background|background-color|font-family|padding|margin|display|position|border|width|height)$/.test(
        token,
      )
    ) {
      tokenClass = "code-keyword";
    }

    return tokenClass ? (
      <span key={index} className={tokenClass}>
        {token}
      </span>
    ) : (
      token
    );
  });
}

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState<Language>(() => {
    const savedLanguage = window.localStorage.getItem("site-language");
    return savedLanguage === "en" || savedLanguage === "ru"
      ? savedLanguage
      : "az";
  });
  const auth = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    window.localStorage.setItem("site-language", language);
    document.documentElement.lang = language;
  }, [language]);

  return (
    <BrowserRouter>
      <LanguageContext.Provider value={{ language, setLanguage }}>
        <div
          className={`frondet-app${darkMode ? " dark" : ""}`}
          data-theme={darkMode ? "dark" : "light"}>
          <AppLayout
            darkMode={darkMode}
            setDarkMode={setDarkMode}
            user={auth.user}
          />
        </div>
      </LanguageContext.Provider>
    </BrowserRouter>
  );
}

function AppLayout({
  darkMode,
  setDarkMode,
  user,
}: {
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
  user: RootState["auth"]["user"];
}) {
  const dispatch = useDispatch();
  const { language, setLanguage } = useLanguage();
  const t = (text: string) => translate(language, text);
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const lessonTopics = lessonCatalog.courses.flatMap((course) =>
    course.topics.flatMap((topic) =>
      "id" in topic ? [{ id: topic.id, title: topic.title }] : [],
    ),
  );
  const currentTopicId = pathname.startsWith("/ders/")
    ? pathname.split("/")[2]
    : undefined;
  const currentTopicIndex = lessonTopics.findIndex(
    (topic) => topic.id === currentTopicId,
  );
  const nextTopic =
    currentTopicIndex < 0
      ? lessonTopics.find((topic) => topic.id === "html-structure")
      : lessonTopics[currentTopicIndex + 1];
  const nextLessonPath = nextTopic ? `/ders/${nextTopic.id}` : "/courses";
  const nextLessonTitle = nextTopic
    ? `${t("Növbəti dərs")}: ${t(nextTopic.title)}`
    : t("Bütün dərslər");
  const navClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-md px-3 py-2 text-sm font-medium transition ${
      isActive
        ? darkMode
          ? "bg-white text-[#20211f]"
          : "bg-[#20211f] text-white"
        : darkMode
          ? "text-slate-200 hover:bg-slate-800"
          : "text-slate-700 hover:bg-slate-200/70"
    }`;

  return (
    <>
      <header
        className={`site-header ${darkMode ? "border-b border-slate-800 bg-[#171916]" : "border-b border-slate-200 bg-white"}`}>
        <div className="site-header-inner">
          <NavLink
            to="/"
            className="brand-link"
            aria-label="FRONDET ana səhifə">
            <span className="brand-mark" aria-hidden="true">
              F
            </span>
            <span className="brand-name">FRONDET</span>
            <span className="brand-divider" aria-hidden="true" />
            <span className="brand-description">{t("Frontend dərsləri")}</span>
          </NavLink>
          <nav
            aria-label={t("Əsas naviqasiya")}
            className="site-nav hidden items-center gap-1 md:flex">
            <NavLink to="/" className={navClass}>
              {t("Ana səhifə")}
            </NavLink>
            <NavLink to="/courses" className={navClass}>
              {t("Dərslər")}
            </NavLink>
            <NavLink to="/about" className={navClass}>
              {t("Haqqında")}
            </NavLink>
            {user?.role === "admin" && (
              <NavLink to="/dashboard" className={navClass}>
                Dashboard
              </NavLink>
            )}
          </nav>
          <div className="site-actions flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className={`flex h-10 w-10 items-center justify-center rounded-md border md:hidden ${darkMode ? "border-slate-700 text-slate-100" : "border-slate-300 text-slate-800"}`}
              aria-label={menuOpen ? t("Menyunu bağla") : t("Menyunu aç")}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation">
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className={`flex h-10 w-10 items-center justify-center rounded-md border ${darkMode ? "border-slate-700 bg-slate-800 text-yellow-300" : "border-slate-200 bg-slate-100 text-slate-700"}`}
              aria-label={t("Mövzunu dəyiş")}
              title={t("Mövzunu dəyiş")}>
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            {user ? (
              <button
                type="button"
                onClick={() => dispatch(logout())}
                className="inline-flex items-center gap-2 rounded-md bg-[#20211f] px-3 py-2 text-sm font-semibold text-white hover:bg-black">
                <LogOut size={16} /> {t("Çıxış")}
              </button>
            ) : (
              <NavLink
                to="/login"
                className="hidden items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 sm:inline-flex">
                <LogIn size={16} /> {t("Giriş")}
              </NavLink>
            )}
            {!user && (
              <NavLink
                to="/register"
                className="site-register hidden items-center gap-2 px-3 py-2 text-sm font-semibold sm:inline-flex">
                {t("Qeydiyyat")} <ArrowRight size={15} />
              </NavLink>
            )}
            <label className="sr-only" htmlFor="language-select">
              {t("Dil")}
            </label>
            <div className="flex h-10 items-center gap-1 rounded-md border border-slate-300 px-2 text-slate-700 dark:border-slate-700 dark:text-slate-200">
              <Languages size={16} aria-hidden="true" />
              <select
                id="language-select"
                aria-label={t("Dil")}
                value={language}
                onChange={(event) =>
                  setLanguage(event.target.value as Language)
                }
                className="h-full cursor-pointer bg-transparent text-sm font-semibold outline-none">
                <option value="az">AZ</option>
                <option value="en">EN</option>
                <option value="ru">RU</option>
              </select>
            </div>
          </div>
        </div>
        {menuOpen && (
          <nav
            id="mobile-navigation"
            aria-label={t("Mobil naviqasiya")}
            className="grid gap-1 border-t border-slate-200 px-4 py-3 md:hidden">
            <NavLink
              to="/"
              onClick={() => setMenuOpen(false)}
              className={navClass}>
              {t("Ana səhifə")}
            </NavLink>
            <NavLink
              to="/courses"
              onClick={() => setMenuOpen(false)}
              className={navClass}>
              {t("Dərslər")}
            </NavLink>
            <NavLink
              to="/about"
              onClick={() => setMenuOpen(false)}
              className={navClass}>
              {t("Haqqında")}
            </NavLink>
            {!user && (
              <>
                <NavLink
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className={navClass}>
                  {t("Giriş")}
                </NavLink>
                <NavLink
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className={navClass}>
                  {t("Qeydiyyat")}
                </NavLink>
              </>
            )}
          </nav>
        )}
      </header>

      <main className="site-main mx-auto min-h-[70vh] max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <Routes>
          <Route path="/" element={<HomePage darkMode={darkMode} />} />
          <Route
            path="/courses"
            element={<CoursesPage darkMode={darkMode} />}
          />
          <Route
            path="/courses/:courseId"
            element={<CourseLessonPage darkMode={darkMode} />}
          />
          <Route
            path="/courses/:courseId/lessons/:lessonIndex"
            element={<CourseLessonPage darkMode={darkMode} />}
          />
          <Route
            path="/ders/:id"
            element={<LessonTopicPage darkMode={darkMode} />}
          />
          <Route path="/about" element={<AboutPage darkMode={darkMode} />} />
          <Route
            path="/contact"
            element={<ContactPage darkMode={darkMode} />}
          />
          <Route path="/login" element={<LoginPage darkMode={darkMode} />} />
          <Route
            path="/register"
            element={<RegisterPage darkMode={darkMode} />}
          />
          <Route
            path="/dashboard"
            element={
              user?.role === "admin" ? (
                <DashboardPage darkMode={darkMode} />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
        </Routes>
      </main>
      <section
        className={`continue-strip ${darkMode ? "border-t border-slate-800" : "border-t border-slate-200"}`}>
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase text-[#d95f3c]">
              {t("Davam et")}
            </p>
            <p className="mt-1 text-lg font-semibold">
              {nextTopic ? t(nextTopic.title) : t("Dərslərin siyahısı")}
            </p>
          </div>
          <NavLink
            to={nextLessonPath}
            className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-md bg-[#d95f3c] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#bd4d2e] sm:self-auto">
            {nextLessonTitle} <ArrowRight size={17} />
          </NavLink>
        </div>
      </section>
      <footer
        className={`site-footer ${darkMode ? "border-t border-slate-800 text-slate-400" : "border-t border-slate-200 text-slate-600"}`}>
        <div className="site-footer-inner mx-auto max-w-7xl px-4 py-5 text-sm sm:px-6 lg:px-8">
          <span>FRONDET</span>
          <span>© 2026 · {t("Dərslər hamıya pulsuzdur.")}</span>
        </div>
      </footer>
    </>
  );
}

function HomePage({ darkMode }: { darkMode: boolean }) {
  const t = useTranslator();
  const { data: courseData } = useGetCoursesQuery(undefined);
  const trackList = courseData ?? courses;
  const totalLessons = lessonCatalog.courses.reduce(
    (total, course) => total + course.topics.length,
    0,
  );
  const [completedLessonCount, setCompletedLessonCount] = useState(0);
  const lessonPlan = [
    {
      topicId: "html-structure",
      course: "HTML",
      title: "Sənədin quruluşu",
      duration: "15 dəq",
    },
    {
      topicId: "html-semantic",
      course: "HTML",
      title: "Semantik teqlər",
      duration: "20 dəq",
    },
    {
      topicId: "css-foundations",
      course: "CSS",
      title: "Font, fon və rəng",
      duration: "15 dəq",
    },
    {
      topicId: "css-box-model",
      course: "CSS",
      title: "Box Model və Position",
      duration: "20 dəq",
    },
  ];

  useEffect(() => {
    const progress = JSON.parse(
      window.localStorage.getItem("lesson-progress") ?? "{}",
    ) as Record<string, boolean>;
    setCompletedLessonCount(Object.values(progress).filter(Boolean).length);
  }, []);

  return (
    <div className="home-page space-y-16 py-2 sm:space-y-20 sm:py-4">
      <section className="home-hero grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        <div className="home-hero-copy space-y-6">
          <p className="eyebrow">HTML · CSS · JAVASCRIPT · REACT</p>
          <h1>
            Öyrən. <em>Qur.</em>
            <br />
            Öz yolunu aç.
          </h1>
          <p
            className={
              darkMode
                ? "max-w-xl text-base leading-7 text-slate-300"
                : "max-w-xl text-base leading-7 text-slate-700"
            }>
            Vebin əsaslarından başlayıb işlək layihələrə doğru irəlilə. Hər
            mövzunu izah et, kodda sına və nəticəni dərhal gör.
          </p>
          <div className="home-hero-actions">
            <NavLink to="/ders/html-structure" className="button-primary">
              {t("Dərsə başla")} <ArrowRight size={18} />
            </NavLink>
            <NavLink to="/courses" className="button-quiet">
              {t("Bütün dərslər")} <ArrowRight size={15} />
            </NavLink>
          </div>
          <p
            className={`home-note ${
              darkMode ? "text-sm text-slate-400" : "text-sm text-slate-600"
            }`}>
            Hamısı pulsuzdur. Mən Yevlaxdanam, dərsləri Azərbaycan dilində, sadə
            dildə izah edirəm.
          </p>
        </div>

        <div className="home-demo overflow-hidden rounded-lg border border-slate-300 bg-[#20211f] text-white shadow-xl shadow-slate-900/10">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-sm">
            <span className="font-semibold">{t("Düymə nümunəsi")}</span>
            <span className="text-slate-400">HTML + CSS</span>
          </div>
          <div className="grid gap-0 sm:grid-cols-2">
            <div className="border-b border-white/10 p-4 sm:border-b-0 sm:border-r">
              <p className="mb-3 text-xs text-slate-400">index.html</p>
              <pre className="overflow-x-auto text-xs leading-6 text-emerald-200">
                <code>
                  {'<button class="lesson-button">\n  Sına\n</button>'}
                </code>
              </pre>
            </div>
            <div className="p-4">
              <p className="mb-3 text-xs text-slate-400">style.css</p>
              <pre className="overflow-x-auto text-xs leading-6 text-sky-200">
                <code>
                  {
                    ".lesson-button {\n  background: #d95f3c;\n  color: white;\n  padding: 12px 18px;\n  border: 0;\n}"
                  }
                </code>
              </pre>
            </div>
          </div>
          <div className="flex min-h-24 items-center justify-center border-t border-white/10 bg-white px-4">
            <button
              type="button"
              className="rounded-sm bg-[#d95f3c] px-[18px] py-3 text-sm font-semibold text-white">
              Sına
            </button>
          </div>
        </div>
      </section>

      <section className="home-lessons grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
        <div>
          <p className="text-sm font-semibold text-[#d95f3c]">
            {t("DƏRS PLANI")}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold">
            {t("Mövzular və müddət")}
          </h2>
          <ol
            className={
              darkMode
                ? "mt-6 divide-y divide-slate-800 border-y border-slate-800"
                : "mt-6 divide-y divide-slate-200 border-y border-slate-200"
            }>
            {lessonPlan.map((lesson, index) => (
              <li key={lesson.topicId}>
                <NavLink
                  to={`/ders/${lesson.topicId}`}
                  className="group flex min-h-16 items-center gap-4 py-3">
                  <span className="font-mono text-sm text-[#d95f3c]">
                    0{index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={
                        darkMode
                          ? "block text-xs text-slate-400"
                          : "block text-xs text-slate-500"
                      }>
                      {t(lesson.course)}
                    </span>
                    <span className="mt-1 block font-semibold group-hover:text-[#bd4d2e]">
                      {t(lesson.title)}
                    </span>
                  </span>
                  <span
                    className={
                      darkMode
                        ? "whitespace-nowrap text-sm text-slate-400"
                        : "whitespace-nowrap text-sm text-slate-500"
                    }>
                    {t(lesson.duration)}
                  </span>
                  <ArrowRight
                    size={16}
                    className="hidden text-[#d95f3c] group-hover:block"
                  />
                </NavLink>
              </li>
            ))}
          </ol>
        </div>

        <aside
          className={
            darkMode
              ? "self-start border-l-4 border-[#8da47b] bg-[#222720] p-5 sm:p-6"
              : "self-start border-l-4 border-[#718b5e] bg-[#edf1e9] p-5 sm:p-6"
          }>
          <p className="font-serif text-xl font-bold">
            {t("Bu gün nə öyrənəcəksən")}
          </p>
          <ul className="mt-4 space-y-3 text-sm leading-6">
            <li className="flex gap-3">
              <CheckCircle2
                size={17}
                className="mt-1 shrink-0 text-[#718b5e]"
              />{" "}
              {t("HTML sənədinin əsas hissələrini qurmağı")}
            </li>
            <li className="flex gap-3">
              <CheckCircle2
                size={17}
                className="mt-1 shrink-0 text-[#718b5e]"
              />{" "}
              {t("Semantik teqlərin nə üçün istifadə olunduğunu")}
            </li>
            <li className="flex gap-3">
              <CheckCircle2
                size={17}
                className="mt-1 shrink-0 text-[#718b5e]"
              />{" "}
              {t("Sadə düyməyə CSS tətbiq etməyi")}
            </li>
          </ul>
        </aside>
      </section>

      <section className="home-featured">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{t("SEÇİLMİŞ DƏRSLƏR")}</p>
            <h2 className="mt-2 font-serif text-3xl font-bold">
              {t("Kod yaz, nəticəni gör")}
            </h2>
          </div>
          <NavLink
            to="/courses"
            className="text-sm font-semibold underline decoration-slate-400 underline-offset-4">
            {t("Kursların hamısı")}{" "}
            <ArrowRight className="ml-1 inline" size={15} />
          </NavLink>
        </div>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
          <article
            className={
              darkMode
                ? "border border-slate-700 bg-slate-900 p-6 sm:p-8 lg:col-span-5"
                : "border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-5"
            }>
            <p className="font-mono text-sm text-[#d95f3c]">
              {t("01 / STRUKTUR")}
            </p>
            <h3 className="mt-5 font-serif text-3xl font-bold">HTML</h3>
            <p
              className={
                darkMode
                  ? "mt-3 max-w-sm leading-7 text-slate-300"
                  : "mt-3 max-w-sm leading-7 text-slate-600"
              }>
              {t(
                "Başlıq, mətn, keçid və semantik bölmələrlə səhifənin skeletini yarat.",
              )}
            </p>
            <NavLink
              to="/ders/html-structure"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#d95f3c]">
              {t("HTML dərsinə keç")} <ArrowRight size={16} />
            </NavLink>
          </article>
          <article
            className={
              darkMode
                ? "border-y border-slate-700 py-6 lg:col-span-3 lg:border-y-0 lg:border-l lg:px-6"
                : "border-y border-slate-200 py-6 lg:col-span-3 lg:border-y-0 lg:border-l lg:px-6"
            }>
            <p className="font-mono text-sm text-[#718b5e]">
              {t("02 / DÜZÜLÜŞ")}
            </p>
            <h3 className="mt-5 font-serif text-3xl font-bold">CSS</h3>
            <p
              className={
                darkMode
                  ? "mt-3 leading-7 text-slate-300"
                  : "mt-3 leading-7 text-slate-600"
              }>
              {t("Rəng, boşluq və Flexbox ilə elementləri nizama sal.")}
            </p>
            <NavLink
              to="/ders/css-foundations"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#d95f3c]">
              {t("CSS dərsinə keç")} <ArrowRight size={16} />
            </NavLink>
          </article>
          <article className="bg-[#20211f] p-6 text-white sm:p-8 lg:col-span-4">
            <p className="font-mono text-sm text-[#e2a38e]">
              {t("03 / İNTERAKTİVLİK")}
            </p>
            <h3 className="mt-5 font-serif text-3xl font-bold">JavaScript</h3>
            <pre className="mt-4 overflow-x-auto text-xs leading-6 text-emerald-200">
              <code>
                {
                  "button.addEventListener('click', () => {\n  console.log('Klikləndi')\n})"
                }
              </code>
            </pre>
            <NavLink
              to="/courses"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white underline decoration-white/50 underline-offset-4">
              {t("JavaScript kursuna bax")} <ArrowRight size={16} />
            </NavLink>
          </article>
        </div>
      </section>

      <section className="home-why">
        <div className="home-why-intro">
          <p className="eyebrow">{t("NİYƏ FRONDET")}</p>
          <h2>{t("Öyrənmə prosesini sadələşdir.")}</h2>
        </div>
        <div className="home-why-points">
          <article>
            <span>01</span>
            <h3>{t("Öz dilində öyrən")}</h3>
            <p>
              {t("Mövzular Azərbaycan dilində sadə və ardıcıl izah olunur.")}
            </p>
          </article>
          <article>
            <span>02</span>
            <h3>{t("Dərhal praktikaya keç")}</h3>
            <p>
              {t("Brauzerdəki redaktor və tapşırıqlarla yazdığın kodu yoxla.")}
            </p>
          </article>
          <article>
            <span>03</span>
            <h3>{t("Öz tempində irəlilə")}</h3>
            <p>
              {t("Mövzunu seç, dərsi tamamla və öyrənmə yolunu davam etdir.")}
            </p>
          </article>
        </div>
      </section>

      <section className="home-courses">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{t("SONRAKI MƏRHƏLƏ")}</p>
            <h2>{t("Daha dərin mövzular, eyni praktik yanaşma")}</h2>
          </div>
          <NavLink to="/courses">
            {t("Kursların hamısı")}{" "}
            <ArrowRight className="ml-1 inline" size={15} />
          </NavLink>
        </div>
        <div className="course-grid">
          {trackList
            .filter(
              (course: Course) => !["html", "css", "js"].includes(course.id),
            )
            .map((course: Course, index: number) => {
              const lessonCount =
                lessonCatalog.courses.find((item) => item.id === course.id)
                  ?.topics.length ?? course.lessons.length;
              const mark = ["async", "R", "TS"][index % 3];

              return (
                <NavLink
                  key={course.id}
                  to={`/courses/${course.id}`}
                  className="course-tile">
                  <div className="course-tile-code" aria-hidden="true">
                    <span>{mark}</span>
                    <span>{String(index + 4).padStart(2, "0")}</span>
                  </div>
                  <p className="eyebrow">{t(course.category)}</p>
                  <h3>{t(course.title)}</h3>
                  <p>{t(course.description)}</p>
                  <div className="course-tile-meta">
                    <span>{t(course.level)}</span>
                    <span>
                      {lessonCount} {t("dərs")}
                    </span>
                  </div>
                </NavLink>
              );
            })}
        </div>
      </section>

      <section className="home-method">
        <div>
          <p className="eyebrow">{t("ÖYRƏNMƏ METODU")}</p>
          <h2>{t("Bilik praktikada möhkəmlənir")}</h2>
        </div>
        <div className="method-list">
          {[
            ["01", "Anla", "Mövzunu mühazirə və video ilə addım-addım öyrən."],
            ["02", "Sına", "Brauzerdəki redaktorda kodu yaz və nəticəyə bax."],
            [
              "03",
              "Möhkəmləndir",
              "Tapşırığı tamamla, meyarlarla özünü yoxla.",
            ],
          ].map(([number, title, description]) => (
            <article key={number} className="method-step">
              <span>{number}</span>
              <h3>{t(title)}</h3>
              <p>{t(description)}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-progress">
        <div>
          <p className="eyebrow">{t("SƏNİN ÖYRƏNMƏ YOLUN")}</p>
          <h2>{t("Kiçik addımlar, real irəliləyiş")}</h2>
          <p>{t("Tamamladığın dərslər bu brauzerdə yadda saxlanılır.")}</p>
        </div>
        <div>
          <div className="progress-number">
            <span>{Math.min(completedLessonCount, totalLessons)}</span>
            <span>
              / {totalLessons} {t("dərs tamamlandı")}
            </span>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-label={t("Dərslərin tamamlanma faizi")}
            aria-valuemin={0}
            aria-valuemax={totalLessons}
            aria-valuenow={Math.min(completedLessonCount, totalLessons)}>
            <span
              style={{
                width: `${totalLessons ? Math.min((completedLessonCount / totalLessons) * 100, 100) : 0}%`,
              }}
            />
          </div>
        </div>
      </section>

      <section className="home-final-cta">
        <p className="eyebrow">{t("İLK ADDIM")}</p>
        <h2>{t("Növbəti layihənə bu gün başla.")}</h2>
        <NavLink to="/ders/html-structure" className="button-primary">
          {t("Dərsə başla")} <ArrowRight size={17} />
        </NavLink>
      </section>
    </div>
  );
}

function CoursesPage({ darkMode }: { darkMode: boolean }) {
  const t = useTranslator();
  const { data } = useGetCoursesQuery(undefined);
  const list = data ?? courses;

  return (
    <div className="courses-page space-y-12">
      <header className="max-w-3xl">
        <p className="eyebrow">HTML · CSS · JAVASCRIPT · REACT</p>
        <h1 className="mt-2 font-serif text-4xl font-bold">
          {t("Kurs proqramı")}
        </h1>
        <p
          className={
            darkMode
              ? "mt-3 leading-7 text-slate-300"
              : "mt-3 leading-7 text-slate-600"
          }>
          Kurslar hamısı pulsuzdur. Dərsi istədiyin nöqtədən aç, kodu yazıb
          nəticəni birbaşa yoxla.
        </p>
      </header>

      <div className="space-y-12">
        {list.map((course: Course) => (
          <section
            key={course.id}
            className={`course-list ${
              darkMode
                ? "border-t border-slate-700 pt-6"
                : "border-t border-slate-200 pt-6"
            }`}>
            <header className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-3xl">
                <p className="eyebrow">{t(course.category)}</p>
                <h2 className="mt-2 font-serif text-3xl font-bold">
                  {t(course.title)}
                </h2>
                <p
                  className={
                    darkMode
                      ? "mt-2 leading-6 text-slate-300"
                      : "mt-2 leading-6 text-slate-600"
                  }>
                  {t(course.description)}
                </p>
              </div>
              <span
                className={
                  darkMode
                    ? "whitespace-nowrap pt-1 text-sm text-slate-400"
                    : "whitespace-nowrap pt-1 text-sm text-slate-500"
                }>
                {t(course.duration)}
              </span>
            </header>

            <ol className="mt-5 grid gap-x-10 sm:grid-cols-2">
              {(
                lessonCatalog.courses.find((item) => item.id === course.id)
                  ?.topics ?? []
              ).map((topic, index) => (
                <li
                  key={topic.id}
                  className={
                    darkMode
                      ? "border-b border-slate-800"
                      : "border-b border-slate-200"
                  }>
                  <NavLink
                    to={`/ders/${topic.id}`}
                    className="group flex min-h-16 items-center gap-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d95f3c]">
                    <span className="font-mono text-sm text-[#d95f3c]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={
                          darkMode
                            ? "block text-xs text-slate-400"
                            : "block text-xs text-slate-500"
                        }>
                        {"label" in topic && typeof topic.label === "string"
                          ? t(topic.label)
                          : t(course.title)}
                      </span>
                      <span className="mt-1 block font-semibold group-hover:text-[#d95f3c]">
                        {t(topic.title)}
                      </span>
                    </span>
                    <ArrowRight
                      size={17}
                      className="shrink-0 text-[#d95f3c] transition-transform group-hover:translate-x-1"
                    />
                  </NavLink>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}

function LessonTopicPage({ darkMode }: { darkMode: boolean }) {
  const { id } = useParams();
  const entry = lessonCatalog.courses
    .flatMap((course) => course.topics.map((topic) => ({ course, topic })))
    .find((item) => item.topic.id === id);

  if (!entry) return <Navigate to="/courses" replace />;

  return (
    <LessonWorkspace
      key={entry.topic.id}
      darkMode={darkMode}
      course={entry.course}
      topic={entry.topic}
    />
  );
}

function LessonWorkspace({
  darkMode,
  course,
  topic,
}: {
  darkMode: boolean;
  course: LessonCatalogCourse;
  topic: LessonTopic;
}) {
  const t = useTranslator();
  const [activeTab, setActiveTab] = useState<"lecture" | "editor" | "task">(
    "lecture",
  );
  const [code, setCode] = useState<Record<EditorFile, string>>({
    ...course.starterCode,
  });
  const [activeFile, setActiveFile] = useState<EditorFile>("html");
  const [preview, setPreview] = useState("");
  const [checkResult, setCheckResult] = useState<{
    results: boolean[];
    passed: boolean;
  } | null>(null);
  const [noteText, setNoteText] = useState("");
  const [noteTime, setNoteTime] = useState(0);
  const [notes, setNotes] = useState<
    Array<{ id: string; time: number; text: string }>
  >([]);
  const [transcriptQuery, setTranscriptQuery] = useState("");
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState<
    Array<{ id: string; text: string; date: string }>
  >([]);
  const [completed, setCompleted] = useState(false);
  const videoFrameRef = useRef<HTMLIFrameElement>(null);
  const files = Object.keys(code) as EditorFile[];
  const topicVideoUrl = "videoUrl" in topic ? topic.videoUrl : course.videoUrl;
  const topicLabel = "label" in topic ? topic.label : null;
  const courseLessonIndex = course.topics.findIndex(
    (lesson) => lesson.id === topic.id,
  );
  const previousTopic = course.topics[courseLessonIndex - 1];
  const followingTopic = course.topics[courseLessonIndex + 1];
  const detailedLecture = "id" in topic ? htmlLectures[topic.id] : undefined;
  const topicDetails = topic as unknown as {
    transcript?: Array<{ time: number; text: string }>;
    quiz?: Array<{ question: string; options: string[]; answer: number }>;
  };
  const transcript =
    topicDetails.transcript ??
    topic.lecture
      .split(/(?<=[.!?])\s+/)
      .map((text, index) => ({ time: index * 30, text }));
  const quiz = topicDetails.quiz ?? [
    {
      question: `${topic.title} mövzusunun əsas məqsədi nədir?`,
      options: [
        "Sadəcə kodu yadda saxlamaq",
        "Mövzunu praktikada tətbiq etmək",
        "Qrafik dizayn etmək",
      ],
      answer: 1,
    },
  ];

  useEffect(() => {
    const progress = JSON.parse(
      window.localStorage.getItem("lesson-progress") ?? "{}",
    ) as Record<string, boolean>;
    setCompleted(Boolean(progress[topic.id]));
    setNotes(
      JSON.parse(
        window.localStorage.getItem(`lesson-notes:${topic.id}`) ?? "[]",
      ),
    );
    setComments(
      JSON.parse(
        window.localStorage.getItem(`lesson-comments:${topic.id}`) ?? "[]",
      ),
    );
  }, [topic.id]);

  useEffect(() => {
    const frame = videoFrameRef.current;
    if (!frame) return;

    const syncPlaybackTime = (event: MessageEvent) => {
      if (
        event.source !== frame.contentWindow ||
        event.origin !== "https://www.youtube-nocookie.com"
      ) {
        return;
      }

      try {
        const message = JSON.parse(String(event.data)) as {
          event?: string;
          info?: { currentTime?: number };
        };
        if (
          message.event === "infoDelivery" &&
          typeof message.info?.currentTime === "number"
        ) {
          setNoteTime(Math.floor(message.info.currentTime));
        }
      } catch {
        // Ignore non-JSON messages from the embedded player.
      }
    };

    const requestPlaybackTime = window.setInterval(() => {
      frame.contentWindow?.postMessage(
        JSON.stringify({ event: "command", func: "getCurrentTime", args: [] }),
        "https://www.youtube-nocookie.com",
      );
    }, 1000);

    window.addEventListener("message", syncPlaybackTime);
    return () => {
      window.clearInterval(requestPlaybackTime);
      window.removeEventListener("message", syncPlaybackTime);
    };
  }, [topic.id]);

  const seekVideo = (seconds: number) => {
    videoFrameRef.current?.contentWindow?.postMessage(
      JSON.stringify({
        event: "command",
        func: "seekTo",
        args: [seconds, true],
      }),
      "*",
    );
  };

  const saveNote = () => {
    if (!noteText.trim()) return;
    const next = [
      { id: crypto.randomUUID(), time: noteTime, text: noteText.trim() },
      ...notes,
    ];
    setNotes(next);
    window.localStorage.setItem(
      `lesson-notes:${topic.id}`,
      JSON.stringify(next),
    );
    setNoteText("");
  };

  const toggleCompleted = () => {
    const progress = JSON.parse(
      window.localStorage.getItem("lesson-progress") ?? "{}",
    ) as Record<string, boolean>;
    const next = { ...progress, [topic.id]: !completed };
    window.localStorage.setItem("lesson-progress", JSON.stringify(next));
    setCompleted(!completed);
  };

  const addComment = () => {
    if (!commentText.trim()) return;
    const next = [
      {
        id: crypto.randomUUID(),
        text: commentText.trim(),
        date: new Date().toLocaleDateString("az-AZ"),
      },
      ...comments,
    ];
    setComments(next);
    window.localStorage.setItem(
      `lesson-comments:${topic.id}`,
      JSON.stringify(next),
    );
    setCommentText("");
  };

  const runCode = () => {
    const safeStyles = code.css.replace(/<\/style/gi, "<\\/style");
    const safeScript = code.javascript.replace(/<\/script/gi, "<\\/script");
    setPreview(
      `<!doctype html><html lang="az"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${safeStyles}</style></head><body>${code.html}<script>${safeScript}</script></body></html>`,
    );
  };

  const checkTask = () => {
    const results = topic.checks.map((check) =>
      code[check.file as EditorFile]
        .toLowerCase()
        .includes(check.contains.toLowerCase()),
    );
    setCheckResult({ results, passed: results.every(Boolean) });
  };

  const tabs: {
    id: "lecture" | "editor" | "task";
    title: string;
    icon: typeof BookOpen;
  }[] = [
    { id: "lecture", title: "Mühazirə", icon: BookOpen },
    { id: "editor", title: "Kod redaktoru", icon: Code2 },
    { id: "task", title: "Tapşırıq", icon: CheckCircle2 },
  ];

  return (
    <div className="lesson-workspace">
      <aside
        className="lesson-sidebar"
        aria-label={`${t(course.title)} ${t("dərsləri")}`}>
        <span className="lesson-sidebar-label">{t("Kurs proqramı")}</span>
        <h2>{t(course.title)}</h2>
        <nav className="lesson-sidebar-list">
          {course.topics.map((lesson, index) => (
            <NavLink key={lesson.id} to={`/ders/${lesson.id}`}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <span>{t(lesson.title)}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="lesson-main">
        <header className="lesson-heading">
          <NavLink
            to="/courses"
            className="text-sm font-semibold text-blue-500 hover:text-blue-600">
            ← {t("Dərslərin siyahısı")}
          </NavLink>
          <p className="eyebrow mt-4">{t(course.title)}</p>
          <h1>{t(topic.title)}</h1>
          {topicLabel && (
            <p className="mt-2 text-sm font-medium text-slate-500">
              {t(topicLabel)}
            </p>
          )}
          <nav
            className="lesson-nav-links"
            aria-label={t("Dərslər arasında keçid")}>
            {previousTopic ? (
              <NavLink to={`/ders/${previousTopic.id}`}>
                ← {t(previousTopic.title)}
              </NavLink>
            ) : (
              <span />
            )}
            <span>
              {String(courseLessonIndex + 1).padStart(2, "0")} /{" "}
              {String(course.topics.length).padStart(2, "0")}
            </span>
            {followingTopic ? (
              <NavLink to={`/ders/${followingTopic.id}`}>
                {t(followingTopic.title)} <ArrowRight size={14} />
              </NavLink>
            ) : (
              <NavLink to="/courses">
                {t("Bütün dərslər")} <ArrowRight size={14} />
              </NavLink>
            )}
          </nav>
        </header>

        <div
          className={
            darkMode
              ? "lesson-panel overflow-hidden rounded-3xl border border-slate-800 bg-slate-900"
              : "lesson-panel overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg"
          }>
          <div
            role="tablist"
            aria-label={`${t(topic.title)} ${t("dərs bölmələri")}`}
            className={`lesson-tabs ${
              darkMode
                ? "grid grid-cols-3 border-b border-slate-800 bg-slate-950/40"
                : "grid grid-cols-3 border-b border-slate-200 bg-slate-50"
            }`}>
            {tabs.map(({ id: tabId, title, icon: Icon }) => (
              <button
                key={tabId}
                id={`tab-${tabId}`}
                type="button"
                role="tab"
                aria-selected={activeTab === tabId}
                aria-controls={`panel-${tabId}`}
                onClick={() => setActiveTab(tabId)}
                className={`flex min-h-14 items-center justify-center gap-2 border-b-2 px-2 py-3 text-center text-xs font-semibold transition sm:text-sm ${activeTab === tabId ? "border-blue-500 text-blue-600 dark:text-blue-400" : "border-transparent text-slate-500 hover:text-blue-500"}`}>
                <Icon size={17} /> {t(title)}
              </button>
            ))}
          </div>

          <div
            id="panel-lecture"
            role="tabpanel"
            aria-labelledby="tab-lecture"
            hidden={activeTab !== "lecture"}
            className="space-y-6 p-4 sm:p-6">
            {detailedLecture ? (
              <article className="lecture-article space-y-5">
                <header
                  className={`lecture-intro ${
                    darkMode
                      ? "overflow-hidden rounded-2xl border border-blue-900/60 bg-gradient-to-br from-slate-800 via-slate-800 to-blue-950/60 p-5 sm:p-7"
                      : "overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-white via-blue-50 to-cyan-50 p-5 shadow-sm sm:p-7"
                  }`}>
                  <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
                    <BookOpen size={17} /> {t("Mühazirə")}
                  </div>
                  <h2 className="mt-3 text-2xl font-black sm:text-3xl">
                    {topic.title}
                  </h2>
                  <p
                    className={
                      darkMode
                        ? "mt-4 max-w-4xl text-base leading-7 text-slate-300"
                        : "mt-4 max-w-4xl text-base leading-7 text-slate-700"
                    }>
                    {detailedLecture.introduction}
                  </p>
                </header>

                <div className="lecture-sections grid gap-4 lg:grid-cols-2">
                  {detailedLecture.sections.map((section, index) => (
                    <section
                      key={section.title}
                      className={
                        darkMode
                          ? "rounded-2xl border border-slate-800 bg-slate-900/80 p-5 sm:p-6"
                          : "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
                      }>
                      <div className="flex items-start gap-3">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <h3 className="pt-1 text-base font-bold leading-6 sm:text-lg">
                          {section.title.replace(/^\d+\.\s*/, "")}
                        </h3>
                      </div>
                      <p
                        className={
                          darkMode
                            ? "mt-4 text-sm leading-7 text-slate-300"
                            : "mt-4 text-sm leading-7 text-slate-600"
                        }>
                        {section.content}
                      </p>
                      {section.example && (
                        <pre className="mt-4 overflow-x-auto rounded-xl border border-slate-700 bg-slate-950 p-4 text-xs leading-6 text-cyan-100 sm:text-sm">
                          <code>{highlightCode(section.example)}</code>
                        </pre>
                      )}
                    </section>
                  ))}
                </div>

                <aside
                  className={`lecture-takeaway ${
                    darkMode
                      ? "rounded-2xl border border-emerald-900/70 bg-emerald-950/30 p-5 text-emerald-100"
                      : "rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950"
                  }`}>
                  <h3 className="flex items-center gap-2 font-bold">
                    <CheckCircle2 size={18} className="text-emerald-500" />{" "}
                    {t("Yadda saxla")}
                  </h3>
                  <p className="mt-2 text-sm leading-7">
                    {detailedLecture.takeaway}
                  </p>
                </aside>
              </article>
            ) : (
              <article
                className={
                  darkMode
                    ? "rounded-2xl bg-slate-800/70 p-4 sm:p-6"
                    : "rounded-2xl bg-slate-50 p-4 sm:p-6"
                }>
                <h2 className="text-xl font-bold">{topic.title}</h2>
                <p
                  className={
                    darkMode
                      ? "mt-3 leading-7 text-slate-300"
                      : "mt-3 leading-7 text-slate-700"
                  }>
                  {topic.lecture}
                </p>
              </article>
            )}
            <section>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold">{t("Video dərs")}</h2>
                <a
                  href={topicVideoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-blue-500 hover:text-blue-600">
                  {t("YouTube-da aç")} <ExternalLink size={15} />
                </a>
              </div>
              <div className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(280px,.55fr)]">
                <div className="aspect-video overflow-hidden rounded-md bg-black">
                  <iframe
                    ref={videoFrameRef}
                    src={`${getYoutubeEmbedUrl(topicVideoUrl)}?enablejsapi=1&origin=${window.location.origin}`}
                    title={`${t(topic.title)} ${t("Video dərs")}`}
                    className="h-full w-full"
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>

                <aside
                  className={
                    darkMode
                      ? "rounded-md border border-slate-700 p-4"
                      : "rounded-md border border-slate-200 bg-white p-4"
                  }>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-bold">Vaxta qeyd</h3>
                    <span className="font-mono text-xs text-[#d95f3c]">
                      {Math.floor(noteTime / 60)}:
                      {String(noteTime % 60).padStart(2, "0")}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="7200"
                    value={noteTime}
                    onChange={(event) =>
                      setNoteTime(Number(event.target.value))
                    }
                    className="mt-3 w-full accent-[#d95f3c]"
                    aria-label="Qeyd vaxtı"
                  />
                  <label className="mt-2 flex items-center justify-between gap-3 text-xs text-slate-500">
                    <span>Vaxtı saniyə ilə dəyiş</span>
                    <input
                      type="number"
                      min="0"
                      max="7200"
                      value={noteTime}
                      onChange={(event) =>
                        setNoteTime(Math.max(0, Number(event.target.value)))
                      }
                      className={
                        darkMode
                          ? "w-24 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-right text-sm text-slate-100"
                          : "w-24 rounded border border-slate-300 px-2 py-1 text-right text-sm text-slate-800"
                      }
                    />
                  </label>
                  <textarea
                    value={noteText}
                    onChange={(event) => setNoteText(event.target.value)}
                    placeholder="Burada yadda saxlamalı olduğun şeyi yaz..."
                    className={
                      darkMode
                        ? "mt-3 min-h-20 w-full resize-y rounded-md border border-slate-700 bg-slate-950 p-3 text-sm outline-none focus:border-[#d95f3c]"
                        : "mt-3 min-h-20 w-full resize-y rounded-md border border-slate-300 p-3 text-sm outline-none focus:border-[#d95f3c]"
                    }
                  />
                  <button
                    type="button"
                    onClick={saveNote}
                    className="mt-2 min-h-10 w-full rounded-md bg-[#d95f3c] px-3 text-sm font-semibold text-white">
                    Qeydi əlavə et
                  </button>
                  <div className="mt-4 max-h-44 space-y-2 overflow-y-auto">
                    {notes.map((note) => (
                      <button
                        key={note.id}
                        type="button"
                        onClick={() => seekVideo(note.time)}
                        className={
                          darkMode
                            ? "block w-full rounded-md border border-slate-700 p-3 text-left text-sm hover:border-[#d95f3c]"
                            : "block w-full rounded-md border border-slate-200 p-3 text-left text-sm hover:border-[#d95f3c]"
                        }>
                        <span className="mr-2 font-mono text-xs text-[#d95f3c]">
                          {Math.floor(note.time / 60)}:
                          {String(note.time % 60).padStart(2, "0")}
                        </span>
                        {note.text}
                      </button>
                    ))}
                    {notes.length === 0 && (
                      <p className="text-sm text-slate-500">
                        Hələ qeyd yoxdur.
                      </p>
                    )}
                  </div>
                </aside>
              </div>

              <section
                className={
                  darkMode
                    ? "mt-4 rounded-md border border-slate-700 p-4"
                    : "mt-4 rounded-md border border-slate-200 bg-white p-4"
                }>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <h3 className="font-bold">Transkript</h3>
                  <input
                    value={transcriptQuery}
                    onChange={(event) => setTranscriptQuery(event.target.value)}
                    placeholder="Transkript içində axtar"
                    className={
                      darkMode
                        ? "h-10 w-full rounded-md border border-slate-700 bg-slate-950 px-3 text-sm sm:w-72"
                        : "h-10 w-full rounded-md border border-slate-300 px-3 text-sm sm:w-72"
                    }
                  />
                </div>
                <div className="mt-3 max-h-64 space-y-1 overflow-y-auto">
                  {transcript
                    .filter((line) =>
                      line.text
                        .toLowerCase()
                        .includes(transcriptQuery.toLowerCase()),
                    )
                    .map((line, index) => (
                      <button
                        key={`${line.time}-${index}`}
                        type="button"
                        onClick={() => seekVideo(line.time)}
                        className="flex w-full gap-3 rounded-md px-2 py-2 text-left text-sm leading-6 hover:bg-[#edf1e9] dark:hover:bg-slate-800">
                        <span className="shrink-0 font-mono text-xs text-[#d95f3c]">
                          {Math.floor(line.time / 60)}:
                          {String(line.time % 60).padStart(2, "0")}
                        </span>
                        <span>{line.text}</span>
                      </button>
                    ))}
                </div>
              </section>

              <section
                className={
                  darkMode
                    ? "mt-4 grid gap-4 rounded-md border border-slate-700 p-4 lg:grid-cols-2"
                    : "mt-4 grid gap-4 rounded-md border border-slate-200 bg-white p-4 lg:grid-cols-2"
                }>
                <div>
                  <h3 className="font-bold">Dərs sonrası kiçik test</h3>
                  {quiz.map((item) => (
                    <div key={item.question} className="mt-3">
                      <p className="text-sm leading-6">{item.question}</p>
                      <div className="mt-2 space-y-2">
                        {item.options.map((option, optionIndex) => (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setQuizAnswer(optionIndex)}
                            className={`min-h-10 w-full rounded-md border px-3 text-left text-sm ${quizAnswer === optionIndex ? (optionIndex === item.answer ? "border-emerald-500 bg-emerald-50 text-emerald-900" : "border-red-400 bg-red-50 text-red-900") : darkMode ? "border-slate-700" : "border-slate-200"}`}>
                            {option}
                          </button>
                        ))}
                      </div>
                      {quizAnswer !== null && (
                        <p className="mt-2 text-sm font-semibold">
                          {quizAnswer === item.answer
                            ? "Düzdür. Yaxşı getdin!"
                            : "Bunun üzərində yenə fikirlə, cavab başqa seçimdir."}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-bold">Suallar və şərhlər</h3>
                    <button
                      type="button"
                      onClick={toggleCompleted}
                      className={`min-h-10 rounded-md px-3 text-sm font-semibold ${completed ? "bg-emerald-100 text-emerald-800" : "bg-[#d95f3c] text-white"}`}>
                      {completed ? "Tamamlandı" : "Dərsi tamamla"}
                    </button>
                  </div>
                  <textarea
                    value={commentText}
                    onChange={(event) => setCommentText(event.target.value)}
                    placeholder="Sualını və ya fikrini yaz..."
                    className={
                      darkMode
                        ? "mt-3 min-h-24 w-full rounded-md border border-slate-700 bg-slate-950 p-3 text-sm"
                        : "mt-3 min-h-24 w-full rounded-md border border-slate-300 p-3 text-sm"
                    }
                  />
                  <button
                    type="button"
                    onClick={addComment}
                    className="mt-2 min-h-10 rounded-md border border-slate-300 px-4 text-sm font-semibold">
                    Paylaş
                  </button>
                  <div className="mt-3 space-y-2">
                    {comments.map((comment) => (
                      <article
                        key={comment.id}
                        className={
                          darkMode
                            ? "rounded-md border border-slate-700 p-3 text-sm"
                            : "rounded-md border border-slate-200 p-3 text-sm"
                        }>
                        <p>{comment.text}</p>
                        <time className="mt-1 block text-xs text-slate-500">
                          {comment.date}
                        </time>
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            </section>
            {"materialFile" in topic && topic.materialFile && (
              <section>
                <h2 className="mb-3 text-lg font-bold">
                  {t("Mühazirə materialı")}
                </h2>
                <LectureViewer
                  key={topic.materialFile}
                  material={{
                    title: topic.title,
                    fileName: topic.materialFile,
                  }}
                />
              </section>
            )}
          </div>

          <div
            id="panel-editor"
            role="tabpanel"
            aria-labelledby="tab-editor"
            hidden={activeTab !== "editor"}
            className="space-y-4 p-3 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold">{t("VS Code tipli redaktor")}</h2>
                <p className="text-xs text-slate-500">
                  {t("HTML, CSS və JavaScript kodunu yazıb nəticəni işə sal.")}
                </p>
              </div>
              <button
                type="button"
                onClick={runCode}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
                <Play size={16} /> {t("İşə sal")}
              </button>
            </div>
            <div className="overflow-hidden rounded-xl border border-slate-700">
              <div className="flex overflow-x-auto bg-[#252526]">
                {files.map((file) => (
                  <button
                    key={file}
                    type="button"
                    onClick={() => setActiveFile(file)}
                    className={`shrink-0 border-r border-slate-700 px-4 py-2 font-mono text-xs ${activeFile === file ? "border-t-2 border-t-blue-400 bg-[#1e1e1e] text-white" : "text-slate-400 hover:text-white"}`}>
                    {file === "javascript"
                      ? "script.js"
                      : file === "css"
                        ? "style.css"
                        : "index.html"}
                  </button>
                ))}
              </div>
              <Editor
                height="min(52vh, 480px)"
                language={
                  activeFile === "javascript" ? "javascript" : activeFile
                }
                theme="vs-dark"
                value={code[activeFile]}
                onChange={(value) => {
                  setCode((current) => ({
                    ...current,
                    [activeFile]: value ?? "",
                  }));
                  setCheckResult(null);
                }}
                options={{
                  automaticLayout: true,
                  minimap: { enabled: false },
                  fontSize: 13,
                  scrollBeyondLastLine: false,
                  wordWrap: "on",
                  padding: { top: 12 },
                }}
              />
            </div>
            <section className="overflow-hidden rounded-xl border border-slate-700 bg-white">
              <h3 className="border-b border-slate-200 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">
                {t("Nəticə")}
              </h3>
              {preview ? (
                <iframe
                  title={`${t(topic.title)} ${t("Nəticə")}`}
                  sandbox="allow-scripts"
                  srcDoc={preview}
                  className="h-72 w-full"
                />
              ) : (
                <p className="p-6 text-sm text-slate-500">
                  {t("Nəticəni görmək üçün “İşə sal” düyməsinə bas.")}
                </p>
              )}
            </section>
          </div>

          <div
            id="panel-task"
            role="tabpanel"
            aria-labelledby="tab-task"
            hidden={activeTab !== "task"}
            className="space-y-5 p-4 sm:p-6">
            <section
              className={
                darkMode
                  ? "rounded-2xl border border-slate-800 bg-slate-800/70 p-5"
                  : "rounded-2xl border border-slate-200 bg-slate-50 p-5"
              }>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-500">
                {t("Tapşırıq")}
              </p>
              <h2 className="mt-2 text-xl font-bold">{topic.title}</h2>
              <p
                className={
                  darkMode
                    ? "mt-3 leading-7 text-slate-300"
                    : "mt-3 leading-7 text-slate-700"
                }>
                {topic.task}
              </p>
            </section>
            <div className="space-y-3">
              <h3 className="font-semibold">{t("Yoxlama meyarları")}</h3>
              {topic.checks.map((check, index) => (
                <div
                  key={`${check.file}-${check.contains}`}
                  className="flex items-start gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                  {checkResult ? (
                    <CheckCircle2
                      size={18}
                      className={
                        checkResult.results[index]
                          ? "mt-0.5 shrink-0 text-emerald-500"
                          : "mt-0.5 shrink-0 text-slate-400"
                      }
                    />
                  ) : (
                    <span className="mt-0.5 h-[18px] w-[18px] shrink-0 rounded-full border border-slate-400" />
                  )}
                  <span className="text-sm">{check.label}</span>
                </div>
              ))}
            </div>
            {checkResult && (
              <p
                role="status"
                className={`rounded-xl p-4 text-sm font-semibold ${checkResult.passed ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`}>
                {checkResult.passed
                  ? t("Əla! Bütün yoxlama meyarları yerinə yetirildi.")
                  : t(
                      "Bəzi meyarlar hələ tamamlanmayıb. Kodu düzəldib yenidən yoxla.",
                    )}
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={checkTask}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                <CheckCircle2 size={16} /> {t("Tapşırığı yoxla")}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("editor")}
                className={
                  darkMode
                    ? "rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold hover:bg-slate-800"
                    : "rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50"
                }>
                {t("Kod redaktoruna keç")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CourseLessonPage({ darkMode }: { darkMode: boolean }) {
  const t = useTranslator();
  const { courseId, lessonIndex } = useParams();
  const { data } = useGetCoursesQuery(undefined);
  const course = (data ?? courses).find((item: Course) => item.id === courseId);
  const resources = course
    ? (courseResources[course.id] ?? { materials: [], tasks: [] })
    : { materials: [], tasks: [] };

  if (!course) return <Navigate to="/courses" replace />;

  const selectedIndex = lessonIndex === undefined ? -1 : Number(lessonIndex);
  const selectedMaterial =
    Number.isInteger(selectedIndex) &&
    selectedIndex >= 0 &&
    selectedIndex < resources.materials.length
      ? resources.materials[selectedIndex]
      : undefined;

  return (
    <div className="course-page space-y-8">
      <div className="flex flex-wrap items-center gap-4">
        <div>
          <NavLink
            to="/courses"
            className="text-sm font-semibold text-blue-500 hover:text-blue-600">
            ← {t("Bütün dərslər")}
          </NavLink>
          <h1 className="mt-3 text-3xl font-black">
            {t(course.title)} {t("dərsi")}
          </h1>
          <p
            className={
              darkMode ? "mt-2 text-slate-300" : "mt-2 text-slate-600"
            }>
            {t(course.description)}
          </p>
        </div>
      </div>

      <section
        className={`course-video ${darkMode ? "rounded-3xl border border-slate-800 bg-slate-900 p-4 sm:p-6" : "rounded-3xl border border-slate-200 bg-white p-4 shadow-lg sm:p-6"}`}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">{t("Video dərs")}</h2>
          <a
            href={course.videoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-500 hover:text-blue-600">
            {t("YouTube-da aç")} <ExternalLink size={15} />
          </a>
        </div>
        <div className="aspect-video overflow-hidden rounded-2xl bg-black">
          <iframe
            src={getYoutubeEmbedUrl(course.videoUrl)}
            title={`${t(course.title)} ${t("Video dərs")}`}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      </section>

      <section
        className={`course-materials ${darkMode ? "rounded-3xl border border-slate-800 bg-slate-900 p-6" : "rounded-3xl border border-slate-200 bg-white p-6 shadow-lg"}`}>
        <div className="flex items-center gap-3">
          <BookOpen className="text-blue-500" size={24} />
          <div>
            <h2 className="text-xl font-bold">{t("Dərslər və mühazirələr")}</h2>
            <p className="text-sm text-slate-500">
              {t("İstədiyiniz dərsi seçin — ardıcıllıq məcburi deyil.")}
            </p>
          </div>
        </div>
        {resources.materials.length ? (
          <div className="mt-5 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {resources.materials.map((material, index) => (
                <NavLink
                  key={material.fileName}
                  aria-pressed={
                    selectedMaterial?.fileName === material.fileName
                  }
                  to={`/courses/${course.id}/lessons/${index}`}
                  className={`${darkMode ? "border-slate-700 bg-slate-800 hover:border-blue-500" : "border-slate-200 bg-slate-50 hover:border-blue-400"} flex items-center justify-between gap-3 rounded-2xl border p-4 text-left ${selectedMaterial?.fileName === material.fileName ? "ring-2 ring-blue-500" : ""}`}>
                  <span className="font-semibold">{t(material.title)}</span>
                  <BookOpen size={18} className="shrink-0 text-blue-500" />
                </NavLink>
              ))}
            </div>
            {selectedMaterial && (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 font-semibold text-slate-800">
                  {t(selectedMaterial.title)}
                </div>
                <LectureViewer
                  key={selectedMaterial.fileName}
                  material={selectedMaterial}
                />
              </div>
            )}
            {!selectedMaterial && (
              <p
                className={
                  darkMode
                    ? "rounded-xl bg-slate-800 p-4 text-sm text-slate-300"
                    : "rounded-xl bg-slate-50 p-4 text-sm text-slate-600"
                }>
                {t("Açmaq istədiyiniz dərsi yuxarıdakı siyahıdan seçin.")}
              </p>
            )}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-500">
            {t("Bu kurs üçün mühazirə faylı hələ əlavə edilməyib.")}
          </p>
        )}
      </section>

      <section className="course-editor" id="code-editor">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 bg-[#252526] px-5 py-4">
          <div className="flex items-center gap-3">
            <Code2 size={21} className="text-blue-400" />
            <div>
              <h2 className="font-bold">{t("Brauzerdə kod yaz")}</h2>
              <p className="text-xs text-slate-400">
                {t("VS Code-a bənzər sadə HTML, CSS və JavaScript sahəsi")}
              </p>
            </div>
          </div>
        </div>
        <CodeEditor />
      </section>

      <section className="course-tasks space-y-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-500">
            {t("Praktika")}
          </p>
          <h2 className="mt-1 text-2xl font-black">{t("Tapşırıqlar")}</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {resources.tasks.map((task, index) => (
            <article
              key={task}
              className={
                darkMode
                  ? "rounded-3xl border border-slate-800 bg-slate-900 p-5"
                  : "rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
              }>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                {index + 1}
              </span>
              <p className="mt-3 leading-7">{task}</p>
              <a
                href="#code-editor"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-500 hover:text-blue-600">
                <Code2 size={16} /> {t("Kod sahəsində həll et")}
              </a>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function LectureViewer({
  material,
}: {
  material: { title: string; fileName: string };
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const isPdf = material.fileName.toLowerCase().endsWith(".pdf");

  useEffect(() => {
    if (isPdf) return;

    let active = true;
    const loadLecture = async () => {
      try {
        const response = await fetch(
          encodeURI(`/lectures/${material.fileName}`),
        );
        if (!response.ok)
          throw new Error(`Mühazirə yüklənmədi (HTTP ${response.status}).`);

        const html = await response.text();
        const parsed = new DOMParser().parseFromString(html, "text/html");
        const host = contentRef.current;
        if (!host) throw new Error("Mühazirə göstərilə bilmədi.");

        const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });
        shadow.replaceChildren();

        const baseUrl = new URL(
          `/lectures/${material.fileName}`,
          window.location.origin,
        );
        const styles = [...parsed.head.querySelectorAll("style")].map(
          (source) => {
            const style = document.createElement("style");
            style.textContent = (source.textContent ?? "")
              .replace(/:root/g, ":host")
              .replace(/(^|[,{]\s*)(html|body)(?=[\s.#:[>+~,{])/gm, "$1:host");
            return style;
          },
        );

        const content = document.createElement("article");
        content.innerHTML = parsed.body.innerHTML;
        content
          .querySelectorAll("script, iframe, object, embed, form")
          .forEach((element) => element.remove());
        content.querySelectorAll("*").forEach((element) => {
          for (const attribute of [...element.attributes]) {
            if (attribute.name.toLowerCase().startsWith("on"))
              element.removeAttribute(attribute.name);
            if (["src", "poster"].includes(attribute.name) && attribute.value) {
              element.setAttribute(
                attribute.name,
                new URL(attribute.value, baseUrl).href,
              );
            }
            if (
              attribute.name === "href" &&
              /^\s*javascript:/i.test(attribute.value)
            )
              element.removeAttribute("href");
          }
        });

        shadow.append(...styles, content);
        if (active) setLoading(false);
      } catch (cause) {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Mühazirə yüklənərkən xəta baş verdi.",
          );
          setLoading(false);
        }
      }
    };

    void loadLecture();
    return () => {
      active = false;
    };
  }, [isPdf, material.fileName]);

  if (isPdf) {
    return (
      <iframe
        src={encodeURI(`/lectures/${material.fileName}`)}
        title={material.title}
        className="h-[70vh] min-h-[480px] w-full bg-white"
      />
    );
  }

  return (
    <div className="min-h-32">
      {loading && <p className="p-6 text-slate-600">Mühazirə yüklənir...</p>}
      {error && (
        <p role="alert" className="p-6 text-red-600">
          {error}
        </p>
      )}
      <div ref={contentRef} className={loading || error ? "hidden" : "block"} />
    </div>
  );
}

function CodeEditor() {
  const t = useTranslator();
  const sample = {
    "index.html":
      '<h1>Salam, İsmet Academy!</h1>\n<p>İlk səhifəni redaktə et.</p>\n<button id="hello">Kliklə</button>\n<p id="result"></p>',
    "style.css":
      "body {\n  font-family: Arial, sans-serif;\n  padding: 24px;\n  color: #1e293b;\n}\n\nbutton {\n  padding: 8px 14px;\n  cursor: pointer;\n}",
    "script.js":
      "document.querySelector('#hello').addEventListener('click', () => {\n  document.querySelector('#result').textContent = 'Əla! Kod işləyir.'\n})",
  };
  const [activeFile, setActiveFile] =
    useState<keyof typeof sample>("index.html");
  const [code, setCode] = useState(sample);
  const [preview, setPreview] = useState("");

  const runCode = () => {
    const safeScript = code["script.js"].replace(/<\/script/gi, "<\\/script");
    setPreview(
      `<!doctype html><html><head><meta charset="utf-8"><style>${code["style.css"]}</style></head><body>${code["index.html"]}<script>${safeScript}</script></body></html>`,
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-2 p-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-400">
          {t("Kodun nəticəsi ayrıca təhlükəsiz pəncərədə göstərilir.")}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={runCode}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
            <Play size={15} /> {t("İşə sal")}
          </button>
          <button
            type="button"
            onClick={() => {
              setCode(sample);
              setPreview("");
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-700">
            <RotateCcw size={15} /> {t("Sıfırla")}
          </button>
        </div>
      </div>
      <div className="grid w-full gap-4 lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-slate-700">
          <div className="flex overflow-x-auto bg-[#252526]">
            {(Object.keys(sample) as (keyof typeof sample)[]).map((file) => (
              <button
                key={file}
                type="button"
                onClick={() => setActiveFile(file)}
                className={`shrink-0 border-r border-slate-700 px-4 py-2 text-sm ${activeFile === file ? "border-t-2 border-t-blue-400 bg-[#1e1e1e] text-white" : "text-slate-400 hover:text-white"}`}>
                {file}
              </button>
            ))}
          </div>
          <label className="sr-only" htmlFor="code-input">
            {activeFile} kodu
          </label>
          <textarea
            id="code-input"
            spellCheck={false}
            value={code[activeFile]}
            onChange={(event) =>
              setCode({ ...code, [activeFile]: event.target.value })
            }
            className="min-h-72 w-full resize-y bg-[#1e1e1e] p-4 font-mono text-sm leading-6 text-slate-100 outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
          />
        </div>
        <div className="overflow-hidden rounded-xl border border-slate-700 bg-white">
          <div className="border-b border-slate-200 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">
            {t("Nəticə")}
          </div>
          {preview ? (
            <iframe
              title={t("Kodun nəticəsi")}
              sandbox="allow-scripts"
              srcDoc={preview}
              className="h-72 w-full bg-white"
            />
          ) : (
            <div className="flex h-72 items-center justify-center px-6 text-center text-sm text-slate-500">
              {t("Nəticəni görmək üçün kodu yaz və “İşə sal” düyməsinə bas.")}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AboutPage({ darkMode }: { darkMode: boolean }) {
  const t = useTranslator();
  return (
    <div className="about-page space-y-8">
      <div className="border-l-4 border-[#d95f3c] bg-white p-6 text-[#18324a] sm:p-8">
        <h1 className="text-3xl font-black">Mən kiməm?</h1>
        <p className="mt-4 max-w-3xl leading-7 text-slate-700">
          Mən İsmət Cahangirov, Yevlaxdanam. Bu saytı öz öyrəndiklərimi bir
          yerdə toplamaq və sənə sadə izah etmək üçün düzəltdim.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {[
          [
            "React + TypeScript",
            "Modern frontend arxitekturası və tipli komponentlər",
          ],
          ["Redux Toolkit + RTK Query", "State management və API əlaqəsi"],
          [
            "Express.js Back-end",
            "Login, register, admin rolu və API endpointləri",
          ],
        ].map(([title, description]) => (
          <div
            key={title}
            className={
              darkMode
                ? "rounded-3xl border border-slate-800 bg-slate-900 p-6"
                : "rounded-3xl border border-slate-200 bg-white p-6 shadow-lg"
            }>
            <ShieldCheck className="mb-4 text-blue-500" size={28} />
            <h3 className="text-xl font-bold">{t(title)}</h3>
            <p
              className={
                darkMode ? "mt-3 text-slate-300" : "mt-3 text-slate-600"
              }>
              {t(description)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ContactPage({ darkMode }: { darkMode: boolean }) {
  const t = useTranslator();
  return (
    <div className="contact-page grid gap-8 lg:grid-cols-[1fr_0.8fr]">
      <div
        className={
          darkMode
            ? "rounded-3xl border border-slate-800 bg-slate-900 p-8"
            : "rounded-3xl border border-slate-200 bg-white p-8 shadow-lg"
        }>
        <h1 className="text-3xl font-black">{t("Əlaqə")}</h1>
        <p className={darkMode ? "mt-4 text-slate-300" : "mt-4 text-slate-600"}>
          {t(
            "Layihə ilə bağlı sual, təklif və əməkdaşlıq üçün bizimlə əlaqə saxlayın.",
          )}
        </p>
        <div className="mt-8 space-y-4">
          <div className="flex items-center gap-3">
            <Mail size={18} className="text-blue-500" />{" "}
            ismet.cahangirov@example.com
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck size={18} className="text-blue-500" /> Telegram /
            WhatsApp: +994 50 123 45 67
          </div>
        </div>
      </div>

      <div
        className={
          darkMode
            ? "rounded-3xl border border-slate-800 bg-slate-900 p-8"
            : "rounded-3xl border border-slate-200 bg-white p-8 shadow-lg"
        }>
        <h2 className="text-2xl font-bold">{t("Dərs təklifləri")}</h2>
        <ul className="mt-4 space-y-3 text-sm text-slate-500">
          <li>• {t("HTML/CSS/JS üzrə yeni dərslər")}</li>
          <li>• {t("React və TypeScript praktiki tapşırıqlar")}</li>
          <li>• {t("Real project-based learning")}</li>
          <li>• {t("Admin panel və feedback sistemi")}</li>
        </ul>
      </div>
    </div>
  );
}

function LoginPage({ darkMode }: { darkMode: boolean }) {
  const t = useTranslator();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    email: "admin@ismet.dev",
    password: "admin123",
  });
  const [login, { isLoading, error }] = useLoginMutation();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const response = await login(form);
    if ("error" in response) return;
    const result = response.data;
    dispatch(setCredentials({ token: result.token, user: result.user }));
    navigate(result.user.role === "admin" ? "/dashboard" : "/courses");
  };

  return (
    <div className="auth-page mx-auto max-w-xl">
      <form
        onSubmit={submit}
        className={
          darkMode
            ? "rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-2xl"
            : "rounded-3xl border border-slate-200 bg-white p-8 shadow-2xl"
        }>
        <div className="mb-6 flex items-center gap-3">
          <LogIn className="text-blue-500" size={28} />
          <h1 className="text-3xl font-black">{t("Giriş")}</h1>
        </div>
        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium">
              {t("Email")}
            </label>
            <input
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-2xl border border-slate-300 bg-transparent px-4 py-3 outline-none ring-0 focus:border-blue-500"
              type="email"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">
              {t("Şifrə")}
            </label>
            <input
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-2xl border border-slate-300 bg-transparent px-4 py-3 outline-none ring-0 focus:border-blue-500"
              type="password"
            />
          </div>
          {getRequestErrorMessage(error) && (
            <p role="alert" className="text-sm text-red-500">
              {getRequestErrorMessage(error)}
            </p>
          )}
          <button
            disabled={isLoading}
            className="w-full rounded-full bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
            {isLoading ? t("Gözləyin...") : t("Daxil ol")}
          </button>
        </div>
        <p
          className={
            darkMode
              ? "mt-5 text-sm text-slate-300"
              : "mt-5 text-sm text-slate-600"
          }>
          {t("Hesabınız yoxdur?")}{" "}
          <NavLink to="/register" className="font-semibold text-blue-500">
            {t("Qeydiyyatdan keçin")}
          </NavLink>
        </p>
      </form>
    </div>
  );
}

function RegisterPage({ darkMode }: { darkMode: boolean }) {
  const t = useTranslator();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [register, { isLoading, error }] = useRegisterMutation();
  const inputClass = darkMode
    ? "w-full rounded-xl border border-slate-700 bg-slate-950/60 py-3 pl-11 pr-12 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
    : "w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-12 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const response = await register(form);
    if ("error" in response) return;
    const result = response.data;
    dispatch(setCredentials({ token: result.token, user: result.user }));
    navigate("/courses");
  };

  return (
    <div className="auth-page mx-auto max-w-5xl">
      <div
        className={
          darkMode
            ? "grid overflow-hidden rounded-[2rem] border border-slate-800 bg-slate-900 shadow-2xl shadow-slate-950/30 lg:grid-cols-[0.9fr_1.1fr]"
            : "grid overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-2xl shadow-slate-200/70 lg:grid-cols-[0.9fr_1.1fr]"
        }>
        <aside className="relative flex min-h-64 flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 p-7 text-white sm:p-10 lg:min-h-[610px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full border-[40px] border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-cyan-300/20 blur-2xl"
          />
          <div className="relative">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-lg backdrop-blur">
              <Sparkles size={23} />
            </span>
            <p className="mt-8 text-sm font-bold uppercase tracking-[0.2em] text-blue-100">
              FRONDET
            </p>
            <h1 className="mt-3 max-w-sm text-3xl font-black leading-tight sm:text-4xl">
              {t("Yeni bacarıqlarına bu gün başla.")}
            </h1>
            <p className="mt-4 max-w-md leading-7 text-blue-50">
              {t(
                "Öyrənmə yolunu qur, praktiki tapşırıqları həll et və inkişafını addım-addım gör.",
              )}
            </p>
          </div>
          <ul className="relative mt-8 space-y-3 text-sm font-medium text-blue-50">
            {[
              "Video dərslər və mühazirələr",
              "Brauzerdə praktiki kod redaktoru",
              "HTML, CSS, JavaScript və daha çox",
            ].map((benefit) => (
              <li key={benefit} className="flex items-center gap-3">
                <CheckCircle2 size={17} className="shrink-0 text-cyan-200" />
                {t(benefit)}
              </li>
            ))}
          </ul>
        </aside>

        <form onSubmit={submit} className="p-6 sm:p-10 lg:p-12">
          <div className="mb-8">
            <span
              className={
                darkMode
                  ? "inline-flex items-center gap-2 rounded-full bg-blue-400/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-blue-300"
                  : "inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-blue-700"
              }>
              <UserPlus size={14} /> {t("Pulsuz hesab")}
            </span>
            <h2 className="mt-4 text-3xl font-black tracking-tight">
              {t("Hesabını yarat")}
            </h2>
            <p
              className={
                darkMode
                  ? "mt-2 text-sm text-slate-400"
                  : "mt-2 text-sm text-slate-500"
              }>
              {t("Məlumatlarını daxil et və öyrənməyə başla.")}
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label
                htmlFor="register-name"
                className="mb-2 block text-sm font-semibold">
                {t("Ad və soyad")}
              </label>
              <div className="relative">
                <UserRound
                  size={18}
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="register-name"
                  name="name"
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={inputClass}
                  type="text"
                  placeholder={t("Məsələn, Aysel Məmmədova")}
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="register-email"
                className="mb-2 block text-sm font-semibold">
                {t("Email")}
              </label>
              <div className="relative">
                <Mail
                  size={18}
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="register-email"
                  name="email"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={inputClass}
                  type="email"
                  placeholder={t("sen@example.com")}
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="register-password"
                className="mb-2 block text-sm font-semibold">
                {t("Şifrə")}
              </label>
              <div className="relative">
                <LockKeyhole
                  size={18}
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="register-password"
                  name="new-password"
                  autoComplete="new-password"
                  required
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  className={inputClass}
                  type={showPassword ? "text" : "password"}
                  placeholder={t("Şifrənizi daxil edin")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={
                    darkMode
                      ? "absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                      : "absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  }
                  aria-label={t(
                    showPassword ? "Şifrəni gizlət" : "Şifrəni göstər",
                  )}
                  aria-pressed={showPassword}
                  title={t(showPassword ? "Şifrəni gizlət" : "Şifrəni göstər")}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                {t("Hesabınızı qorumaq üçün güclü şifrə seçin.")}
              </p>
            </div>
            {getRequestErrorMessage(error) && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                {getRequestErrorMessage(error)}
              </p>
            )}
            <button
              disabled={isLoading}
              className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#d95f3c] px-5 py-3 font-bold text-white transition hover:bg-[#bd4d2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d95f3c] disabled:cursor-not-allowed disabled:opacity-50">
              {isLoading ? (
                t("Qeydiyyat edilir...")
              ) : (
                <>
                  {t("Hesab yarat")}{" "}
                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </div>

          <p
            className={
              darkMode
                ? "mt-7 border-t border-slate-800 pt-6 text-center text-sm text-slate-400"
                : "mt-7 border-t border-slate-100 pt-6 text-center text-sm text-slate-500"
            }>
            {t("Artıq hesabınız var?")}{" "}
            <NavLink
              to="/login"
              className="font-bold text-blue-500 transition hover:text-blue-600">
              {t("Daxil olun")}
            </NavLink>
          </p>
        </form>
      </div>
    </div>
  );
}

function DashboardPage({ darkMode }: { darkMode: boolean }) {
  const t = useTranslator();
  const auth = useSelector((state: RootState) => state.auth);
  const { data } = useGetDashboardQuery(undefined, { skip: !auth.token });

  return (
    <div className="dashboard-page space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-500">
            {t("Admin paneli")}
          </p>
          <h1 className="mt-2 text-3xl font-black">Salam, {auth.user?.name}</h1>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {(data?.stats ?? []).map((item: { label: string; value: string }) => (
          <div
            key={item.label}
            className={
              darkMode
                ? "rounded-3xl border border-slate-800 bg-slate-900 p-6"
                : "rounded-3xl border border-slate-200 bg-white p-6 shadow-lg"
            }>
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className="mt-3 text-3xl font-black">{item.value}</p>
          </div>
        ))}
      </div>

      <div
        className={
          darkMode
            ? "rounded-3xl border border-slate-800 bg-slate-900 p-6"
            : "rounded-3xl border border-slate-200 bg-white p-6 shadow-lg"
        }>
        <h2 className="text-2xl font-bold">{t("Son istifadəçilər")}</h2>
        <div className="mt-5 space-y-3">
          {(data?.recentUsers ?? []).map(
            (user: {
              id: string;
              name: string;
              email: string;
              role: string;
            }) => (
              <div
                key={user.id}
                className="flex items-center justify-between rounded-2xl bg-slate-100 p-4 dark:bg-slate-800">
                <div>
                  <p className="font-semibold">{user.name}</p>
                  <p className="text-sm text-slate-500">{user.email}</p>
                </div>
                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold uppercase text-blue-700">
                  {user.role}
                </span>
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
