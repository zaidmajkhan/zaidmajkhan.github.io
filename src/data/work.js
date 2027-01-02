/* Facts here come from the project repos and the resume. Keep them that way. */

export const WORK = [
  {
    id: "greenlit",
    title: "Greenlit",
    line: "A job search dashboard that reads Gmail, so nothing slips",
    kind: "Software",
    status: "Shipped",
    shot: "greenlit",
    alt: "Laptop showing Greenlit's Applications tab with sample data",
    story: [
      ["Problem", "Recruiting lives in an inbox. Who replied, who bounced, who is owed a follow-up, and which application moved all get buried."],
      ["What I did", "I built a dashboard that runs on my own computer. It sorts application emails by stage, lists new US internships, and drafts follow-ups. It is also an MCP server, so Claude can draft and send but never approve."],
      ["Result", "I run my own Summer 2027 search on it. 47 passing tests, and nothing sends without my approval."],
    ],
    tools: "Python, Gmail API, Google Sheets API, MCP, Claude API",
    page: "/work/greenlit/",
    repo: "https://github.com/zaidmajkhan/greenlit",
  },
  {
    id: "cvs",
    title: "CVS Health",
    line: "Patient waits cut by 47%",
    kind: "Operations",
    status: "Certified Pharmacy Technician",
    film: "gap",
    alt: "Marbles fall through a gap in a track until the missing piece is set in place",
    story: [
      ["Problem", "A high-volume pharmacy serving 200+ patients a day kept backing up at the same peak hours."],
      ["What I did", "I analyzed our RxConnect performance data to find the bottlenecks that kept coming back, then redesigned the order tasks were done in."],
      ["Result", "Patient wait times fell 47%, per my manager's tracking."],
    ],
    tools: "RxConnect data, bottleneck analysis, task sequencing",
  },
  {
    id: "pharmasense",
    title: "PharmaSense",
    line: "Medicine labels and sodium, made readable",
    kind: "Mobile app",
    status: "Complete, not yet in an app store",
    shot: "plate",
    alt: "",
    phones: true,
    story: [
      ["Problem", "Drug labels are dense, and a chatbot should never guess a dose. The app draws on my work as a pharmacy technician."],
      ["What I did", "I built an app that scans labels, searches 200 drugs from OpenFDA and RxNorm, tracks sodium, and flags medicines that may raise blood pressure. Ask AI answers only from that data and refuses dose questions."],
      ["Result", "A complete v1 with 58 passing tests, no accounts, and no tracking."],
    ],
    tools: "Expo, React Native, TypeScript, SQLite, Claude API",
    page: "/work/pharmasense/",
    repo: "https://github.com/zaidmajkhan/PharmaSense",
  },
  {
    /* Resume wording only */
    id: "hypercoach",
    title: "HyperCoach, ACE Lab",
    line: "Personalizing patient coaching with a predictive model",
    kind: "Research",
    status: "July 2026 to now",
    shot: "pulse",
    alt: "Steel marbles threaded on a brass rod in the shape of a heartbeat",
    story: [
      ["The study", "HyperCoach is a remote 90-day hypertension coaching study that uses a mobile app and a Bluetooth blood pressure cuff and scale."],
      ["What I do", "I analyze its data to build a predictive model that personalizes patient coaching."],
      ["Training", "Completed CITI and Huron IRB training."],
    ],
    site: "https://acelab.tamu.edu",
  },
  {
    id: "supply-chain",
    title: "Supply Chain Ops Copilot",
    line: "Supply chain questions, answered from 913,000 rows of sales",
    kind: "Software",
    status: "In progress",
    shot: "rack",
    alt: "Brass warehouse rack, partly filled with parcels",
    story: [
      ["Problem", "Supply chain questions are asked in plain English, but the answers sit in a database."],
      ["What I'm building", "A Python agent that answers them over 913,000 rows of retail sales using Claude tool use, with read-only SQL, demand forecasting, reorder optimization, and Excel export."],
      ["Where it stands", "The sales data and the synthetic inventory are loaded. Next come the forecast, tested on 13 held-out weeks, and the agent, tested on 36 questions."],
    ],
    tools: "Python, Claude API, SQLite, FastAPI, PuLP",
    page: "/work/supply-chain-copilot/",
    repo: "https://github.com/zaidmajkhan/supply-chain-copilot",
  },
];

export const CASES = {
  greenlit: {
    title: "Greenlit",
    summary: "A job search dashboard that runs on your own computer. It tracks outreach and applications from Gmail, finds new internships, and drafts follow-ups. Nothing sends until you approve it.",
    shot: "greenlit",
    alt: "Laptop showing Greenlit's Applications tab with sample data",
    repo: "https://github.com/zaidmajkhan/greenlit",
    facts: [
      ["Status", "Shipped, and in use for my own search"],
      ["Built with", "Python, Gmail API, Google Sheets API, MCP, Claude API"],
      ["Tested by", "47 unit tests, run on every push"],
      ["Runs on", "Your own computer"],
    ],
    problem: [
      "An internship search is many threads at once. Replies come days apart, addresses bounce, and it is easy to follow up twice or not at all.",
      "Greenlit puts all of it on one screen and answers one question first: what needs me?",
    ],
    screens: {
      note: "People, companies, and jobs in these screens are made up.",
      items: [
        ["greenlit-apps", "Applications", "Reads job emails and works out each stage. What needs me comes first, and anything that disagrees with my tracking sheet is flagged."],
        ["greenlit-thread", "Outreach", "People waiting on my answer are at the top. Each contact opens with the full Gmail thread beside it."],
        ["greenlit-jobs", "New jobs", "US internships posted in the last two weeks that are not in my sheet yet, with Dallas first. It only shows links and never applies."],
      ],
    },
    steps: {
      title: "How an email gets sent",
      items: [
        ["Refresh", "Reads Gmail and, if set up, a Google Sheet. The sheet is never changed."],
        ["Sort", "Plain rules sort the emails for free. Claude handles the leftovers only if I turn that on."],
        ["Draft", "A template, plus one line written from my notes about the person."],
        ["Approve", "I read the exact drafts and say yes. Nothing goes out without it."],
        ["Send", "One at a time, 20 seconds apart. Follow-ups stay in the original thread."],
      ],
    },
    decisions: [
      ["No approve tool, on purpose", "Claude can use Greenlit through eight MCP tools to draft, check, and send. None of them approves. An assistant should not be able to sign off on its own email."],
      ["Rules before AI", "Most job emails follow patterns, so rules handle them without cost or privacy questions. Sending the rest to Claude is a switch, off by default."],
      ["One address, one contact", "Nobody gets the same first email twice. A reply, a bounce, or an opt-out stops everything to that person."],
      ["Keep less data", "For applications it saves only the company, role, stage, subject, and dates. The page listens on this computer alone."],
    ],
    limits: "The approval step protects against an assistant using these tools. One that can also run commands on the same machine could run the approve command, so it should not be given that access.",
    next: ["pharmasense", "PharmaSense"],
  },
  pharmasense: {
    title: "PharmaSense",
    summary: "A phone app for people watching their blood pressure. Scan a medicine or nutrition label, keep a simple medication list, and see today's sodium at a glance.",
    shot: "plate",
    alt: "",
    phones: true,
    repo: "https://github.com/zaidmajkhan/PharmaSense",
    facts: [
      ["Status", "Complete v1, not yet in an app store"],
      ["Built with", "Expo, React Native, TypeScript, SQLite, Claude API"],
      ["Tested by", "58 unit tests, plus lint and type checks"],
      ["Data", "200 drugs from OpenFDA and RxNorm, stored on the phone"],
    ],
    problem: [
      "Drug labels are dense and full of terms most people never learn. The app draws on my work as a CVS pharmacy technician.",
      "An AI answer can help, but only if it cannot invent a dose. That rule shaped the whole app.",
    ],
    screens: {
      phones: true,
      note: "Medicines and amounts in these screens are sample data. A reference tool, not medical advice.",
      items: [
        ["ps-home", "Today", "Sodium against the 1,500 mg ideal and 2,300 mg limit, saved medicines, and a flag on any that may raise blood pressure."],
        ["ps-drug", "Drug pages", "Label facts in large, plain type."],
        ["ps-search", "Search", "By name, class, or brand."],
        ["ps-scan", "Scan", "Reads a photo in memory and never saves it."],
        ["ps-ask", "Ask", "Answers from the drug data only."],
        ["ps-study", "Study", "Flashcards for all 200 drugs."],
      ],
    },
    steps: {
      title: "How a question gets answered",
      items: [
        ["Check", "The server rejects anything malformed and caps message size and count."],
        ["Limit", "30 questions an hour per install and 60 per network."],
        ["Look up", "It pulls the matching drugs from its own copy of the data."],
        ["Strip", "Dosing is removed before anything reaches the model."],
        ["Answer", "Claude explains only what is there, and adds when to see a doctor."],
      ],
    },
    decisions: [
      ["No doses, ever", "The model never receives dosing text, and its instructions refuse dose questions. Severe symptoms are sent to real care."],
      ["Flags are written by hand", "Blood pressure warnings come from a short curated list. The AI never creates one."],
      ["Designed for tired eyes", "Type is Atkinson Hyperlegible, made by the Braille Institute for low vision, with large text and targets throughout."],
      ["Nothing to leak", "No accounts, no cloud sync, no analytics. The API key stays on the server."],
    ],
    limits: "The rate limit works within one server instance, so it is a first layer and not a guarantee. A licensed pharmacist would need to review the blood pressure flags before any real use.",
    next: ["supply-chain-copilot", "Supply Chain Ops Copilot"],
  },
  "supply-chain-copilot": {
    title: "Supply Chain Ops Copilot",
    summary: "A Python agent that answers plain-English supply chain questions over 913,000 rows of retail sales. In progress: the data layer is done, and the agent comes next.",
    shot: "rack",
    alt: "Brass warehouse rack, partly filled with parcels",
    repo: "https://github.com/zaidmajkhan/supply-chain-copilot",
    facts: [
      ["Status", "In progress"],
      ["Built with", "Python, SQLite, pandas"],
      ["Data", "913,000 rows of daily retail sales from Kaggle"],
      ["Coming", "Claude API, PuLP, FastAPI, Docker"],
    ],
    problem: [
      "\"Which items run out first if this supplier slips a week?\" is a simple question with a slow answer. Someone has to write the query, build the forecast, and run the numbers.",
      "The goal is to ask that question in plain English and get an answer you can check.",
    ],
    build: {
      done: ["Loader that reads the sales history into SQLite in chunks and reports row counts", "Synthetic suppliers, unit costs, lead times, and stock on hand for every store and item", "A fixed seed, so the same data comes out every time"],
      next: [
        "Seasonal demand forecast, tested on a 13-week holdout against a lag-7 baseline",
        "Reorder optimizer in PuLP that maximizes units ordered within a budget",
        "Claude tool-use agent, limited to read-only SELECT queries",
        "36-question evaluation set for the agent",
        "FastAPI service and Excel export",
        "Unit tests, Docker packaging, and GitHub Actions CI",
      ],
      table: [
        ["Suppliers", "8, across four US regions"],
        ["Unit cost", "$2 to $40"],
        ["Lead time", "3, 5, 7, 10, or 14 days"],
        ["Stock on hand", "3 to 21 days of average sales"],
      ],
    },
    decisions: [
      ["Made-up data is labeled", "The public Kaggle data has sales only. Suppliers and inventory are generated, and the docs and schema say so."],
      ["Read-only by design", "The agent will only be able to run SELECT queries, so a bad question cannot change the data."],
    ],
    next: ["greenlit", "Greenlit"],
  },
};

export const EXPERIENCE = [
  {
    date: "Jul 2026 to Now",
    title: "ACE Lab, Texas A&M",
    role: "Undergraduate Researcher",
    points: [
      "Analyze data from HyperCoach, a remote 90-day hypertension coaching study, to build a predictive model that personalizes patient coaching.",
      "Interview parents and caregivers for a usability study of a parenting coaching app, and run the lab website.",
    ],
    link: ["https://acelab.tamu.edu", "Lab site"],
  },
  {
    date: "Jul 2026 to Dec 2026",
    title: "Human Factors & Cognitive Systems Lab",
    role: "Research Volunteer, Texas A&M",
    points: ["Collected and analyzed data on remote medical exams, where a physician guides a caregiver wearing touch-sensitive gloves."],
  },
  {
    date: "Mar 2025 to Now",
    title: "CVS Health",
    role: "Certified Pharmacy Technician",
    points: [
      "Cut patient waits 47% by finding peak-hour bottlenecks and resequencing the work, per my manager's tracking.",
      "Run daily prescriptions and insurance claims for 200+ patients a day.",
    ],
  },
  {
    date: "Jun 2026 to Present",
    title: "Handshake AI",
    role: "LLM Evaluation Specialist",
    points: [
      "Write scoring rubrics and grade three frontier models on each task for accuracy and reasoning.",
      "Check AI images and video against their prompts, and write visual question-and-answer pairs used in training.",
    ],
  },
  {
    date: "2025 to Dec 2028",
    title: "Texas A&M University",
    role: "B.S. Industrial & Systems Engineering",
    points: ["Craig and Galen Brown Engineering Honors Program. 3.8 GPA."],
  },
  {
    date: "2021 to 2026",
    title: "IACC Sunday School",
    role: "Operations Team Leader and Teacher",
    points: [
      "Cut classroom setup time 73%, measured with surveys and timing. The new process was adopted program-wide.",
      "Led weekly operations for 600+ students.",
    ],
  },
];
