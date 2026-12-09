/* arch front-end controller
   reads supabase settings from js/supabase-config.js and helpers from js/db.js */

const $ = (id) => document.getElementById(id);
const DATA = window.ARCH_DATA;

const authPanel = $("auth-panel");
const completePanel = $("complete-panel");
const homePanel = $("home-panel");
const repositoryPanel = $("repository-panel");
const detailsPanel = $("details-panel");
const yourResearchPanel = $("your-research-panel");
const collaborationPanel = $("collaboration-panel");
const researchersPanel = $("researchers-panel");
const facultyPanel = $("faculty-panel");
const rankingsPanel = $("rankings-panel");
const faqPanel = $("faq-panel");
const settingsPanel = $("settings-panel");
const adminPanel = $("admin-panel");

const allMainPanels = [
  authPanel,
  completePanel,
  homePanel,
  repositoryPanel,
  detailsPanel,
  yourResearchPanel,
  collaborationPanel,
  researchersPanel,
  facultyPanel,
  rankingsPanel,
  faqPanel,
  settingsPanel,
  adminPanel
];

let supabaseClient = null;
let authMode = "signin";
let routedUserId = null;
let routeTicket = 0;
let currentUser = null;
let currentProfile = null;
let passwordAlreadySet = false;

let categoriesCache = [];
let bookmarkedIds = new Set();
let repoPageLimit = 12;
let lastRepoResults = [];
let activeCitePaper = null;
let lastFocus = null;

/* small helpers */

function setMessage(element, message, type = "") {
  if (!element) return;
  element.textContent = message;
  element.className = `message ${type}`.trim();
}

const authStorage = {
  getItem: (key) => ($("remember-me")?.checked ? localStorage : sessionStorage).getItem(key),
  setItem: (key, value) => ($("remember-me")?.checked ? localStorage : sessionStorage).setItem(key, value),
  removeItem: (key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  }
};

function displayName(user, profile) {
  return (
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "ARCH User"
  );
}

function hasEmailPassword(user) {
  const providers = user?.app_metadata?.providers || [user?.app_metadata?.provider];
  return providers.includes("email");
}

function hideAllPanels() {
  allMainPanels.forEach((panel) => {
    if (panel) panel.hidden = true;
  });
}

function populateSelectList(selectEl, items, firstLabel) {
  if (!selectEl) return;
  const current = selectEl.value;
  selectEl.replaceChildren();
  if (firstLabel !== null) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = firstLabel;
    selectEl.appendChild(opt);
  }
  items.forEach((item) => {
    const opt = document.createElement("option");
    opt.value = item;
    opt.textContent = item;
    selectEl.appendChild(opt);
  });
  if (items.includes(current)) selectEl.value = current;
}

function buildYearDropdown(selectEl, firstLabel) {
  const years = [];
  const currentYear = new Date().getFullYear();
  for (let y = currentYear; y >= 2010; y -= 1) {
    years.push(String(y));
  }
  years.push("custom");
  selectEl.replaceChildren();

  const first = document.createElement("option");
  first.value = "";
  first.textContent = firstLabel;
  selectEl.appendChild(first);

  years.forEach((yr) => {
    const opt = document.createElement("option");
    opt.value = yr;
    opt.textContent = yr === "custom" ? "Enter custom year..." : yr;
    selectEl.appendChild(opt);
  });
}

function initStaticDropdowns() {
  buildYearDropdown($("home-year-select"), "Year Published (All)");
  buildYearDropdown($("year-filter"), "All years");
  populateSelectList($("home-course-select"), DATA.COURSES_AND_STRANDS, "Courses / Strands (All)");
  populateSelectList($("strand-filter"), DATA.COURSES_AND_STRANDS, "All courses");
  populateSelectList($("researcher-strand-filter"), DATA.COURSES_AND_STRANDS, "All courses");
  populateSelectList($("complete-strand"), DATA.COURSES_AND_STRANDS, "Select your College or Strand");
  populateSelectList($("settings-strand"), DATA.COURSES_AND_STRANDS, "Select your College or Strand");
  populateSelectList($("sub-strand"), DATA.COURSES_AND_STRANDS, "Select Course / Strand");

  populateSelectList($("home-type-select"), DATA.RESEARCH_TYPES, "Research Type (All)");
  populateSelectList($("type-filter"), DATA.RESEARCH_TYPES, "All types");
  populateSelectList($("sub-type"), DATA.RESEARCH_TYPES, null);
}

/* authentication and session routing */

function showSignedOut(message = "") {
  const alreadyShowing = !authPanel.hidden;
  routedUserId = null;
  currentUser = null;
  currentProfile = null;
  passwordAlreadySet = false;
  document.body.classList.add("is-auth");
  $("header-actions").hidden = true;
  closeAccountMenu();
  setNav(false);
  hideAllPanels();
  authPanel.hidden = false;
  $("password").value = "";
  if (message || !alreadyShowing) setMessage($("auth-message"), message);
}

function showCompletion(user) {
  document.body.classList.add("is-auth");
  $("header-actions").hidden = true;
  setNav(false);
  hideAllPanels();
  completePanel.hidden = false;
  $("complete-email").textContent = user.email || "";
  $("complete-name").value = user.user_metadata?.full_name || user.user_metadata?.name || "";
  const needsPassword = !hasEmailPassword(user) && !passwordAlreadySet;
  $("complete-password-fields").hidden = !needsPassword;
  $("complete-password").required = needsPassword;
  $("complete-password-confirm").required = needsPassword;
  $("complete-password").value = "";
  $("complete-password-confirm").value = "";
  setMessage($("complete-message"), "");
}

function refreshSidebarUser() {
  if (!currentUser) return;
  const name = displayName(currentUser, currentProfile);
  const rank = DATA.computeRank(currentProfile?.helpfulness_points || 0);
  $("sidebar-user-name").textContent = name;
  $("sidebar-user-rank").textContent = `Level ${rank.level} · ${rank.points} pts`;
  $("sidebar-user-email").textContent = currentUser.email || "";

  const avatarEl = $("account-avatar");
  avatarEl.replaceChildren();
  if (currentProfile?.avatar_url) {
    const img = document.createElement("img");
    img.src = currentProfile.avatar_url;
    img.alt = name;
    avatarEl.appendChild(img);
  } else {
    avatarEl.textContent = name.trim().charAt(0).toUpperCase() || "A";
  }

  const isPrivileged = currentProfile?.role === "admin" || currentProfile?.role === "faculty";
  $("nav-admin").hidden = !isPrivileged;
}

async function showApp(user, profile) {
  hideAllPanels();
  document.body.classList.remove("is-auth");
  $("header-actions").hidden = false;
  refreshSidebarUser();
  setNav(window.matchMedia("(min-width: 901px)").matches);

  await Promise.all([loadCategories(), loadUserBookmarks(), loadNotifications()]);
  showView("home");
}

async function routeSession(session) {
  try {
    if (!session?.user) {
      showSignedOut();
      return;
    }
    const user = session.user;
    const ticket = ++routeTicket;

    const { data: profile, error } = await supabaseClient
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    if (ticket !== routeTicket) return;

    currentUser = user;
    routedUserId = user.id;

    if (error) {
      await supabaseClient.auth.signOut();
      showSignedOut(`We could not verify your ARCH account (${error.message}). Run supabase/arch_complete.sql first, then sign in again.`);
      return;
    }

    currentProfile = profile;
    if (profile?.registration_completed) {
      await showApp(user, profile);
    } else {
      showCompletion(user);
    }
  } catch (err) {
    console.error("routeSession error:", err);
    showSignedOut(`Something went wrong while opening your account: ${err?.message || err}`);
  }
}

/* navigation */

function showView(view) {
  if (!currentProfile?.registration_completed) return;
  hideAllPanels();

  const viewMap = {
    home: homePanel,
    repository: repositoryPanel,
    details: detailsPanel,
    "your-research": yourResearchPanel,
    collaboration: collaborationPanel,
    researchers: researchersPanel,
    faculty: facultyPanel,
    rankings: rankingsPanel,
    faq: faqPanel,
    settings: settingsPanel,
    admin: adminPanel
  };

  const target = viewMap[view] || homePanel;
  target.hidden = false;

  document.querySelectorAll(".nav-item").forEach((el) => {
    const active = el.dataset.view === view || (view === "details" && el.dataset.view === "repository");
    el.classList.toggle("active", active);
    if (active) el.setAttribute("aria-current", "page");
    else el.removeAttribute("aria-current");
  });

  window.scrollTo({ top: 0 });

  if (view === "home") loadHomeData();
  if (view === "repository") openRepository();
  if (view === "your-research") loadYourResearch();
  if (view === "collaboration") loadCollaborationHub();
  if (view === "researchers") loadResearchers();
  if (view === "faculty") loadFaculty();
  if (view === "rankings") loadRankings();
  if (view === "faq") renderFaq();
  if (view === "settings") populateSettingsForm();
  if (view === "admin") openAdminTab("submissions");
}

function setNav(open) {
  $("side-nav").classList.toggle("collapsed", !open);
  $("menu-toggle").setAttribute("aria-expanded", String(open));
  $("nav-backdrop").hidden = !(open && window.matchMedia("(max-width: 900px)").matches && !document.body.classList.contains("is-auth"));
}

function closeAccountMenu() {
  $("account-menu").hidden = true;
  $("account-button").setAttribute("aria-expanded", "false");
}

$("menu-toggle").addEventListener("click", () => setNav($("side-nav").classList.contains("collapsed")));
$("nav-backdrop").addEventListener("click", () => setNav(false));

document.querySelectorAll("[data-view]").forEach((el) => {
  el.addEventListener("click", () => {
    closeAccountMenu();
    showView(el.dataset.view);
    if (window.matchMedia("(max-width: 900px)").matches) setNav(false);
  });
});

$("account-button").addEventListener("click", (event) => {
  event.stopPropagation();
  const menu = $("account-menu");
  menu.hidden = !menu.hidden;
  $("account-button").setAttribute("aria-expanded", String(!menu.hidden));
});

document.addEventListener("click", (event) => {
  if (!$("account")?.contains(event.target)) closeAccountMenu();
  if (!$("notif-wrap")?.contains(event.target)) {
    $("notif-popover").hidden = true;
    $("notif-button").setAttribute("aria-expanded", "false");
  }
  if (!event.target.closest(".repo-search-wrap")) {
    $("search-suggestions").hidden = true;
  }
});

/* notifications bell */

$("notif-button").addEventListener("click", (event) => {
  event.stopPropagation();
  const pop = $("notif-popover");
  pop.hidden = !pop.hidden;
  $("notif-button").setAttribute("aria-expanded", String(!pop.hidden));
  if (!pop.hidden) loadNotifications();
});

$("notif-mark-all").addEventListener("click", async () => {
  if (!supabaseClient || !currentUser) return;
  await supabaseClient
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", currentUser.id)
    .eq("is_read", false);
  loadNotifications();
});

async function loadNotifications() {
  if (!supabaseClient || !currentUser) return;
  const { data, error } = await supabaseClient
    .from("notifications")
    .select("*")
    .eq("user_id", currentUser.id)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) return;
  const items = data || [];
  const unread = items.filter((n) => !n.is_read).length;
  const badge = $("notif-badge");
  badge.hidden = unread === 0;
  badge.textContent = String(unread);

  const list = $("notif-list");
  list.replaceChildren();
  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "notif-empty";
    empty.textContent = "No notifications yet.";
    list.appendChild(empty);
    return;
  }

  items.forEach((n) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `notif-item ${n.is_read ? "" : "unread"}`.trim();

    const title = document.createElement("strong");
    title.textContent = n.title;
    const body = document.createElement("span");
    body.textContent = n.body;
    const time = document.createElement("small");
    time.textContent = DATA.formatDate(n.created_at);

    btn.append(title, body, time);
    btn.addEventListener("click", async () => {
      if (!n.is_read) {
        await supabaseClient.from("notifications").update({ is_read: true }).eq("id", n.id);
        loadNotifications();
      }
      $("notif-popover").hidden = true;
      if (n.link_view) showView(n.link_view);
    });
    list.appendChild(btn);
  });
}

/* sign out confirmation modal */

function openSignOutModal() {
  closeAccountMenu();
  lastFocus = document.activeElement;
  $("signout-desc").textContent = "You will need to sign in again to access your ARCH account.";
  $("signout-overlay").hidden = false;
  $("signout-cancel").focus();
}

function closeSignOutModal() {
  $("signout-overlay").hidden = true;
  $("signout-confirm").disabled = false;
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
}

$("menu-sign-out").addEventListener("click", openSignOutModal);
$("complete-cancel").addEventListener("click", openSignOutModal);
$("settings-sign-out").addEventListener("click", openSignOutModal);
$("signout-cancel").addEventListener("click", closeSignOutModal);
$("signout-overlay").addEventListener("click", (event) => {
  if (event.target === $("signout-overlay")) closeSignOutModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeAccountMenu();
    $("notif-popover").hidden = true;
    $("cite-overlay").hidden = true;
    $("legal-overlay").hidden = true;
    $("submit-modal-overlay").hidden = true;
    if (!$("signout-overlay").hidden) closeSignOutModal();
  }
});

$("signout-confirm").addEventListener("click", async () => {
  if (!supabaseClient) return;
  $("signout-confirm").disabled = true;
  const { error } = await supabaseClient.auth.signOut();
  if (error) {
    $("signout-desc").textContent = `Could not sign out: ${error.message}`;
    $("signout-confirm").disabled = false;
    return;
  }
  $("signout-overlay").hidden = true;
  $("signout-confirm").disabled = false;
  showSignedOut();
});

/* sign in and account creation */

function updateAuthMode(mode) {
  authMode = mode;
  const isSignIn = mode === "signin";
  $("auth-eyebrow").textContent = isSignIn ? "Please enter your details to sign in" : "Create your account to get started";
  $("auth-title").textContent = isSignIn ? "Welcome Back!" : "Create Account";
  $("sign-in-button").textContent = isSignIn ? "Sign In" : "Sign Up";
  $("google-sign-in-button").querySelector("span").textContent = isSignIn ? "Sign in with Google" : "Sign up with Google";
  $("password").autocomplete = isSignIn ? "current-password" : "new-password";
  $("password").minLength = isSignIn ? 0 : 8;
  $("password").placeholder = isSignIn ? "Password" : "Password (at least 8 characters)";
  $("forgot-password").hidden = !isSignIn;
  $("auth-switch-copy").innerHTML = isSignIn
    ? 'New to ARCH? <button id="switch-auth-mode" class="text-link" type="button">Create an account</button>'
    : 'Already have an account? <button id="switch-auth-mode" class="text-link" type="button">Sign in</button>';
  setMessage($("auth-message"), "");
}

$("auth-switch-copy").addEventListener("click", (event) => {
  if (event.target.closest("#switch-auth-mode")) updateAuthMode(authMode === "signin" ? "signup" : "signin");
});

$("auth-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseClient) {
    setMessage($("auth-message"), "ARCH is not connected to Supabase yet. Check js/supabase-config.js.", "error");
    return;
  }
  const email = $("email").value.trim();
  const password = $("password").value;
  const button = $("sign-in-button");
  button.disabled = true;
  setMessage($("auth-message"), authMode === "signin" ? "Signing in..." : "Creating your account...");

  if (authMode === "signin") {
    const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
    button.disabled = false;
    if (error) {
      const wrong = /invalid login credentials/i.test(error.message);
      setMessage(
        $("auth-message"),
        wrong ? "Incorrect email or password. If you registered with Google, use Sign in with Google." : error.message,
        "error"
      );
    }
    return;
  }

  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: window.location.origin + window.location.pathname }
  });
  button.disabled = false;

  if (error) {
    setMessage($("auth-message"), error.message, "error");
  } else if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    setMessage($("auth-message"), "An account with this email already exists. Sign in instead.", "error");
  } else if (!data.session) {
    setMessage($("auth-message"), "Account created. Check your email to confirm it, then sign in.", "success");
  }
});

$("forgot-password").addEventListener("click", async () => {
  if (!supabaseClient) return;
  const email = $("email").value.trim();
  if (!email) {
    setMessage($("auth-message"), "Enter your email address first, then select Forgot Password.", "error");
    $("email").focus();
    return;
  }
  setMessage($("auth-message"), "Sending password reset email...");
  const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + window.location.pathname
  });
  if (error) setMessage($("auth-message"), error.message, "error");
  else setMessage($("auth-message"), "If an account exists for that email, a password reset link has been sent.", "success");
});

$("google-sign-in-button").addEventListener("click", async () => {
  if (!supabaseClient) return;
  setMessage($("auth-message"), "Redirecting to Google...");
  const { error } = await supabaseClient.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: window.location.origin + window.location.pathname }
  });
  if (error) setMessage($("auth-message"), error.message, "error");
});

/* first-time registration completion */

$("complete-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseClient || !currentUser) return;

  const fullName = $("complete-name").value.trim().replace(/\s+/g, " ");
  const strand = $("complete-strand").value;
  const gradeLevel = $("complete-grade").value.trim();
  const needsPassword = !$("complete-password-fields").hidden;
  const password = $("complete-password").value;

  if (fullName.length < 2) return setMessage($("complete-message"), "Please enter your full name.", "error");
  if (!strand) return setMessage($("complete-message"), "Please select your college or strand.", "error");
  if (needsPassword) {
    if (password.length < 8) return setMessage($("complete-message"), "Your password must be at least 8 characters.", "error");
    if (password !== $("complete-password-confirm").value) return setMessage($("complete-message"), "The two passwords do not match.", "error");
  }

  const button = $("complete-submit");
  button.disabled = true;
  setMessage($("complete-message"), "Saving your account...");

  const update = { data: { full_name: fullName } };
  if (needsPassword) update.password = password;
  const { error: updateError } = await supabaseClient.auth.updateUser(update);
  if (updateError) {
    button.disabled = false;
    return setMessage($("complete-message"), updateError.message, "error");
  }
  if (needsPassword) passwordAlreadySet = true;

  const { data: profile, error: profileError } = await supabaseClient
    .from("profiles")
    .upsert(
      {
        id: currentUser.id,
        email: currentUser.email,
        full_name: fullName,
        strand,
        grade_level: gradeLevel,
        registration_completed: true,
        updated_at: new Date().toISOString()
      },
      { onConflict: "id" }
    )
    .select("*")
    .single();

  button.disabled = false;
  if (profileError) {
    return setMessage($("complete-message"), `Could not save your profile: ${profileError.message}`, "error");
  }
  currentProfile = profile;
  await showApp(currentUser, profile);
});

/* categories and bookmarks cache */

async function loadCategories() {
  const { data, error } = await supabaseClient
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });

  categoriesCache = !error && data?.length ? data : DATA.DEFAULT_CATEGORIES;
  const names = categoriesCache.map((c) => c.name);
  populateSelectList($("category-filter"), names, "All categories");
  populateSelectList($("sub-category"), names, "Select Category");
  populateSelectList($("hub-post-category"), names, "General Research");
  populateSelectList($("hub-filter-category"), names, "All Topics");
}

async function loadUserBookmarks() {
  if (!currentUser) return;
  const { data } = await supabaseClient
    .from("bookmarks")
    .select("research_id")
    .eq("user_id", currentUser.id);

  bookmarkedIds = new Set((data || []).map((row) => row.research_id));
}

async function toggleBookmark(researchId, buttonEl) {
  if (!currentUser) return;
  const isSaved = bookmarkedIds.has(researchId);
  if (isSaved) {
    await supabaseClient.from("bookmarks").delete().eq("user_id", currentUser.id).eq("research_id", researchId);
    bookmarkedIds.delete(researchId);
  } else {
    await supabaseClient.from("bookmarks").insert({ user_id: currentUser.id, research_id: researchId });
    bookmarkedIds.add(researchId);
  }
  if (buttonEl) {
    buttonEl.textContent = bookmarkedIds.has(researchId) ? "Saved" : "Save";
    buttonEl.classList.toggle("button-primary", bookmarkedIds.has(researchId));
    buttonEl.classList.toggle("button-outline", !bookmarkedIds.has(researchId));
  }
}

/* citation modal */

async function openCitationModal(paper, countBadgeEl) {
  activeCitePaper = paper;
  const cites = DATA.buildCitations(paper);
  $("cite-apa").textContent = cites.apa;
  $("cite-mla").textContent = cites.mla;
  $("cite-chicago").textContent = cites.chicago;
  setMessage($("cite-feedback"), "");
  $("cite-overlay").hidden = false;

  const { data: updatedCount } = await supabaseClient.rpc("increment_research_citation", { paper_id: paper.id });
  if (typeof updatedCount === "number" && updatedCount > 0) {
    paper.citation_count = updatedCount;
    if (countBadgeEl) countBadgeEl.textContent = `Cited ${updatedCount} ${updatedCount === 1 ? "time" : "times"}`;
  }
}

$("cite-close").addEventListener("click", () => ($("cite-overlay").hidden = true));
$("cite-overlay").addEventListener("click", (e) => {
  if (e.target === $("cite-overlay")) $("cite-overlay").hidden = true;
});

document.querySelectorAll("[data-copy-target]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const text = $(btn.dataset.copyTarget)?.textContent || "";
    await navigator.clipboard.writeText(text);
    setMessage($("cite-feedback"), "Citation copied to clipboard.", "success");
  });
});

/* homepage sections */

$("home-year-select").addEventListener("change", () => {
  const custom = $("home-year-custom");
  const isCustom = $("home-year-select").value === "custom";
  custom.hidden = !isCustom;
  if (isCustom) custom.focus();
});

$("home-search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  $("search-input").value = $("home-search-input").value.trim();
  $("strand-filter").value = $("home-course-select").value;
  $("type-filter").value = $("home-type-select").value;

  const homeYear = $("home-year-select").value;
  if (homeYear === "custom") {
    $("year-filter").value = "custom";
    $("year-custom-filter").hidden = false;
    $("year-custom-filter").value = $("home-year-custom").value;
  } else {
    $("year-filter").value = homeYear;
    $("year-custom-filter").hidden = true;
    $("year-custom-filter").value = "";
  }
  showView("repository");
});

async function loadHomeData() {
  if (!supabaseClient) return;
  const { data: approvedPapers } = await supabaseClient
    .from("research")
    .select("*")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(500);

  const papers = approvedPapers || [];
  renderHomeCategories(papers);
  renderFeaturedResearch(papers);
  renderPopularTopics(papers);
  renderRecentlyAdded(papers);
  renderExploreByCourses(papers);
}

function renderHomeCategories(papers) {
  const grid = $("home-categories-grid");
  grid.replaceChildren();

  const counts = new Map();
  papers.forEach((p) => {
    if (p.category) counts.set(p.category, (counts.get(p.category) || 0) + 1);
  });

  categoriesCache.forEach((cat) => {
    const count = counts.get(cat.name) || 0;
    const card = document.createElement("button");
    card.type = "button";
    card.className = "category-card";

    const top = document.createElement("div");
    top.className = "cat-top";
    const icon = document.createElement("span");
    icon.className = "cat-icon";
    icon.innerHTML = DATA.CATEGORY_ICONS[cat.icon_key] || DATA.CATEGORY_ICONS.book;

    const badge = document.createElement("span");
    badge.className = "cat-count";
    badge.textContent = `${count} ${count === 1 ? "paper" : "papers"}`;
    top.append(icon, badge);

    const title = document.createElement("h3");
    title.textContent = cat.name;
    const desc = document.createElement("p");
    desc.textContent = cat.description || "";

    card.append(top, title, desc);
    card.addEventListener("click", () => {
      $("search-input").value = "";
      $("strand-filter").value = "";
      $("year-filter").value = "";
      $("type-filter").value = "";
      $("category-filter").value = cat.name;
      showView("repository");
    });
    grid.appendChild(card);
  });
}

function renderFeaturedResearch(papers) {
  const grid = $("featured-research");
  grid.replaceChildren();
  const featured = papers.filter((p) => p.is_featured).slice(0, 4);

  if (!featured.length) {
    const empty = document.createElement("p");
    empty.className = "empty-box";
    empty.textContent = "No featured research available yet.";
    grid.appendChild(empty);
    return;
  }

  featured.forEach((paper) => {
    const card = document.createElement("article");
    card.className = "featured-card";

    const meta = document.createElement("div");
    meta.className = "card-meta";
    [paper.category, paper.academic_year].filter(Boolean).forEach((val) => {
      const pill = document.createElement("span");
      pill.className = "pill";
      pill.textContent = val;
      meta.appendChild(pill);
    });

    const title = document.createElement("h3");
    title.textContent = paper.title;

    const authors = document.createElement("p");
    authors.className = "card-authors";
    authors.textContent = paper.authors ? `By ${paper.authors}` : "Authors not listed";

    const abstract = document.createElement("p");
    abstract.className = "card-abstract";
    const preview = (paper.abstract || "No abstract available.").slice(0, 170);
    abstract.textContent = preview.length === 170 ? `${preview}...` : preview;

    const footer = document.createElement("div");
    footer.className = "featured-footer";

    const viewBtn = document.createElement("button");
    viewBtn.type = "button";
    viewBtn.className = "button button-primary button-sm";
    viewBtn.textContent = "View Research";
    viewBtn.addEventListener("click", () => openResearchDetails(paper));

    const citeCount = document.createElement("span");
    citeCount.className = "citation-badge";
    const num = paper.citation_count || 0;
    citeCount.textContent = `Cited ${num} ${num === 1 ? "time" : "times"}`;

    footer.append(viewBtn, citeCount);
    card.append(meta, title, authors, abstract, footer);
    grid.appendChild(card);
  });
}

function renderPopularTopics(papers) {
  const grid = $("popular-topics");
  grid.replaceChildren();

  const activity = new Map();
  papers.forEach((p) => {
    const topic = (p.subcategory || p.category || "").trim();
    if (!topic) return;
    const prev = activity.get(topic) || { count: 0, score: 0 };
    prev.count += 1;
    prev.score += 1 + (p.view_count || 0) + (p.citation_count || 0) * 2;
    activity.set(topic, prev);
  });

  const ranked = [...activity.entries()]
    .sort((a, b) => b[1].score - a[1].score)
    .slice(0, 8);

  if (!ranked.length) {
    const empty = document.createElement("p");
    empty.className = "empty-box";
    empty.textContent = "Popular topics will appear here once research papers are published.";
    grid.appendChild(empty);
    return;
  }

  ranked.forEach(([topic, info]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "topic-card";
    const title = document.createElement("strong");
    title.textContent = topic;
    const count = document.createElement("span");
    count.textContent = `${info.count} related ${info.count === 1 ? "study" : "studies"}`;
    btn.append(title, count);
    btn.addEventListener("click", () => {
      $("search-input").value = topic;
      $("category-filter").value = "";
      $("strand-filter").value = "";
      showView("repository");
    });
    grid.appendChild(btn);
  });
}

function renderRecentlyAdded(papers) {
  const grid = $("recent-research");
  grid.replaceChildren();
  const recent = papers.slice(0, 4);

  if (!recent.length) {
    const empty = document.createElement("p");
    empty.className = "empty-box";
    empty.textContent = "No approved research papers have been published yet.";
    grid.appendChild(empty);
    return;
  }

  recent.forEach((paper) => {
    grid.appendChild(createResearchCard(paper, "", true));
  });
}

function renderExploreByCourses(papers) {
  const grid = $("home-courses-grid");
  grid.replaceChildren();

  const counts = new Map();
  papers.forEach((p) => {
    if (p.strand) counts.set(p.strand, (counts.get(p.strand) || 0) + 1);
  });

  DATA.COURSES_AND_STRANDS.forEach((course) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "course-card";
    const label = document.createElement("span");
    label.textContent = course;
    const pill = document.createElement("span");
    pill.className = "pill";
    pill.textContent = String(counts.get(course) || 0);
    btn.append(label, pill);

    btn.addEventListener("click", () => {
      $("search-input").value = "";
      $("category-filter").value = "";
      $("year-filter").value = "";
      $("type-filter").value = "";
      $("strand-filter").value = course;
      showView("repository");
    });
    grid.appendChild(btn);
  });
}

/* research repository */

async function openRepository() {
  repoPageLimit = 12;
  renderSearchHistory();
  await Promise.all([loadRepositoryStats(), loadResearch()]);
}

async function loadRepositoryStats() {
  const [{ count: paperCount }, { data: approvedRows }, { count: researcherCount }] = await Promise.all([
    supabaseClient.from("research").select("id", { count: "exact", head: true }).eq("status", "approved"),
    supabaseClient.from("research").select("subcategory, category").eq("status", "approved"),
    supabaseClient.from("profiles").select("id", { count: "exact", head: true }).eq("registration_completed", true)
  ]);

  const distinctTopics = new Set(
    (approvedRows || []).map((r) => r.subcategory || r.category).filter(Boolean)
  );

  $("stat-papers").textContent = String(paperCount || 0);
  $("stat-topics").textContent = String(distinctTopics.size);
  $("stat-researchers").textContent = String(researcherCount || 0);
  $("stat-categories").textContent = String(categoriesCache.length || 9);
}

$("year-filter").addEventListener("change", () => {
  const custom = $("year-custom-filter");
  const isCustom = $("year-filter").value === "custom";
  custom.hidden = !isCustom;
  if (isCustom) custom.focus();
  else loadResearch();
});

$("year-custom-filter").addEventListener("change", loadResearch);
["strand-filter", "category-filter", "type-filter", "sort-filter"].forEach((id) => {
  $(id).addEventListener("change", () => {
    repoPageLimit = 12;
    loadResearch();
  });
});

$("clear-filters").addEventListener("click", () => {
  $("search-input").value = "";
  $("strand-filter").value = "";
  $("year-filter").value = "";
  $("year-custom-filter").hidden = true;
  $("year-custom-filter").value = "";
  $("category-filter").value = "";
  $("type-filter").value = "";
  $("sort-filter").value = "newest";
  repoPageLimit = 12;
  loadResearch();
});

$("search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  $("search-suggestions").hidden = true;
  const term = $("search-input").value.trim();
  if (term) saveSearchHistory(term);
  repoPageLimit = 12;
  loadResearch();
});

$("search-input").addEventListener("input", () => {
  const term = $("search-input").value.trim().toLowerCase();
  const box = $("search-suggestions");
  if (term.length < 2 || !lastRepoResults.length) {
    box.hidden = true;
    return;
  }
  const matches = lastRepoResults
    .filter((p) => p.title?.toLowerCase().includes(term) || p.keywords?.toLowerCase().includes(term))
    .slice(0, 5);

  box.replaceChildren();
  if (!matches.length) {
    box.hidden = true;
    return;
  }
  matches.forEach((m) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "suggestion-item";
    item.textContent = m.title;
    item.addEventListener("click", () => {
      $("search-input").value = m.title;
      box.hidden = true;
      loadResearch();
    });
    box.appendChild(item);
  });
  box.hidden = false;
});

function saveSearchHistory(term) {
  const key = `arch_search_history_${currentUser?.id || "guest"}`;
  const existing = JSON.parse(localStorage.getItem(key) || "[]").filter((t) => t.toLowerCase() !== term.toLowerCase());
  existing.unshift(term);
  localStorage.setItem(key, JSON.stringify(existing.slice(0, 6)));
  renderSearchHistory();
}

function renderSearchHistory() {
  const key = `arch_search_history_${currentUser?.id || "guest"}`;
  const history = JSON.parse(localStorage.getItem(key) || "[]");
  const bar = $("search-history-bar");
  const chips = $("search-history-chips");
  chips.replaceChildren();

  if (!history.length) {
    bar.hidden = true;
    return;
  }
  bar.hidden = false;
  history.forEach((term) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip-btn";
    chip.textContent = term;
    chip.addEventListener("click", () => {
      $("search-input").value = term;
      loadResearch();
    });
    chips.appendChild(chip);
  });
}

$("clear-history").addEventListener("click", () => {
  const key = `arch_search_history_${currentUser?.id || "guest"}`;
  localStorage.removeItem(key);
  renderSearchHistory();
});

$("load-more-btn").addEventListener("click", () => {
  repoPageLimit += 12;
  loadResearch();
});

async function loadResearch() {
  if (!supabaseClient) return;
  const resultsContainer = $("research-results");
  setMessage($("repository-message"), "Loading research...");
  resultsContainer.replaceChildren();

  const sortMode = $("sort-filter").value;
  let query = supabaseClient
    .from("research")
    .select("*", { count: "exact" })
    .eq("status", "approved");

  const searchTerm = $("search-input").value.trim();
  const strand = $("strand-filter").value;
  const category = $("category-filter").value;
  const researchType = $("type-filter").value;
  const yearSelect = $("year-filter").value;
  const effectiveYear = yearSelect === "custom" ? $("year-custom-filter").value.trim() : yearSelect;

  if (searchTerm) {
    query = query.textSearch("search_document", searchTerm, { type: "websearch", config: "english" });
  }
  if (strand) query = query.eq("strand", strand);
  if (category) query = query.eq("category", category);
  if (researchType) query = query.eq("research_type", researchType);
  if (effectiveYear) query = query.eq("academic_year", effectiveYear);

  if (sortMode === "oldest") query = query.order("created_at", { ascending: true });
  else if (sortMode === "alpha") query = query.order("title", { ascending: true });
  else if (sortMode === "cited") query = query.order("citation_count", { ascending: false });
  else query = query.order("created_at", { ascending: false });

  query = query.limit(repoPageLimit);

  const { data, count, error } = await query;
  if (error) {
    setMessage($("repository-message"), `Search error: ${error.message}`, "error");
    $("result-count").textContent = "Search unavailable";
    return;
  }

  lastRepoResults = data || [];
  const total = count ?? lastRepoResults.length;
  $("result-count").textContent = `${total} matching ${total === 1 ? "study" : "studies"}`;
  setMessage($("repository-message"), "");
  $("pagination-wrap").hidden = total <= lastRepoResults.length;

  if (!lastRepoResults.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No approved research matched your filters. Try another keyword or clear filters.";
    resultsContainer.appendChild(empty);
    return;
  }

  lastRepoResults.forEach((paper) => {
    resultsContainer.appendChild(createResearchCard(paper, searchTerm, false));
  });
}

function createResearchCard(paper, highlightTerm = "", compactHome = false) {
  const card = document.createElement("article");
  card.className = "research-card";

  const meta = document.createElement("div");
  meta.className = "card-meta";
  [paper.category, paper.strand, paper.academic_year, paper.research_type]
    .filter(Boolean)
    .forEach((val) => {
      const pill = document.createElement("span");
      pill.className = "pill";
      pill.textContent = val;
      meta.appendChild(pill);
    });

  const titleBtn = document.createElement("button");
  titleBtn.type = "button";
  titleBtn.className = "card-title-link";
  DATA.appendHighlightedText(titleBtn, paper.title, highlightTerm);
  titleBtn.addEventListener("click", () => openResearchDetails(paper));

  const authors = document.createElement("p");
  authors.className = "card-authors";
  const dateLabel = paper.publication_date ? ` · ${DATA.formatDate(paper.publication_date)}` : "";
  authors.textContent = `${paper.authors ? `By ${paper.authors}` : "Authors not listed"}${compactHome ? dateLabel : ""}`;

  card.append(meta, titleBtn, authors);

  if (!compactHome) {
    const abstract = document.createElement("p");
    abstract.className = "card-abstract";
    const snippet = (paper.abstract || "No abstract added yet.").slice(0, 210);
    DATA.appendHighlightedText(abstract, snippet.length === 210 ? `${snippet}...` : snippet, highlightTerm);
    card.appendChild(abstract);

    if (paper.keywords) {
      const kw = document.createElement("p");
      kw.className = "card-keywords";
      kw.textContent = `Keywords: ${paper.keywords}`;
      card.appendChild(kw);
    }
  }

  const footer = document.createElement("div");
  footer.className = "card-footer-row";

  const actions = document.createElement("div");
  actions.className = "card-actions";

  const detailsBtn = document.createElement("button");
  detailsBtn.type = "button";
  detailsBtn.className = "button button-secondary button-sm";
  detailsBtn.textContent = "View Details";
  detailsBtn.addEventListener("click", () => openResearchDetails(paper));

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  const isSaved = bookmarkedIds.has(paper.id);
  saveBtn.className = `button button-sm ${isSaved ? "button-primary" : "button-outline"}`;
  saveBtn.textContent = isSaved ? "Saved" : "Save";
  saveBtn.addEventListener("click", () => toggleBookmark(paper.id, saveBtn));

  const citeCount = document.createElement("span");
  citeCount.className = "citation-badge";
  const cNum = paper.citation_count || 0;
  citeCount.textContent = `Cited ${cNum} ${cNum === 1 ? "time" : "times"}`;

  const citeBtn = document.createElement("button");
  citeBtn.type = "button";
  citeBtn.className = "button button-outline button-sm";
  citeBtn.textContent = "Cite";
  citeBtn.addEventListener("click", () => openCitationModal(paper, citeCount));

  actions.append(detailsBtn, saveBtn, citeBtn);
  footer.append(actions, citeCount);
  card.appendChild(footer);
  return card;
}

/* full research details page */

$("details-back").addEventListener("click", () => showView("repository"));

async function openResearchDetails(paper) {
  showView("details");
  recordRecentlyVisited(paper);
  supabaseClient.rpc("increment_research_view", { paper_id: paper.id });

  const container = $("details-content");
  container.replaceChildren();

  const meta = document.createElement("div");
  meta.className = "card-meta";
  [paper.category, paper.subcategory, paper.strand, paper.academic_year, paper.research_type]
    .filter(Boolean)
    .forEach((val) => {
      const pill = document.createElement("span");
      pill.className = "pill";
      pill.textContent = val;
      meta.appendChild(pill);
    });

  const title = document.createElement("h2");
  title.textContent = paper.title;

  const authors = document.createElement("p");
  authors.className = "card-authors";
  authors.textContent = `Authors: ${paper.authors || "Not listed"} · Published ${DATA.formatDate(paper.publication_date || paper.created_at)}`;

  const actionRow = document.createElement("div");
  actionRow.className = "card-actions";

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  const isSaved = bookmarkedIds.has(paper.id);
  saveBtn.className = `button button-sm ${isSaved ? "button-primary" : "button-outline"}`;
  saveBtn.textContent = isSaved ? "Saved to Bookmarks" : "Bookmark Paper";
  saveBtn.addEventListener("click", () => toggleBookmark(paper.id, saveBtn));

  const favTopicBtn = document.createElement("button");
  favTopicBtn.type = "button";
  favTopicBtn.className = "button button-outline button-sm";
  favTopicBtn.textContent = `Follow Topic: ${paper.subcategory || paper.category || "General"}`;
  favTopicBtn.addEventListener("click", () => saveFavoriteTopic(paper.subcategory || paper.category, favTopicBtn));

  const citeBadge = document.createElement("span");
  citeBadge.className = "citation-badge";
  citeBadge.textContent = `Cited ${paper.citation_count || 0} times`;

  const citeBtn = document.createElement("button");
  citeBtn.type = "button";
  citeBtn.className = "button button-secondary button-sm";
  citeBtn.textContent = "Cite Study";
  citeBtn.addEventListener("click", () => openCitationModal(paper, citeBadge));

  actionRow.append(saveBtn, favTopicBtn, citeBtn, citeBadge);

  const absSec = document.createElement("div");
  absSec.className = "details-section";
  absSec.innerHTML = "<h3>Abstract</h3>";
  const absP = document.createElement("p");
  absP.textContent = paper.abstract || "No abstract provided.";
  absSec.appendChild(absP);

  const objSec = document.createElement("div");
  objSec.className = "details-section";
  objSec.innerHTML = "<h3>Research Objectives</h3>";
  const objP = document.createElement("p");
  objP.textContent = paper.objectives || "Objectives were not separately recorded for this entry.";
  objSec.appendChild(objP);

  const kwSec = document.createElement("div");
  kwSec.className = "details-section";
  kwSec.innerHTML = "<h3>Keywords</h3>";
  const kwP = document.createElement("p");
  kwP.textContent = paper.keywords || "None listed";
  kwSec.appendChild(kwP);

  container.append(meta, title, authors, actionRow, absSec, objSec, kwSec);

  if (paper.document_path) {
    const docSec = document.createElement("div");
    docSec.className = "details-section";
    docSec.innerHTML = "<h3>Authorized Document Preview</h3>";
    const { data, error } = await supabaseClient.storage.from("research-documents").createSignedUrl(paper.document_path, 300);
    if (!error && data?.signedUrl) {
      const openLink = document.createElement("a");
      openLink.href = data.signedUrl;
      openLink.target = "_blank";
      openLink.rel = "noopener noreferrer";
      openLink.className = "button button-primary button-sm";
      openLink.textContent = "Open / Download PDF";
      openLink.style.marginBottom = "12px";

      const frame = document.createElement("iframe");
      frame.className = "pdf-viewer-frame";
      frame.src = data.signedUrl;
      frame.title = paper.title;
      docSec.append(openLink, frame);
    } else {
      const warn = document.createElement("p");
      warn.className = "muted";
      warn.textContent = "Document preview is currently unavailable or restricted.";
      docSec.appendChild(warn);
    }
    container.appendChild(docSec);
  }

  loadRelatedStudies(paper);
}

async function loadRelatedStudies(paper) {
  const grid = $("related-research-grid");
  grid.replaceChildren();
  const { data } = await supabaseClient
    .from("research")
    .select("*")
    .eq("status", "approved")
    .neq("id", paper.id)
    .or(`category.eq."${paper.category}",strand.eq."${paper.strand}"`)
    .limit(4);

  if (!data?.length) {
    const empty = document.createElement("p");
    empty.className = "empty-box";
    empty.textContent = "No related studies found yet. This topic represents an open research opportunity.";
    grid.appendChild(empty);
    return;
  }
  data.forEach((rel) => grid.appendChild(createResearchCard(rel, "", true)));
}

function recordRecentlyVisited(paper) {
  const key = `arch_recent_${currentUser?.id || "guest"}`;
  const list = JSON.parse(localStorage.getItem(key) || "[]").filter((item) => item.id !== paper.id);
  list.unshift({
    id: paper.id,
    title: paper.title,
    authors: paper.authors,
    category: paper.category,
    academic_year: paper.academic_year
  });
  localStorage.setItem(key, JSON.stringify(list.slice(0, 12)));
}

async function saveFavoriteTopic(topic, btnEl) {
  if (!topic || !currentUser || !currentProfile) return;
  const current = new Set(currentProfile.favorite_topics || []);
  current.add(topic);
  const updated = [...current];
  const { error } = await supabaseClient
    .from("profiles")
    .update({ favorite_topics: updated })
    .eq("id", currentUser.id);
  if (!error) {
    currentProfile.favorite_topics = updated;
    if (btnEl) btnEl.textContent = "Topic Saved";
  }
}

/* your research workspace and paper submission */

$("open-submit-modal").addEventListener("click", () => {
  setMessage($("submit-research-msg"), "");
  $("submit-research-form").reset();
  $("submit-modal-overlay").hidden = false;
});

$("close-submit-modal").addEventListener("click", () => ($("submit-modal-overlay").hidden = true));
$("cancel-submit-btn").addEventListener("click", () => ($("submit-modal-overlay").hidden = true));

$("sub-category").addEventListener("change", () => {
  const selected = $("sub-category").value;
  const found = categoriesCache.find((c) => c.name === selected);
  populateSelectList($("sub-subcategory"), found?.subcategories || [], "Select Subcategory");
});

$("submit-research-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseClient || !currentUser) return;

  const file = $("sub-file").files?.[0];
  if (!file) return setMessage($("submit-research-msg"), "Please attach your research PDF.", "error");
  if (file.size > 20 * 1024 * 1024) return setMessage($("submit-research-msg"), "PDF file must be under 20 MB.", "error");

  const btn = $("confirm-submit-btn");
  btn.disabled = true;
  setMessage($("submit-research-msg"), "Uploading PDF and submitting research...");

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storagePath = `pending/${currentUser.id}/${Date.now()}_${safeName}`;

  const { error: uploadError } = await supabaseClient.storage
    .from("research-documents")
    .upload(storagePath, file, { contentType: "application/pdf" });

  if (uploadError) {
    btn.disabled = false;
    return setMessage($("submit-research-msg"), `Upload failed: ${uploadError.message}`, "error");
  }

  const { error: insertError } = await supabaseClient.from("research").insert({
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
    document_path: storagePath,
    submitted_by: currentUser.id,
    authorized_to_publish: $("sub-authorize").checked,
    status: "pending"
  });

  btn.disabled = false;
  if (insertError) {
    return setMessage($("submit-research-msg"), `Submission error: ${insertError.message}`, "error");
  }

  $("submit-modal-overlay").hidden = true;
  loadYourResearch();
});

document.querySelectorAll("[data-yr-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-yr-tab]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const target = btn.dataset.yrTab;
    ["submissions", "bookmarks", "topics", "history"].forEach((pane) => {
      $(`yr-${pane}`).hidden = pane !== target;
    });
  });
});

async function loadYourResearch() {
  if (!currentUser || !currentProfile) return;
  const rank = DATA.computeRank(currentProfile.helpfulness_points || 0);
  const banner = $("workspace-profile-card");
  banner.replaceChildren();

  const left = document.createElement("div");
  left.className = "profile-banner-left";
  const av = document.createElement("div");
  av.className = "profile-lg-avatar";
  if (currentProfile.avatar_url) {
    const img = document.createElement("img");
    img.src = currentProfile.avatar_url;
    img.alt = displayName(currentUser, currentProfile);
    av.appendChild(img);
  } else {
    av.textContent = displayName(currentUser, currentProfile).charAt(0).toUpperCase();
  }

  const info = document.createElement("div");
  const h3 = document.createElement("h3");
  h3.textContent = displayName(currentUser, currentProfile);
  const sub = document.createElement("p");
  sub.className = "muted";
  const statusTag = currentProfile.is_graduated ? "Graduated" : currentProfile.grade_level || "Student Researcher";
  sub.textContent = `${currentProfile.strand || "USTP"} · ${statusTag}`;
  const interests = document.createElement("p");
  interests.className = "card-keywords";
  interests.textContent = `Research Interests: ${(currentProfile.research_interests || []).join(", ") || "None set yet (edit in Settings)"}`;
  info.append(h3, sub, interests);
  left.append(av, info);

  const right = document.createElement("div");
  right.innerHTML = `<span class="pill">Rank Level ${rank.level} · ${rank.label} (${rank.points} helpful replies)</span>`;
  banner.append(left, right);

  // 1. my submissions
  const { data: subs } = await supabaseClient
    .from("research")
    .select("*")
    .eq("submitted_by", currentUser.id)
    .order("created_at", { ascending: false });

  const subPane = $("yr-submissions");
  subPane.replaceChildren();
  if (!subs?.length) {
    subPane.innerHTML = '<p class="empty-box">You have not submitted any research papers yet. Click "+ Submit Research Paper" above to upload your study.</p>';
  } else {
    const grid = document.createElement("div");
    grid.className = "research-grid";
    subs.forEach((s) => {
      const card = document.createElement("article");
      card.className = "research-card";
      const pillClass = s.status === "approved" ? "pill-success" : s.status === "rejected" ? "pill-danger" : "pill-neutral";
      card.innerHTML = `
        <div class="card-meta">
          <span class="pill ${pillClass}">${s.status.toUpperCase()}</span>
          <span class="pill">${s.category || ""}</span>
          <span class="pill">${s.academic_year || ""}</span>
        </div>
        <h3>${s.title}</h3>
        <p class="card-authors">Submitted ${DATA.formatDate(s.created_at)}</p>
        ${s.admin_notes ? `<p class="message error">Reviewer note: ${s.admin_notes}</p>` : ""}
      `;
      grid.appendChild(card);
    });
    subPane.appendChild(grid);
  }

  // 2. bookmarks
  const bmPane = $("yr-bookmarks");
  bmPane.replaceChildren();
  const { data: bmRows } = await supabaseClient
    .from("bookmarks")
    .select("research_id, research(*)")
    .eq("user_id", currentUser.id);
  const savedPapers = (bmRows || []).map((r) => r.research).filter(Boolean);
  if (!savedPapers.length) {
    bmPane.innerHTML = '<p class="empty-box">No bookmarked research papers yet.</p>';
  } else {
    const grid = document.createElement("div");
    grid.className = "research-grid";
    savedPapers.forEach((p) => grid.appendChild(createResearchCard(p)));
    bmPane.appendChild(grid);
  }

  // 3. favorite topics
  const topPane = $("yr-topics");
  topPane.replaceChildren();
  const favTopics = currentProfile.favorite_topics || [];
  if (!favTopics.length) {
    topPane.innerHTML = '<p class="empty-box">No saved topics yet. Open any research study and click "Follow Topic".</p>';
  } else {
    const grid = document.createElement("div");
    grid.className = "topic-grid";
    favTopics.forEach((t) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "topic-card";
      btn.innerHTML = `<strong>${t}</strong><span>Explore matching studies</span>`;
      btn.addEventListener("click", () => {
        $("search-input").value = t;
        showView("repository");
      });
      grid.appendChild(btn);
    });
    topPane.appendChild(grid);
  }

  // 4. recently visited
  const histPane = $("yr-history");
  histPane.replaceChildren();
  const recent = JSON.parse(localStorage.getItem(`arch_recent_${currentUser.id}`) || "[]");
  if (!recent.length) {
    histPane.innerHTML = '<p class="empty-box">Papers you open will appear here for quick access.</p>';
  } else {
    const grid = document.createElement("div");
    grid.className = "research-grid";
    recent.forEach((item) => {
      const card = document.createElement("article");
      card.className = "research-card";
      card.innerHTML = `
        <div class="card-meta"><span class="pill">${item.category || "Study"}</span><span class="pill">${item.academic_year || ""}</span></div>
        <h3>${item.title}</h3>
        <p class="card-authors">${item.authors || ""}</p>
      `;
      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "button button-secondary button-sm";
      openBtn.textContent = "Open in Repository";
      openBtn.addEventListener("click", () => {
        $("search-input").value = item.title;
        showView("repository");
      });
      card.appendChild(openBtn);
      grid.appendChild(card);
    });
    histPane.appendChild(grid);
  }
}

/* collaboration hub with conduct agreement gate */

$("accept-hub-rules").addEventListener("click", async () => {
  if (!currentUser) return;
  const { error } = await supabaseClient
    .from("profiles")
    .update({ hub_rules_accepted: true })
    .eq("id", currentUser.id);
  if (!error) {
    currentProfile.hub_rules_accepted = true;
    loadCollaborationHub();
  }
});

$("hub-post-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!currentUser) return;
  setMessage($("hub-message"), "Posting question...");

  const { error } = await supabaseClient.from("hub_posts").insert({
    author_id: currentUser.id,
    title: $("hub-post-title").value.trim(),
    category: $("hub-post-category").value || "General",
    resource_url: $("hub-post-resource").value.trim() || null,
    body: $("hub-post-body").value.trim()
  });

  if (error) {
    setMessage($("hub-message"), `Could not post: ${error.message}`, "error");
    return;
  }
  $("hub-post-form").reset();
  setMessage($("hub-message"), "Question posted.", "success");
  renderHubFeed();
});

$("hub-filter-category").addEventListener("change", renderHubFeed);
$("hub-search-input").addEventListener("input", renderHubFeed);

async function loadCollaborationHub() {
  const accepted = Boolean(currentProfile?.hub_rules_accepted);
  $("hub-rules-gate").hidden = accepted;
  $("hub-workspace").hidden = !accepted;
  if (accepted) await renderHubFeed();
}

async function renderHubFeed() {
  const feed = $("hub-feed");
  feed.replaceChildren();

  let query = supabaseClient
    .from("hub_posts")
    .select("*, author:profiles!hub_posts_author_id_fkey(full_name, strand, helpfulness_points), replies:hub_replies(*, author:profiles!hub_replies_author_id_fkey(full_name, helpfulness_points))")
    .eq("is_hidden", false)
    .order("created_at", { ascending: false })
    .limit(40);

  const catFilter = $("hub-filter-category").value;
  if (catFilter) query = query.eq("category", catFilter);

  const { data, error } = await query;
  if (error) {
    feed.innerHTML = `<p class="empty-box">Could not load discussions: ${error.message}</p>`;
    return;
  }

  const term = $("hub-search-input").value.trim().toLowerCase();
  const posts = (data || []).filter((p) => !term || p.title.toLowerCase().includes(term) || p.body.toLowerCase().includes(term));

  if (!posts.length) {
    feed.innerHTML = '<p class="empty-box">No discussions yet. Start the conversation by asking a research question above.</p>';
    return;
  }

  posts.forEach((post) => {
    const thread = document.createElement("article");
    thread.className = "hub-thread";

    const rank = DATA.computeRank(post.author?.helpfulness_points || 0);
    const head = document.createElement("div");
    head.className = "hub-thread-head";
    head.innerHTML = `
      <div class="card-meta">
        <span class="pill">${post.category}</span>
        <span class="pill pill-neutral">${post.author?.full_name || "Researcher"} · Level ${rank.level}</span>
      </div>
      <small class="muted">${DATA.formatDate(post.created_at)}</small>
    `;

    const title = document.createElement("h3");
    title.textContent = post.title;
    const body = document.createElement("p");
    body.className = "card-abstract";
    body.textContent = post.body;

    thread.append(head, title, body);

    if (post.resource_url) {
      const link = document.createElement("a");
      link.href = post.resource_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.className = "text-link";
      link.textContent = `Shared Resource: ${post.resource_url}`;
      thread.appendChild(link);
    }

    const reportBtn = document.createElement("button");
    reportBtn.type = "button";
    reportBtn.className = "text-link";
    reportBtn.style.justifySelf = "start";
    reportBtn.textContent = "Report post";
    reportBtn.addEventListener("click", () => reportContent("hub_post", post.id));
    thread.appendChild(reportBtn);

    const repliesWrap = document.createElement("div");
    repliesWrap.className = "hub-replies";

    (post.replies || [])
      .filter((r) => !r.is_hidden)
      .forEach((rep) => {
        const repRank = DATA.computeRank(rep.author?.helpfulness_points || 0);
        const item = document.createElement("div");
        item.className = "hub-reply-item";
        const who = document.createElement("strong");
        who.style.fontSize = "13px";
        who.textContent = `${rep.author?.full_name || "Researcher"} (Level ${repRank.level}) · ${DATA.formatDate(rep.created_at)}`;
        const txt = document.createElement("span");
        txt.style.fontSize = "14px";
        txt.textContent = rep.body;
        item.append(who, txt);
        repliesWrap.appendChild(item);
      });

    const replyForm = document.createElement("form");
    replyForm.className = "hub-reply-form";
    const replyInput = document.createElement("input");
    replyInput.type = "text";
    replyInput.placeholder = "Write a helpful reply (+1 rank point)...";
    replyInput.required = true;
    const replyBtn = document.createElement("button");
    replyBtn.type = "submit";
    replyBtn.className = "button button-secondary button-sm";
    replyBtn.textContent = "Reply";
    replyForm.append(replyInput, replyBtn);

    replyForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const text = replyInput.value.trim();
      if (!text) return;
      replyBtn.disabled = true;
      const { error: repErr } = await supabaseClient.from("hub_replies").insert({
        post_id: post.id,
        author_id: currentUser.id,
        body: text
      });
      replyBtn.disabled = false;
      if (!repErr) {
        if (post.author_id !== currentUser.id) {
          currentProfile.helpfulness_points = (currentProfile.helpfulness_points || 0) + 1;
          refreshSidebarUser();
        }
        renderHubFeed();
      }
    });

    repliesWrap.appendChild(replyForm);
    thread.appendChild(repliesWrap);
    feed.appendChild(thread);
  });
}

async function reportContent(targetType, targetId) {
  const reason = window.prompt("Why are you reporting this content?");
  if (!reason || !reason.trim()) return;
  await supabaseClient.from("content_reports").insert({
    reporter_id: currentUser.id,
    target_type: targetType,
    target_id: targetId,
    reason: reason.trim()
  });
  window.alert("Thank you. Your report has been sent to the administrators.");
}

/* researchers directory */

$("researcher-search").addEventListener("input", loadResearchers);
$("researcher-strand-filter").addEventListener("change", loadResearchers);

async function loadResearchers() {
  const grid = $("researchers-grid");
  grid.replaceChildren();

  let query = supabaseClient
    .from("profiles")
    .select("id, full_name, strand, grade_level, is_graduated, research_interests, helpfulness_points")
    .eq("registration_completed", true)
    .eq("privacy_public", true)
    .order("helpfulness_points", { ascending: false })
    .limit(60);

  const strand = $("researcher-strand-filter").value;
  if (strand) query = query.eq("strand", strand);

  const { data } = await query;
  const term = $("researcher-search").value.trim().toLowerCase();
  const list = (data || []).filter((u) => {
    if (!term) return true;
    const interests = (u.research_interests || []).join(" ").toLowerCase();
    return (u.full_name || "").toLowerCase().includes(term) || interests.includes(term);
  });

  if (!list.length) {
    grid.innerHTML = '<p class="empty-box">No public researcher profiles matched your filter.</p>';
    return;
  }

  list.forEach((person) => {
    const rank = DATA.computeRank(person.helpfulness_points || 0);
    const card = document.createElement("article");
    card.className = "research-card";
    const status = person.is_graduated ? "Graduated" : person.grade_level || "Student";
    card.innerHTML = `
      <div class="card-meta">
        <span class="pill">Level ${rank.level} · ${rank.label}</span>
        <span class="pill pill-neutral">${status}</span>
      </div>
      <h3>${person.full_name || "ARCH Researcher"}</h3>
      <p class="card-authors">${person.strand || "USTP"}</p>
      <p class="card-abstract">Interests: ${(person.research_interests || []).join(", ") || "General Research"}</p>
    `;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "button button-outline button-sm";
    btn.textContent = "View Approved Papers";
    btn.addEventListener("click", () => {
      $("search-input").value = person.full_name || "";
      showView("repository");
    });
    card.appendChild(btn);
    grid.appendChild(card);
  });
}

/* faculty and mentors directory */

$("faculty-search").addEventListener("input", loadFaculty);

async function loadFaculty() {
  const grid = $("faculty-grid");
  grid.replaceChildren();

  const { data } = await supabaseClient
    .from("faculty_profiles")
    .select("*")
    .eq("is_approved", true)
    .order("full_name", { ascending: true });

  const term = $("faculty-search").value.trim().toLowerCase();
  const list = (data || []).filter((f) => {
    if (!term) return true;
    return (
      f.full_name.toLowerCase().includes(term) ||
      (f.department || "").toLowerCase().includes(term) ||
      (f.academic_specialization || "").toLowerCase().includes(term)
    );
  });

  if (!list.length) {
    grid.innerHTML = '<p class="empty-box">Faculty and mentor directory entries will appear here once verified by school administrators.</p>';
    return;
  }

  list.forEach((f) => {
    const card = document.createElement("article");
    card.className = "research-card";
    card.innerHTML = `
      <div class="card-meta"><span class="pill">${f.department || "Faculty"}</span></div>
      <h3>${f.full_name}</h3>
      <p class="card-authors">${f.academic_specialization || ""}</p>
      <p class="card-abstract">Expertise: ${(f.areas_of_expertise || []).join(", ") || "Listed upon update"}</p>
      ${f.guidance_info ? `<p class="card-keywords">Guidance: ${f.guidance_info}</p>` : ""}
      ${f.consultation_info ? `<p class="card-keywords">Consultation: ${f.consultation_info}</p>` : ""}
    `;
    grid.appendChild(card);
  });
}

/* rankings and repository insights */

async function loadRankings() {
  const container = $("rankings-content");
  container.replaceChildren();

  const [{ data: papers }, { data: bookmarks }, { data: helpers }] = await Promise.all([
    supabaseClient.from("research").select("id, title, category, view_count, citation_count").eq("status", "approved"),
    supabaseClient.from("bookmarks").select("research_id"),
    supabaseClient.from("profiles").select("full_name, strand, helpfulness_points").eq("registration_completed", true).order("helpfulness_points", { ascending: false }).limit(5)
  ]);

  const allPapers = papers || [];
  const byViews = [...allPapers].sort((a, b) => (b.view_count || 0) - (a.view_count || 0)).slice(0, 5);

  const bmCounts = new Map();
  (bookmarks || []).forEach((b) => bmCounts.set(b.research_id, (bmCounts.get(b.research_id) || 0) + 1));
  const byBookmarks = [...allPapers]
    .map((p) => ({ ...p, bm: bmCounts.get(p.id) || 0 }))
    .sort((a, b) => b.bm - a.bm)
    .slice(0, 5);

  const topicCounts = new Map();
  allPapers.forEach((p) => {
    if (p.category) topicCounts.set(p.category, (topicCounts.get(p.category) || 0) + 1);
  });
  const topTopics = [...topicCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

  const buildListCard = (heading, items, emptyText) => {
    const card = document.createElement("div");
    card.className = "rank-card";
    const h3 = document.createElement("h3");
    h3.textContent = heading;
    card.appendChild(h3);
    if (!items.length) {
      const p = document.createElement("p");
      p.className = "muted";
      p.textContent = emptyText;
      card.appendChild(p);
      return card;
    }
    const ol = document.createElement("ol");
    ol.className = "rank-list";
    items.forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      ol.appendChild(li);
    });
    card.appendChild(ol);
    return card;
  };

  container.append(
    buildListCard(
      "Most Viewed Research Papers",
      byViews.map((p) => `${p.title} (${p.view_count || 0} views)`),
      "No views recorded yet."
    ),
    buildListCard(
      "Most Bookmarked Research Papers",
      byBookmarks.filter((p) => p.bm > 0).map((p) => `${p.title} (${p.bm} saves)`),
      "No bookmarks recorded yet."
    ),
    buildListCard(
      "Popular Research Topics",
      topTopics.map(([cat, cnt]) => `${cat} (${cnt} studies)`),
      "No topics recorded yet."
    ),
    buildListCard(
      "Most Helpful Contributors (Collaboration Hub)",
      (helpers || []).map((u) => {
        const r = DATA.computeRank(u.helpfulness_points || 0);
        return `${u.full_name || "Researcher"} — Level ${r.level} (${r.points} helpful replies)`;
      }),
      "No contributor activity yet."
    )
  );
}

/* faq and footer legal modals */

function renderFaq() {
  const list = $("faq-list");
  if (list.children.length) return;
  DATA.FAQ_ITEMS.forEach((item) => {
    const det = document.createElement("details");
    det.className = "faq-item";
    const sum = document.createElement("summary");
    sum.textContent = item.q;
    const p = document.createElement("p");
    p.textContent = item.a;
    det.append(sum, p);
    list.appendChild(det);
  });
}

document.querySelectorAll("[data-legal]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const doc = DATA.LEGAL_DOCS[btn.dataset.legal];
    if (!doc) return;
    $("legal-title").textContent = doc.title;
    const body = $("legal-body");
    body.replaceChildren();
    doc.paragraphs.forEach((txt) => {
      const p = document.createElement("p");
      p.textContent = txt;
      body.appendChild(p);
    });
    $("legal-overlay").hidden = false;
  });
});

$("legal-close").addEventListener("click", () => ($("legal-overlay").hidden = true));
$("legal-overlay").addEventListener("click", (e) => {
  if (e.target === $("legal-overlay")) $("legal-overlay").hidden = true;
});

/* settings */

function populateSettingsForm() {
  if (!currentProfile) return;
  $("settings-name").value = currentProfile.full_name || "";
  $("settings-strand").value = currentProfile.strand || "";
  $("settings-grade").value = currentProfile.grade_level || "";
  $("settings-graduated").checked = Boolean(currentProfile.is_graduated);
  $("settings-interests").value = (currentProfile.research_interests || []).join(", ");
  $("settings-privacy").checked = currentProfile.privacy_public !== false;
  $("pref-approvals").checked = currentProfile.notify_approvals !== false;
  $("pref-levelup").checked = currentProfile.notify_levelup !== false;
  $("pref-replies").checked = currentProfile.notify_replies !== false;
  setMessage($("settings-profile-msg"), "");
  setMessage($("settings-notif-msg"), "");
  setMessage($("settings-password-msg"), "");
}

$("settings-profile-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUser) return;
  setMessage($("settings-profile-msg"), "Saving profile...");

  let avatarUrl = currentProfile.avatar_url || null;
  const avatarFile = $("settings-avatar-input").files?.[0];
  if (avatarFile) {
    const ext = avatarFile.name.split(".").pop() || "png";
    const path = `${currentUser.id}/avatar_${Date.now()}.${ext}`;
    const { error: upErr } = await supabaseClient.storage.from("avatars").upload(path, avatarFile, { upsert: true });
    if (!upErr) {
      const { data: pub } = supabaseClient.storage.from("avatars").getPublicUrl(path);
      avatarUrl = pub.publicUrl;
    }
  }

  const interests = $("settings-interests")
    .value.split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const updates = {
    full_name: $("settings-name").value.trim(),
    strand: $("settings-strand").value,
    grade_level: $("settings-grade").value.trim(),
    is_graduated: $("settings-graduated").checked,
    research_interests: interests,
    privacy_public: $("settings-privacy").checked,
    avatar_url: avatarUrl,
    updated_at: new Date().toISOString()
  };

  const { data, error } = await supabaseClient
    .from("profiles")
    .update(updates)
    .eq("id", currentUser.id)
    .select("*")
    .single();

  if (error) return setMessage($("settings-profile-msg"), error.message, "error");
  currentProfile = data;
  refreshSidebarUser();
  setMessage($("settings-profile-msg"), "Profile updated.", "success");
});

$("settings-notif-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const { data, error } = await supabaseClient
    .from("profiles")
    .update({
      notify_approvals: $("pref-approvals").checked,
      notify_levelup: $("pref-levelup").checked,
      notify_replies: $("pref-replies").checked
    })
    .eq("id", currentUser.id)
    .select("*")
    .single();

  if (error) return setMessage($("settings-notif-msg"), error.message, "error");
  currentProfile = data;
  setMessage($("settings-notif-msg"), "Notification preferences saved.", "success");
});

$("settings-password-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const p1 = $("settings-new-password").value;
  const p2 = $("settings-confirm-password").value;
  if (p1 !== p2) return setMessage($("settings-password-msg"), "Passwords do not match.", "error");

  const { error } = await supabaseClient.auth.updateUser({ password: p1 });
  if (error) return setMessage($("settings-password-msg"), error.message, "error");
  $("settings-password-form").reset();
  setMessage($("settings-password-msg"), "Password updated successfully.", "success");
});

/* administrator dashboard */

document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-admin-tab]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    openAdminTab(btn.dataset.adminTab);
  });
});

async function openAdminTab(tab) {
  const isPrivileged = currentProfile?.role === "admin" || currentProfile?.role === "faculty";
  if (!isPrivileged) return;
  const body = $("admin-tab-body");
  body.replaceChildren();
  setMessage($("admin-message"), "");

  if (tab === "submissions") {
    const { data } = await supabaseClient.from("research").select("*").order("created_at", { ascending: false });
    const wrap = document.createElement("div");
    wrap.className = "admin-table-wrap";
    const table = document.createElement("table");
    table.className = "admin-table";
    table.innerHTML = "<thead><tr><th>Title &amp; Meta</th><th>Status</th><th>Featured</th><th>Actions</th></tr></thead><tbody></tbody>";
    const tbody = table.querySelector("tbody");

    (data || []).forEach((paper) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${paper.title}</strong><br><small class="muted">${paper.authors || ""} · ${paper.category || ""} · ${paper.strand || ""}</small></td>
        <td><span class="pill">${paper.status}</span></td>
        <td>${paper.is_featured ? "Yes" : "No"}</td>
        <td class="card-actions"></td>
      `;
      const cell = tr.querySelector("td:last-child");

      const approveBtn = document.createElement("button");
      approveBtn.type = "button";
      approveBtn.className = "button button-primary button-sm";
      approveBtn.textContent = "Approve";
      approveBtn.addEventListener("click", async () => {
        await supabaseClient.from("research").update({ status: "approved", admin_notes: null }).eq("id", paper.id);
        setMessage($("admin-message"), "Research approved and published.", "success");
        openAdminTab("submissions");
      });

      const rejectBtn = document.createElement("button");
      rejectBtn.type = "button";
      rejectBtn.className = "button button-outline button-sm";
      rejectBtn.textContent = "Reject";
      rejectBtn.addEventListener("click", async () => {
        const note = window.prompt("Optional note for the student researcher:") || "Needs revision.";
        await supabaseClient.from("research").update({ status: "rejected", admin_notes: note }).eq("id", paper.id);
        setMessage($("admin-message"), "Submission marked as rejected.", "success");
        openAdminTab("submissions");
      });

      const featBtn = document.createElement("button");
      featBtn.type = "button";
      featBtn.className = "button button-secondary button-sm";
      featBtn.textContent = paper.is_featured ? "Unfeature" : "Feature";
      featBtn.addEventListener("click", async () => {
        await supabaseClient.from("research").update({ is_featured: !paper.is_featured }).eq("id", paper.id);
        openAdminTab("submissions");
      });

      const archiveBtn = document.createElement("button");
      archiveBtn.type = "button";
      archiveBtn.className = "button button-danger button-sm";
      archiveBtn.textContent = "Archive";
      archiveBtn.addEventListener("click", async () => {
        await supabaseClient.from("research").update({ status: "archived" }).eq("id", paper.id);
        openAdminTab("submissions");
      });

      cell.append(approveBtn, rejectBtn, featBtn, archiveBtn);
      tbody.appendChild(tr);
    });
    wrap.appendChild(table);
    body.appendChild(wrap);
  }

  if (tab === "categories") {
    const form = document.createElement("form");
    form.className = "hub-composer";
    form.innerHTML = `
      <h3>Add or Update Category</h3>
      <input id="adm-cat-name" type="text" placeholder="Category Name" required />
      <input id="adm-cat-desc" type="text" placeholder="Short description" required />
      <input id="adm-cat-subs" type="text" placeholder="Subcategories (comma-separated)" />
      <button class="button button-primary" type="submit">Save Category</button>
    `;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const subs = $("adm-cat-subs").value.split(",").map((s) => s.trim()).filter(Boolean);
      const { error } = await supabaseClient.from("categories").upsert(
        {
          name: $("adm-cat-name").value.trim(),
          description: $("adm-cat-desc").value.trim(),
          subcategories: subs
        },
        { onConflict: "name" }
      );
      if (error) return setMessage($("admin-message"), error.message, "error");
      await loadCategories();
      setMessage($("admin-message"), "Category saved.", "success");
      openAdminTab("categories");
    });

    const list = document.createElement("div");
    list.className = "category-grid";
    categoriesCache.forEach((c) => {
      const card = document.createElement("div");
      card.className = "research-card";
      card.innerHTML = `<h3>${c.name}</h3><p class="muted">${c.description || ""}</p><p class="card-keywords">Subcategories: ${(c.subcategories || []).join(", ") || "None"}</p>`;
      list.appendChild(card);
    });
    body.append(form, list);
  }

  if (tab === "users") {
    const { data: users } = await supabaseClient.from("profiles").select("*").order("created_at", { ascending: false });
    const wrap = document.createElement("div");
    wrap.className = "admin-table-wrap";
    const table = document.createElement("table");
    table.className = "admin-table";
    table.innerHTML = "<thead><tr><th>Name</th><th>Email</th><th>Strand</th><th>Role</th><th>Change Role</th></tr></thead><tbody></tbody>";
    const tbody = table.querySelector("tbody");

    (users || []).forEach((u) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${u.full_name || "Pending"}</td><td>${u.email || ""}</td><td>${u.strand || ""}</td><td><span class="pill">${u.role}</span></td><td></td>`;
      const sel = document.createElement("select");
      ["student", "faculty", "admin"].forEach((r) => {
        const opt = document.createElement("option");
        opt.value = r;
        opt.textContent = r;
        if (u.role === r) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.addEventListener("change", async () => {
        const { error } = await supabaseClient.from("profiles").update({ role: sel.value }).eq("id", u.id);
        if (error) setMessage($("admin-message"), error.message, "error");
        else setMessage($("admin-message"), `Updated ${u.full_name || u.email} to ${sel.value}.`, "success");
      });
      tr.querySelector("td:last-child").appendChild(sel);
      tbody.appendChild(tr);
    });
    wrap.appendChild(table);
    body.appendChild(wrap);
  }

  if (tab === "reports") {
    const { data: reps } = await supabaseClient.from("content_reports").select("*").order("created_at", { ascending: false });
    if (!reps?.length) {
      body.innerHTML = '<p class="empty-box">No reported content in the moderation queue.</p>';
      return;
    }
    const grid = document.createElement("div");
    grid.className = "research-grid";
    reps.forEach((r) => {
      const card = document.createElement("div");
      card.className = "research-card";
      card.innerHTML = `<span class="pill">${r.status}</span><h3>${r.target_type}</h3><p>${r.reason}</p>`;
      const hideBtn = document.createElement("button");
      hideBtn.type = "button";
      hideBtn.className = "button button-danger button-sm";
      hideBtn.textContent = "Hide Content & Resolve";
      hideBtn.addEventListener("click", async () => {
        const tableName = r.target_type === "hub_reply" ? "hub_replies" : "hub_posts";
        await supabaseClient.from(tableName).update({ is_hidden: true }).eq("id", r.target_id);
        await supabaseClient.from("content_reports").update({ status: "resolved" }).eq("id", r.id);
        openAdminTab("reports");
      });
      card.appendChild(hideBtn);
      grid.appendChild(card);
    });
    body.appendChild(grid);
  }

  if (tab === "analytics") {
    const { data: papers } = await supabaseClient.from("research").select("category, strand, academic_year").eq("status", "approved");
    const byCat = new Map();
    categoriesCache.forEach((c) => byCat.set(c.name, 0));
    (papers || []).forEach((p) => {
      if (p.category) byCat.set(p.category, (byCat.get(p.category) || 0) + 1);
    });

    const gaps = [...byCat.entries()].filter(([, count]) => count <= 2);
    const card = document.createElement("div");
    card.className = "settings-card";
    card.innerHTML = `
      <h3>Research Gap Exploration (Categories with 2 or fewer studies)</h3>
      <p class="muted">${gaps.length ? gaps.map(([name, cnt]) => `${name} (${cnt})`).join(" · ") : "All categories currently have active coverage."}</p>
      <h3>Distribution by Category</h3>
      <p>${[...byCat.entries()].map(([name, cnt]) => `${name}: ${cnt}`).join(" | ")}</p>
    `;
    body.appendChild(card);
  }
}

/* initialization */

async function initializeARCH() {
  initStaticDropdowns();
  updateAuthMode("signin");

  const url = window.ARCH_SUPABASE_URL;
  const key = window.ARCH_SUPABASE_PUBLISHABLE_KEY;

  if (!window.supabase || !url || !key || url.includes("PASTE_") || key.includes("PASTE_")) {
    showSignedOut("ARCH is missing Supabase credentials in js/supabase-config.js.");
    return;
  }

  supabaseClient = window.supabase.createClient(url, key, {
    auth: { storage: authStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });

  const { data, error } = await supabaseClient.auth.getSession();
  if (error) {
    showSignedOut(`Could not check your session: ${error.message}`);
    return;
  }
  await routeSession(data.session);

  supabaseClient.auth.onAuthStateChange((event, session) => {
    setTimeout(() => {
      if (event === "INITIAL_SESSION") return;
      if (event === "SIGNED_OUT" || !session?.user) {
        routeTicket += 1;
        showSignedOut();
      } else if (event === "SIGNED_IN" && session.user.id !== routedUserId) {
        routeSession(session);
      }
    }, 0);
  });
}

initializeARCH();