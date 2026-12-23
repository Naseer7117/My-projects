/*
 * ============================================================================
 *  ⭐ portfolio.ts — THIS IS THE FILE YOU EDIT to change the website's text.
 * ============================================================================
 *
 * Every word shown on the site is stored here, grouped by page:
 *
 *   portfolioData = {
 *     hero:     { ... }   // Home page  (name, tagline, photo, metrics, stats)
 *     about:    { ... }   // About page (biography + career timeline + values)
 *     skills:   { ... }   // Skills page (skill groups + tool list + workflows)
 *     projects: { ... }   // Projects page (Google Play apps + project cards + labs + process)
 *     contact:  { ... }   // Contact page (email, location, services, links)
 *   }
 *
 * HOW TO EDIT:
 *   - Change text  -> find the field and edit the text inside the quotes.
 *   - Add an item  -> copy an existing { ... } block inside a list and edit it.
 *   - The fields you may use are defined in ../types.ts. If you mistype a field
 *     name, TypeScript will underline it in red.
 *
 * The constants below (GITHUB_URL, etc.) are reused in several places, so you
 * only have to update a link once.
 */
import { PortfolioData, NavItem } from 'types';
// The portrait photos (real headshots, cropped to the 4:5 hero frame and
// optimised to WebP). `heroPortraitMain` is the resting portrait; the rest cycle
// as a slideshow when you hover the photo. To swap one, replace the file in
// src/images/ or change an import line here.
import heroPortraitMain from '../images/hero-main.webp';
import heroPortrait1 from '../images/hero-1.webp';
import heroPortrait2 from '../images/hero-2.webp';
import heroPortrait3 from '../images/hero-3.webp';
import heroPortrait4 from '../images/hero-4.webp';
import heroPortrait5 from '../images/hero-5.webp';
import heroPortrait6 from '../images/hero-6.webp';
import heroPortrait7 from '../images/hero-7.webp';
import heroPortrait8 from '../images/hero-8.webp';
// Project previews: the two apps' icons + a screenshot each (from their own
// Google Play listings / Play Console export), and the live KuKu Kebabs site.
import torcheIcon from '../images/projects/torche-icon.webp';
import torcheScreen from '../images/projects/torche-screen.webp';
import driveCamIcon from '../images/projects/drivecam-icon.webp';
import driveCamScreen from '../images/projects/drivecam-screen.webp';
import kukuSite from '../images/projects/kuku-kebabs-site.webp';

const GITHUB_URL = 'https://github.com/Naseer7117';
const LINKEDIN_URL = 'https://www.linkedin.com/in/naseeruddin-shaik-7a3104249/';
const EMAIL = 'naseer3504581@gmail.com';
// The phone number printed on the resume PDF (keep the two in step).
const PHONE = '+447343032449';
// The resume PDF (public/docs/). The URL stays put so links already shared keep
// working; downloads save under RESUME_FILE.
const RESUME_URL = '/docs/Naseeruddin-Shaik-CV.pdf';
const RESUME_FILE = 'Naseeruddin_Shaik_Resume.pdf';
// Google Play developer page (both published apps live under this name).
const PLAY_DEVELOPER_URL = 'https://play.google.com/store/apps/developer?id=S_K+Labs+Tech';

// The top navigation menu. `label` is what the visitor sees; `route` is the
// matching page name (must be one of the RouteKey values in types.ts).
export const navItems: NavItem[] = [
  { label: 'Home', route: 'home' },
  { label: 'About', route: 'about' },
  { label: 'Skills', route: 'skills' },
  { label: 'Projects', route: 'projects' },
  { label: 'Contact', route: 'contact' },
];

export const portfolioData: PortfolioData = {
  hero: {
    name: 'Naseeruddin Shaik',
    role: 'Software Engineer',
    tagline: 'Java & Spring Boot backend engineer with a test-automation background — shipping full-stack, Android and AI projects, and now adding data science in the UK.',
    summary:
      'London-based software engineer. I shipped 24+ production REST APIs in Java 17 / Spring Boot for an education platform serving 500,000+ users, and automated the tests that saved my team 11+ hours a week. Since then I have published two Android apps on Google Play, built a Spring Boot + React ordering system for a local restaurant, and built two Python AI projects — a trading-research platform that runs 24/7 in the cloud and a voice assistant on local LLMs — alongside an MSc in Data Science & Analytics.',
    introduction:
      'I design REST APIs, model the SQL behind them, automate the tests, and ship through CI/CD — a year of it in production at SIA Publishers, in a six-person Agile team. On my own I take products from first commit to release: two React Native apps with native Java and Kotlin modules, live on Google Play. I am now pairing that engineering foundation with Python, statistics and machine learning on my MSc — and putting it to work: testing trading rules on data they were never fitted to, and running open-weight LLMs on my own PC and on Kaggle and Colab GPUs. I am looking for a placement year where I can do both.',
    photo: {
      src: heroPortraitMain,
      alt: 'Portrait of Naseeruddin Shaik',
      gallery: [
        heroPortrait1,
        heroPortrait6,
        heroPortrait7,
        heroPortrait5,
        heroPortrait2,
        heroPortrait3,
        heroPortrait4,
        heroPortrait8,
      ],
      slideshowIntervalMs: 1500,
      slideshowFadeMs: 700,
    },
    spotlight: [
      {
        title: 'Experience & education',
        description: 'A year of production Java at SIA Publishers, a B.Tech, and an MSc in Data Science (2028).',
        route: 'about',
      },
      {
        title: 'Technical skills',
        description: 'Java 17 · Spring Boot · PostgreSQL · React · TypeScript · React Native — plus Python, R, SQL and LLMs for data and AI.',
        route: 'skills',
      },
      {
        title: 'Selected work',
        description: 'Two apps live on Google Play, a Spring Boot + React restaurant system, a trading-research platform and a voice AI assistant.',
        route: 'projects',
      },
    ],
    socials: [
      { label: 'GitHub', href: GITHUB_URL },
      { label: 'LinkedIn', href: LINKEDIN_URL },
      { label: 'Google Play', href: PLAY_DEVELOPER_URL },
      { label: 'Email', href: `mailto:${EMAIL}` },
    ],
    stats: [
      { label: 'Backend', value: 'Java 17 · Spring', detail: 'REST APIs, Hibernate / JPA' },
      { label: 'Mobile', value: 'React Native · Android', detail: '2 apps live on Google Play' },
      { label: 'Testing', value: 'Selenium · CI/CD', detail: 'Unit, integration & E2E' },
      { label: 'AI & Data', value: 'Python · SQL · LLMs', detail: 'Backtesting & local AI agents' },
    ],
    // Credibility metrics. These are deliberately about EXPERIENCE, not tool
    // counts — "15+ technologies" reads as shallow to an experienced reviewer,
    // whereas "1 year in production" is a fact they can interview against.
    metrics: [
      { value: 24, suffix: '+', label: 'Production REST APIs shipped' },
      { value: 500, suffix: 'k+', label: 'Users on the platform I built for' },
      { value: 11, suffix: '+ hrs', label: 'Manual testing saved per week' },
      { value: 2, label: 'Apps live on Google Play' },
    ],
    availabilityNote:
      'London-based, open to relocate · Seeking a full-time placement (30+ weeks) starting 25 Jan – 26 Feb 2027 as an assessed part of my University of Hertfordshire sandwich MSc, subject to university approval — in software development, QA / testing, IT support or data. Also open to internships and entry-level roles.',
    // Recruiter documents, served from public/docs/.
    cvUrl: RESUME_URL,
    cvFileName: RESUME_FILE,
    coverLetterUrl: '/docs/Naseeruddin-Shaik-Cover-Letter.pdf',
  },
  about: {
    headline: 'Backend engineer with production Java experience, now specialising in data science',
    biography: [
      'I am a software engineer based in London, currently reading an MSc in Data Science & Analytics at the University of Hertfordshire (a sandwich degree, graduating 2028). I am on a Student visa, and my course includes a full-time placement of at least 30 weeks, starting between late January and late February 2027 and subject to university approval, which I am looking to do in a software, IT or data role.',
      'Before moving to the UK I spent a year as an Application Developer at SIA Publishers and Distributors in Hyderabad, writing production Java 17 and Spring Boot. That meant designing REST APIs, modelling data in PostgreSQL and SQL Server, automating the test suite with Selenium, shipping through CI/CD, and being on the hook when something broke in production. Before that I worked as a freelance application tester, which is where the test-first habit came from.',
      'Since then I have kept shipping my own products. Under my Google Play developer name, S_K Labs Tech, I have published two Android apps — Torche, a flashlight and light-tools studio with in-app subscriptions, and DriveCam, a camera recorder that backs footage up to Google Drive — and I own everything from the native modules to signed releases, store listings and Play policy updates. I am also building a full-stack ordering and kitchen system in Spring Boot and React for a local restaurant in Thornton Heath. In Python, I built the Trade Desk — a platform that backtests trading rules on unseen data and runs 24/7 on an Oracle Cloud server against an exchange demo account — and MASKA, a voice-and-screen assistant on local LLMs, with notebooks that run larger open-weight models on Kaggle and Colab GPUs.',
      'On the MSc I work in Python, Jupyter, R and R Studio across statistics and machine-learning fundamentals. Alongside it I have completed Cisco courses in cybersecurity, networking and JavaScript, Microsoft Azure Administrator training, AWS Cloud Foundations labs, Salesforce Trailhead and a TCS iON data-visualisation virtual internship, and I speak English (C1/C2), Urdu, Telugu and Hindi. I am looking for a developer, backend, front-end or QA / test-automation role in a team where I can keep shipping production code while growing into data.',
    ],
    timeline: [
      {
        period: '2026 — 2028',
        title: 'MSc, Data Science & Analytics',
        organization: 'University of Hertfordshire, UK',
        details: [
          'Postgraduate study in data science: statistics, machine-learning fundamentals, and analytics.',
          'Hands-on with Python and Jupyter Notebook, plus statistical modelling in R and R Studio.',
          'Includes a full-time placement (30+ weeks, February – September 2027), subject to university approval.',
        ],
      },
      {
        period: '2025 — present',
        title: 'Independent Developer — Android, Full-Stack & AI',
        organization: 'S_K Labs Tech (my Google Play developer name) · Self-directed',
        details: [
          'Designed, built and published two Android apps on Google Play — Torche (v1.8.1, in-app subscriptions) and DriveCam (v1.2) — in React Native with native Java and Kotlin modules.',
          'Own the whole release cycle: signed release builds, Google Play Billing, store listings, privacy policies and Play policy updates.',
          'Building a full-stack ordering and kitchen-management system (Java 17 / Spring Boot 4, PostgreSQL, React + TypeScript) for a local restaurant.',
          'Built two Python AI projects: a trading-research platform that runs 24/7 on Oracle Cloud (demo account), and MASKA, a voice-and-screen assistant on local LLMs with Kaggle and Colab GPU notebooks.',
        ],
      },
      {
        period: '2025',
        title: 'Application Developer',
        organization: 'SIA Publishers and Distributors · Hyderabad',
        details: [
          'Designed and built 24+ production RESTful APIs in Java 17 / Spring Boot (Hibernate, JPA, Swagger / OpenAPI) for an education platform serving 500,000+ users.',
          'Managed live PostgreSQL and SQL Server databases — optimising queries, validating data integrity, resolving production data issues — and wrote the SQL reports behind real-time sales figures.',
          'Automated 12+ business-logic tests with Selenium WebDriver in GitLab CI/CD, saving an estimated 11+ hours of manual testing a week; unit, integration and regression testing, with APIs verified in Postman.',
          'Debugged production incidents through log analysis and root-cause investigation in a six-person Agile / Scrum team.',
        ],
      },
      {
        period: '2024',
        title: 'Freelance Application Tester',
        organization: 'Self-employed · Hyderabad',
        details: [
          'Manual and automated functional, integration and regression testing across web and mobile applications.',
          'Validated REST APIs with Postman and verified backend data in SQL.',
          'Wrote test cases for performance, cross-browser behaviour and UI alignment; documented defects with reproduction steps and retested fixes to closure.',
        ],
      },
      {
        period: '2020 — 2024',
        title: 'B.Tech, Computer Science Engineering',
        organization: 'Kallam Haranadhareddy Institute of Technology',
        details: [
          'Computer-science foundation: Java, Python, C, C++, SQL, and web technologies.',
          'Coursework across data structures, databases, networking, and mathematics.',
          'Graduated 2024 before moving into professional software development.',
        ],
      },
    ],
    values: [
      {
        title: 'Readable code first',
        description: 'I optimize for the next person who reads the code — clear names, small units, honest comments.',
      },
      {
        title: 'Test before you ship',
        description: 'Automated checks from unit to end-to-end catch regressions before users ever see them.',
      },
      {
        title: 'Always learning',
        description: 'From backend engineering into data science — new tools and better patterns sharpen every build.',
      },
    ],
    education: [
      {
        degree: 'MSc, Data Science & Analytics',
        institution: 'University of Hertfordshire',
        period: '2026 — 2028',
        detail: 'United Kingdom · Python, Jupyter, R & R Studio, statistics and machine-learning fundamentals.',
      },
      {
        degree: 'B.Tech, Computer Science Engineering',
        institution: 'Kallam Haranadhareddy Institute of Technology',
        period: '2020 — 2024',
        detail: 'Guntur, India · Grade 7.8 / 10 · Java, Python, C/C++, SQL, data structures & networking.',
      },
      {
        degree: 'Intermediate (Class XII), MPC',
        institution: 'Sri Chaitanya College',
        period: '2018 — 2020',
        detail: 'Guntur, India · Mathematics, Physics & Chemistry.',
      },
      {
        degree: 'SSC (Class X)',
        institution: 'St Laurels High School',
        period: '2017 — 2018',
        detail: 'Guntur, India.',
      },
    ],
    languages: [
      { name: 'English', level: 'Professional (C1 / C2)' },
      { name: 'Urdu', level: 'Native' },
      { name: 'Telugu', level: 'Native' },
      { name: 'Hindi', level: 'Native' },
      { name: 'Tamil', level: 'Basic (A2)' },
    ],
  },
  skills: {
    clusters: [
      {
        title: 'Backend Engineering',
        summary: 'Java 17 and Spring Boot services and REST APIs that hold up in production.',
        focus: [
          'REST APIs with Java 17 & Spring Boot',
          'Spring Security, Hibernate / JPA & Flyway migrations',
          'Relational data in PostgreSQL & SQL Server',
          'JDBC, JAX-RS & builds with Maven / Gradle',
        ],
      },
      {
        title: 'Mobile & Front-end',
        summary: 'Android apps and web front-ends shipped to real users.',
        focus: [
          'React Native apps with native Java & Kotlin modules',
          'Google Play Billing, foreground services, widgets & tiles',
          'Camera2, WorkManager, Room & the Google Drive API',
          'React 19 + TypeScript web apps & an Electron desktop app',
        ],
      },
      {
        title: 'Testing & Delivery',
        summary: 'Automated testing and CI/CD to ship changes with confidence.',
        focus: [
          'Selenium WebDriver automation (Java & Python)',
          'Playwright end-to-end & axe accessibility tests',
          'Unit, integration & regression tests: JUnit, Jest, Vitest',
          'GitLab CI/CD pipelines & API testing (Postman, Swagger)',
        ],
      },
      {
        title: 'Data, AI & Cloud',
        summary: 'Python and SQL for data, local and cloud-GPU LLMs, and the servers to run them.',
        focus: [
          'Python (pandas, NumPy), R & SQL analytics',
          'Backtesting on unseen data, with real costs',
          'Local LLMs (Ollama) & Kaggle / Colab GPUs',
          'AWS, Azure & Oracle Cloud Linux servers',
        ],
      },
    ],
    toolchain: [
      {
        label: 'Languages',
        items: ['Java 17', 'Python', 'TypeScript / JavaScript', 'SQL', 'Kotlin', 'C / C++', 'R', 'HTML / CSS'],
      },
      {
        label: 'Backend & APIs',
        items: ['Spring Boot · Spring MVC', 'Spring Security', 'Hibernate / JPA · JDBC', 'REST · JAX-RS · microservices', 'Flyway', 'Maven / Gradle'],
      },
      {
        label: 'Mobile & Front-end',
        items: ['React Native', 'Android SDK', 'React 19 · Vite', 'Electron'],
      },
      {
        label: 'Testing & DevOps',
        items: ['Selenium · Playwright', 'JUnit · Jest · Vitest', 'Postman · Swagger', 'CI/CD · GitLab CI', 'Git · GitHub · Vercel'],
      },
      {
        label: 'Data & Cloud',
        items: ['PostgreSQL', 'SQL Server', 'AWS & Azure', 'Oracle Cloud', 'Linux · systemd'],
      },
      {
        label: 'AI & Data',
        items: ['Python · Jupyter · R', 'pandas · NumPy · statistics', 'Ollama · OpenAI API', 'faster-whisper · Kokoro', 'Kaggle · Colab GPUs', 'Backtesting · WebSockets'],
      },
    ],
    workflows: [
      {
        title: 'Version control & CI/CD',
        description: 'Branch, review, and ship through automated build-and-deploy pipelines.',
      },
      {
        title: 'Test-first mindset',
        description: 'Automate the checks — unit to end-to-end — and validate data before shipping.',
      },
      {
        title: 'Learning in the open',
        description: 'MSc study plus certifications keep the toolkit growing across software and data.',
      },
    ],
    certifications: [
      { title: 'Cybersecurity', issuer: 'Cisco', kind: 'Virtual Internship' },
      { title: 'JavaScript Essentials', issuer: 'Cisco', kind: 'Certification' },
      { title: 'Networking & Packet Tracer', issuer: 'Cisco', kind: 'Certification' },
      { title: 'Azure Administrator', issuer: 'Microsoft', kind: 'Training' },
      { title: 'Cloud Foundations', issuer: 'AWS', kind: 'Labs' },
      { title: 'Administrator & Developer', issuer: 'Salesforce', kind: 'Trailhead' },
      { title: 'Data Visualization', issuer: 'TCS iON', kind: 'Virtual Internship' },
    ],
    strengths: [
      'Agile / Scrum',
      'Sprint planning',
      'Code reviews',
      'Technical documentation',
      'Stakeholder communication',
      'Problem solving',
      'Troubleshooting',
      'Root-cause analysis',
    ],
  },
  projects: {
    appsIntro:
      'Designed, built and shipped on my own under my developer name, S_K Labs Tech — each one through Google Play review, real releases and policy updates.',
    // Facts below are taken from the live store listings and the apps' code
    // (Android-Apps repo, dev branch). Keep versions in step with each release.
    apps: [
      {
        name: 'Torche: Flashlight & SOS Light',
        tagline: 'A flashlight that grew into a full light-tools studio.',
        description:
          'One tap turns the phone into a torch — plus SOS and Morse signalling, strobe and sound-reactive light shows, a screen and colour light, and everyday tools like a compass, bubble level, magnifier and QR scanner. The core is free; an optional Premium subscription unlocks the extra light modes.',
        icon: torcheIcon,
        screenshot: { src: torcheScreen, alt: 'Torche home screen with the torch switched on', width: 400, height: 711 },
        storeUrl: 'https://play.google.com/store/apps/details?id=com.sklabs.torcheapp',
        category: 'Tools',
        release: 'v1.8.1 · updated Dec 2026',
        features: [
          'Instant torch from a Quick Settings tile, home-screen widgets, shake or the volume keys',
          'One-tap SOS, screen SOS with siren, and Morse code — type a message and the torch blinks it',
          'Clap Light and sound-reactive light shows, with sound analysed on the phone and never recorded',
          '14 themes including light and Auto, available in 7 languages',
        ],
        engineering: [
          'React Native app with native Kotlin modules for device control and Google Play Billing 8.',
          'A foreground service keeps the light running when the screen is locked; a Quick Settings tile and two widget providers give one-tap access.',
          'Premium unlocks only for active subscriptions, re-checked with Play on resume — with 10 Jest suites covering billing, Morse, presets and storage.',
        ],
        tech: ['React Native', 'Kotlin', 'Google Play Billing', 'Android SDK', 'Jest'],
      },
      {
        name: 'DriveCam',
        tagline: 'A camera recorder that backs every clip up to Google Drive.',
        description:
          'Records video at the resolution and frame rate you choose — or captures photos — and saves locally or uploads to Google Drive in dated folders, with upload history, in-app playback and scheduled clean-up of old footage.',
        icon: driveCamIcon,
        screenshot: { src: driveCamScreen, alt: 'DriveCam camera screen with zoom and record controls', width: 400, height: 889 },
        storeUrl: 'https://play.google.com/store/apps/details?id=com.sklabs.drivecam',
        category: 'Photography',
        release: 'v1.2 · updated Dec 2026',
        features: [
          'Keeps recording with the screen off or the app in the background',
          'Local or Google Drive storage, organised into date-based folders',
          'Upload history, Drive folder browsing and in-app video playback',
          'Drive clean-up schedules, storage overview and a built-in connection speed test',
        ],
        engineering: [
          'Hybrid architecture: a native Java camera screen (Camera2 + MediaRecorder), kept alive by a foreground service while it records, alongside React Native + TypeScript screens, joined by custom bridge modules.',
          'Store-and-forward uploads: Google Drive uploads queued with WorkManager, tracked in a Room database and retried automatically.',
          'Native video player view on Media3 ExoPlayer; recorded segments merged with MediaExtractor + MediaMuxer, front-camera footage mirrored with Media3 Transformer.',
        ],
        tech: ['Java', 'React Native', 'TypeScript', 'WorkManager', 'Room', 'Google Drive API', 'Media3'],
      },
    ],
    featured: [
      {
        title: 'KuKu Kebab House — Ordering & Kitchen System',
        subtitle: 'Java 17 · Spring Boot 4 · PostgreSQL · React + TypeScript — full-stack, built solo for a local restaurant',
        tag: 'Full-stack',
        description:
          'An ordering system for a restaurant in Thornton Heath: customers order online, waiters take table and counter orders on a tablet, the kitchen works a live countdown board, and a Windows counter app announces and prints every order. One Spring Boot backend serves four React front-ends.',
        flows: [{ label: 'Architecture', steps: ['Website · tablets · counter app', 'Spring Boot API · 7 roles', 'PostgreSQL'] }],
        contributions: [
          'Designed the Spring Boot 4 API and PostgreSQL schema (7 Flyway migrations): menu, online and table orders, roles, daily sales and a full audit log.',
          'Role-based access for 7 roles, enforced on the server for every request — the UI hides what a role cannot do, and the backend refuses it (HTTP 403) and logs the attempt.',
          'Four React + TypeScript apps on a shared workspace package: the customer website with a staff area, front-of-house and kitchen tablet apps, and an Electron counter app with new-order alerts and receipt printing.',
          'Hardened for real use: row locking for simultaneous presses, login lockout, CSRF and session-fixation protection, and a PDF menu generated from the database.',
        ],
        outcomes: [
          '41 backend API tests (every endpoint × every role, concurrency, 50+ bad-input cases), 29 unit tests, and Playwright end-to-end tests with axe accessibility checks (WCAG 2.1 AA).',
          'Customer website live on Vercel, deployed automatically from GitHub, with a menu that works offline; online ordering goes live once the backend is hosted.',
          'Ships as one jar that serves the website, both tablet apps, the counter screen and the API.',
        ],
        tech: ['Java 17', 'Spring Boot 4', 'Spring Security', 'PostgreSQL', 'Flyway', 'React 19', 'TypeScript', 'Vite', 'Electron', 'Playwright'],
        liveUrl: 'https://kuku-kebabs.vercel.app/',
        codeNote: 'Private repo — code walkthrough on request',
        image: { src: kukuSite, alt: 'Home page of the KuKu Kebab House website', width: 1200, height: 713 },
      },
      // Trade Desk + MASKA: facts from their repos (D:\Projects\Trading AGENTS.md
      // and D:\Projects\MASKA README/PROGRESS). Demo account only — never imply
      // real money or profits; no P&L figures.
      {
        title: 'Trade Desk — Systematic Trading Research Platform',
        subtitle: 'Python · runs 24/7 on Oracle Cloud · exchange demo account, no real money',
        tag: 'Data · Quant',
        description:
          'A system that looks for trading rules that survive real costs — and says so when they don’t. It backtests whole strategy families on data they were never fitted to, paper-tests the survivors, and trades only what passes, on an exchange demo account, with a live dashboard that explains every decision.',
        flows: [
          { label: 'Trading loop · every 5 min', steps: ['Market data', 'Signals', 'Risk check', 'Orders + stops', 'Positions'] },
          { label: 'Learning loop · always on', steps: ['Research', 'Backtest on unseen data', 'Paper test', 'Promote / retire'] },
        ],
        contributions: [
          'Built the test gate every rule must pass before it trades: a fixed train/test split, real fees and funding, at least 30 test trades, and consistency across coins and whole strategy families — set before the results, never moved after.',
          'Wrote a dependency-free market researcher: a standard-library WebSocket (RFC 6455) client streaming all 260+ perpetual markets on the exchange, flagging abnormal moves with volatility z-scores, and running weekly research across crypto, Indian and US markets.',
          'Risk engine: 1% risk per trade, exposure caps per direction, a drawdown throttle, and a stop-loss placed on the exchange with every order.',
          'An AI research office: an LLM turns published strategy ideas into rules in a small JSON rule language — and the same test gate, not the model, decides whether they ever trade.',
          'Runs as systemd services on an Oracle Cloud Linux VM: each new version is self-tested in a separate checkout and rolled back automatically if the desk doesn’t stay up; a Telegram AI agent sends alerts, sandboxed as its own Linux user with no access to the trading keys.',
        ],
        outcomes: [
          'Tested 34 intraday (15-minute and 1-hour) variants: none survived fees, so none trade — the desk sticks to daily rules.',
          'One daily rule, a Bollinger-band breakout, passed — including on 8 coins it was never fitted to — and trades on the demo account.',
          'A read-only live dashboard draws the system as its trading and learning loops, with every number and decision in plain words.',
        ],
        tech: ['Python', 'WebSockets', 'REST APIs', 'Backtesting', 'Oracle Cloud', 'Linux · systemd', 'LLM agents', 'Telegram'],
        codeNote: 'Private repo — live dashboard demo on request',
      },
      {
        title: 'MASKA — Voice & Screen AI Assistant',
        subtitle: 'Python · local LLMs with Ollama · Windows UI Automation · Kaggle & Colab GPUs',
        tag: 'AI · LLM agent',
        description:
          'A Jarvis-style assistant for Windows that runs on my own PC: you talk or type, it reads the screen through the accessibility tree, clicks and types to get the task done, and answers out loud. A native Windows build of the open-source Freefall agent design — plus notebooks that run larger open-weight models on Kaggle and Colab GPUs.',
        flows: [
          { label: 'How a request flows', steps: ['Voice or text', 'Whisper speech-to-text', 'LLM picks the next step', 'UI Automation acts', 'Spoken reply'] },
        ],
        contributions: [
          'Agent loop on one OpenAI-compatible interface: a small vision model for quick steps and a 35B mixture-of-experts model for multi-step tasks, falling back to the next model or provider when one stops answering.',
          'On-device speech: faster-whisper recognition and Kokoro text-to-speech, with push-to-talk and a wake word.',
          'A safety gate: sending, deleting, paying, or anything on a password or payment page waits for a spoken “yes”; pressing Esc twice — or touching the mouse — stops it mid-task.',
          'Colab and Kaggle notebooks that run Gemma 4 12B on a free T4 GPU and Qwen3.6 27B split across two T4s with Ollama, behind the same OpenAI-compatible API — kept inside the notebook, as both platforms’ terms require.',
        ],
        outcomes: [
          'Passed all 10 real-desktop test scenarios — including reading the screen, browsing the web, a 7-step research-and-save task, interrupting mid-task, memory after a restart, model-offline fallback and emergency stop.',
          'Memories, conversation and task log stay on the PC in SQLite; API keys live in Windows Credential Manager, never in a file.',
        ],
        tech: ['Python', 'Ollama', 'OpenAI API', 'faster-whisper', 'Kokoro TTS', 'UI Automation', 'SQLite', 'Kaggle', 'Google Colab'],
        codeNote: 'Local repo — live demo on request',
      },
      {
        title: 'Enterprise Application Backend',
        subtitle: 'Java 17 · Spring Boot · PostgreSQL — SIA Publishers (12 months, production)',
        tag: 'Production',
        description:
          'A year on the server side of an educational platform serving 500,000+ users, in a six-person Agile team. I owned REST endpoints end to end — from the API contract, through the Spring service layer, down to the schema — and stayed on them once they were live.',
        contributions: [
          'Built 24+ production REST APIs (GET, POST, PUT, DELETE) in Java 17 / Spring Boot with Hibernate and JPA persistence, documented with Swagger / OpenAPI.',
          'Managed live PostgreSQL and SQL Server databases — validating data flow and integrity, and resolving real user data issues in production (misplaced books, incorrect orders).',
          'Wrote the SQL reporting queries that gave the operations team accurate, real-time sales and production figures.',
          'Took production incidents: reproduced the fault, traced it through service and database layers, and shipped the fix.',
        ],
        outcomes: [
          '24+ live endpoints serving a platform used by over half a million people.',
          'Operations got real-time business figures instead of waiting on manual reporting.',
          'Practical command of the whole request → service → database path, including when it breaks in production.',
        ],
        tech: ['Java 17', 'Spring Boot', 'Hibernate / JPA', 'Swagger / OpenAPI', 'PostgreSQL', 'SQL Server', 'GitLab CI'],
        codeNote: 'Employer code (proprietary) — happy to walk through the design',
      },
      {
        title: 'Test Automation Suite',
        subtitle: 'Selenium WebDriver · Java & Python · JUnit — saved the team 11+ hours a week',
        tag: 'Test automation',
        description:
          'Test automation across web and mobile applications, begun in freelance QA work and carried into my role at SIA. The goal was simple: stop shipping regressions that a machine could have caught — and stop burning the team’s week on manual passes.',
        contributions: [
          'Automated 12+ business-logic tests with Selenium WebDriver (Java and Python) and wired them into the GitLab CI/CD pipelines.',
          'Tested REST APIs directly and validated that what the API returned matched what landed in the database.',
          'Documented defects with clear reproduction steps and retested fixes to confirm resolution.',
        ],
        outcomes: [
          'Saved the team an estimated 11+ hours of manual testing every week.',
          'Regressions caught in the pipeline rather than by users after release.',
          'A repeatable suite the team ran on every change instead of ad-hoc manual passes.',
        ],
        tech: ['Selenium WebDriver', 'Java', 'Python', 'JUnit', 'Postman', 'GitLab CI'],
        codeNote: 'Employer code (proprietary) — happy to walk through the design',
      },
      {
        title: 'Developer Portfolio Platform',
        subtitle: 'React 19 + TypeScript single-page application',
        tag: 'Front-end',
        description:
          'The site you are reading. Built from scratch — no template — as a working demonstration of front-end engineering: a scroll-choreographed intro, a cursor-reactive particle canvas, and a typed content model that drives every page.',
        contributions: [
          'Architected ~40 typed React components driven from a single content source file.',
          'Hand-rolled the motion layer with GSAP and Framer Motion: scroll-pinned sequences, reveal choreography, 3D tilt and a reactive particle canvas.',
          'Built a responsive dark/light design system that degrades properly on low-power devices, and honours reduced-motion for page transitions and scroll effects.',
        ],
        outcomes: [
          'Runs the full experience on desktop and adapts it for phones rather than dropping it.',
          'All page content changes from one typed file — the type system catches mistakes at build time.',
          'Ships green through TypeScript, ESLint, tests and a production build.',
        ],
        tech: ['React 19', 'TypeScript', 'GSAP', 'Framer Motion', 'Canvas', 'CSS'],
        repoUrl: 'https://github.com/Naseer7117/My-projects/tree/main/portfolio-app',
      },
    ],
    labs: [
      {
        title: 'Data Visualization & SQL',
        description:
          'Reporting queries and dashboards behind internal tooling at SIA, plus a TCS data-visualization internship — the work that pulled me toward data science.',
        linkLabel: 'Discuss this work',
        linkHref: '#contact',
      },
      {
        title: 'Cloud & Certifications',
        description:
          'Hands-on cloud training and labs — Microsoft Azure Administrator and AWS Cloud Foundations — plus Cisco cybersecurity, networking and JavaScript courses and Salesforce Trailhead.',
        linkLabel: 'See certifications',
        linkHref: '#skills',
      },
    ],
    process: [
      {
        title: 'Plan',
        description: 'Understand the problem, agree on scope, and sketch the data model and API before writing code.',
      },
      {
        title: 'Build',
        description: 'Work in small, reviewable commits — backend and tests together — validating each piece as it lands.',
      },
      {
        title: 'Ship',
        description: 'Deploy through CI/CD, verify it runs in the real environment, and document how to run and extend it.',
      },
    ],
  },
  contact: {
    email: EMAIL,
    location: 'Thornton Heath, London, United Kingdom · Open to relocate',
    availability:
      'Seeking a full-time placement year starting between 25 January and 26 February 2027, running to 24 September 2027 (minimum 30 working weeks) as the sandwich year of my MSc — full-time, subject to university approval. Open to software development, QA / testing, IT support and data roles, and to internships and entry-level positions. London-based, open to hybrid, remote or on-site, happy to relocate. I reply within a day.',
    documents: [
      {
        label: 'Download resume (PDF)',
        href: RESUME_URL,
        download: RESUME_FILE,
        note: 'One page · ATS-friendly · ready to forward or attach',
      },
      {
        label: 'View resume in the browser',
        href: RESUME_URL,
        note: 'Opens the PDF in a new tab',
      },
      {
        label: 'Cover letter (PDF)',
        href: '/docs/Naseeruddin-Shaik-Cover-Letter.pdf',
        note: 'Template version — I tailor it per role',
      },
    ],
    services: [
      {
        title: 'Backend & API development',
        description: 'Java 17 / Spring Boot REST APIs with a SQL data layer, built to be tested and maintained.',
      },
      {
        title: 'Mobile apps',
        description: 'React Native apps with native Android modules, taken from first commit to a live Google Play release.',
      },
      {
        title: 'Test automation',
        description: 'Selenium suites and CI/CD so changes ship with confidence across web and mobile.',
      },
      {
        title: 'Data & AI work',
        description: 'Python and SQL analysis, backtests on unseen data, and tools built on local LLMs — tested and explained.',
      },
    ],
    socials: [
      { label: 'GitHub', href: GITHUB_URL },
      { label: 'LinkedIn', href: LINKEDIN_URL },
      { label: 'Google Play', href: PLAY_DEVELOPER_URL },
      { label: 'Email', href: `mailto:${EMAIL}` },
      { label: 'Phone', href: `tel:${PHONE}` },
    ],
    schedule: [
      { label: 'Placement', slots: 'Full-time (35–40 hrs/week), 30+ weeks — part of my MSc, subject to university approval' },
      { label: 'Start date', slots: 'Placement year from 25 Jan – 26 Feb 2027, running to 24 Sep 2027' },
      { label: 'Intro call', slots: '30 minutes to talk through the role — or a technical walk-through of my code' },
    ],
  },

  // Footer social buttons. Paste your real profile URLs here. A value of '#'
  // shows the icon as a not-yet-linked placeholder (it activates once you add a
  // URL). Verify the Instagram/Facebook links below — replace if they're wrong.
  socialMedia: [
    { platform: 'github', href: GITHUB_URL },
    { platform: 'instagram', href: 'https://www.instagram.com/u.s.t.a.a.d___7117/' },
    { platform: 'facebook', href: 'https://m.facebook.com/naseeruddin.shaikh.127/' },
    // YouTube removed: an unlinked placeholder showed visitors "YouTube — add
    // your link". Add `{ platform: 'youtube', href: '<channel URL>' }` when real.
  ],
};
