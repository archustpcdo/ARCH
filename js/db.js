/* shared academic constants, formatting helpers, and safe dom utilities */

window.ARCH_DATA = (() => {
  const COURSES_AND_STRANDS = [
    "College of Engineering and Architecture (CEA)",
    "College of Information Technology and Computing (CITC)",
    "College of Science and Mathematics (CSM)",
    "College of Science and Technology Education (CSTE)",
    "College of Technology (COT)",
    "College of Nursing",
    "College of Medicine",
    "Institute of Governance, Innovations and Sustainability",
    "Senior High School"
  ];

  const RESEARCH_TYPES = [
    "Thesis",
    "Capstone Project",
    "Research Paper",
    "Case Study",
    "Feasibility Study",
    "Action Research",
    "Dissertation"
  ];

  const DEFAULT_CATEGORIES = [
    {
      name: "Mathematics",
      description: "Pure and applied mathematical modeling, statistics, and quantitative analysis.",
      icon_key: "math",
      subcategories: ["Algebra", "Statistics", "Geometry", "Applied Mathematics", "Mathematical Modeling"]
    },
    {
      name: "Engineering",
      description: "Design, infrastructure, power systems, hardware, and applied engineering solutions.",
      icon_key: "engineering",
      subcategories: ["Civil Engineering", "Electrical Engineering", "Mechanical Engineering", "Computer Engineering", "Electronics Engineering"]
    },
    {
      name: "Information Technology",
      description: "Software systems, artificial intelligence, security, and computing applications.",
      icon_key: "it",
      subcategories: ["Artificial Intelligence", "Software Development", "Programming", "Cybersecurity", "Information Systems", "Computer Applications"]
    },
    {
      name: "Science",
      description: "Natural and physical sciences exploring biological, chemical, and environmental phenomena.",
      icon_key: "science",
      subcategories: ["Biology", "Chemistry", "Physics", "Environmental Science", "General Science"]
    },
    {
      name: "Business and Entrepreneurship",
      description: "Market research, financial management, enterprise growth, and economic studies.",
      icon_key: "business",
      subcategories: ["Marketing", "Finance", "Business Management", "Entrepreneurship", "Economics"]
    },
    {
      name: "Social Sciences",
      description: "Human behavior, communication, culture, society, and psychological studies.",
      icon_key: "social",
      subcategories: ["Psychology", "Sociology", "Communication", "Culture and Society", "Human Behavior"]
    },
    {
      name: "Education",
      description: "Pedagogy, curriculum effectiveness, educational technology, and student development.",
      icon_key: "education",
      subcategories: ["Teaching Strategies", "Learning Methods", "Academic Performance", "Educational Technology", "Student Development"]
    },
    {
      name: "Health and Wellness",
      description: "Public health, clinical nutrition, mental wellness, and preventive health education.",
      icon_key: "health",
      subcategories: ["Nutrition", "Public Health", "Mental Wellness", "Health Education", "Lifestyle and Wellness"]
    },
    {
      name: "Environment and Sustainability",
      description: "Climate resilience, renewable energy, conservation, and sustainable resource systems.",
      icon_key: "environment",
      subcategories: ["Climate Change", "Waste Management", "Renewable Energy", "Environmental Conservation", "Sustainable Development"]
    }
  ];

  const CATEGORY_ICONS = {
    math: '<svg viewBox="0 0 24 24"><path d="M4 7h6M7 4v6M14 7h6M4 17l6-6M4 11l6 6M14 15h6M14 19h6"/></svg>',
    engineering: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12"/></svg>',
    it: '<svg viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
    science: '<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/></svg>',
    business: '<svg viewBox="0 0 24 24"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>',
    social: '<svg viewBox="0 0 24 24"><circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/><circle cx="17" cy="11" r="3"/><path d="M21 21v-1.5a3 3 0 0 0-2-2.8"/></svg>',
    education: '<svg viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    health: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-4.35-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.65-9.5 9-9.5 9z"/></svg>',
    environment: '<svg viewBox="0 0 24 24"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>'
  };

  const FAQ_ITEMS = [
    {
      q: "What is ARCH?",
      a: "ARCH (Academic Repository & Collaboration Hub) is a centralized digital archive and peer discussion platform for USTP researchers, students, and faculty to discover, cite, and collaborate on approved academic studies."
    },
    {
      q: "How do I search for research?",
      a: "Use the search bar on the Home page or inside the Research Repository to search by title, abstract, keywords, or text inside indexed PDFs. You can refine results by Category, Course/Strand, Year Published, and Research Type."
    },
    {
      q: "How do I access research documents?",
      a: "Open any approved study in the Research Repository and select View Details or Open Document. Authorized users can preview the PDF directly on the details page or open a time-limited secure link."
    },
    {
      q: "How do I submit research?",
      a: "Go to Your Research in the left sidebar and click Submit Research Paper. Fill out the study metadata, upload your PDF, confirm author publication authorization, and submit it for administrator review."
    },
    {
      q: "How do I find related studies?",
      a: "When you open a study's details page, ARCH automatically lists Related Research Studies at the bottom based on matching categories, keywords, and courses."
    },
    {
      q: "How do I create an account?",
      a: "On the sign-in screen, click Create an account to register with your email and password, or sign in with Google and complete your profile details."
    },
    {
      q: "How do I reset my password?",
      a: "On the sign-in screen, enter your email address and click Forgot Password? to receive a password reset link. If you are already signed in, you can also update your password under Settings."
    }
  ];

  const LEGAL_DOCS = {
    about: {
      title: "About ARCH",
      paragraphs: [
        "ARCH (Academic Repository & Collaboration Hub) preserves and organizes student and faculty research across the University of Science and Technology of Southern Philippines (USTP).",
        "By separating subject categories from academic colleges and Senior High School strands, ARCH helps researchers spot knowledge gaps, cite local studies accurately, and connect across disciplines."
      ]
    },
    help: {
      title: "Help and Support",
      paragraphs: [
        "Need help submitting a thesis or verifying your account? Check the FAQ section in the sidebar for step-by-step guides on searching, citing, and uploading papers.",
        "For repository corrections, document access permissions, or faculty account verification, contact your college research coordinator or the ARCH administration team."
      ]
    },
    contact: {
      title: "Contact Information",
      paragraphs: [
        "Academic Repository & Collaboration Hub (ARCH)",
        "University of Science and Technology of Southern Philippines (USTP), Claro M. Recto Avenue, Lapasan, Cagayan de Oro City",
        "Repository Inquiries: archustpcdo@gmail.com"
      ]
    },
    privacy: {
      title: "Privacy Policy",
      paragraphs: [
        "ARCH collects only the profile information needed to verify your academic account, attribute approved research, and support collaboration features.",
        "You control whether your researcher profile appears in the public Researchers directory via Settings. Private research files remain protected by Row Level Security and signed access URLs."
      ]
    },
    terms: {
      title: "Terms of Use",
      paragraphs: [
        "All research papers uploaded to ARCH remain the intellectual property of their respective authors and advisers.",
        "Users must cite sources properly and refrain from unauthorized redistribution of private repository files or abusive behavior in the Collaboration Hub."
      ]
    }
  };

  /* computes rank level starting at 0 (every 5 helpful replies = +1 level) */
  function computeRank(points) {
    const safePts = Math.max(0, Number(points) || 0);
    const level = Math.floor(safePts / 5);
    const titles = ["Newcomer", "Contributor", "Peer Helper", "Research Mentor", "Senior Scholar", "Distinguished Fellow"];
    const label = titles[Math.min(level, titles.length - 1)];
    return { points: safePts, level, label };
  }

  /* formats apa, mla, and chicago citations from paper metadata */
  function buildCitations(paper) {
    const authors = (paper.authors || "Unknown Author").trim();
    const year = (paper.academic_year || "n.d.").toString().trim();
    const title = (paper.title || "Untitled study").trim();
    const type = paper.research_type || "Unpublished manuscript";
    const institution = "University of Science and Technology of Southern Philippines";

    return {
      apa: `${authors} (${year}). ${title} [${type}, ${institution}]. ARCH Academic Repository.`,
      mla: `${authors}. "${title}." ${type}, ${institution}, ${year}. ARCH Academic Repository.`,
      chicago: `${authors}. ${year}. "${title}." ${type}, ${institution}. ARCH Academic Repository.`
    };
  }

  /* appends text to an element while safely highlighting matching search terms */
  function appendHighlightedText(container, text, query) {
    const raw = String(text || "");
    const cleanQuery = String(query || "").trim();
    if (!cleanQuery) {
      container.textContent = raw;
      return;
    }
    const tokens = cleanQuery
      .split(/\s+/)
      .filter((t) => t.length >= 2)
      .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

    if (!tokens.length) {
      container.textContent = raw;
      return;
    }

    const regex = new RegExp(`(${tokens.join("|")})`, "gi");
    const parts = raw.split(regex);
    parts.forEach((part) => {
      if (part && tokens.some((tok) => new RegExp(`^${tok}$`, "i").test(part))) {
        const mark = document.createElement("mark");
        mark.textContent = part;
        container.appendChild(mark);
      } else {
        container.appendChild(document.createTextNode(part));
      }
    });
  }

  function formatDate(isoString) {
    if (!isoString) return "";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return String(isoString);
    return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  }

  return {
    COURSES_AND_STRANDS,
    RESEARCH_TYPES,
    DEFAULT_CATEGORIES,
    CATEGORY_ICONS,
    FAQ_ITEMS,
    LEGAL_DOCS,
    computeRank,
    buildCitations,
    appendHighlightedText,
    formatDate
  };
})();