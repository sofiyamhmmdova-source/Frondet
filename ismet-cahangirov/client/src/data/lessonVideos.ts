export type LessonVideo = {
  title: string
  url: string
  topicId?: string
  topicIds?: string[]
}

export const videoLessonsByCourse: Record<string, LessonVideo[]> = {
  html: [
    { title: 'GITHUB ODD-10', url: 'https://youtu.be/wQVMi8F-H38?si=tL7lvRK-LXLgvy4_' },
    { title: 'ODD-10 HTML', url: 'https://youtu.be/9QegfUfzFvg?si=QRN4cLLOPbtsky5H', topicId: 'html-structure' },
    { title: 'HTML: video, audio, link, iframe, table və semantic tags — even15', url: 'https://youtu.be/nW9iovXrIcI?si=P5quQyY3QixvhVyS', topicIds: ['html-text-links', 'html-semantic'] },
    { title: 'HTML: class, id və form — odd-15', url: 'https://youtu.be/JZbIym_d8yY?si=MVB634l0P9R6gA5s', topicId: 'html-forms' },
    { title: 'HTML, external CSS, font və background — odd-10', url: 'https://youtu.be/c9cvZ_On-Kw?si=4pYmhQsAibBUn1xz', topicId: 'html-portfolio' },
    { title: 'HTML sual-cavab — even 20', url: 'https://youtu.be/el52T-q7LOk?si=ip9mrz6vQQmVrbpP' },
  ],
  css: [
    { title: 'CSS Font, Background, Color, Typography', url: 'https://www.youtube.com/watch?v=K1FzMTpEjGM', topicId: 'css-foundations' },
    { title: 'CSS Box Model and Position', url: 'https://www.youtube.com/watch?v=4JHE8FsZag0', topicId: 'css-box-model' },
    { title: 'CSS Flexbox', url: 'https://www.youtube.com/watch?v=FL-2n_lxRaM', topicId: 'css-flexbox' },
    { title: 'CSS Grid', url: 'https://www.youtube.com/watch?v=Vae9dw41by8', topicId: 'css-grid' },
    { title: 'CSS Figma Practice', url: 'https://www.youtube.com/watch?v=vL18nWLWehA', topicId: 'css-figma' },
    { title: 'CSS Transform, Filters, Overflow', url: 'https://www.youtube.com/watch?v=UT4c9V38Oj0', topicId: 'css-transform' },
    { title: 'CSS Animation and Transition', url: 'https://www.youtube.com/watch?v=n9agByV1QeM', topicId: 'css-animation' },
    { title: 'CSS Pseudo Selectors, Pseudo Elements, Variables', url: 'https://www.youtube.com/watch?v=9Rrg6IdZmpY', topicId: 'css-pseudo-variables' },
    { title: 'CSS Media Queries', url: 'https://www.youtube.com/watch?v=ILdHfDsaP0I', topicId: 'css-media-queries' },
  ],
  js: [
    { title: 'Tailwind CSS', url: 'https://youtu.be/Ws5RJnX637k?si=7FwHjRpgLvZge-MH', topicId: 'js-tailwind' },
    { title: 'JS Variables', url: 'https://youtu.be/9QarV_c8mls?si=jwRiP7g6NZSI6aFv', topicId: 'js-variables' },
    { title: 'JS operatorlar', url: 'https://youtu.be/9da0M70rEVw?si=pvZznBHZ2ecJlIOW', topicId: 'js-operators' },
    { title: 'if-else / switch-case / ternary operator', url: 'https://youtu.be/UGI0u397YbA?si=CpV-r82Brcl6fA46', topicId: 'js-conditionals' },
    { title: 'alert, confirm, prompt', url: 'https://youtu.be/0r22W42ht3c?si=Ve_ikAIvrE0Fs49N', topicId: 'js-dialogs' },
    { title: 'JS loops', url: 'https://youtu.be/JXYvzkcxXEc?si=0oAY8OyjZZGSyj0M', topicId: 'js-loops' },
    { title: 'JS string methods / loops practice', url: 'https://youtu.be/6PUA1XWqoZI?si=qb4WSCAFrhHyUgr7', topicId: 'js-strings' },
    { title: 'JS scope and function declaration', url: 'https://youtu.be/Jl7RxdUSPi4?si=DXOjBhbEPqGzEvBI', topicId: 'js-functions' },
    { title: 'JS function expression and arrow function', url: 'https://youtu.be/Mok2kr3ITXQ?si=aZSRftJDxQXftJD', topicId: 'js-arrow-functions' },
    { title: 'Array and some array methods', url: 'https://youtu.be/qOA7r9WxGbU?si=Ib4YrdHWSzmgVMfa', topicId: 'js-arrays' },
    { title: 'JS object', url: 'https://youtu.be/3lWAjshVeu0?si=f1VwZ8cg478G1Xk0', topicId: 'js-objects' },
    { title: 'JS array loop methods lesson 2', url: 'https://youtu.be/d6rlTlfoTi8?si=5WDeWcKd62U1O_iA', topicId: 'js-iteration' },
  ],
  'advanced-js': [
    { title: 'Array and Object Loop Methods', url: 'https://www.youtube.com/watch?v=Cmmpqcz0omU', topicId: 'advanced-array-loops' },
    { title: 'JS Math and Date', url: 'https://www.youtube.com/watch?v=5TYrl6eEy4E', topicId: 'advanced-math-date' },
    { title: 'JS DOM lesson 1', url: 'https://www.youtube.com/watch?v=B9IOiYLJK1o', topicId: 'advanced-dom-1' },
    { title: 'JS DOM lesson 2', url: 'https://www.youtube.com/watch?v=GKjqp-z5D-Y', topicId: 'advanced-dom-2' },
    { title: 'JS Event Delegation and Advanced DOM', url: 'https://www.youtube.com/watch?v=YOOhcMELuGI', topicId: 'advanced-delegation' },
    { title: "JS Destruction, Spread, Rest, Window's Object / N-1", url: 'https://youtu.be/DeUTFlgPEII?si=76lOAAf02QbGC7lZ', topicId: 'advanced-window-spread' },
    { title: 'JS Data Transformation / N-1', url: 'https://youtu.be/ZYN0bzeQT3o?si=smg5KDCF_mZlFCqt', topicId: 'advanced-transform' },
    { title: 'setTimeout, setInterval, sessionStorage, localStorage, cookies / N-1', url: 'https://youtu.be/4hTH9-kUT-I?si=ml-NWfnQdhu-9zoi', topicId: 'advanced-timers' },
    { title: 'JS Promise / N-1', url: 'https://youtu.be/8bd9J68cUYU?si=I51SfsY8s7OFm2EH', topicId: 'advanced-promises' },
    { title: 'JS async & await | Closure / ODD-10', url: 'https://youtu.be/UD_LFG-YPD0?si=n4UElBS2puOl-L-y', topicId: 'advanced-async' },
    { title: 'JS OOP', url: 'https://youtu.be/WgY_Qv9Euvs?si=-wlB36tkQyx19LFs', topicId: 'advanced-oop' },
    { title: 'JS Prototype, Regex, ES Modules', url: 'https://youtu.be/84ZZweFtU1A?si=7Lts_OMAwMeapH-E', topicId: 'advanced-modules-regex' },
    { title: 'JS praktika 1', url: 'https://youtu.be/Zw0iVsUeKvA?si=8jyt6B4rx9XKuWzj', topicId: 'advanced-practice-1' },
    { title: 'JS praktika 2', url: 'https://youtu.be/p0uMtWZyMVg?si=9PzrueIe8jl61zue', topicId: 'advanced-practice-2' },
  ],
  react: [
    { title: 'Node.js', url: 'https://youtu.be/fzC1GsoxhNQ?si=-JmDKjthRCaaPPXw', topicId: 'react-intro' },
    { title: 'React, VDOM, Components, Props / EVEN', url: 'https://youtu.be/GmiXeYQ_sg4?si=W_IuPFKjVJ2Q5Dpy', topicId: 'react-components-props' },
    { title: 'React Conditional Rendering, Map & Key, useEffect / EVEN', url: 'https://youtu.be/gbpIPwohQ3g?si=1lr_t-MBKk17iT6z', topicId: 'react-effect' },
    { title: 'React useRef and Form Validation / EVEN-20', url: 'https://youtu.be/B0fnIWFwvKo?si=RoxL1fDWE1-gGJIY', topicId: 'react-forms' },
    { title: 'React useRef and Form Validation — second group', url: 'https://youtu.be/BAtfQFqRi1I?si=uiICH4qw8NGOHsfz', topicId: 'react-forms' },
    { title: 'React Context and i18n / EVEN-20', url: 'https://youtu.be/RZzlk-4ZTjk', topicId: 'react-context' },
    { title: 'React Redux Toolkit State Management Library / EVEN-20', url: 'https://www.youtube.com/watch?v=JkJE5l_ryxw', topicId: 'react-redux' },
    { title: 'React RTK Query / EVEN-20', url: 'https://youtu.be/-uk7BwAzMdc?si=D2F2IKmnT06pFlOE', topicId: 'react-api' },
    { title: 'React / Axios - EVEN-20', url: 'https://youtu.be/k7SpCfGuu1o', topicId: 'react-axios' },
    { title: 'React Performance Optimization and Custom Hooks / EVEN 20', url: 'https://youtu.be/Gjf1EChdJYY', topicId: 'react-performance' },
    { title: 'React Router: BrowserRouter and Routes (Declarative Mode)', url: 'https://youtu.be/hg7agb-EMg0', topicId: 'react-router' },
    { title: 'React Router Data Mode / React Testing Library / EVEN-20', url: 'https://youtu.be/rNeIRHQfB3M', topicId: 'react-router-data' },
    { title: 'React Component & Icon Libraries / EVEN-20', url: 'https://youtu.be/lk1lIKL_eCg', topicId: 'react-project' },
  ],
  typescript: [
    { title: 'TypeScript Fundamental / EVEN-10', url: 'https://youtu.be/yBRSd5W5Pzk?si=TCBPHXqFsnbBHCMg', topicId: 'typescript-fundamentals' },
    { title: 'TypeScript + React / EVEN-10', url: 'https://youtu.be/71WZpQNedyo?si=ckVYX9YL3nPSWGfk', topicId: 'typescript-react' },
  ],
}

export const lessonVideoUrls = Object.values(videoLessonsByCourse)
  .flat()
  .reduce<Record<string, string>>((videoUrls, video) => {
    for (const topicId of [video.topicId, ...(video.topicIds ?? [])]) {
      if (topicId && !videoUrls[topicId]) videoUrls[topicId] = video.url
    }
    return videoUrls
  }, {})
