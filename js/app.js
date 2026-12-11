(function () {
  const db = window.archDb;

  const COURSES_AND_STRANDS = [
    "College of Engineering and Architecture (CEA)",
    "College of Information Technology and Computing (CITC)",
    "College of Science and Mathematics (CSM)",
    "College of Science and Technology Education (CSTE)",
    "College of Technology (COT)",
    "College of Nursing",
    "College of Medicine",
    "Institute of Governance, Innovations and Sustainability (IGIS)",
    "Senior High School (SHS)"
  ];

  const LEGACY_STRAND_MAP = {
    "College of Engineering and Architecture (CEA)": [
      "bs civil engineering",
      "bs electronics engineering",
      "bs electrical engineering",
      "bs mechanical engineering",
      "bs computer engineering",
      "bs architecture",
      "cea"
    ],
    "College of Information Technology and Computing (CITC)": [
      "bs information technology",
      "bs computer science",
      "bs data science",
      "bs technology communication management",
      "citc"
    ],
    "College of Science and Mathematics (CSM)": [
      "bs applied mathematics",
      "bs chemistry",
      "bs environmental science",
      "bs food science and technology",
      "csm"
    ],
    "College of Science and Technology Education (CSTE)": [
      "bachelor of secondary education",
      "bachelor of technical-vocational teacher education",
      "cste"
    ],
    "College of Technology (COT)": [
      "cot"
    ],
    "College of Nursing": [
      "nursing",
      "bs nursing"
    ],
    "College of Medicine": [
      "medicine",
      "doctor of medicine"
    ],
    "Institute of Governance, Innovations and Sustainability (IGIS)": [
      "igis"
    ],
    "Senior High School (SHS)": [
      "shs - stem (science, technology, engineering, and mathematics)",
      "shs - abm (accountancy, business, and management)",
      "shs - humss (humanities and social sciences)",
      "shs - tvl (technical-vocational-livelihood)",
      "shs"
    ]
  };

  const DEFAULT_FACULTY = [
    {
      full_name: "Dr. Maria Angeles Dano-Hinosolango",
      avatar_url: "assets/dano-hinosolango.jpg",
      department: "",
      academic_specialization: "",
      areas_of_expertise: [],
      guidance_info: "",
      consultation_info: "",
      is_approved: true
    },
    {
      full_name: "Ms. Jessa Mae N. Sardan",
      avatar_url: "assets/sardan.jpg",
      department: "",
      academic_specialization: "",
      areas_of_expertise: [],
      guidance_info: "",
      consultation_info: "",
      is_approved: true
    }
  ];

  const RESEARCH_TYPES = [
    "Research Paper",
    "Capstone Project",
    "Undergraduate Thesis",
    "Master's Thesis",
    "Dissertation",
    "Feasibility Study",
    "Case Study",
    "Experimental Study"
  ];

  const RECENT_YEARS = Array.from({ length: 12 }, (_, idx) => String(2026 - idx));

  const MANUSCRIPT_TEMPLATES = [
    {
      id: "imrad-paper",
      badge: "Journal & Conference Format",
      audience: "All Colleges & SHS",
      title: "IMRaD Research Paper Template",
      filename: "ARCH_IMRaD_Research_Template.doc",
      summary: "Standard Introduction, Methods, Results, and Discussion manuscript layout with abstract and keyword structure.",
      specs: "Times New Roman 12pt · 1.5 Line Spacing · 1-inch Margins · APA 7th Ed.",
      content: [
        "TITLE OF THE RESEARCH STUDY (CENTERED, BOLD, UPPERCASE)",
        "",
        "Author One, Author Two, and Author Three",
        "Department / College, University of Science and Technology of Southern Philippines",
        "Cagayan de Oro City, Philippines",
        "",
        "ABSTRACT",
        "Write a concise 150 to 250-word single-paragraph summary stating the background, objective, methodology, key quantitative or qualitative findings, and main conclusion.",
        "Keywords: keyword 1, keyword 2, keyword 3, keyword 4, keyword 5",
        "",
        "1. INTRODUCTION",
        "- Background and context of the problem",
        "- Review of key related literature and identified research gap",
        "- Specific research objectives or hypotheses",
        "",
        "2. METHODOLOGY",
        "- Research design and study locale",
        "- Participants, sampling technique, or materials used",
        "- Data gathering procedure and instrumentation",
        "- Statistical treatment or qualitative analysis framework",
        "- Ethical considerations",
        "",
        "3. RESULTS AND DISCUSSION",
        "- Presentation of findings aligned with each research objective",
        "- Tables and figures numbered sequentially with descriptive captions",
        "- Interpretation and comparison with existing studies",
        "",
        "4. CONCLUSION AND RECOMMENDATIONS",
        "- Direct answers to the research objectives",
        "- Practical applications and recommendations for future work",
        "",
        "REFERENCES (APA 7th Edition)"
      ].join("\n")
    },
    {
      id: "capstone-format",
      badge: "Computing & Engineering",
      audience: "CITC · CEA · COT",
      title: "Capstone Project Manuscript Format",
      filename: "ARCH_Capstone_Project_Format.doc",
      summary: "Five-chapter institutional capstone format covering system architecture, prototyping, testing, and evaluation.",
      specs: "Times New Roman 12pt · Double-Spaced · Left Margin 1.5 in, Top/Right/Bottom 1.0 in",
      content: [
        "CAPSTONE PROJECT TITLE",
        "A Capstone Project Presented to the Faculty of [College Name]",
        "University of Science and Technology of Southern Philippines",
        "",
        "PRELIMINARY PAGES",
        "- Title Page",
        "- Approval Sheet",
        "- Dedication and Acknowledgment",
        "- Abstract (200 to 300 words)",
        "- Table of Contents, List of Figures, and List of Tables",
        "",
        "CHAPTER 1: INTRODUCTION",
        "1.1 Project Context",
        "1.2 Purpose and Description",
        "1.3 Objectives of the Study (General and Specific)",
        "1.4 Scope and Limitations",
        "1.5 Significance of the Study",
        "",
        "CHAPTER 2: REVIEW OF RELATED LITERATURE AND SYSTEMS",
        "2.1 Related Concepts and Technical Studies",
        "2.2 Review of Existing Systems / Comparison Matrix",
        "2.3 Synthesis and Conceptual Framework",
        "",
        "CHAPTER 3: METHODOLOGY",
        "3.1 Software / Hardware Development Methodology",
        "3.2 System Architecture and Block Diagrams",
        "3.3 Requirements Specification and Design",
        "3.4 Testing and Evaluation Plan (e.g., ISO/IEC 25010, Accuracy Metrics)",
        "",
        "CHAPTER 4: RESULTS AND DISCUSSION",
        "4.1 System Implementation and Screenshots / Prototypes",
        "4.2 Functional and Performance Test Results",
        "4.3 User Acceptance and Evaluation Findings",
        "",
        "CHAPTER 5: SUMMARY, CONCLUSION, AND RECOMMENDATIONS",
        "5.1 Summary of Findings",
        "5.2 Conclusion",
        "5.3 Recommendations",
        "",
        "REFERENCES & APPENDICES"
      ].join("\n")
    },
    {
      id: "thesis-dissertation",
      badge: "Undergraduate & Graduate",
      audience: "CSM · CSTE · Nursing · Medicine · IGIS · SHS",
      title: "Standard Thesis & Dissertation Format",
      filename: "ARCH_Thesis_Dissertation_Format.doc",
      summary: "Complete academic thesis structure for experimental, descriptive, clinical, policy, and educational research.",
      specs: "Times New Roman 12pt · Double-Spaced · APA 7th Ed. Citations",
      content: [
        "FULL THESIS TITLE",
        "An Undergraduate / Master's Thesis Presented to the Faculty of [College / Institute]",
        "University of Science and Technology of Southern Philippines",
        "",
        "CHAPTER 1: THE PROBLEM AND ITS SCOPE",
        "1.1 Introduction",
        "1.2 Theoretical and Conceptual Framework",
        "1.3 Statement of the Problem",
        "1.4 Hypotheses (if applicable)",
        "1.5 Scope and Delimitation of the Study",
        "1.6 Significance of the Study",
        "1.7 Definition of Terms",
        "",
        "CHAPTER 2: REVIEW OF RELATED LITERATURE AND STUDIES",
        "2.1 Thematic Literature Review",
        "2.2 Related Local and Foreign Studies",
        "2.3 Synthesis",
        "",
        "CHAPTER 3: RESEARCH METHODOLOGY",
        "3.1 Research Design",
        "3.2 Research Setting",
        "3.3 Respondents / Subjects and Sampling Procedure",
        "3.4 Research Instruments and Validity / Reliability",
        "3.5 Data Gathering Procedure and Ethics Clearance",
        "3.6 Statistical Treatment of Data",
        "",
        "CHAPTER 4: PRESENTATION, ANALYSIS, AND INTERPRETATION OF DATA",
        "",
        "CHAPTER 5: SUMMARY, CONCLUSIONS, AND RECOMMENDATIONS",
        "",
        "REFERENCES",
        "APPENDICES (Instruments, Ethics Approval, Raw Computations, Curriculum Vitae)"
      ].join("\n")
    },
    {
      id: "title-abstract-sheet",
      badge: "Front Matter & Repository Metadata",
      audience: "All ARCH Submissions",
      title: "Title Page, Abstract & Authorization Sheet",
      filename: "ARCH_Title_Abstract_Authorization_Template.doc",
      summary: "Ready-to-fill cover page, structured abstract template, and author repository publication consent form.",
      specs: "Required front matter for PDF uploads to ARCH",
      content: [
        "UNIVERSITY OF SCIENCE AND TECHNOLOGY OF SOUTHERN PHILIPPINES",
        "Claro M. Recto Avenue, Lapasan, Cagayan de Oro City",
        "[COLLEGE / DEPARTMENT / SENIOR HIGH SCHOOL]",
        "",
        "[FULL TITLE OF RESEARCH PAPER]",
        "",
        "Submitted by:",
        "[Last Name, First Name M.I.]",
        "[Last Name, First Name M.I.]",
        "",
        "Research Adviser:",
        "[Title and Full Name of Adviser]",
        "",
        "[Month, Year]",
        "",
        "------------------------------------------------------------",
        "ABSTRACT",
        "[Paste 150 to 250-word abstract here.]",
        "Keywords: [5 comma-separated keywords]",
        "",
        "------------------------------------------------------------",
        "ARCH REPOSITORY PUBLICATION AUTHORIZATION",
        "We, the undersigned authors, certify that this manuscript is our original academic work and authorize the USTP Academic Repository & Collaboration Hub (ARCH) to index and archive this PDF for scholarly reference."
      ].join("\n")
    },
    {
      id: "submission-checklist",
      badge: "Quality & Formatting Guide",
      audience: "Before Submitting a PDF",
      title: "ARCH PDF Submission & Formatting Checklist",
      filename: "ARCH_PDF_Submission_Checklist.doc",
      summary: "Pre-submission verification checklist covering PDF readability, file size limits, metadata, and citation accuracy.",
      specs: "Max File Size: 20 MB · Searchable PDF Format",
      content: [
        "ARCH REPOSITORY PRE-SUBMISSION CHECKLIST",
        "",
        "[ ] 1. File Format: Saved as a single searchable PDF (.pdf), not a scanned image-only file.",
        "[ ] 2. File Size: Compressed cleanly under 20 MB without blurry figures or tables.",
        "[ ] 3. Title & Authors: Title matches the approved defense manuscript; all authors are listed in proper order.",
        "[ ] 4. Abstract & Objectives: Complete abstract and clear research objectives are pasted into the submission form.",
        "[ ] 5. Keywords: At least 4 to 6 accurate search keywords included.",
        "[ ] 6. Citations & References: All in-text citations match the reference list (APA 7th ed. or discipline standard).",
        "[ ] 7. Privacy & Ethics: No confidential participant names, raw personal IDs, or private phone numbers inside appendices.",
        "[ ] 8. Co-Author Consent: All co-authors and your research adviser have approved archiving."
      ].join("\n")
    },
    {
      id: "off-campus-waiver",
      badge: "Ethics & Fieldwork Form",
      audience: "All Colleges & SHS",
      title: "Waiver Form for Off-Campus Activity",
      filename: "ARCH_Off_Campus_Waiver_Form.docx",
      fileUrl: "assets/templates/Off_Campus_Waiver_Form.docx",
      fileTypeLabel: "Official Form (.docx)",
      summary: "Student and parent/guardian waiver and liability release form required prior to off-campus data gathering.",
      specs: "Official Form · Print, Sign, and Submit to Adviser"
    },
    {
      id: "interview-consent",
      badge: "Research Ethics Form",
      audience: "Qualitative & Mixed-Methods",
      title: "Informed Interview Consent Form",
      filename: "ARCH_Interview_Consent_Form.docx",
      fileUrl: "assets/templates/Interview_Consent_Form.docx",
      fileTypeLabel: "Official Form (.docx)",
      summary: "Participant informed consent agreement covering study purpose, voluntary participation, confidentiality, and recording permission.",
      specs: "Ethics Clearance Requirement · Participant Copy & Researcher Copy"
    },
    {
      id: "request-letter-school",
      badge: "Institutional Permission",
      audience: "On-Campus Studies",
      title: "Request Letter to Conduct Study Inside the School",
      filename: "ARCH_Request_Letter_In_School.docx",
      fileUrl: "assets/templates/Request_Letter_In_School.docx",
      fileTypeLabel: "Letter Template (.docx)",
      summary: "Formal endorsement letter addressed to deans, department chairs, or campus offices requesting permission to gather data on campus.",
      specs: "Formal Letter Format · Requires Adviser Endorsement"
    },
    {
      id: "request-letter-community",
      badge: "External Coordination",
      audience: "Community & LGU Studies",
      title: "Request Letter to Conduct Study in a Community",
      filename: "ARCH_Request_Letter_Community.docx",
      fileUrl: "assets/templates/Request_Letter_Community.docx",
      fileTypeLabel: "Letter Template (.docx)",
      summary: "Formal transmittal letter addressed to barangay officials, LGUs, or partner organizations for community-based fieldwork.",
      specs: "Formal Letter Format · Requires Adviser & College Endorsement"
    }
  ];

  const FAQ_ITEMS = [
    {
      q: "Who can access and submit research to ARCH?",
      a: "Students, faculty members, and alumni of USTP with a registered ARCH account can browse approved papers, participate in the Collaboration Hub once their profile and mobile number are verified, and submit research manuscripts for administrator approval."
    },
    {
      q: "Why do I need to verify my mobile number before using the Collaboration Hub?",
      a: "Verifying a valid mobile number prevents spam accounts and ensures academic accountability when asking questions, sharing datasets, or replying to fellow researchers."
    },
    {
      q: "How long does research approval take?",
      a: "Submitted manuscripts are reviewed by faculty moderators or administrators for metadata accuracy and author authorization. You will receive an in-app notification once your paper is approved or if revisions are requested."
    },
    {
      q: "How do Collaboration Rank levels work?",
      a: "Every helpful reply you post to another researcher's question in the Collaboration Hub earns 1 Helpfulness Point. Every 5 points advances your Collaboration Rank by 1 level."
    },
    {
      q: "How do I cite a study from the repository?",
      a: "Click the Cite button on any paper card or (Cite this paper) on a full research details page to generate formatted APA (7th ed.), MLA (9th ed.), and Chicago citations ready to copy."
    }
  ];

const LEGAL_CONTENT = {
    about: {
      title: "About ARCH",
      html: "<p><strong>ARCH (Academic Repository &amp; Collaboration Hub)</strong> is a centralized institutional archive and scholarly Q&amp;A platform built for USTP scholars, faculty advisers, and student researchers.</p><p>It preserves verified student theses, capstone projects, and research papers while fostering peer-to-peer methodology support.</p>"
    },
    architects: {
      title: "The Architects of ARCH",
      html: `
        <p style="margin-bottom: 14px;">Meet the student creators and developers behind the <strong>USTP Academic Repository &amp; Collaboration Hub (ARCH)</strong>:</p>
        <div style="border-radius: 14px; overflow: hidden; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12); margin-bottom: 14px;">
          <img src="assets/architects-of-arch.png" alt="The Architects of ARCH: Mikhael Lian G. Aballe, Jecan O. Candog, Clarence Cordis R. Naces, Chloe Denise L. Gordo, Jillian Crysyla P. Raro, and Anikah Louisse G. Sanga" style="width: 100%; height: auto; display: block;" />
        </div>
        <ul style="margin: 0; padding-left: 18px; line-height: 1.7; font-size: 0.95rem;">
          <li><strong>ABALLE, Mikhael Lian G.</strong></li>
          <li><strong>CANDOG, Jecan O.</strong></li>
          <li><strong>NACES, Clarence Cordis R.</strong></li>
          <li><strong>GORDO, Chloe Denise L.</strong></li>
          <li><strong>RARO, Jillian Crysyla P.</strong></li>
          <li><strong>SANGA, Anikah Louisse G.</strong></li>
        </ul>
      `
    },
    help: {
      title: "Help and Support",
      html: "<p>Need help submitting a PDF, updating your researcher profile, or requesting a metadata correction? Visit the <strong>FAQ</strong> section in the sidebar or contact your department's ARCH moderator.</p>"
    },
    contact: {
      title: "Contact Information",
      html: "<p><strong>ARCH Repository Office</strong><br/>University of Science and Technology of Southern Philippines (USTP)<br/>Claro M. Recto Avenue, Lapasan, Cagayan de Oro City</p><p>Email: <strong>arch.repository@ustp.edu.ph</strong></p>"
    },
    privacy: {
      title: "Privacy Policy",
      html: "<p>ARCH collects only the profile information needed to verify academic affiliation and attribute research outputs. Your verified mobile number is kept private for account security and is never displayed publicly.</p>"
    },
    terms: {
      title: "Terms of Use",
      html: "<p>All documents archived in ARCH remain the intellectual property of their respective authors. Users agree to cite sources properly and not redistribute restricted manuscripts without author permission.</p>"
    }
  };

  const state = {
    session: null,
    profile: null,
    authMode: "signin",
    currentView: "home",
    categories: [],
    papers: [],
    bookmarks: new Set(),
    notifications: [],
    faculty: [],
    researchers: [],
    hubPosts: [],
    visibleCount: 10,
    activePaperId: null,
    activeTemplateId: null,
    pendingMobileNumber: "",
    pendingMobileCode: "",
    adminTab: "submissions",
    searchHistory: JSON.parse(localStorage.getItem("arch_search_history") || "[]"),
    recentlyVisited: JSON.parse(localStorage.getItem("arch_recent_visits") || "[]")
  };

  const $ = (id) => document.getElementById(id);

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showMessage(el, text, type = "") {
    if (!el) return;
    el.textContent = text || "";
    el.className = "message" + (type ? ` ${type}` : "");
  }

  function getRankInfo(points) {
    const pts = Number(points || 0);
    const level = Math.floor(pts / 5);
    const progressInLevel = pts % 5;
    const progressPercent = Math.round((progressInLevel / 5) * 100);
    const pointsToNext = 5 - progressInLevel;
    return { pts, level, progressInLevel, progressPercent, pointsToNext };
  }

  function normalizePhMobile(raw) {
    const digits = String(raw || "").replace(/[^\d+]/g, "");
    if (/^09\d{9}$/.test(digits)) {
      return "+63" + digits.slice(1);
    }
    if (/^\+639\d{9}$/.test(digits)) {
      return digits;
    }
    if (/^639\d{9}$/.test(digits)) {
      return "+" + digits;
    }
    return null;
  }

  function maskMobile(num) {
    const str = String(num || "");
    if (str.length < 7) return str;
    return str.slice(0, 6) + "****" + str.slice(-3);
  }

  function formatKeywords(keywords) {
    if (Array.isArray(keywords)) {
      return keywords.map((k) => String(k || "").trim()).filter(Boolean).join(", ");
    }
    return String(keywords || "").trim();
  }

  function truncateWords(text, maxWords = 32) {
    const clean = String(text || "").trim().replace(/\s+/g, " ");
    if (!clean) return "No abstract provided.";
    const words = clean.split(" ");
    if (words.length <= maxWords) return clean;
    return words.slice(0, maxWords).join(" ") + "...";
  }

  function evaluatePaperSearch(paper, rawQuery) {
    const q = String(rawQuery || "").trim().toLowerCase();
    if (!q) {
      return { matched: true, locations: [], score: 0 };
    }

    const tokens = q.split(/\s+/).filter(Boolean);
    const keywordsText = formatKeywords(paper.keywords).toLowerCase();
    const fields = [
      { label: "Title", text: String(paper.title || "").toLowerCase(), weight: 10 },
      { label: "Authors", text: String(paper.authors || "").toLowerCase(), weight: 6 },
      { label: "Abstract", text: String(paper.abstract || "").toLowerCase(), weight: 4 },
      { label: "Keywords", text: keywordsText, weight: 7 },
      { label: "Course / Strand", text: String(paper.strand || "").toLowerCase(), weight: 3 },
      { label: "Category", text: String(paper.category || "").toLowerCase(), weight: 3 },
      { label: "Research Type", text: String(paper.research_type || "").toLowerCase(), weight: 2 },
      { label: "Year", text: String(paper.academic_year || "").toLowerCase(), weight: 2 },
      { label: "PDF Full Text", text: String(paper.pdf_extracted_text || "").toLowerCase(), weight: 1 }
    ];

    const combinedText = fields.map((f) => f.text).join(" ");
    const allTokensPresent = tokens.every((token) => combinedText.includes(token));
    if (!allTokensPresent) {
      return { matched: false, locations: [], score: 0 };
    }

    const locations = [];
    let score = 0;

    fields.forEach((field) => {
      if (!field.text) return;
      const hasPhrase = field.text.includes(q);
      const hasToken = tokens.some((token) => field.text.includes(token));
      if (hasPhrase || hasToken) {
        locations.push(field.label);
        score += hasPhrase ? field.weight * 2 : field.weight;
      }
    });

    return { matched: true, locations, score };
  }

  function matchesCollegeOrStrand(recordStrand, selectedCollege) {
    if (!selectedCollege) return true;
    const raw = String(recordStrand || "").trim().toLowerCase();
    const target = String(selectedCollege).trim().toLowerCase();
    if (!raw) return false;
    if (raw === target) return true;

    const aliases = LEGACY_STRAND_MAP[selectedCollege] || [];
    return aliases.some((alias) => raw === alias || raw.includes(alias));
  }

  function resolveCanonicalStrand(recordStrand) {
    const raw = String(recordStrand || "").trim();
    if (!raw) return "";
    const exact = COURSES_AND_STRANDS.find((c) => c.toLowerCase() === raw.toLowerCase());
    if (exact) return exact;
    const mapped = COURSES_AND_STRANDS.find((c) => matchesCollegeOrStrand(raw, c));
    return mapped || raw;
  }

  function jumpToStrandFilter(strandValue) {
    const canonical = resolveCanonicalStrand(strandValue);
    $("search-input").value = "";
    $("category-filter").value = "";
    $("year-filter").value = "";
    $("year-custom-filter").hidden = true;
    $("year-custom-filter").value = "";
    $("type-filter").value = "";
    $("strand-filter").value = COURSES_AND_STRANDS.includes(canonical) ? canonical : "";
    state.visibleCount = 10;
    setView("repository");
  }

  function getProfileCompletionStatus(profile) {
    const hasName = Boolean(profile?.full_name && profile.full_name.trim().length >= 2);
    const hasStrand = Boolean(profile?.strand && profile.strand.trim().length > 0);
    const hasGrade = Boolean((profile?.grade_level && profile.grade_level.trim().length > 0) || profile?.is_graduated);
    const hasInterests = Array.isArray(profile?.research_interests) && profile.research_interests.length > 0;
    const hasMobile = Boolean(profile?.mobile_verified && profile?.mobile_number);

    return {
      isComplete: hasName && hasStrand && hasGrade && hasInterests && hasMobile,
      hasMobile,
      items: [
        { label: "Full Name", done: hasName, value: profile?.full_name || "Missing" },
        { label: "College / Strand", done: hasStrand, value: profile?.strand || "Missing" },
        { label: "Grade / Year Level", done: hasGrade, value: profile?.is_graduated ? "Graduated / Alumni" : (profile?.grade_level || "Missing") },
        { label: "Research Interests", done: hasInterests, value: hasInterests ? profile.research_interests.join(", ") : "Missing (add at least 1 topic)" },
        { label: "Verified Mobile Number", done: hasMobile, value: hasMobile ? maskMobile(profile.mobile_number) : "Not verified yet" }
      ]
    };
  }

  function downloadTemplateDoc(template) {
    if (!template) return;
    if (template.fileUrl) {
      const link = document.createElement("a");
      link.href = template.fileUrl;
      link.download = template.filename || "";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }
    const htmlDoc = [
      "<!DOCTYPE html><html><head><meta charset='utf-8'><title>",
      escapeHtml(template.title),
      "</title><style>body{font-family:'Times New Roman',serif;font-size:12pt;line-height:1.5;margin:1in;white-space:pre-wrap;}</style></head><body>",
      escapeHtml(template.content),
      "</body></html>"
    ].join("");
    const blob = new Blob(["\ufeff", htmlDoc], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = template.filename || "ARCH_Template.doc";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function populateSelectOptions() {
    const strandOptions = COURSES_AND_STRANDS.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join("");
    const typeOptions = RESEARCH_TYPES.map((t) => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join("");
    const yearOptions = RECENT_YEARS.map((y) => `<option value="${y}">${y}</option>`).join("") + `<option value="custom">Before 2015 (Custom)...</option>`;

    $("complete-strand").innerHTML = `<option value="">Select College / Strand</option>${strandOptions}`;
    $("home-course-select").innerHTML = `<option value="">Courses / Strands</option>${strandOptions}`;
    $("strand-filter").innerHTML = `<option value="">All colleges &amp; strands</option>${strandOptions}`;
    $("researcher-strand-filter").innerHTML = `<option value="">All colleges &amp; strands</option>${strandOptions}`;
    $("settings-strand").innerHTML = `<option value="">Select College / Strand</option>${strandOptions}`;
    $("sub-strand").innerHTML = `<option value="">Select College / Strand</option>${strandOptions}`;

    $("home-type-select").innerHTML = `<option value="">Research Types</option>${typeOptions}`;
    $("type-filter").innerHTML = `<option value="">All types</option>${typeOptions}`;
    $("sub-type").innerHTML = typeOptions;

    $("home-year-select").innerHTML = `<option value="">Year Published</option>${yearOptions}`;
    $("year-filter").innerHTML = `<option value="">All years</option>${yearOptions}`;
  }

  function populateCategorySelects() {
    const catOptions = state.categories
      .map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`)
      .join("");

    $("home-category-select").innerHTML = `<option value="">Research Categories</option>${catOptions}`;
    $("category-filter").innerHTML = `<option value="">All categories</option>${catOptions}`;
    $("sub-category").innerHTML = `<option value="">Select Category</option>${catOptions}`;
    $("hub-post-category").innerHTML = `<option value="General">General Research</option>${catOptions}`;
    $("hub-filter-category").innerHTML = `<option value="">All Topics</option><option value="General">General Research</option>${catOptions}`;
  }

  function bindYearCombo(selectId, customInputId, onChange) {
    const sel = $(selectId);
    const inp = $(customInputId);
    sel.addEventListener("change", () => {
      if (sel.value === "custom") {
        inp.hidden = false;
        inp.focus();
      } else {
        inp.hidden = true;
        inp.value = "";
      }
      if (onChange) onChange();
    });
    if (onChange) {
      inp.addEventListener("input", onChange);
    }
  }

  function getSelectedYear(selectId, customInputId) {
    const sel = $(selectId);
    const inp = $(customInputId);
    if (sel.value === "custom") return inp.value.trim();
    return sel.value;
  }

  function setView(viewName) {
    state.currentView = viewName;
    const panels = [
      "home",
      "repository",
      "details",
      "your-research",
      "templates",
      "collaboration",
      "researchers",
      "profile",
      "faculty",
      "rankings",
      "faq",
      "settings",
      "admin"
    ];

    panels.forEach((name) => {
      const el = $(`${name}-panel`);
      if (el) el.hidden = name !== viewName;
    });

    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    if (window.innerWidth <= 900) {
      $("side-nav").classList.add("collapsed");
      $("nav-backdrop").hidden = true;
      $("menu-toggle").setAttribute("aria-expanded", "false");
    }

    window.scrollTo({ top: 0, behavior: "smooth" });

    if (viewName === "home") renderHome();
    if (viewName === "repository") renderRepository();
    if (viewName === "your-research") renderYourResearch();
    if (viewName === "templates") renderTemplates();
    if (viewName === "collaboration") renderCollaborationHub();
    if (viewName === "researchers") renderResearchers();
    if (viewName === "profile") renderProfilePage();
    if (viewName === "faculty") renderFaculty();
    if (viewName === "rankings") renderRankings();
    if (viewName === "settings") fillSettingsForm();
    if (viewName === "admin") renderAdminDashboard();
  }

  function updateSidebarAccount() {
    const p = state.profile;
    if (!p) return;
    const name = p.full_name || p.email || "ARCH User";
    const { pts, level } = getRankInfo(p.helpfulness_points);

    $("sidebar-user-name").textContent = name;
    $("sidebar-user-rank").textContent = `Level ${level} · ${pts} pts`;
    $("sidebar-user-email").textContent = p.email || "";

    const avatarEl = $("account-avatar");
    if (p.avatar_url) {
      avatarEl.innerHTML = `<img src="${escapeHtml(p.avatar_url)}" alt="${escapeHtml(name)}" />`;
    } else {
      avatarEl.textContent = name.charAt(0).toUpperCase();
    }

    const isModerator = p.role === "admin" || p.role === "faculty";
    $("nav-admin").hidden = !isModerator;
  }

  async function refreshNotifications() {
    if (!state.profile) return;
    try {
      state.notifications = await db.listNotifications(state.profile.id);
      const unread = state.notifications.filter((n) => !n.is_read).length;
      const badge = $("notif-badge");
      badge.hidden = unread === 0;
      badge.textContent = String(unread);

      const list = $("notif-list");
      if (!state.notifications.length) {
        list.innerHTML = `<p class="notif-empty">No notifications yet.</p>`;
        return;
      }

      list.innerHTML = state.notifications
        .map(
          (n) => `
          <button class="notif-item ${n.is_read ? "" : "unread"}" type="button" data-notif-id="${escapeHtml(n.id)}" data-link-view="${escapeHtml(n.link_view || "")}">
            <strong>${escapeHtml(n.title)}</strong>
            <span>${escapeHtml(n.body)}</span>
            <small>${new Date(n.created_at).toLocaleDateString()}</small>
          </button>`
        )
        .join("");

      list.querySelectorAll(".notif-item").forEach((btn) => {
        btn.addEventListener("click", async () => {
          await db.markNotificationRead(btn.dataset.notifId);
          $("notif-popover").hidden = true;
          await refreshNotifications();
          if (btn.dataset.linkView) setView(btn.dataset.linkView);
        });
      });
    } catch (err) {
      console.error("Notification refresh failed:", err);
    }
  }

  async function bootstrapApp(session) {
    state.session = session;
    const user = session.user;
    let profile = await db.getProfile(user.id);

    if (!profile || !profile.registration_completed) {
      document.body.classList.add("is-auth");
      $("auth-panel").hidden = true;
      $("complete-panel").hidden = false;
      $("header-actions").hidden = true;
      $("complete-email").textContent = user.email || "";
      $("complete-name").value = profile?.full_name || user.user_metadata?.full_name || user.user_metadata?.name || "";
      $("complete-strand").value = resolveCanonicalStrand(profile?.strand || "");
      $("complete-grade").value = profile?.grade_level || "";
      return;
    }

    state.profile = profile;
    document.body.classList.remove("is-auth");
    $("auth-panel").hidden = true;
    $("complete-panel").hidden = true;
    $("header-actions").hidden = false;

    const [categories, papers, bookmarkRows] = await Promise.all([
      db.listCategories(),
      db.listApprovedResearch(),
      db.listUserBookmarks(user.id)
    ]);

    state.categories = categories;
    state.papers = papers;
    state.bookmarks = new Set(bookmarkRows.map((b) => String(b.research_id)));

    populateCategorySelects();
    updateSidebarAccount();
    await refreshNotifications();
    setView("home");
  }

  function createPaperCard(paper, options = {}) {
    const isBookmarked = state.bookmarks.has(String(paper.id));
    const favTopics = new Set(state.profile?.favorite_topics || []);
    const isFavTopic = paper.category && favTopics.has(paper.category);
    const citations = Number(paper.citation_count || 0);
    const matchLocations = Array.isArray(options.matchLocations) ? options.matchLocations : [];
    const keywordsText = formatKeywords(paper.keywords);

    const statusBadge = options.showStatus
      ? `<span class="pill ${paper.status === "approved" ? "pill-success" : paper.status === "rejected" ? "pill-danger" : "pill-neutral"}">${escapeHtml(paper.status.toUpperCase())}</span>`
      : "";

    const matchRow = matchLocations.length
      ? `<div class="match-badge-row"><strong>Matched in:</strong> <span>${escapeHtml(matchLocations.join(", "))}</span></div>`
      : "";

    return `
      <article class="research-card">
        <div class="card-meta">
          ${statusBadge}
          ${paper.strand ? `<button class="pill pill-neutral pill-link" type="button" data-filter-strand="${escapeHtml(paper.strand)}">${escapeHtml(paper.strand)}</button>` : ""}
          ${paper.category ? `<span class="pill">${escapeHtml(paper.category)}</span>` : ""}
          ${paper.research_type ? `<span class="pill pill-neutral">${escapeHtml(paper.research_type)}</span>` : ""}
          ${paper.academic_year ? `<span class="pill pill-neutral">${escapeHtml(paper.academic_year)}</span>` : ""}
        </div>
        ${matchRow}
        <button class="card-title-link" type="button" data-open-paper="${escapeHtml(paper.id)}">${escapeHtml(paper.title)}</button>
        <p class="card-authors"><strong>Authors:</strong> ${escapeHtml(paper.authors || "Unknown Author")}</p>
        <p class="card-abstract">${escapeHtml(truncateWords(paper.abstract, 32))}</p>
        ${keywordsText ? `<p class="card-keywords"><strong>Keywords:</strong> ${escapeHtml(keywordsText)}</p>` : ""}
        ${paper.admin_notes && options.showStatus ? `<p class="message error"><strong>Moderator Notes:</strong> ${escapeHtml(paper.admin_notes)}</p>` : ""}
        <div class="card-footer-row">
          <span class="citation-badge"><strong>Cited ${citations} ${citations === 1 ? "time" : "times"}</strong> · ${paper.view_count || 0} views</span>
          <div class="card-actions">
            <button class="button button-secondary button-sm" type="button" data-open-paper="${escapeHtml(paper.id)}">View Paper</button>
            <button class="button button-outline button-sm" type="button" data-cite-paper="${escapeHtml(paper.id)}">Cite</button>
            <button class="button button-quiet button-sm" type="button" data-bookmark-paper="${escapeHtml(paper.id)}">${isBookmarked ? "Bookmarked" : "Bookmark"}</button>
            ${paper.category ? `<button class="button button-quiet button-sm" type="button" data-fav-topic="${escapeHtml(paper.category)}">${isFavTopic ? "★ Topic" : "☆ Topic"}</button>` : ""}
          </div>
        </div>
      </article>
    `;
  }

  function wirePaperCardActions(container) {
    if (!container) return;

    container.querySelectorAll("[data-open-paper]").forEach((btn) => {
      btn.addEventListener("click", () => openPaperDetails(btn.dataset.openPaper));
    });

    container.querySelectorAll("[data-filter-strand]").forEach((btn) => {
      btn.addEventListener("click", () => jumpToStrandFilter(btn.dataset.filterStrand));
    });

    container.querySelectorAll("[data-cite-paper]").forEach((btn) => {
      btn.addEventListener("click", () => openCitationModal(btn.dataset.citePaper));
    });

    container.querySelectorAll("[data-bookmark-paper]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.bookmarkPaper;
        const currently = state.bookmarks.has(String(id));
        const next = await db.toggleBookmark(state.profile.id, Number(id), currently);
        if (next) state.bookmarks.add(String(id));
        else state.bookmarks.delete(String(id));
        btn.textContent = next ? "Bookmarked" : "Bookmark";
      });
    });

    container.querySelectorAll("[data-fav-topic]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const topic = btn.dataset.favTopic;
        const current = new Set(state.profile.favorite_topics || []);
        if (current.has(topic)) current.delete(topic);
        else current.add(topic);
        state.profile = await db.updateProfile(state.profile.id, { favorite_topics: Array.from(current) });
        btn.textContent = current.has(topic) ? "★ Topic" : "☆ Topic";
      });
    });
  }

  function renderHome() {
    const featured = state.papers.filter((p) => p.is_featured).slice(0, 4);
    const featuredEl = $("featured-research");
    if (!featured.length) {
      featuredEl.innerHTML = `<p class="empty-box">No featured studies selected yet. Administrators can feature approved papers from the dashboard.</p>`;
    } else {
      featuredEl.innerHTML = featured
        .map(
          (p) => `
          <article class="featured-card">
            <div class="card-meta">
              <span class="pill">Featured</span>
              ${p.category ? `<span class="pill pill-neutral">${escapeHtml(p.category)}</span>` : ""}
              ${p.strand ? `<button class="pill pill-neutral pill-link" type="button" data-filter-strand="${escapeHtml(p.strand)}">${escapeHtml(p.strand)}</button>` : ""}
              ${p.academic_year ? `<span class="pill pill-neutral">${escapeHtml(p.academic_year)}</span>` : ""}
            </div>
            <button class="card-title-link" type="button" data-open-paper="${escapeHtml(p.id)}">${escapeHtml(p.title)}</button>
            <p class="card-authors">${escapeHtml(p.authors || "Unknown Author")} · ${escapeHtml(p.strand || "")}</p>
            <p class="card-abstract">${escapeHtml(truncateWords(p.abstract, 28))}</p>
            <div class="featured-footer">
              <span class="citation-badge">${p.citation_count || 0} citations · ${p.view_count || 0} views</span>
              <button class="button button-primary button-sm" type="button" data-open-paper="${escapeHtml(p.id)}">Read Paper</button>
            </div>
          </article>`
        )
        .join("");
      wirePaperCardActions(featuredEl);
    }

    const topicCounts = {};
    state.papers.forEach((p) => {
      if (!p.category) return;
      topicCounts[p.category] = (topicCounts[p.category] || 0) + 1 + Math.floor((p.view_count || 0) / 5);
    });
    const sortedTopics = Object.entries(topicCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    const topicsEl = $("popular-topics");
    if (!sortedTopics.length) {
      topicsEl.innerHTML = `<p class="empty-box">Popular topics will appear automatically as approved studies are added.</p>`;
    } else {
      topicsEl.innerHTML = sortedTopics
        .map(([topic]) => {
          const count = state.papers.filter((p) => p.category === topic).length;
          return `
            <button class="topic-card" type="button" data-topic-jump="${escapeHtml(topic)}">
              <strong>${escapeHtml(topic)}</strong>
              <span>${count} approved ${count === 1 ? "study" : "studies"}</span>
            </button>`;
        })
        .join("");

      topicsEl.querySelectorAll("[data-topic-jump]").forEach((btn) => {
        btn.addEventListener("click", () => {
          $("category-filter").value = btn.dataset.topicJump;
          setView("repository");
        });
      });
    }

    const recent = state.papers.slice(0, 4);
    const recentEl = $("recent-research");
    if (!recent.length) {
      recentEl.innerHTML = `<p class="empty-box">No approved research papers in the repository yet.</p>`;
    } else {
      recentEl.innerHTML = recent.map((p) => createPaperCard(p)).join("");
      wirePaperCardActions(recentEl);
    }
  }

  function renderRepository() {
    $("stat-papers").textContent = String(state.papers.length);

    const distinctAuthors = new Set(
      state.papers
        .flatMap((p) => (p.authors || "").split(/[;,]/))
        .map((a) => a.trim())
        .filter(Boolean)
    );
    $("stat-researchers").textContent = String(distinctAuthors.size);

    const totalCitations = state.papers.reduce((sum, p) => sum + Number(p.citation_count || 0), 0);
    $("stat-citations").textContent = String(totalCitations);

    const rawQ = $("search-input").value.trim();
    const cat = $("category-filter").value;
    const strand = $("strand-filter").value;
    const year = getSelectedYear("year-filter", "year-custom-filter");
    const type = $("type-filter").value;
    const sort = $("sort-filter").value;

    const matchedItems = [];
    const locationTotals = {};

    state.papers.forEach((paper) => {
      if (cat && paper.category !== cat) return;
      if (strand && !matchesCollegeOrStrand(paper.strand, strand)) return;
      if (year && String(paper.academic_year || "") !== String(year)) return;
      if (type && paper.research_type !== type) return;

      const evalResult = evaluatePaperSearch(paper, rawQ);
      if (!evalResult.matched) return;

      evalResult.locations.forEach((loc) => {
        locationTotals[loc] = (locationTotals[loc] || 0) + 1;
      });

      matchedItems.push({
        paper,
        locations: evalResult.locations,
        score: evalResult.score
      });
    });

    if (sort === "oldest") {
      matchedItems.sort((a, b) => Number(a.paper.academic_year || 0) - Number(b.paper.academic_year || 0) || new Date(a.paper.created_at) - new Date(b.paper.created_at));
    } else if (sort === "alpha") {
      matchedItems.sort((a, b) => (a.paper.title || "").localeCompare(b.paper.title || ""));
    } else if (sort === "cited") {
      matchedItems.sort((a, b) => Number(b.paper.citation_count || 0) - Number(a.paper.citation_count || 0));
    } else if (sort === "viewed") {
      matchedItems.sort((a, b) => Number(b.paper.view_count || 0) - Number(a.paper.view_count || 0));
    } else if (sort === "relevance" && rawQ) {
      matchedItems.sort((a, b) => b.score - a.score || Number(b.paper.citation_count || 0) - Number(a.paper.citation_count || 0));
    } else {
      matchedItems.sort((a, b) => Number(b.paper.academic_year || 0) - Number(a.paper.academic_year || 0) || new Date(b.paper.created_at) - new Date(a.paper.created_at));
    }

    if (rawQ) {
      const breakdown = Object.entries(locationTotals)
        .map(([field, count]) => `${field} (${count})`)
        .join(", ");
      const countLabel = `${matchedItems.length} ${matchedItems.length === 1 ? "research paper matches" : "research papers match"} "${rawQ}"`;
      $("result-count").textContent = breakdown ? `${countLabel} · Matched in: ${breakdown}` : countLabel;
    } else {
      $("result-count").textContent = `${matchedItems.length} matching ${matchedItems.length === 1 ? "study" : "studies"}`;
    }

    const resultsEl = $("research-results");
    if (!matchedItems.length) {
      resultsEl.innerHTML = `<p class="empty-state">No approved research papers match your active search or filters.</p>`;
      $("pagination-wrap").hidden = true;
    } else {
      const slice = matchedItems.slice(0, state.visibleCount);
      resultsEl.innerHTML = slice
        .map((item) => createPaperCard(item.paper, { matchLocations: item.locations }))
        .join("");
      wirePaperCardActions(resultsEl);
      $("pagination-wrap").hidden = matchedItems.length <= state.visibleCount;
    }

    renderSearchHistory();
  }

  function saveSearchQuery(q) {
    const clean = q.trim();
    if (!clean) return;
    state.searchHistory = [clean, ...state.searchHistory.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
    localStorage.setItem("arch_search_history", JSON.stringify(state.searchHistory));
    renderSearchHistory();
  }

  function renderSearchHistory() {
    const bar = $("search-history-bar");
    const chips = $("search-history-chips");
    if (!state.searchHistory.length) {
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    chips.innerHTML = state.searchHistory
      .map((term) => `<button class="chip-btn" type="button" data-hist-term="${escapeHtml(term)}">${escapeHtml(term)}</button>`)
      .join("");
    chips.querySelectorAll("[data-hist-term]").forEach((btn) => {
      btn.addEventListener("click", () => {
        $("search-input").value = btn.dataset.histTerm;
        renderRepository();
      });
    });
  }

  async function openPaperDetails(paperId) {
    const paper = state.papers.find((p) => String(p.id) === String(paperId));
    if (!paper) return;
    state.activePaperId = paper.id;

    state.recentlyVisited = [paper.id, ...state.recentlyVisited.filter((id) => String(id) !== String(paper.id))].slice(0, 12);
    localStorage.setItem("arch_recent_visits", JSON.stringify(state.recentlyVisited));

    db.incrementView(paper.id).catch(() => {});
    paper.view_count = (paper.view_count || 0) + 1;

    setView("details");

    let pdfUrl = null;
    if (paper.document_path) {
      pdfUrl = /^https?:\/\//i.test(paper.document_path)
        ? paper.document_path
        : await db.getSignedDocumentUrl(paper.document_path).catch(() => null);
    }
    if (!pdfUrl) {
      pdfUrl = paper.pdf_url || paper.file_url || null;
    }

    const isBookmarked = state.bookmarks.has(String(paper.id));
    const citations = Number(paper.citation_count || 0);
    const keywordsText = formatKeywords(paper.keywords);

    $("details-content").innerHTML = `
      <div class="card-meta">
        ${paper.strand ? `<button class="pill pill-neutral pill-link" type="button" id="detail-strand-btn">${escapeHtml(paper.strand)}</button>` : ""}
        ${paper.category ? `<span class="pill">${escapeHtml(paper.category)}</span>` : ""}
        ${paper.subcategory ? `<span class="pill pill-neutral">${escapeHtml(paper.subcategory)}</span>` : ""}
        ${paper.research_type ? `<span class="pill pill-neutral">${escapeHtml(paper.research_type)}</span>` : ""}
        ${paper.academic_year ? `<span class="pill pill-neutral">${escapeHtml(paper.academic_year)}</span>` : ""}
      </div>

      <h2>${escapeHtml(paper.title)}</h2>
      <p class="card-authors"><strong>Authors:</strong> ${escapeHtml(paper.authors || "Unknown Author")}</p>

      <div class="details-cite-bar">
        <button class="button button-primary button-sm" type="button" id="detail-cite-btn">(Cite this paper)</button>
        <span class="details-cite-count" id="detail-citation-count">Cited ${citations} ${citations === 1 ? "time" : "times"}</span>
        <button class="button button-secondary button-sm" type="button" id="detail-bookmark-btn">${isBookmarked ? "Bookmarked" : "Bookmark Paper"}</button>
      </div>

      <div class="details-section">
        <h3>Abstract</h3>
        <p>${escapeHtml(paper.abstract || "No abstract provided.")}</p>
      </div>

      ${paper.objectives ? `<div class="details-section"><h3>Research Objectives</h3><p>${escapeHtml(paper.objectives)}</p></div>` : ""}
      ${keywordsText ? `<div class="details-section"><h3>Keywords</h3><p>${escapeHtml(keywordsText)}</p></div>` : ""}

      <div class="details-section">
        <h3>Research Document (PDF)</h3>
        ${
          pdfUrl
            ? `
              <div class="pdf-link-box">
                <span>Full research paper available in PDF format.</span>
                <a class="button button-primary button-sm" href="${escapeHtml(pdfUrl)}" target="_blank" rel="noopener">Open Research PDF File &nearr;</a>
              </div>
              <iframe class="pdf-viewer-frame" src="${escapeHtml(pdfUrl)}" title="Research PDF Preview"></iframe>
            `
            : `<p class="empty-box">No PDF file has been attached to this research record yet.</p>`
        }
      </div>
    `;

    const detailStrandBtn = $("detail-strand-btn");
    if (detailStrandBtn) {
      detailStrandBtn.addEventListener("click", () => jumpToStrandFilter(paper.strand));
    }

    $("detail-cite-btn").addEventListener("click", () => openCitationModal(paper.id));
    $("detail-bookmark-btn").addEventListener("click", async (e) => {
      const curr = state.bookmarks.has(String(paper.id));
      const next = await db.toggleBookmark(state.profile.id, Number(paper.id), curr);
      if (next) state.bookmarks.add(String(paper.id));
      else state.bookmarks.delete(String(paper.id));
      e.target.textContent = next ? "Bookmarked" : "Bookmark Paper";
    });

    const related = state.papers
      .filter((p) => String(p.id) !== String(paper.id) && (p.category === paper.category || p.strand === paper.strand))
      .slice(0, 4);
    const relGrid = $("related-research-grid");
    relGrid.innerHTML = related.length
      ? related.map((p) => createPaperCard(p)).join("")
      : `<p class="empty-box">No related studies found yet.</p>`;
    wirePaperCardActions(relGrid);
  }

  async function openCitationModal(paperId) {
    const paper = state.papers.find((p) => String(p.id) === String(paperId));
    if (!paper) return;

    const authors = paper.authors || "Author";
    const year = paper.academic_year || "n.d.";
    const title = paper.title || "Untitled Study";
    const url = window.location.origin + window.location.pathname;

    $("cite-apa").textContent = `${authors} (${year}). ${title}. ARCH Academic Repository, USTP. ${url}`;
    $("cite-mla").textContent = `${authors}. "${title}." ARCH Academic Repository, USTP, ${year}.`;
    $("cite-chicago").textContent = `${authors}. ${year}. "${title}." ARCH Academic Repository, University of Science and Technology of Southern Philippines.`;
    $("cite-feedback").textContent = "";
    $("cite-overlay").hidden = false;

    const newCount = await db.incrementCitation(Number(paper.id)).catch(() => null);
    if (newCount !== null) {
      paper.citation_count = newCount;
      const detailCountEl = $("detail-citation-count");
      if (detailCountEl && String(state.activePaperId) === String(paper.id)) {
        detailCountEl.textContent = `Cited ${newCount} ${newCount === 1 ? "time" : "times"}`;
      }
      if (state.currentView === "repository") renderRepository();
    }
  }

  function renderTemplates() {
    const grid = $("templates-grid");
    if (!grid) return;

    grid.innerHTML = MANUSCRIPT_TEMPLATES.map(
      (tpl) => `
      <article class="research-card">
        <div class="card-meta">
          <span class="pill">${escapeHtml(tpl.badge)}</span>
          <span class="pill pill-neutral">${escapeHtml(tpl.audience)}</span>
        </div>
        <h3>${escapeHtml(tpl.title)}</h3>
        <p class="card-abstract">${escapeHtml(tpl.summary)}</p>
        <p class="card-keywords"><strong>Formatting Specs:</strong> ${escapeHtml(tpl.specs)}</p>
        <div class="card-footer-row">
          <span class="citation-badge">${escapeHtml(tpl.fileTypeLabel || "Word (.doc) & Outline")}</span>
          <div class="card-actions">
            ${tpl.content ? `<button class="button button-secondary button-sm" type="button" data-preview-tpl="${escapeHtml(tpl.id)}">Preview Outline</button>` : ""}
            <button class="button button-primary button-sm" type="button" data-download-tpl="${escapeHtml(tpl.id)}">Download Format</button>
          </div>
        </div>
      </article>`
    ).join("");

    grid.querySelectorAll("[data-preview-tpl]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tpl = MANUSCRIPT_TEMPLATES.find((t) => t.id === btn.dataset.previewTpl);
        if (!tpl || !tpl.content) return;
        state.activeTemplateId = tpl.id;
        $("template-modal-title").textContent = tpl.title;
        $("template-modal-body").textContent = tpl.content;
        $("template-modal-overlay").hidden = false;
      });
    });

    grid.querySelectorAll("[data-download-tpl]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tpl = MANUSCRIPT_TEMPLATES.find((t) => t.id === btn.dataset.downloadTpl);
        downloadTemplateDoc(tpl);
      });
    });
  }

  async function renderProfilePage() {
    const p = state.profile;
    if (!p) return;

    const rank = getRankInfo(p.helpfulness_points);
    const initials = (p.full_name || p.email || "A").charAt(0).toUpperCase();
    const submissions = await db.listUserSubmissions(p.id);
    const approvedCount = submissions.filter((s) => s.status === "approved").length;
    const totalCitations = submissions.reduce((sum, s) => sum + Number(s.citation_count || 0), 0);
    const totalViews = submissions.reduce((sum, s) => sum + Number(s.view_count || 0), 0);

    $("profile-header-card").innerHTML = `
      <div class="profile-hero-main">
        <div class="profile-avatar-box">
          <div class="profile-xl-avatar">
            ${p.avatar_url ? `<img src="${escapeHtml(p.avatar_url)}" alt="${escapeHtml(p.full_name || "Profile")}" />` : escapeHtml(initials)}
          </div>
          <button class="button button-outline button-sm" type="button" id="profile-change-avatar-btn">Change Photo</button>
        </div>

        <div>
          <h2>${escapeHtml(p.full_name || "ARCH Researcher")}</h2>
          <p class="muted">${escapeHtml(p.email || "")}</p>
          <div class="profile-bio-meta">
            <span class="pill">Level ${rank.level} Researcher</span>
            <span class="pill pill-neutral">${escapeHtml(p.strand || "College / Strand not set")}</span>
            <span class="pill pill-neutral">${escapeHtml(p.is_graduated ? "Graduated / Alumni" : (p.grade_level || "Year level not set"))}</span>
            ${
              p.mobile_verified && p.mobile_number
                ? `<span class="pill pill-success">Mobile Verified (${escapeHtml(maskMobile(p.mobile_number))})</span>`
                : `<button class="pill pill-danger pill-link" type="button" id="profile-verify-mobile-btn">Verify Mobile Number</button>`
            }
          </div>
          <p class="card-abstract" style="margin-top: 8px;">
            <strong>Research Interests:</strong> ${escapeHtml((p.research_interests || []).join(", ") || "Not added yet")}
          </p>
          <div class="rank-progress-wrap">
            <div class="rank-progress-label">
              <span>Collaboration Rank Progress</span>
              <span>${rank.pts} pts (${rank.pointsToNext} pts to Level ${rank.level + 1})</span>
            </div>
            <div class="rank-progress-bar">
              <div class="rank-progress-fill" style="width: ${rank.progressPercent}%"></div>
            </div>
          </div>
        </div>
      </div>

      <div class="card-actions">
        <button class="button button-secondary button-sm" type="button" id="profile-edit-btn">Edit Account Details</button>
      </div>
    `;

    $("profile-change-avatar-btn").addEventListener("click", () => {
      $("profile-avatar-file").click();
    });

    $("profile-edit-btn").addEventListener("click", () => setView("settings"));

    const verifyBtn = $("profile-verify-mobile-btn");
    if (verifyBtn) {
      verifyBtn.addEventListener("click", openMobileVerificationModal);
    }

    $("profile-stats-grid").innerHTML = `
      <div class="stat-box">
        <strong>Level ${rank.level}</strong>
        <span>Collaboration Rank</span>
      </div>
      <div class="stat-box">
        <strong>${rank.pts}</strong>
        <span>Helpfulness Points</span>
      </div>
      <div class="stat-box">
        <strong>${submissions.length} (${approvedCount} live)</strong>
        <span>Uploaded Research</span>
      </div>
      <div class="stat-box">
        <strong>${totalCitations} · ${totalViews}</strong>
        <span>Citations · Views</span>
      </div>
    `;

    const listEl = $("profile-submissions-list");
    listEl.innerHTML = submissions.length
      ? `<div class="research-grid">${submissions.map((s) => createPaperCard(s, { showStatus: true })).join("")}</div>`
      : `<p class="empty-box">You have not uploaded any research papers yet. Click "+ Submit Research Paper" to upload your study.</p>`;
    wirePaperCardActions(listEl);
  }

  async function renderYourResearch() {
    const p = state.profile;
    const { pts, level } = getRankInfo(p.helpfulness_points);
    const initials = (p.full_name || p.email || "A").charAt(0).toUpperCase();

    $("workspace-profile-card").innerHTML = `
      <div class="profile-banner-left">
        <div class="profile-lg-avatar">${p.avatar_url ? `<img src="${escapeHtml(p.avatar_url)}" alt="" />` : escapeHtml(initials)}</div>
        <div>
          <h3>${escapeHtml(p.full_name || "ARCH Researcher")}</h3>
          <p class="muted">${escapeHtml(p.strand || "Course not set")} · ${escapeHtml(p.is_graduated ? "Graduated / Alumni" : (p.grade_level || "Year level not set"))}</p>
          <p class="muted">Collaboration Rank: <strong>Level ${level}</strong> (${pts} Helpfulness Points)</p>
        </div>
      </div>
      <button class="button button-outline button-sm" type="button" data-view="profile">Open Full Profile</button>
    `;

    $("workspace-profile-card").querySelector("[data-view]").addEventListener("click", () => setView("profile"));

    const submissions = await db.listUserSubmissions(p.id);
    const subEl = $("yr-submissions");
    subEl.innerHTML = submissions.length
      ? `<div class="research-grid">${submissions.map((s) => createPaperCard(s, { showStatus: true })).join("")}</div>`
      : `<p class="empty-box">You have not submitted any research papers yet. Click "+ Submit Research Paper" above to archive your study.</p>`;
    wirePaperCardActions(subEl);

    const bookmarkedPapers = state.papers.filter((paper) => state.bookmarks.has(String(paper.id)));
    const bmEl = $("yr-bookmarks");
    bmEl.innerHTML = bookmarkedPapers.length
      ? `<div class="research-grid">${bookmarkedPapers.map((b) => createPaperCard(b)).join("")}</div>`
      : `<p class="empty-box">No bookmarked papers yet.</p>`;
    wirePaperCardActions(bmEl);

    const favTopics = p.favorite_topics || [];
    const topEl = $("yr-topics");
    topEl.innerHTML = favTopics.length
      ? `<div class="topic-grid">${favTopics.map((t) => `<div class="topic-card"><strong>${escapeHtml(t)}</strong><span>Saved Research Topic</span></div>`).join("")}</div>`
      : `<p class="empty-box">Star any topic on a research card to save it here.</p>`;

    const visitedPapers = state.recentlyVisited
      .map((id) => state.papers.find((paper) => String(paper.id) === String(id)))
      .filter(Boolean);
    const visEl = $("yr-history");
    visEl.innerHTML = visitedPapers.length
      ? `<div class="research-grid">${visitedPapers.map((v) => createPaperCard(v)).join("")}</div>`
      : `<p class="empty-box">Papers you view will appear here for quick access.</p>`;
    wirePaperCardActions(visEl);
  }

  function openMobileVerificationModal() {
    state.pendingMobileNumber = "";
    state.pendingMobileCode = "";
    $("mobile-number-input").value = state.profile?.mobile_number || "";
    $("mobile-code-input").value = "";
    $("mobile-send-code-form").hidden = false;
    $("mobile-confirm-code-form").hidden = true;
    showMessage($("mobile-verify-msg"), "");
    $("mobile-verify-overlay").hidden = false;
  }

  async function renderCollaborationHub() {
    const completion = getProfileCompletionStatus(state.profile);
    const profileGate = $("hub-profile-gate");
    const rulesGate = $("hub-rules-gate");
    const workspace = $("hub-workspace");

    if (!completion.isComplete) {
      profileGate.hidden = false;
      rulesGate.hidden = true;
      workspace.hidden = true;

      $("hub-verify-mobile-btn").hidden = completion.hasMobile;

      $("hub-profile-checklist").innerHTML = completion.items
        .map(
          (item) => `
          <li class="${item.done ? "done" : "missing"}">
            <span>${item.done ? "✓" : "✕"} ${escapeHtml(item.label)}</span>
            <small>${escapeHtml(item.value)}</small>
          </li>`
        )
        .join("");
      return;
    }

    profileGate.hidden = true;

    if (!state.profile.hub_rules_accepted) {
      rulesGate.hidden = false;
      workspace.hidden = true;
      return;
    }

    rulesGate.hidden = true;
    workspace.hidden = false;

    state.hubPosts = await db.listHubPosts();
    renderHubFeed();
  }

  function renderHubFeed() {
    const catFilter = $("hub-filter-category").value;
    const query = $("hub-search-input").value.trim().toLowerCase();

    const filtered = state.hubPosts.filter((post) => {
      if (post.is_hidden) return false;
      if (catFilter && post.category !== catFilter) return false;
      if (query) {
        const hay = `${post.title} ${post.body} ${post.author?.full_name || ""}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    const feed = $("hub-feed");
    if (!filtered.length) {
      feed.innerHTML = `<p class="empty-box">No discussions found. Start the first academic thread above!</p>`;
      return;
    }

    feed.innerHTML = filtered
      .map((post) => {
        const authorRank = getRankInfo(post.author?.helpfulness_points);
        const replies = (post.replies || []).filter((r) => !r.is_hidden);
        return `
          <article class="hub-thread">
            <div class="hub-thread-head">
              <div class="card-meta">
                <span class="pill">${escapeHtml(post.category || "General")}</span>
                <span class="pill pill-neutral">Level ${authorRank.level}</span>
              </div>
              <button class="text-link" type="button" data-report-type="post" data-report-id="${escapeHtml(post.id)}">Report</button>
            </div>
            <h3>${escapeHtml(post.title)}</h3>
            <p class="card-authors">Asked by <strong>${escapeHtml(post.author?.full_name || "Researcher")}</strong> (${escapeHtml(post.author?.strand || "USTP")}) · ${new Date(post.created_at).toLocaleDateString()}</p>
            <p class="card-abstract">${escapeHtml(post.body)}</p>
            ${post.resource_url ? `<p><a class="text-link" href="${escapeHtml(post.resource_url)}" target="_blank" rel="noopener">Attached Resource Link &rarr;</a></p>` : ""}

            <div class="hub-replies">
              <strong>${replies.length} ${replies.length === 1 ? "Reply" : "Replies"}</strong>
              ${replies
                .map((r) => {
                  const rRank = getRankInfo(r.author?.helpfulness_points);
                  return `
                    <div class="hub-reply-item">
                      <div class="hub-thread-head">
                        <small><strong>${escapeHtml(r.author?.full_name || "Researcher")}</strong> · Level ${rRank.level}</small>
                        <button class="text-link" type="button" data-report-type="reply" data-report-id="${escapeHtml(r.id)}">Report</button>
                      </div>
                      <span>${escapeHtml(r.body)}</span>
                    </div>`;
                })
                .join("")}
              <form class="hub-reply-form" data-reply-post="${escapeHtml(post.id)}">
                <input type="text" placeholder="Write a helpful reply to earn +1 Helpfulness Point..." required />
                <button class="button button-secondary button-sm" type="submit">Reply</button>
              </form>
            </div>
          </article>
        `;
      })
      .join("");

    feed.querySelectorAll("[data-reply-post]").forEach((form) => {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!getProfileCompletionStatus(state.profile).isComplete) {
          renderCollaborationHub();
          return;
        }
        const input = form.querySelector("input");
        const body = input.value.trim();
        if (!body) return;
        await db.createHubReply({
          post_id: form.dataset.replyPost,
          author_id: state.profile.id,
          body
        });
        input.value = "";
        state.profile = await db.getProfile(state.profile.id);
        updateSidebarAccount();
        await refreshNotifications();
        await renderCollaborationHub();
      });
    });

    feed.querySelectorAll("[data-report-id]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const reason = window.prompt("Please state the reason for reporting this content:");
        if (!reason || !reason.trim()) return;
        await db.reportContent({
          reporter_id: state.profile.id,
          target_type: btn.dataset.reportType,
          target_id: btn.dataset.reportId,
          reason: reason.trim()
        });
        alert("Thank you. Your report has been sent to ARCH moderators.");
      });
    });
  }

  async function renderResearchers() {
    if (!state.researchers.length) {
      state.researchers = await db.listPublicResearchers();
    }
    const q = $("researcher-search").value.trim().toLowerCase();
    const strand = $("researcher-strand-filter").value;

    const list = state.researchers.filter((r) => {
      if (strand && !matchesCollegeOrStrand(r.strand, strand)) return false;
      if (q) {
        const hay = `${r.full_name} ${r.strand} ${(r.research_interests || []).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const grid = $("researchers-grid");
    if (!list.length) {
      grid.innerHTML = `<p class="empty-box">No public researcher profiles match your filter.</p>`;
      return;
    }

    grid.innerHTML = list
      .map((r) => {
        const { pts, level } = getRankInfo(r.helpfulness_points);
        return `
          <article class="research-card">
            <div class="card-meta">
              <span class="pill">Level ${level} · ${pts} pts</span>
              ${r.is_graduated ? `<span class="pill pill-success">Alumni</span>` : ""}
            </div>
            <h3>${escapeHtml(r.full_name || "ARCH Researcher")}</h3>
            <p class="card-authors">${escapeHtml(r.strand || "USTP")} · ${escapeHtml(r.is_graduated ? "Graduated" : (r.grade_level || "Student"))}</p>
            <p class="card-abstract"><strong>Research Interests:</strong> ${escapeHtml((r.research_interests || []).join(", ") || "Not specified")}</p>
          </article>`;
      })
      .join("");
  }

  async function renderFaculty() {
    if (!state.faculty.length) {
      const dbFaculty = await db.listFaculty().catch(() => []);
      const merged = [...dbFaculty];
      const existingNames = new Set(merged.map((f) => String(f.full_name || "").trim().toLowerCase()));
      DEFAULT_FACULTY.forEach((item) => {
        if (!existingNames.has(item.full_name.toLowerCase())) {
          merged.push(item);
        }
      });
      state.faculty = merged;
    }

    const q = $("faculty-search").value.trim().toLowerCase();
    const approved = state.faculty.filter((f) => f.is_approved !== false);
    const list = approved.filter((f) => {
      if (!q) return true;
      const hay = `${f.full_name} ${f.department || ""} ${f.academic_specialization || ""} ${(f.areas_of_expertise || []).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });

    const grid = $("faculty-grid");
    if (!list.length) {
      grid.innerHTML = `<p class="empty-box">No verified faculty mentors match your search.</p>`;
      return;
    }

    grid.innerHTML = list
      .map((f) => {
        const initials = (f.full_name || "F").replace(/^(Dr\.|Ms\.|Mr\.|Prof\.)\s*/i, "").charAt(0).toUpperCase();
        return `
          <article class="research-card">
            <div class="faculty-card-head">
              <div class="faculty-avatar">
                ${f.avatar_url ? `<img src="${escapeHtml(f.avatar_url)}" alt="${escapeHtml(f.full_name)}" />` : escapeHtml(initials)}
              </div>
              <div class="faculty-title-wrap">
                <div class="card-meta">
                  <span class="pill">Faculty Mentor</span>
                  ${f.department ? `<span class="pill pill-neutral">${escapeHtml(f.department)}</span>` : ""}
                </div>
                <h3>${escapeHtml(f.full_name)}</h3>
              </div>
            </div>
            ${f.academic_specialization ? `<p class="card-authors">${escapeHtml(f.academic_specialization)}</p>` : ""}
            ${f.areas_of_expertise?.length ? `<p class="card-abstract"><strong>Expertise:</strong> ${escapeHtml(f.areas_of_expertise.join(", "))}</p>` : ""}
            ${f.guidance_info ? `<p class="card-abstract"><strong>Guidance Areas:</strong> ${escapeHtml(f.guidance_info)}</p>` : ""}
            ${f.consultation_info ? `<p class="card-keywords"><strong>Consultation:</strong> ${escapeHtml(f.consultation_info)}</p>` : ""}
          </article>`;
      })
      .join("");
  }

  async function renderRankings() {
    const mostViewed = [...state.papers].sort((a, b) => (b.view_count || 0) - (a.view_count || 0)).slice(0, 5);
    const mostCited = [...state.papers].sort((a, b) => (b.citation_count || 0) - (a.citation_count || 0)).slice(0, 5);
    const researchers = state.researchers.length ? state.researchers : await db.listPublicResearchers();
    state.researchers = researchers;
    const topHelpers = [...researchers].sort((a, b) => (b.helpfulness_points || 0) - (a.helpfulness_points || 0)).slice(0, 5);

    const underexplored = state.categories
      .map((c) => ({
        name: c.name,
        count: state.papers.filter((p) => p.category === c.name).length
      }))
      .sort((a, b) => a.count - b.count)
      .slice(0, 5);

    $("rankings-content").innerHTML = `
      <div class="rank-card">
        <h3>Most Viewed Research Studies</h3>
        <ol class="rank-list">
          ${mostViewed.length ? mostViewed.map((p) => `<li><strong>${escapeHtml(p.title)}</strong> (${p.view_count || 0} views)</li>`).join("") : "<li>No approved studies yet.</li>"}
        </ol>
      </div>
      <div class="rank-card">
        <h3>Most Cited Research Studies</h3>
        <ol class="rank-list">
          ${mostCited.length ? mostCited.map((p) => `<li><strong>${escapeHtml(p.title)}</strong> (${p.citation_count || 0} citations)</li>`).join("") : "<li>No citations recorded yet.</li>"}
        </ol>
      </div>
      <div class="rank-card">
        <h3>Top Collaboration Hub Contributors</h3>
        <ol class="rank-list">
          ${topHelpers.length ? topHelpers.map((r) => `<li><strong>${escapeHtml(r.full_name || "Researcher")}</strong> · Level ${getRankInfo(r.helpfulness_points).level} (${r.helpfulness_points || 0} pts)</li>`).join("") : "<li>No contributors yet.</li>"}
        </ol>
      </div>
      <div class="rank-card">
        <h3>Research Gap Opportunities (Lowest Submission Counts)</h3>
        <ol class="rank-list">
          ${underexplored.map((c) => `<li><strong>${escapeHtml(c.name)}</strong> · ${c.count} ${c.count === 1 ? "study" : "studies"}</li>`).join("")}
        </ol>
      </div>
    `;
  }

  function renderFaq() {
    $("faq-list").innerHTML = FAQ_ITEMS.map(
      (item) => `
      <details class="faq-item">
        <summary>${escapeHtml(item.q)}</summary>
        <p>${escapeHtml(item.a)}</p>
      </details>`
    ).join("");
  }

  function fillSettingsForm() {
    const p = state.profile;
    if (!p) return;
    $("settings-name").value = p.full_name || "";
    $("settings-strand").value = resolveCanonicalStrand(p.strand || "");
    $("settings-grade").value = p.grade_level || "";
    $("settings-graduated").checked = Boolean(p.is_graduated);
    $("settings-interests").value = (p.research_interests || []).join(", ");
    $("settings-privacy").checked = p.privacy_public !== false;

    const mobStatus = $("settings-mobile-status");
    const mobBtn = $("settings-verify-mobile-btn");
    if (p.mobile_verified && p.mobile_number) {
      mobStatus.textContent = `Verified: ${maskMobile(p.mobile_number)}`;
      mobStatus.className = "pill pill-success";
      mobBtn.textContent = "Change Mobile Number";
    } else {
      mobStatus.textContent = "Not verified (required for Collaboration Hub)";
      mobStatus.className = "pill pill-danger";
      mobBtn.textContent = "Verify Mobile Number";
    }

    $("pref-approvals").checked = p.notify_approvals !== false;
    $("pref-levelup").checked = p.notify_levelup !== false;
    $("pref-replies").checked = p.notify_replies !== false;
  }

  async function renderAdminDashboard() {
    const body = $("admin-tab-body");
    const msg = $("admin-message");
    showMessage(msg, "");

    if (state.adminTab === "submissions") {
      const allPapers = await db.listAllResearchAdmin();
      body.innerHTML = `
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Title &amp; Authors</th>
                <th>Category / Year</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${allPapers
                .map(
                  (p) => `
                  <tr>
                    <td>
                      <strong>${escapeHtml(p.title)}</strong><br/>
                      <small class="muted">${escapeHtml(p.authors || "")} · ${escapeHtml(p.strand || "")}</small>
                    </td>
                    <td>${escapeHtml(p.category || "")} (${escapeHtml(p.academic_year || "")})</td>
                    <td><span class="pill ${p.status === "approved" ? "pill-success" : p.status === "rejected" ? "pill-danger" : "pill-neutral"}">${escapeHtml(p.status)}</span></td>
                    <td>
                      <div class="card-actions">
                        <button class="button button-primary button-sm" type="button" data-admin-approve="${escapeHtml(p.id)}">Approve</button>
                        <button class="button button-secondary button-sm" type="button" data-admin-feature="${escapeHtml(p.id)}" data-featured="${p.is_featured ? "1" : "0"}">${p.is_featured ? "Unfeature" : "Feature"}</button>
                        <button class="button button-danger button-sm" type="button" data-admin-reject="${escapeHtml(p.id)}">Reject</button>
                      </div>
                    </td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>`;

      body.querySelectorAll("[data-admin-approve]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          await db.updateResearch(Number(btn.dataset.adminApprove), { status: "approved" });
          state.papers = await db.listApprovedResearch();
          showMessage(msg, "Research paper approved and published.", "success");
          renderAdminDashboard();
        });
      });

      body.querySelectorAll("[data-admin-feature]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const next = btn.dataset.featured !== "1";
          await db.updateResearch(Number(btn.dataset.adminFeature), { is_featured: next });
          state.papers = await db.listApprovedResearch();
          showMessage(msg, next ? "Paper highlighted as Featured." : "Removed from Featured.", "success");
          renderAdminDashboard();
        });
      });

      body.querySelectorAll("[data-admin-reject]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const notes = window.prompt("Enter revision or rejection notes for the student author:");
          if (notes === null) return;
          await db.updateResearch(Number(btn.dataset.adminReject), { status: "rejected", admin_notes: notes.trim() });
          state.papers = await db.listApprovedResearch();
          showMessage(msg, "Submission marked as rejected with notes.", "success");
          renderAdminDashboard();
        });
      });
    } else if (state.adminTab === "categories") {
      body.innerHTML = `
        <form id="admin-add-category" class="hub-composer">
          <h3>Add or Update Research Category</h3>
          <div class="two-col">
            <input id="cat-new-name" type="text" placeholder="Category Name" required />
            <input id="cat-new-subs" type="text" placeholder="Subcategories (comma-separated)" required />
          </div>
          <input id="cat-new-desc" type="text" placeholder="Short description" required />
          <button class="button button-primary button-sm" type="submit">Save Category</button>
        </form>
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead><tr><th>Category</th><th>Subcategories</th><th>Description</th></tr></thead>
            <tbody>
              ${state.categories
                .map(
                  (c) => `
                  <tr>
                    <td><strong>${escapeHtml(c.name)}</strong></td>
                    <td>${escapeHtml((c.subcategories || []).join(", "))}</td>
                    <td>${escapeHtml(c.description || "")}</td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>`;

      $("admin-add-category").addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = $("cat-new-name").value.trim();
        const subs = $("cat-new-subs").value.split(",").map((s) => s.trim()).filter(Boolean);
        const description = $("cat-new-desc").value.trim();
        await db.saveCategory({ name, subcategories: subs, description });
        state.categories = await db.listCategories();
        populateCategorySelects();
        showMessage(msg, "Category saved.", "success");
        renderAdminDashboard();
      });
    } else if (state.adminTab === "users") {
      const profiles = await db.listAllProfiles();
      body.innerHTML = `
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead><tr><th>Name &amp; Email</th><th>College / Strand</th><th>Role</th><th>Change Role</th></tr></thead>
            <tbody>
              ${profiles
                .map(
                  (u) => `
                  <tr>
                    <td><strong>${escapeHtml(u.full_name || "Unnamed")}</strong><br/><small class="muted">${escapeHtml(u.email || "")}</small></td>
                    <td>${escapeHtml(u.strand || "Not set")}</td>
                    <td><span class="pill">${escapeHtml(u.role)}</span></td>
                    <td>
                      <select data-role-user="${escapeHtml(u.id)}">
                        <option value="student" ${u.role === "student" ? "selected" : ""}>student</option>
                        <option value="faculty" ${u.role === "faculty" ? "selected" : ""}>faculty</option>
                        <option value="admin" ${u.role === "admin" ? "selected" : ""}>admin</option>
                      </select>
                    </td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>`;

      body.querySelectorAll("[data-role-user]").forEach((sel) => {
        sel.addEventListener("change", async () => {
          await db.updateProfile(sel.dataset.roleUser, { role: sel.value });
          showMessage(msg, "User role updated.", "success");
        });
      });
    } else if (state.adminTab === "reports") {
      const reports = await db.listOpenReports();
      body.innerHTML = reports.length
        ? `<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Type</th><th>Reason</th><th>Date</th><th>Action</th></tr></thead><tbody>${reports
            .map(
              (r) => `
              <tr>
                <td>${escapeHtml(r.target_type)}</td>
                <td>${escapeHtml(r.reason)}</td>
                <td>${new Date(r.created_at).toLocaleDateString()}</td>
                <td>
                  <button class="button button-secondary button-sm" type="button" data-resolve-report="${escapeHtml(r.id)}">Dismiss / Resolve</button>
                </td>
              </tr>`
            )
            .join("")}</tbody></table></div>`
        : `<p class="empty-box">No open content reports.</p>`;

      body.querySelectorAll("[data-resolve-report]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          await db.resolveReport(btn.dataset.resolveReport, "resolved");
          showMessage(msg, "Report marked resolved.", "success");
          renderAdminDashboard();
        });
      });
    } else if (state.adminTab === "analytics") {
      await renderRankings();
      body.innerHTML = $("rankings-content").outerHTML;
    }
  }

  function applyHomeFiltersAndOpenRepository() {
    const q = $("home-search-input").value.trim();
    const year = getSelectedYear("home-year-select", "home-year-custom");
    const course = $("home-course-select").value;
    const type = $("home-type-select").value;
    const category = $("home-category-select").value;

    $("search-input").value = q;
    $("strand-filter").value = course;
    $("type-filter").value = type;
    $("category-filter").value = category;

    if ($("home-year-select").value === "custom") {
      $("year-filter").value = "custom";
      $("year-custom-filter").hidden = false;
      $("year-custom-filter").value = year;
    } else {
      $("year-filter").value = year;
      $("year-custom-filter").hidden = true;
      $("year-custom-filter").value = "";
    }

    if (q) {
      $("sort-filter").value = "relevance";
      saveSearchQuery(q);
    }
    state.visibleCount = 10;
    setView("repository");
  }

  function wireEvents() {
    $("menu-toggle").addEventListener("click", () => {
      const nav = $("side-nav");
      const isCollapsed = nav.classList.toggle("collapsed");
      $("menu-toggle").setAttribute("aria-expanded", String(!isCollapsed));
      if (window.innerWidth <= 900) {
        $("nav-backdrop").hidden = isCollapsed;
      }
    });

    $("nav-backdrop").addEventListener("click", () => {
      $("side-nav").classList.add("collapsed");
      $("nav-backdrop").hidden = true;
      $("menu-toggle").setAttribute("aria-expanded", "false");
    });

    document.querySelectorAll("[data-view]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        $("account-menu").hidden = true;
        setView(btn.dataset.view);
      });
    });

    $("account-button").addEventListener("click", () => {
      const menu = $("account-menu");
      const next = menu.hidden;
      menu.hidden = !next;
      $("account-button").setAttribute("aria-expanded", String(next));
    });

    $("notif-button").addEventListener("click", () => {
      const pop = $("notif-popover");
      const next = pop.hidden;
      pop.hidden = !next;
      $("notif-button").setAttribute("aria-expanded", String(next));
    });

    $("notif-mark-all").addEventListener("click", async () => {
      if (!state.profile) return;
      await db.markAllNotificationsRead(state.profile.id);
      await refreshNotifications();
    });

    $("switch-auth-mode").addEventListener("click", () => {
      state.authMode = state.authMode === "signin" ? "signup" : "signin";
      const isSignIn = state.authMode === "signin";
      $("auth-title").textContent = isSignIn ? "Welcome Back!" : "Create Your ARCH Account";
      $("auth-eyebrow").textContent = isSignIn
        ? "Please enter your details to sign in"
        : "Register with your academic email address";
      $("sign-in-button").textContent = isSignIn ? "Sign In" : "Create Account";
      $("auth-switch-copy").innerHTML = isSignIn
        ? `New to ARCH? <button id="switch-auth-mode-inner" class="text-link" type="button">Create an account</button>`
        : `Already have an account? <button id="switch-auth-mode-inner" class="text-link" type="button">Sign in</button>`;
      $("switch-auth-mode-inner").addEventListener("click", () => $("switch-auth-mode").click());
    });

    $("auth-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = $("email").value.trim();
      const password = $("password").value;
      const msg = $("auth-message");
      showMessage(msg, "Please wait...");

      try {
        if (state.authMode === "signin") {
          const data = await db.signInWithEmail(email, password);
          await bootstrapApp(data.session);
        } else {
          const data = await db.signUpWithEmail(email, password);
          if (data.session) {
            await bootstrapApp(data.session);
          } else {
            showMessage(msg, "Account created! Please check your email to confirm your address, then sign in.", "success");
          }
        }
      } catch (err) {
        showMessage(msg, err.message || "Authentication failed.", "error");
      }
    });

    $("google-sign-in-button").addEventListener("click", async () => {
      try {
        await db.signInWithGoogle();
      } catch (err) {
        showMessage($("auth-message"), err.message || "Google sign-in failed.", "error");
      }
    });

    $("forgot-password").addEventListener("click", async () => {
      const email = $("email").value.trim();
      const msg = $("auth-message");
      if (!email) {
        showMessage(msg, "Enter your email address above first, then click Forgot Password.", "error");
        return;
      }
      try {
        await db.resetPassword(email);
        showMessage(msg, "Password reset instructions sent to your email.", "success");
      } catch (err) {
        showMessage(msg, err.message || "Unable to send reset email.", "error");
      }
    });

    $("complete-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = $("complete-message");
      const fullName = $("complete-name").value.trim();
      const strand = $("complete-strand").value;
      const gradeLevel = $("complete-grade").value.trim();
      const pw = $("complete-password").value;
      const pwConfirm = $("complete-password-confirm").value;

      if (pw && pw !== pwConfirm) {
        showMessage(msg, "Passwords do not match.", "error");
        return;
      }

      try {
        showMessage(msg, "Saving your profile...");
        if (pw) {
          await db.updatePassword(pw);
        }
        await db.upsertProfile({
          id: state.session.user.id,
          email: state.session.user.email,
          full_name: fullName,
          strand,
          grade_level: gradeLevel,
          registration_completed: true
        });
        await bootstrapApp(state.session);
      } catch (err) {
        showMessage(msg, err.message || "Could not complete registration.", "error");
      }
    });

    $("complete-cancel").addEventListener("click", async () => {
      await db.signOut();
      window.location.reload();
    });

    bindYearCombo("home-year-select", "home-year-custom");
    bindYearCombo("year-filter", "year-custom-filter", renderRepository);

    $("home-search-form").addEventListener("submit", (e) => {
      e.preventDefault();
      applyHomeFiltersAndOpenRepository();
    });

    ["home-course-select", "home-type-select", "home-category-select"].forEach((id) => {
      $(id).addEventListener("change", () => {
        if ($(id).value) applyHomeFiltersAndOpenRepository();
      });
    });

    $("home-year-select").addEventListener("change", () => {
      if ($("home-year-select").value && $("home-year-select").value !== "custom") {
        applyHomeFiltersAndOpenRepository();
      }
    });

    $("search-form").addEventListener("submit", (e) => {
      e.preventDefault();
      saveSearchQuery($("search-input").value);
      $("search-suggestions").hidden = true;
      renderRepository();
    });

    $("search-input").addEventListener("input", () => {
      const q = $("search-input").value.trim().toLowerCase();
      const box = $("search-suggestions");
      if (q.length < 2) {
        box.hidden = true;
      } else {
        const matches = state.papers
          .filter((p) => (p.title || "").toLowerCase().includes(q))
          .slice(0, 5);
        if (!matches.length) {
          box.hidden = true;
        } else {
          box.hidden = false;
          box.innerHTML = matches
            .map((m) => `<button class="suggestion-item" type="button" data-sug-title="${escapeHtml(m.title)}">${escapeHtml(m.title)}</button>`)
            .join("");
          box.querySelectorAll("[data-sug-title]").forEach((btn) => {
            btn.addEventListener("click", () => {
              $("search-input").value = btn.dataset.sugTitle;
              box.hidden = true;
              renderRepository();
            });
          });
        }
      }
      renderRepository();
    });

    ["category-filter", "strand-filter", "type-filter", "sort-filter"].forEach((id) => {
      $(id).addEventListener("change", renderRepository);
    });

    $("clear-filters").addEventListener("click", () => {
      $("search-input").value = "";
      $("category-filter").value = "";
      $("strand-filter").value = "";
      $("year-filter").value = "";
      $("year-custom-filter").hidden = true;
      $("year-custom-filter").value = "";
      $("type-filter").value = "";
      $("sort-filter").value = "newest";
      state.visibleCount = 10;
      renderRepository();
    });

    $("clear-history").addEventListener("click", () => {
      state.searchHistory = [];
      localStorage.removeItem("arch_search_history");
      renderSearchHistory();
    });

    $("load-more-btn").addEventListener("click", () => {
      state.visibleCount += 10;
      renderRepository();
    });

    $("details-back").addEventListener("click", () => setView("repository"));

    document.querySelectorAll("[data-yr-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-yr-tab]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const target = btn.dataset.yrTab;
        ["submissions", "bookmarks", "topics", "history"].forEach((t) => {
          $(`yr-${t}`).hidden = t !== target;
        });
      });
    });

    $("open-submit-modal").addEventListener("click", () => {
      $("submit-modal-overlay").hidden = false;
    });
    $("profile-submit-btn").addEventListener("click", () => {
      $("submit-modal-overlay").hidden = false;
    });
    $("close-submit-modal").addEventListener("click", () => ($("submit-modal-overlay").hidden = true));
    $("cancel-submit-btn").addEventListener("click", () => ($("submit-modal-overlay").hidden = true));

    $("close-template-modal").addEventListener("click", () => ($("template-modal-overlay").hidden = true));
    $("download-template-modal-btn").addEventListener("click", () => {
      const tpl = MANUSCRIPT_TEMPLATES.find((t) => t.id === state.activeTemplateId);
      downloadTemplateDoc(tpl);
    });

    $("profile-avatar-file").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const avatarUrl = await db.uploadAvatar(state.profile.id, file);
        state.profile = await db.updateProfile(state.profile.id, { avatar_url: avatarUrl });
        updateSidebarAccount();
        await renderProfilePage();
      } catch (err) {
        alert(err.message || "Could not upload profile photo.");
      } finally {
        e.target.value = "";
      }
    });

    $("sub-category").addEventListener("change", () => {
      const selected = state.categories.find((c) => c.name === $("sub-category").value);
      const subs = selected?.subcategories || [];
      $("sub-subcategory").innerHTML = `<option value="">Select Subcategory</option>` + subs.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join("");
    });

    $("submit-research-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = $("submit-research-msg");
      const file = $("sub-file").files[0];
      if (!file) {
        showMessage(msg, "Please attach your PDF document.", "error");
        return;
      }
      if (file.size > 20 * 1024 * 1024) {
        showMessage(msg, "PDF file must be 20 MB or smaller.", "error");
        return;
      }

      try {
        $("confirm-submit-btn").disabled = true;
        showMessage(msg, "Uploading PDF and submitting manuscript...");
        await db.submitResearch(
          {
            title: $("sub-title").value.trim(),
            authors: $("sub-authors").value.trim(),
            category: $("sub-category").value,
            subcategory: $("sub-subcategory").value || null,
            strand: $("sub-strand").value,
            academic_year: $("sub-year").value.trim(),
            research_type: $("sub-type").value,
            abstract: $("sub-abstract").value.trim(),
            objectives: $("sub-objectives").value.trim(),
            keywords: $("sub-keywords").value.trim(),
            authorized_to_publish: $("sub-authorize").checked,
            submitted_by: state.profile.id
          },
          file
        );
        $("submit-research-form").reset();
        $("submit-modal-overlay").hidden = true;
        if (state.currentView === "profile") {
          await renderProfilePage();
        } else {
          await renderYourResearch();
        }
      } catch (err) {
        showMessage(msg, err.message || "Submission failed.", "error");
      } finally {
        $("confirm-submit-btn").disabled = false;
      }
    });

    $("go-complete-profile").addEventListener("click", () => {
      setView("settings");
      $("settings-name").focus();
    });

    $("hub-verify-mobile-btn").addEventListener("click", openMobileVerificationModal);
    $("settings-verify-mobile-btn").addEventListener("click", openMobileVerificationModal);
    $("close-mobile-modal").addEventListener("click", () => ($("mobile-verify-overlay").hidden = true));

    $("mobile-send-code-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const msg = $("mobile-verify-msg");
      const normalized = normalizePhMobile($("mobile-number-input").value);
      if (!normalized) {
        showMessage(msg, "Enter a valid Philippine mobile number (e.g., 09171234567 or +639171234567).", "error");
        return;
      }

      const code = String(Math.floor(100000 + Math.random() * 900000));
      state.pendingMobileNumber = normalized;
      state.pendingMobileCode = code;

      $("mobile-code-demo-banner").innerHTML = `One-Time Passcode (OTP) for <strong>${escapeHtml(normalized)}</strong>: <strong>${code}</strong><br/><small>Prototype Environment: Enter the 6-digit code shown above to verify your number.</small>`;
      $("mobile-send-code-form").hidden = true;
      $("mobile-confirm-code-form").hidden = false;
      $("mobile-code-input").value = "";
      $("mobile-code-input").focus();
      showMessage(msg, "");
    });

    $("mobile-change-number-btn").addEventListener("click", () => {
      $("mobile-send-code-form").hidden = false;
      $("mobile-confirm-code-form").hidden = true;
      showMessage($("mobile-verify-msg"), "");
    });

    $("mobile-confirm-code-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = $("mobile-verify-msg");
      const entered = $("mobile-code-input").value.trim();

      if (!state.pendingMobileCode || entered !== state.pendingMobileCode) {
        showMessage(msg, "Invalid 6-digit verification code. Please check and try again.", "error");
        return;
      }

      try {
        showMessage(msg, "Verifying mobile number...");
        state.profile = await db.updateProfile(state.profile.id, {
          mobile_number: state.pendingMobileNumber,
          mobile_verified: true
        });
        state.pendingMobileCode = "";
        $("mobile-verify-overlay").hidden = true;

        if (state.currentView === "collaboration") {
          await renderCollaborationHub();
        } else if (state.currentView === "profile") {
          await renderProfilePage();
        } else if (state.currentView === "settings") {
          fillSettingsForm();
          showMessage($("settings-profile-msg"), "Mobile number verified! Collaboration Hub access is unlocked.", "success");
        }
      } catch (err) {
        const rawErr = String(err.message || "");
        if (rawErr.includes("23505") || rawErr.toLowerCase().includes("unique")) {
          showMessage(msg, "This mobile number is already verified on another ARCH account.", "error");
        } else {
          showMessage(msg, rawErr || "Could not verify mobile number.", "error");
        }
      }
    });

    $("accept-hub-rules").addEventListener("click", async () => {
      if (!getProfileCompletionStatus(state.profile).isComplete) {
        renderCollaborationHub();
        return;
      }
      state.profile = await db.updateProfile(state.profile.id, { hub_rules_accepted: true });
      await renderCollaborationHub();
    });

    $("hub-post-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!getProfileCompletionStatus(state.profile).isComplete) {
        renderCollaborationHub();
        return;
      }
      const msg = $("hub-message");
      try {
        await db.createHubPost({
          author_id: state.profile.id,
          title: $("hub-post-title").value.trim(),
          category: $("hub-post-category").value,
          resource_url: $("hub-post-resource").value.trim() || null,
          body: $("hub-post-body").value.trim()
        });
        $("hub-post-form").reset();
        showMessage(msg, "Question posted to the Collaboration Hub.", "success");
        await renderCollaborationHub();
      } catch (err) {
        showMessage(msg, err.message || "Unable to post question.", "error");
      }
    });

    $("hub-filter-category").addEventListener("change", renderHubFeed);
    $("hub-search-input").addEventListener("input", renderHubFeed);

    $("researcher-search").addEventListener("input", renderResearchers);
    $("researcher-strand-filter").addEventListener("change", renderResearchers);
    $("faculty-search").addEventListener("input", renderFaculty);

    $("settings-profile-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = $("settings-profile-msg");
      try {
        showMessage(msg, "Saving profile...");
        let avatarUrl = state.profile.avatar_url;
        const avatarFile = $("settings-avatar-input").files[0];
        if (avatarFile) {
          avatarUrl = await db.uploadAvatar(state.profile.id, avatarFile);
        }

        const interests = $("settings-interests")
          .value.split(",")
          .map((s) => s.trim())
          .filter(Boolean);

        state.profile = await db.updateProfile(state.profile.id, {
          full_name: $("settings-name").value.trim(),
          strand: $("settings-strand").value,
          grade_level: $("settings-grade").value.trim(),
          is_graduated: $("settings-graduated").checked,
          research_interests: interests,
          privacy_public: $("settings-privacy").checked,
          avatar_url: avatarUrl
        });

        updateSidebarAccount();
        state.researchers = [];
        const status = getProfileCompletionStatus(state.profile);
        showMessage(
          msg,
          status.isComplete
            ? "Profile updated! Collaboration Hub access is unlocked."
            : "Profile saved. Please also verify your mobile number to unlock the Collaboration Hub.",
          "success"
        );
      } catch (err) {
        showMessage(msg, err.message || "Failed to update profile.", "error");
      }
    });

    $("settings-notif-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = $("settings-notif-msg");
      try {
        state.profile = await db.updateProfile(state.profile.id, {
          notify_approvals: $("pref-approvals").checked,
          notify_levelup: $("pref-levelup").checked,
          notify_replies: $("pref-replies").checked
        });
        showMessage(msg, "Notification preferences saved.", "success");
      } catch (err) {
        showMessage(msg, err.message || "Failed to save preferences.", "error");
      }
    });

    $("settings-password-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = $("settings-password-msg");
      const p1 = $("settings-new-password").value;
      const p2 = $("settings-confirm-password").value;
      if (p1 !== p2) {
        showMessage(msg, "Passwords do not match.", "error");
        return;
      }
      try {
        await db.updatePassword(p1);
        $("settings-password-form").reset();
        showMessage(msg, "Password updated.", "success");
      } catch (err) {
        showMessage(msg, err.message || "Could not update password.", "error");
      }
    });

    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-admin-tab]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.adminTab = btn.dataset.adminTab;
        renderAdminDashboard();
      });
    });

    $("cite-close").addEventListener("click", () => ($("cite-overlay").hidden = true));
    document.querySelectorAll("[data-copy-target]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const text = $(btn.dataset.copyTarget).textContent;
        await navigator.clipboard.writeText(text);
        $("cite-feedback").textContent = "Citation copied to clipboard.";
      });
    });

    document.querySelectorAll("[data-legal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const info = LEGAL_CONTENT[btn.dataset.legal];
        if (!info) return;
        $("legal-title").textContent = info.title;
        $("legal-body").innerHTML = info.html;
        $("legal-overlay").hidden = false;
      });
    });
    $("legal-close").addEventListener("click", () => ($("legal-overlay").hidden = true));

    const openSignOut = () => ($("signout-overlay").hidden = false);
    $("menu-sign-out").addEventListener("click", openSignOut);
    $("settings-sign-out").addEventListener("click", openSignOut);
    $("signout-cancel").addEventListener("click", () => ($("signout-overlay").hidden = true));
    $("signout-confirm").addEventListener("click", async () => {
      await db.signOut();
      window.location.reload();
    });
  }

  async function init() {
    populateSelectOptions();
    renderTemplates();
    renderFaq();
    wireEvents();

    try {
      const session = await db.getSession();
      if (session) {
        await bootstrapApp(session);
      }
    } catch (err) {
      console.error("ARCH startup error:", err);
    }
  }

  init();
})();
