/**
 * Every fact on the site lives here.
 * Source: Sohail_Mulla_Cv_EN.pdf — nothing on this page is invented.
 */

export const profile = {
  name: "Sohail Siraj Mulla",
  first: "Sohail",
  last: "Mulla",
  role: "Software engineer",
  location: "Mumbra, Thane, Maharashtra, India",
  shortLocation: "Mumbra, Thane · India",
  status: "Open to software developer roles",
  email: "sohailmulla901@gmail.com",
  phone: "+91 90292 50589",
  phoneHref: "+919029250589",
  github: "https://github.com/SohailMulla",
  githubLabel: "github.com/SohailMulla",
  linkedin: "https://www.linkedin.com/in/sohail-mulla-013733239",
  linkedinLabel: "linkedin.com/in/sohail-mulla",
  lede: "Computer Science & Engineering student (B.E., IoT, Cybersecurity & Blockchain, expected 2027). I build full-stack web apps, IoT systems and the occasional browser game.",
  cv: "/sohail-mulla-cv.pdf",
  repo: "https://github.com/SohailMulla/portfolio",
};

export const ticker = [
  "React.js",
  "Next.js",
  "MongoDB",
  "Supabase",
  "Firebase",
  "Python",
  "ESP32",
  "Docker",
  "Flutter",
  "JavaScript",
  "Java",
  "Git",
];

export type Link = { label: string; href?: string; muted?: boolean };

export type Project = {
  num: string;
  kind: string;
  title: string;
  sub: string;
  points: string[];
  tags: string[];
  links: Link[];
  art: "qr" | "repair" | "bubble" | "card" | "bars";
};

export const projects: Project[] = [
  {
    num: "01",
    kind: "Live product",
    title: "QRGrow",
    sub: "AI review platform for local businesses",
    points: [
      "Customers scan a QR code and get automatically generated, multi-language Google review suggestions.",
      "Owners add multiple social links to boost visibility, recommendations and presence on Google Search and Maps.",
    ],
    tags: ["React.js", "Next.js", "MongoDB", "Supabase"],
    links: [{ label: "qrgrow.in ↗", href: "https://qrgrow.in" }],
    art: "qr",
  },
  {
    num: "02",
    kind: "ERP",
    title: "FoneZone",
    sub: "ERP & repair tracking system",
    points: [
      "Mobile-repair tracking web app serving three roles: customers see live repair status, admins manage repairs, technicians push job updates.",
      "Role-based dashboards so each user sees only the workflows relevant to them.",
    ],
    tags: ["React.js", "Next.js", "MongoDB", "Supabase"],
    links: [
      { label: "Live site ↗", href: "https://fonezone-liard.vercel.app" },
      { label: "Code ↗", href: "https://github.com/SohailMulla/major_project" },
    ],
    art: "repair",
  },
  {
    num: "03",
    kind: "Campus",
    title: "Raise Your Issue",
    sub: "Campus issue reporting app",
    points: [
      "Social-style web app where students report campus issues by uploading a photo and tagging the responsible faculty or staff for resolution.",
      "Improves transparency and speeds up resolution between students and college administration.",
    ],
    tags: ["React.js", "Next.js", "MongoDB", "Supabase"],
    links: [{ label: "Code ↗", href: "https://github.com/SohailMulla/Raise-your-issue" }],
    art: "bubble",
  },
  {
    num: "04",
    kind: "Hardware",
    title: "RFID Attendance",
    sub: "IoT attendance management system",
    points: [
      "Campus attendance system on ESP32: students tap an RFID card and attendance is recorded automatically.",
    ],
    tags: ["ESP32", "RFID", "SPI / UART"],
    links: [{ label: "Hardware build — no public repo", muted: true }],
    art: "card",
  },
  {
    num: "05",
    kind: "Mobile",
    title: "Expense Tracker",
    sub: "Flutter & Firebase mobile app",
    points: ["Record and review daily expenses to keep a clear view of personal spending."],
    tags: ["Flutter", "Firebase", "Dart"],
    links: [{ label: "Personal build — no public repo", muted: true }],
    art: "bars",
  },
];

export type Game = {
  kind: string;
  title: string;
  desc: string;
  tags: string[];
  repo: string;
  play?: string;
};

export const games: Game[] = [
  {
    kind: "3D FPS",
    title: "Gully Strike",
    desc: "Browser 3D first-person shooter: five weapons, two maps, bots. Built for touch, plays on a phone held sideways.",
    tags: ["JavaScript", "3D", "Mobile"],
    repo: "https://github.com/SohailMulla/gully-strike",
    play: "https://sohailmulla.github.io/gully-strike/",
  },
  {
    kind: "Racing",
    title: "Apex Racer",
    desc: "Apex GP, a top-down arcade racer for the browser. Tight corners, arcade handling, built with Next.js and React.",
    tags: ["Next.js", "React", "TypeScript"],
    repo: "https://github.com/SohailMulla/apex-racer",
    play: "https://sohailmulla.github.io/apex-racer/",
  },
  {
    kind: "Sim",
    title: "SS Mobile",
    desc: "A one-day phone shop sim set in Ulhasnagar. Read the customer, not the profit counter.",
    tags: ["JavaScript", "Game", "Sim"],
    repo: "https://github.com/SohailMulla/ss-mobile",
  },
];

export const facts = [
  { value: "2027", label: "B.E. expected" },
  { value: "5", label: "Web & IoT builds" },
  { value: "3", label: "Browser games" },
  { value: "5", label: "Languages spoken" },
];

export const skills = [
  { title: "Languages", items: ["Python", "JavaScript", "C", "Java", "HTML5", "CSS3"] },
  {
    title: "Web & databases",
    items: ["React.js", "Next.js", "MongoDB", "Supabase", "Firebase", "Responsive design"],
  },
  {
    title: "DevOps & tools",
    items: ["Git", "GitHub", "Docker", "DevOps fundamentals", "VS Code", "Android Studio"],
  },
  {
    title: "IoT & embedded",
    items: ["ESP32", "RFID", "SPI / UART", "PCB design (KiCad)", "Power management"],
  },
  {
    title: "AI / ML, cloud & mobile",
    items: ["NumPy", "Pandas", "Scikit-learn", "AWS & Google Cloud (fundamentals)", "Flutter", "Android (Kotlin basics)"],
  },
  { title: "Security", items: ["Network security fundamentals", "Blockchain technology"] },
];

export const experience = [
  {
    when: "Sep 2026 — Dec 2026",
    role: "Mobile Loan Sales Officer (FOS)",
    org: "IDFC FIRST Bank",
    points: [
      "Promoted and sold mobile loan products; explained loan terms and documents, and guided customers through the application.",
      "Kept accurate sales records, coordinated with internal bank teams, and built trust through clear, transparent communication.",
    ],
  },
  {
    when: "Jun 2023 — Jul 2023",
    role: "Web Development Intern",
    org: "Ihaan Technologies",
    points: [
      "Developed and maintained web pages with HTML, CSS and JavaScript, implementing responsive UI with the team.",
      "Worked inside a real development workflow with version control.",
    ],
  },
];

export const education = [
  {
    when: "2024 — 2027 (expected)",
    role: "B.E. Computer Science & Engineering",
    org: "Lokmanya Tilak College of Engineering — University of Mumbai",
    note: "Specialisation: IoT, Cybersecurity & Blockchain.",
  },
  {
    when: "2021 — 2023",
    role: "Diploma in Computer Engineering",
    org: "A.R. Kalsekar Polytechnic (Anjuman-I-Islam), Panvel — MSBTE",
  },
];

export const languages = [
  { name: "English", level: "professional" },
  { name: "Hindi", level: "native" },
  { name: "Urdu", level: "native" },
  { name: "Marathi", level: "conversational" },
  { name: "Japanese", level: "basic, learning" },
];
