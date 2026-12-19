export type Language = "az" | "en" | "ru";

const messages: Record<Exclude<Language, "az">, Record<string, string>> = {
  en: {
    "Frontend dərsləri": "Frontend lessons",
    "Ana səhifə": "Home",
    Dərslər: "Lessons",
    Haqqında: "About",
    "Menyunu bağla": "Close menu",
    "Menyunu aç": "Open menu",
    "Mövzunu dəyiş": "Toggle theme",
    Çıxış: "Log out",
    Giriş: "Log in",
    Dil: "Language",
    "Mobil naviqasiya": "Mobile navigation",
    "Əsas naviqasiya": "Main navigation",
    "Davam et": "Continue learning",
    "Dərslərin siyahısı": "Lesson list",
    "dərs bölmələri": "lesson sections",
    Mühazirə: "Lecture",
    "Kod redaktoru": "Code editor",
    "Yadda saxla": "Remember",
    "Video dərs": "Video lesson",
    "YouTube-da aç": "Open on YouTube",
    "Mühazirə materialı": "Lesson materials",
    "VS Code tipli redaktor": "VS Code-style editor",
    "HTML, CSS və JavaScript kodunu yazıb nəticəni işə sal.":
      "Write HTML, CSS, or JavaScript and run the result.",
    "İşə sal": "Run",
    Sıfırla: "Reset",
    "Kodun nəticəsi": "Code output",
    "Kodun nəticəsi ayrıca təhlükəsiz pəncərədə göstərilir.":
      "The code output is shown in a separate sandboxed window.",
    "Nəticəni görmək üçün kodu yaz və “İşə sal” düyməsinə bas.":
      "Write some code and press Run to see the output.",
    Nəticə: "Output",
    "Nəticəni görmək üçün “İşə sal” düyməsinə bas.":
      "Press Run to see the output.",
    Tapşırıq: "Exercise",
    "Yoxlama meyarları": "Checks",
    "Əla! Bütün yoxlama meyarları yerinə yetirildi.":
      "Great! All checks passed.",
    "Bəzi meyarlar hələ tamamlanmayıb. Kodu düzəldib yenidən yoxla.":
      "Some checks are not complete yet. Update the code and try again.",
    "Tapşırığı yoxla": "Check exercise",
    "Kod redaktoruna keç": "Open code editor",
    "Dərslər və mühazirələr": "Lessons and lectures",
    "İstədiyiniz dərsi seçin — ardıcıllıq məcburi deyil.":
      "Choose any lesson; following the order is optional.",
    "Bu kurs üçün mühazirə faylı hələ əlavə edilməyib.":
      "No lecture file has been added for this course yet.",
    dərsi: "course",
    "Açmaq istədiyiniz dərsi yuxarıdakı siyahıdan seçin.":
      "Choose the lesson you want to open from the list above.",
    "Brauzerdə kod yaz": "Write code in your browser",
    "VS Code-a bənzər sadə HTML, CSS və JavaScript sahəsi":
      "A simple HTML, CSS, and JavaScript editor inspired by VS Code",
    Praktika: "Practice",
    "Kod sahəsində həll et": "Solve it in the code editor",
    "Admin paneli": "Admin dashboard",
    "Xoş gəlmisiniz,": "Welcome,",
    "Son istifadəçilər": "Recent users",
    Tapşırıqlar: "Exercises",
    "Növbəti dərs": "Next lesson",
    "Bütün dərslər": "All lessons",
    "HTML · CSS · JavaScript": "HTML · CSS · JavaScript",
    "İlk səhifəni HTML ilə qur.": "Build your first page with HTML.",
    "HTML sənədinin strukturunu yarat, CSS ilə görünüşünü dəyiş və nəticəni brauzerdə yoxla. Kataloqda":
      "Build an HTML document, style it with CSS, and check the result in your browser. The catalog has",
    "kurs var; HTML planı sənədin quruluşundan başlayır.":
      "courses; the HTML plan starts with document structure.",
    "Dərsə başla": "Start lesson",
    "Düymə nümunəsi": "Button example",
    Sına: "Try it",
    "DƏRS PLANI": "LESSON PLAN",
    "Mövzular və müddət": "Topics and duration",
    "Sənədin quruluşu": "Document structure",
    "Semantik teqlər": "Semantic elements",
    "Font, fon və rəng": "Fonts, backgrounds, and color",
    "Box Model və Position": "Box Model and Position",
    "Bu gün nə öyrənəcəksən": "What you will learn today",
    "HTML sənədinin əsas hissələrini qurmağı":
      "Build the main parts of an HTML document",
    "Semantik teqlərin nə üçün istifadə olunduğunu":
      "Understand when to use semantic elements",
    "Sadə düyməyə CSS tətbiq etməyi": "Style a simple button with CSS",
    "TƏDRİS İSTİQAMƏTLƏRİ": "LEARNING PATHS",
    "SEÇİLMİŞ DƏRSLƏR": "FEATURED LESSONS",
    "SONRAKI MƏRHƏLƏ": "NEXT STEPS",
    "Daha dərin mövzular, eyni praktik yanaşma":
      "Deeper topics, the same practical approach",
    "ÖYRƏNMƏ METODU": "HOW YOU LEARN",
    "Bilik praktikada möhkəmlənir": "Knowledge sticks through practice",
    Anla: "Understand",
    Möhkəmləndir: "Practise",
    "Mövzunu mühazirə və video ilə addım-addım öyrən.":
      "Learn each topic step by step through lectures and video.",
    "Brauzerdəki redaktorda kodu yaz və nəticəyə bax.":
      "Write code in the browser editor and see the result.",
    "Tapşırığı tamamla, meyarlarla özünü yoxla.":
      "Complete the exercise and check your work against the criteria.",
    "SƏNİN ÖYRƏNMƏ YOLUN": "YOUR LEARNING PATH",
    "Kiçik addımlar, real irəliləyiş": "Small steps, real progress",
    "Tamamladığın dərslər bu brauzerdə yadda saxlanılır.":
      "Completed lessons are saved in this browser.",
    "dərs tamamlandı": "lessons completed",
    "Dərslərin tamamlanma faizi": "Lesson completion progress",
    "İLK ADDIM": "YOUR FIRST STEP",
    "Növbəti layihənə bu gün başla.": "Start your next project today.",
    "Vebin əsaslarından öz layihənə":
      "From web fundamentals to your own project",
    "Dərslər arasında keçid": "Navigate between lessons",
    Qeydiyyat: "Register",
    "Dərslər hamıya pulsuzdur.": "Lessons are free for everyone.",
    "NİYƏ FRONDET": "WHY FRONDET",
    "Öyrənmə prosesini sadələşdir.": "A simpler way to learn.",
    "Öz dilində öyrən": "Learn in your own language",
    "Mövzular Azərbaycan dilində sadə və ardıcıl izah olunur.":
      "Topics are explained clearly and progressively in Azerbaijani.",
    "Dərhal praktikaya keç": "Put it into practice",
    "Brauzerdəki redaktor və tapşırıqlarla yazdığın kodu yoxla.":
      "Test your code in the browser editor and exercises.",
    "Öz tempində irəlilə": "Learn at your own pace",
    "Mövzunu seç, dərsi tamamla və öyrənmə yolunu davam etdir.":
      "Choose a topic, complete the lesson, and keep moving forward.",
    dərsləri: "lessons",
    dərs: "lessons",
    Başlanğıc: "Beginner",
    Orta: "Intermediate",
    İrəli: "Advanced",
    "Kod yaz, nəticəni gör": "Write code, see the result",
    "Kursların hamısı": "All courses",
    "Başlıq, mətn, keçid və semantik bölmələrlə səhifənin skeletini yarat.":
      "Build a page structure with headings, text, links, and semantic sections.",
    "HTML dərsinə keç": "Go to the HTML lesson",
    "Rəng, boşluq və Flexbox ilə elementləri nizama sal.":
      "Arrange elements with color, spacing, and Flexbox.",
    "CSS dərsinə keç": "Go to the CSS lesson",
    "JavaScript kursuna bax": "View the JavaScript course",
    "01 / STRUKTUR": "01 / STRUCTURE",
    "02 / DÜZÜLÜŞ": "02 / LAYOUT",
    "6 dərs": "6 lessons",
    "9 dərs": "9 lessons",
    "12 dərs": "12 lessons",
    "14 dərs": "14 lessons",
    "13 dərs": "13 lessons",
    "2 dərs": "2 lessons",
    "03 / İNTERAKTİVLİK": "03 / INTERACTION",
    "Kurs proqramı": "Course program",
    "kurs üzrə mühazirələrə keç, mövzuları ardıcıllıqla öyrən və hər dərsdə kodu sına.":
      "courses with lessons to explore, topics to follow, and code to try.",
    "Şifrəni göstər": "Show password",
    "Şifrəni gizlət": "Hide password",
    "İsmet Cahangirov Academy": "İsmet Cahangirov Academy",
    "Yeni bacarıqlarına bu gün başla.": "Start building new skills today.",
    "Öyrənmə yolunu qur, praktiki tapşırıqları həll et və inkişafını addım-addım gör.":
      "Follow a learning path, practise with exercises, and track your progress.",
    "Video dərslər və mühazirələr": "Video lessons and lectures",
    "Brauzerdə praktiki kod redaktoru": "An in-browser code editor",
    "HTML, CSS, JavaScript və daha çox": "HTML, CSS, JavaScript, and more",
    "Pulsuz hesab": "Free account",
    "Hesabını yarat": "Create your account",
    "Məlumatlarını daxil et və öyrənməyə başla.":
      "Enter your details to get started.",
    "Ad və soyad": "Full name",
    Şifrə: "Password",
    "Şifrənizi daxil edin": "Enter your password",
    "Hesabınızı qorumaq üçün güclü şifrə seçin.":
      "Choose a strong password to protect your account.",
    "Qeydiyyat edilir...": "Creating account...",
    "Hesab yarat": "Create account",
    "Artıq hesabınız var?": "Already have an account?",
    "Daxil olun": "Log in",
    "Məsələn, Aysel Məmmədova": "For example, Aysel Mammadova",
    Email: "Email",
    "sen@example.com": "you@example.com",
    Kurslar: "Courses",
    HTML: "HTML",
    CSS: "CSS",
    JavaScript: "JavaScript",
    "Advanced JavaScript": "Advanced JavaScript",
    React: "React",
    TypeScript: "TypeScript",
    "kurs · başlanğıcdan React və TypeScript-ə":
      "courses · from the basics to React and TypeScript",
    "15 dəq": "15 min",
    "20 dəq": "20 min",
    "© 2026 İsmet Cahangirov | Frontend dərsi üçün hazırlanıb":
      "© 2026 İsmet Cahangirov | Made for a frontend course",
    "Front-end Fundamentals": "Frontend fundamentals",
    "Styling & Layout": "Styling and layout",
    "Programming Logic": "Programming logic",
    "Web Development": "Web development",
    "Front-end Framework": "Frontend framework",
    "Strong Typing": "Static typing",
    GITHUB: "GitHub basics",
    "HTML (video, audio, a, iframe, table, semantic tags)":
      "HTML: media, links, tables, and semantic elements",
    "HTML (class, id, form)": "HTML: classes, IDs, and forms",
    "HTML, external CSS, font, background":
      "HTML, external CSS, fonts, and backgrounds",
    "HTML Sual-cavab": "HTML review and Q&A",
    "CSS Font, Background və Color": "CSS: fonts, backgrounds, and color",
    "CSS Box Model və Position": "CSS Box Model and Position",
    "CSS Figma Practice": "CSS Figma practice",
    "CSS Transform, Filters və Overflow":
      "CSS transforms, filters, and overflow",
    "CSS Animation və Transition": "CSS animations and transitions",
    "CSS Pseudo, Pseudo Elements və Variables":
      "CSS pseudo-classes, pseudo-elements, and variables",
    "JS operatorlar": "JavaScript operators",
    "Scope və function dəclaration": "Scope and function declarations",
    "Function expression və arrow function":
      "Function expressions and arrow functions",
    "Array və array metodları": "Arrays and array methods",
    "JS object": "JavaScript objects",
    "JS array loop methods ? lesson 2":
      "JavaScript array iteration methods: lesson 2",
    "Destructuring, Spread, Rest və Window":
      "Destructuring, spread, rest, and the Window object",
    "JS Data Transformation": "JavaScript data transformation",
    "setTimeout, setInterval, Storage və Cookies":
      "Timers, storage, and cookies",
    "JS Praktika 1": "JavaScript practice 1",
    "JS Praktika 2": "JavaScript practice 2",
    "React, VDOM, Components ve Props":
      "React, the virtual DOM, components, and props",
    "React useRef and Form Validation": "React useRef and form validation",
    "TypeScript Fundamental": "TypeScript fundamentals",
    Dashboard: "Dashboard",
    "Proyekt haqqında": "About this project",
    "Bu layihə müəllim və tələbə üçün nəzərdə tutulmuş interaktiv öyrənmə platformasıdır. Dərslər video linkləri, kurs kartları, qeydiyyat, giriş və admin paneli ilə birlikdə təqdim edilir.":
      "An interactive learning platform for instructors and students, with video lessons, course materials, registration, login, and an admin panel.",
    "Modern frontend arxitekturası və tipli komponentlər":
      "Modern frontend architecture and typed components",
    "State management və API əlaqəsi": "State management and API integration",
    "Login, register, admin rolu və API endpointləri":
      "Login, registration, admin roles, and API endpoints",
    Əlaqə: "Contact",
    "Layihə ilə bağlı sual, təklif və əməkdaşlıq üçün bizimlə əlaqə saxlayın.":
      "Contact us with questions, suggestions, or collaboration requests.",
    "Dərs təklifləri": "Course suggestions",
    "HTML/CSS/JS üzrə yeni dərslər": "New HTML, CSS, and JavaScript lessons",
    "React və TypeScript praktiki tapşırıqlar":
      "Practical React and TypeScript exercises",
    "Real project-based learning": "Project-based learning",
    "Admin panel və feedback sistemi": "Admin panel and feedback system",
    "Gözləyin...": "Please wait...",
    "Daxil ol": "Sign in",
    "Hesabınız yoxdur?": "Don't have an account?",
    "Qeydiyyatdan keçin": "Create an account",
  },
  ru: {
    "Frontend dərsləri": "Уроки фронтенда",
    "Ana səhifə": "Главная",
    Dərslər: "Уроки",
    Haqqında: "О проекте",
    "Menyunu bağla": "Закрыть меню",
    "Menyunu aç": "Открыть меню",
    "Mövzunu dəyiş": "Сменить тему",
    Çıxış: "Выйти",
    Giriş: "Войти",
    Dil: "Язык",
    "Mobil naviqasiya": "Мобильная навигация",
    "Əsas naviqasiya": "Основная навигация",
    "Davam et": "Продолжить обучение",
    "Dərslərin siyahısı": "Список уроков",
    "dərs bölmələri": "разделы урока",
    Mühazirə: "Лекция",
    "Kod redaktoru": "Редактор кода",
    "Yadda saxla": "Запомни",
    "Video dərs": "Видеоурок",
    "YouTube-da aç": "Открыть на YouTube",
    "Mühazirə materialı": "Материалы лекции",
    "VS Code tipli redaktor": "Редактор в стиле VS Code",
    "HTML, CSS və JavaScript kodunu yazıb nəticəni işə sal.":
      "Напиши код на HTML, CSS или JavaScript и запусти его.",
    "İşə sal": "Запустить",
    Sıfırla: "Сбросить",
    "Kodun nəticəsi": "Результат выполнения кода",
    "Kodun nəticəsi ayrıca təhlükəsiz pəncərədə göstərilir.":
      "Результат кода отображается в отдельном изолированном окне.",
    "Nəticəni görmək üçün kodu yaz və “İşə sal” düyməsinə bas.":
      "Напиши код и нажми «Запустить», чтобы увидеть результат.",
    Nəticə: "Результат",
    "Nəticəni görmək üçün “İşə sal” düyməsinə bas.":
      "Нажми «Запустить», чтобы увидеть результат.",
    Tapşırıq: "Задание",
    "Yoxlama meyarları": "Критерии проверки",
    "Əla! Bütün yoxlama meyarları yerinə yetirildi.":
      "Отлично! Все критерии выполнены.",
    "Bəzi meyarlar hələ tamamlanmayıb. Kodu düzəldib yenidən yoxla.":
      "Некоторые критерии ещё не выполнены. Исправь код и проверь снова.",
    "Tapşırığı yoxla": "Проверить задание",
    "Kod redaktoruna keç": "Перейти к редактору кода",
    "Dərslər və mühazirələr": "Уроки и лекции",
    "İstədiyiniz dərsi seçin — ardıcıllıq məcburi deyil.":
      "Выбирай любой урок — соблюдать порядок необязательно.",
    "Bu kurs üçün mühazirə faylı hələ əlavə edilməyib.":
      "Для этого курса файл лекции пока не добавлен.",
    dərsi: "— курс",
    "Açmaq istədiyiniz dərsi yuxarıdakı siyahıdan seçin.":
      "Выберите нужный урок из списка выше.",
    "Brauzerdə kod yaz": "Пиши код в браузере",
    "VS Code-a bənzər sadə HTML, CSS və JavaScript sahəsi":
      "Простой редактор HTML, CSS и JavaScript в стиле VS Code",
    Praktika: "Практика",
    "Kod sahəsində həll et": "Решить в редакторе кода",
    "Admin paneli": "Панель администратора",
    "Xoş gəlmisiniz,": "Добро пожаловать,",
    "Son istifadəçilər": "Недавние пользователи",
    Tapşırıqlar: "Задания",
    "Növbəti dərs": "Следующий урок",
    "Bütün dərslər": "Все уроки",
    "HTML · CSS · JavaScript": "HTML · CSS · JavaScript",
    "İlk səhifəni HTML ilə qur.": "Создай свою первую страницу на HTML.",
    "HTML sənədinin strukturunu yarat, CSS ilə görünüşünü dəyiş və nəticəni brauzerdə yoxla. Kataloqda":
      "Создай структуру HTML-документа, оформи её с помощью CSS и проверь результат в браузере. В каталоге",
    "kurs var; HTML planı sənədin quruluşundan başlayır.":
      "курсов; план HTML начинается со структуры документа.",
    "Dərsə başla": "Начать урок",
    "Düymə nümunəsi": "Пример кнопки",
    Sına: "Проверить",
    "DƏRS PLANI": "ПЛАН УРОКОВ",
    "Mövzular və müddət": "Темы и длительность",
    "Sənədin quruluşu": "Структура документа",
    "Semantik teqlər": "Семантические элементы",
    "Font, fon və rəng": "Шрифты, фон и цвет",
    "Box Model və Position": "Блочная модель и позиционирование",
    "Bu gün nə öyrənəcəksən": "Что ты узнаешь сегодня",
    "HTML sənədinin əsas hissələrini qurmağı":
      "Создавать основные части HTML-документа",
    "Semantik teqlərin nə üçün istifadə olunduğunu":
      "Понимать назначение семантических элементов",
    "Sadə düyməyə CSS tətbiq etməyi": "Оформлять простую кнопку с помощью CSS",
    "TƏDRİS İSTİQAMƏTLƏRİ": "НАПРАВЛЕНИЯ ОБУЧЕНИЯ",
    "SEÇİLMİŞ DƏRSLƏR": "ИЗБРАННЫЕ УРОКИ",
    "SONRAKI MƏRHƏLƏ": "СЛЕДУЮЩИЙ ШАГ",
    "Daha dərin mövzular, eyni praktik yanaşma":
      "Более сложные темы с той же практикой",
    "ÖYRƏNMƏ METODU": "КАК ПРОХОДИТ ОБУЧЕНИЕ",
    "Bilik praktikada möhkəmlənir": "Практика помогает закрепить знания",
    Anla: "Разберись",
    Möhkəmləndir: "Закрепи",
    "Mövzunu mühazirə və video ilə addım-addım öyrən.":
      "Изучай тему шаг за шагом по лекциям и видео.",
    "Brauzerdəki redaktorda kodu yaz və nəticəyə bax.":
      "Пиши код в редакторе браузера и смотри результат.",
    "Tapşırığı tamamla, meyarlarla özünü yoxla.":
      "Выполни задание и проверь себя по критериям.",
    "SƏNİN ÖYRƏNMƏ YOLUN": "ТВОЙ ПУТЬ ОБУЧЕНИЯ",
    "Kiçik addımlar, real irəliləyiş": "Небольшие шаги, заметный прогресс",
    "Tamamladığın dərslər bu brauzerdə yadda saxlanılır.":
      "Завершённые уроки сохраняются в этом браузере.",
    "dərs tamamlandı": "уроков завершено",
    "Dərslərin tamamlanma faizi": "Прогресс прохождения уроков",
    "İLK ADDIM": "ПЕРВЫЙ ШАГ",
    "Növbəti layihənə bu gün başla.": "Начни следующий проект сегодня.",
    "Vebin əsaslarından öz layihənə": "От основ веба к собственному проекту",
    "Dərslər arasında keçid": "Навигация между уроками",
    Qeydiyyat: "Регистрация",
    "Dərslər hamıya pulsuzdur.": "Уроки бесплатны для всех.",
    "NİYƏ FRONDET": "ПОЧЕМУ FRONDET",
    "Öyrənmə prosesini sadələşdir.": "Учиться проще.",
    "Öz dilində öyrən": "Учись на родном языке",
    "Mövzular Azərbaycan dilində sadə və ardıcıl izah olunur.":
      "Темы последовательно и понятно объясняются на азербайджанском языке.",
    "Dərhal praktikaya keç": "Сразу переходи к практике",
    "Brauzerdəki redaktor və tapşırıqlarla yazdığın kodu yoxla.":
      "Проверяй код в браузерном редакторе и заданиях.",
    "Öz tempində irəlilə": "Занимайся в своём темпе",
    "Mövzunu seç, dərsi tamamla və öyrənmə yolunu davam etdir.":
      "Выбирай тему, проходи урок и продолжай свой путь.",
    dərsləri: "уроки",
    dərs: "уроков",
    Başlanğıc: "Начальный",
    Orta: "Средний",
    İrəli: "Продвинутый",
    "Kod yaz, nəticəni gör": "Пиши код и смотри результат",
    "Kursların hamısı": "Все курсы",
    "Başlıq, mətn, keçid və semantik bölmələrlə səhifənin skeletini yarat.":
      "Создай структуру страницы с заголовками, текстом, ссылками и семантическими разделами.",
    "HTML dərsinə keç": "Перейти к уроку HTML",
    "Rəng, boşluq və Flexbox ilə elementləri nizama sal.":
      "Расположи элементы с помощью цвета, отступов и Flexbox.",
    "CSS dərsinə keç": "Перейти к уроку CSS",
    "JavaScript kursuna bax": "Открыть курс JavaScript",
    "01 / STRUKTUR": "01 / СТРУКТУРА",
    "02 / DÜZÜLÜŞ": "02 / МАКЕТ",
    "03 / İNTERAKTİVLİK": "03 / ИНТЕРАКТИВНОСТЬ",
    "İsmet Cahangirov tərəfindən hazırlanıb. Bu sayt Frontend dərsi üçündür.":
      "Создано Исметом Джангировым для курса фронтенда.",
    "Kurs proqramı": "Программа курсов",
    "kurs üzrə mühazirələrə keç, mövzuları ardıcıllıqla öyrən və hər dərsdə kodu sına.":
      "курсов с лекциями, последовательными темами и практикой кода.",
    "Şifrəni göstər": "Показать пароль",
    "Şifrəni gizlət": "Скрыть пароль",
    "İsmet Cahangirov Academy": "Академия Исмета Джангирова",
    "Yeni bacarıqlarına bu gün başla.": "Начни развивать новые навыки сегодня.",
    "Öyrənmə yolunu qur, praktiki tapşırıqları həll et və inkişafını addım-addım gör.":
      "Изучай темы по порядку, выполняй задания и следи за прогрессом.",
    "Video dərslər və mühazirələr": "Видеоуроки и лекции",
    "Brauzerdə praktiki kod redaktoru": "Редактор кода в браузере",
    "HTML, CSS, JavaScript və daha çox": "HTML, CSS, JavaScript и другое",
    "Pulsuz hesab": "Бесплатный аккаунт",
    "Hesabını yarat": "Создать аккаунт",
    "Məlumatlarını daxil et və öyrənməyə başla.":
      "Введи данные и начни обучение.",
    "Ad və soyad": "Имя и фамилия",
    Şifrə: "Пароль",
    "Şifrənizi daxil edin": "Введите пароль",
    "Hesabınızı qorumaq üçün güclü şifrə seçin.":
      "Выберите надёжный пароль для защиты аккаунта.",
    "Qeydiyyat edilir...": "Создание аккаунта...",
    "Hesab yarat": "Создать аккаунт",
    "Artıq hesabınız var?": "Уже есть аккаунт?",
    "Daxil olun": "Войти",
    "Məsələn, Aysel Məmmədova": "Например, Айсель Мамедова",
    Email: "Электронная почта",
    "sen@example.com": "you@example.com",
    Kurslar: "Курсы",
    HTML: "HTML",
    CSS: "CSS",
    JavaScript: "JavaScript",
    "Advanced JavaScript": "Продвинутый JavaScript",
    React: "React",
    TypeScript: "TypeScript",
    "kurs · başlanğıcdan React və TypeScript-ə":
      "курсов · от основ до React и TypeScript",
    "6 dərs": "6 уроков",
    "9 dərs": "9 уроков",
    "12 dərs": "12 уроков",
    "14 dərs": "14 уроков",
    "13 dərs": "13 уроков",
    "2 dərs": "2 урока",
    "15 dəq": "15 мин",
    "20 dəq": "20 мин",
    "© 2026 İsmet Cahangirov | Frontend dərsi üçün hazırlanıb":
      "© 2026 Исмет Джангиров | Для курса фронтенда",
    "Front-end Fundamentals": "Основы фронтенда",
    "Styling & Layout": "Стили и макет",
    "Programming Logic": "Логика программирования",
    "Web Development": "Веб-разработка",
    "Front-end Framework": "Фреймворк для фронтенда",
    "Strong Typing": "Статическая типизация",
    "HTML structure, semantic tags, forms, accessibility, and practical layout foundations.":
      "Структура HTML, семантические элементы, формы, доступность и основы практической вёрстки.",
    "Typography, colors, Box Model, Flexbox, Grid, animations, media queries, variables, and responsive design.":
      "Типографика, цвета, блочная модель, Flexbox, Grid, анимации, медиазапросы, переменные и адаптивная вёрстка.",
    "Variables, loops, conditions, arrays, objects, functions, DOM interaction, and problem-solving exercises.":
      "Переменные, циклы, условия, массивы, объекты, функции, работа с DOM и практические задачи.",
    "Destructuring, spread/rest, closures, promises, async/await, OOP, regex, modules, and browser APIs.":
      "Деструктуризация, spread/rest, замыкания, промисы, async/await, ООП, регулярные выражения, модули и браузерные API.",
    "Components, props, state, hooks, context, routing, Redux Toolkit, RTK Query, and performance optimization.":
      "Компоненты, props, state, хуки, context, маршрутизация, Redux Toolkit, RTK Query и оптимизация производительности.",
    "Core TypeScript concepts, types, interfaces, and React + TypeScript integration for scalable apps.":
      "Основы TypeScript, типы, интерфейсы и интеграция с React для масштабируемых приложений.",
    GITHUB: "Основы GitHub",
    "HTML (video, audio, a, iframe, table, semantic tags)":
      "HTML: медиа, ссылки, таблицы и семантические элементы",
    "HTML (class, id, form)": "HTML: классы, идентификаторы и формы",
    "HTML, external CSS, font, background": "HTML, внешний CSS, шрифты и фон",
    "HTML Sual-cavab": "Повторение HTML и вопросы",
    "CSS Font, Background və Color": "CSS: шрифты, фон и цвет",
    "CSS Box Model və Position": "Блочная модель CSS и позиционирование",
    "CSS Flexbox": "CSS Flexbox",
    "CSS Grid": "CSS Grid",
    "CSS Figma Practice": "Практика CSS в Figma",
    "CSS Transform, Filters və Overflow":
      "CSS: трансформации, фильтры и переполнение",
    "CSS Animation və Transition": "CSS: анимации и переходы",
    "CSS Pseudo, Pseudo Elements və Variables":
      "CSS: псевдоклассы, псевдоэлементы и переменные",
    "CSS Media Queries": "CSS медиазапросы",
    "JS Variables": "Переменные JavaScript",
    "JS operatorlar": "Операторы JavaScript",
    "if-else / switch-case / ternary operator":
      "if-else, switch-case и тернарный оператор",
    "alert, confirm, prompt": "alert, confirm и prompt",
    "JS loops": "Циклы JavaScript",
    "JS string methods / loops practice": "Строки и практика с циклами",
    "Scope və function dəclaration": "Область видимости и объявления функций",
    "Function expression və arrow function":
      "Функциональные выражения и стрелочные функции",
    "Array və array metodları": "Массивы и методы массивов",
    "JS object": "Объекты JavaScript",
    "JS array loop methods ? lesson 2": "Методы перебора массивов: урок 2",
    "Array and Object Loop Methods": "Перебор массивов и объектов",
    "JS Math and Date": "Math и Date в JavaScript",
    "JS DOM lesson 1": "JavaScript DOM: урок 1",
    "JS DOM lesson 2": "JavaScript DOM: урок 2",
    "JS Event Delegation and Advanced DOM":
      "Делегирование событий и расширенный DOM",
    "Destructuring, Spread, Rest və Window":
      "Деструктуризация, spread, rest и объект Window",
    "JS Data Transformation": "Преобразование данных в JavaScript",
    "setTimeout, setInterval, Storage və Cookies":
      "Таймеры, хранилище и cookies",
    "JS Promise": "Промисы JavaScript",
    "JS Async/Await and Closure": "Async/await и замыкания",
    "JS OOP": "ООП в JavaScript",
    "JS Prototype, Regex və ES Modules":
      "Прототипы, регулярные выражения и ES-модули",
    "JS Praktika 1": "Практика JavaScript 1",
    "JS Praktika 2": "Практика JavaScript 2",
    "React, VDOM, Components ve Props":
      "React, виртуальный DOM, компоненты и props",
    "Conditional Rendering, Map, Key Prop ve useEffect":
      "Условный рендеринг, map, key и useEffect",
    "React useRef and Form Validation": "React useRef и проверка форм",
    "React Context and i18n": "React Context и интернационализация",
    "React Redux Toolkit State Management":
      "Управление состоянием с Redux Toolkit",
    "React RTK Query": "React RTK Query",
    "React Axios": "React Axios",
    "React Performance Optimization and Custom Hooks":
      "Оптимизация React и пользовательские хуки",
    "React Router: BrowserRouter and Routes":
      "React Router: BrowserRouter и Routes",
    "React Router Data Mode and Testing Library":
      "Режим данных React Router и Testing Library",
    "React Component and Icon Libraries":
      "Библиотеки компонентов и иконок для React",
    "TypeScript Fundamental": "Основы TypeScript",
    "TypeScript + React": "TypeScript и React",
    Dashboard: "Панель управления",
    "Proyekt haqqında": "О проекте",
    "Bu layihə müəllim və tələbə üçün nəzərdə tutulmuş interaktiv öyrənmə platformasıdır. Dərslər video linkləri, kurs kartları, qeydiyyat, giriş və admin paneli ilə birlikdə təqdim edilir.":
      "Интерактивная учебная платформа для преподавателей и студентов с видеоуроками, материалами курсов, регистрацией и панелью администратора.",
    "Modern frontend arxitekturası və tipli komponentlər":
      "Современная архитектура фронтенда и типизированные компоненты",
    "State management və API əlaqəsi":
      "Управление состоянием и интеграция с API",
    "Login, register, admin rolu və API endpointləri":
      "Вход, регистрация, роли администратора и API",
    Əlaqə: "Контакты",
    "Layihə ilə bağlı sual, təklif və əməkdaşlıq üçün bizimlə əlaqə saxlayın.":
      "Свяжитесь с нами с вопросами, предложениями или запросами о сотрудничестве.",
    "Dərs təklifləri": "Предложения по курсам",
    "HTML/CSS/JS üzrə yeni dərslər": "Новые уроки HTML, CSS и JavaScript",
    "React və TypeScript praktiki tapşırıqlar":
      "Практические задания по React и TypeScript",
    "Real project-based learning": "Обучение на практических проектах",
    "Admin panel və feedback sistemi": "Панель администратора и обратная связь",
    "Gözləyin...": "Подождите...",
    "Daxil ol": "Войти",
    "Hesabınız yoxdur?": "Нет аккаунта?",
    "Qeydiyyatdan keçin": "Зарегистрироваться",
  },
};

export function translate(language: Language, text: string) {
  return language === "az" ? text : (messages[language][text] ?? text);
}
