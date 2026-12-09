/* ARCH front-end logic.
   Supabase client settings come from js/supabase-config.js (not modified by this file). */

/* ARCH-BUILD 2026-12-09-b */
console.info("ARCH build 2026-12-09-b");

const $ = (id) => document.getElementById(id);

const authPanel = $("auth-panel");
const completePanel = $("complete-panel");
const homePanel = $("home-panel");
const repositoryPanel = $("repository-panel");
const placeholderPanel = $("placeholder-panel");
const authForm = $("auth-form");
const authMessage = $("auth-message");
const completeMessage = $("complete-message");
const repositoryMessage = $("repository-message");
const resultsContainer = $("research-results");
const sideNav = $("side-nav");

const PLACEHOLDER_TITLES = {
  groups: "Research Groups",
  collaboration: "Collaboration Hub",
  researchers: "Researchers",
  faculty: "Faculty and Mentors",
  rankings: "Rankings",
  faq: "Frequently Asked Questions",
  settings: "Settings"
};

let supabaseClient = null;
let authMode = "signin";
let routedUserId = null;     // user whose screen is currently shown
let routeTicket = 0;         // ignores outdated async routing results
let currentUser = null;
let currentProfile = null;
let passwordAlreadySet = false;
let pendingCategory = "";
let lastFocus = null;

/* ---------- small helpers ---------- */

function setMessage(element, message, type = "") {
  element.textContent = message;
  element.className = `message ${type}`.trim();
}

const authStorage = {
  getItem: (key) => ($("remember-me").checked ? localStorage : sessionStorage).getItem(key),
  setItem: (key, value) => ($("remember-me").checked ? localStorage : sessionStorage).setItem(key, value),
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

/* ---------- which screen is showing ---------- */

function hideAllPanels() {
  [authPanel, completePanel, homePanel, repositoryPanel, placeholderPanel].forEach((p) => (p.hidden = true));
}

function showSignedOut(message = "") {
  const alreadyShowing = !authPanel.hidden;
  routedUserId = null;
  currentUser = null;
  currentProfile = null;
  passwordAlreadySet = false;
  document.body.classList.add("is-auth");
  closeAccountMenu();
  setNav(false);
  hideAllPanels();
  authPanel.hidden = false;
  $("password").value = "";
  // Keep an error that is already on screen (e.g. a failed account check) when a follow-up sign-out event arrives.
  if (message || !alreadyShowing) setMessage(authMessage, message);
}

function showCompletion(user) {
  document.body.classList.add("is-auth");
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
  setMessage(completeMessage, "");
}

function showApp(user, profile) {
  hideAllPanels();
  document.body.classList.remove("is-auth");
  const name = displayName(user, profile);
  $("sidebar-user-name").textContent = name;
  $("sidebar-user-email").textContent = user.email || "";
  $("account-avatar").textContent = name.trim().charAt(0).toUpperCase() || "A";
  setNav(window.matchMedia("(min-width: 901px)").matches);
  showView("home");
  loadHomeData();
}

/* Decide what a signed-in user sees: finish registration, or the homepage. */
async function routeSession(session) {
  try {
    await routeSessionInner(session);
  } catch (err) {
    console.error("ARCH routeSession failed:", err);
    showSignedOut(`Something went wrong while opening your account: ${err?.message || err}`);
  }
}

async function routeSessionInner(session) {
  if (!session?.user) {
    showSignedOut();
    return;
  }
  const user = session.user;
  const ticket = ++routeTicket;

  const { data: profile, error } = await supabaseClient
    .from("profiles")
    .select("id, full_name, registration_completed")
    .eq("id", user.id)
    .maybeSingle();

  if (ticket !== routeTicket) return; // a newer sign-in/out event took over

  currentUser = user;
  routedUserId = user.id;

  if (error) {
    // Fail closed: never open the homepage if we cannot confirm registration.
    await supabaseClient.auth.signOut();
    showSignedOut(`We could not verify your ARCH account (${error.message}). Make sure supabase/profiles.sql has been run, then sign in again.`);
    return;
  }

  currentProfile = profile;
  if (profile?.registration_completed) showApp(user, profile);
  else showCompletion(user);
}

/* ---------- navigation ---------- */

function showView(view) {
  if (!currentProfile?.registration_completed) return;
  homePanel.hidden = view !== "home";
  repositoryPanel.hidden = view !== "repository";
  const isPlaceholder = Object.hasOwn(PLACEHOLDER_TITLES, view);
  placeholderPanel.hidden = !isPlaceholder;
  if (isPlaceholder) $("placeholder-title").textContent = PLACEHOLDER_TITLES[view];

  document.querySelectorAll(".nav-item").forEach((el) => {
    const active = el.dataset.view === view;
    el.classList.toggle("active", active);
    if (active) el.setAttribute("aria-current", "page");
    else el.removeAttribute("aria-current");
  });
  window.scrollTo({ top: 0 });
  if (view === "repository") openRepository();
}

async function openRepository() {
  await loadFilterOptions();
  if (pendingCategory) {
    $("category-filter").value = pendingCategory;
    pendingCategory = "";
  }
  loadResearch();
}

function setNav(open) {
  sideNav.classList.toggle("collapsed", !open);
  $("menu-toggle").setAttribute("aria-expanded", String(open));
  $("nav-backdrop").hidden = !(open && window.matchMedia("(max-width: 900px)").matches && !document.body.classList.contains("is-auth"));
}

function closeAccountMenu() {
  $("account-menu").hidden = true;
  $("account-button").setAttribute("aria-expanded", "false");
}

$("menu-toggle").addEventListener("click", () => setNav(sideNav.classList.contains("collapsed")));
$("nav-backdrop").addEventListener("click", () => setNav(false));

document.querySelectorAll("[data-view]").forEach((el) =>
  el.addEventListener("click", () => {
    closeAccountMenu();
    showView(el.dataset.view);
    if (window.matchMedia("(max-width: 900px)").matches) setNav(false);
  })
);

$("account-button").addEventListener("click", (event) => {
  event.stopPropagation();
  const menu = $("account-menu");
  menu.hidden = !menu.hidden;
  $("account-button").setAttribute("aria-expanded", String(!menu.hidden));
});
document.addEventListener("click", (event) => {
  if (!$("account").contains(event.target)) closeAccountMenu();
});

/* ---------- sign-out confirmation ---------- */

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
$("signout-cancel").addEventListener("click", closeSignOutModal);
$("signout-overlay").addEventListener("click", (event) => {
  if (event.target === $("signout-overlay")) closeSignOutModal();
});

document.addEventListener("keydown", (event) => {
  if ($("signout-overlay").hidden) {
    if (event.key === "Escape") closeAccountMenu();
    return;
  }
  if (event.key === "Escape") closeSignOutModal();
  if (event.key === "Tab") {
    const buttons = [$("signout-cancel"), $("signout-confirm")];
    const index = buttons.indexOf(document.activeElement);
    if (event.shiftKey && index <= 0) { event.preventDefault(); buttons[1].focus(); }
    else if (!event.shiftKey && index === 1) { event.preventDefault(); buttons[0].focus(); }
  }
});

// The only place that actually signs the user out.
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

/* ---------- sign in / create account ---------- */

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
  setMessage(authMessage, "");
}

$("auth-switch-copy").addEventListener("click", (event) => {
  if (event.target.closest("#switch-auth-mode")) updateAuthMode(authMode === "signin" ? "signup" : "signin");
});

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseClient) {
    setMessage(authMessage, "ARCH is not connected to Supabase yet. Check js/supabase-config.js.", "error");
    return;
  }
  const email = $("email").value.trim();
  const password = $("password").value;
  const button = $("sign-in-button");
  button.disabled = true;
  setMessage(authMessage, authMode === "signin" ? "Signing in..." : "Creating your account...");

  if (authMode === "signin") {
    const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
    button.disabled = false;
    if (error) {
      const wrong = /invalid login credentials/i.test(error.message);
      setMessage(
        authMessage,
        wrong
          ? "Incorrect email or password. If you registered with Google, use “Sign in with Google”."
          : error.message,
        "error"
      );
    }
    return; // success: onAuthStateChange routes the user
  }

  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: window.location.origin + window.location.pathname }
  });
  button.disabled = false;

  if (error) {
    setMessage(authMessage, error.message, "error");
  } else if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    // Supabase hides whether an email exists; an empty identities list means it already does.
    setMessage(authMessage, "An account with this email already exists. Sign in instead, or use “Sign in with Google” if you registered that way.", "error");
  } else if (!data.session) {
    setMessage(authMessage, "Account created. Check your email to confirm it, then sign in to finish registration.", "success");
  }
  // If a session came back, onAuthStateChange sends the user to the registration step.
});

$("forgot-password").addEventListener("click", async () => {
  if (!supabaseClient) return setMessage(authMessage, "ARCH is not connected to Supabase yet.", "error");
  const email = $("email").value.trim();
  if (!email) {
    setMessage(authMessage, "Enter your email address first, then select Forgot Password.", "error");
    $("email").focus();
    return;
  }
  setMessage(authMessage, "Sending password reset email...");
  const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + window.location.pathname
  });
  if (error) setMessage(authMessage, error.message, "error");
  else setMessage(authMessage, "If an account exists for that email, a password reset link will be sent.", "success");
});

$("google-sign-in-button").addEventListener("click", async () => {
  if (!supabaseClient) return setMessage(authMessage, "ARCH is not connected to Supabase yet.", "error");
  setMessage(authMessage, "Redirecting to Google...");
  const { error } = await supabaseClient.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: window.location.origin + window.location.pathname }
  });
  if (error) setMessage(authMessage, error.message, "error");
});

/* ---------- finish registration ---------- */

$("complete-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseClient || !currentUser) return;

  const fullName = $("complete-name").value.trim().replace(/\s+/g, " ");
  const needsPassword = !$("complete-password-fields").hidden;
  const password = $("complete-password").value;

  if (fullName.length < 2) return setMessage(completeMessage, "Please enter your full name.", "error");
  if (needsPassword) {
    if (password.length < 8) return setMessage(completeMessage, "Your password must be at least 8 characters.", "error");
    if (password !== $("complete-password-confirm").value) return setMessage(completeMessage, "The two passwords do not match.", "error");
  }

  const button = $("complete-submit");
  button.disabled = true;
  setMessage(completeMessage, "Saving your account...");

  // Passwords go straight to Supabase Auth, which stores them securely. ARCH never stores them.
  const update = { data: { full_name: fullName } };
  if (needsPassword) update.password = password;
  const { error: updateError } = await supabaseClient.auth.updateUser(update);
  if (updateError) {
    button.disabled = false;
    return setMessage(completeMessage, updateError.message, "error");
  }
  if (needsPassword) passwordAlreadySet = true;

  const { data: profile, error: profileError } = await supabaseClient
    .from("profiles")
    .upsert(
      {
        id: currentUser.id,
        email: currentUser.email,
        full_name: fullName,
        registration_completed: true,
        updated_at: new Date().toISOString()
      },
      { onConflict: "id" }
    )
    .select("id, full_name, registration_completed")
    .single();
  button.disabled = false;

  if (profileError) {
    return setMessage(completeMessage, `Could not save your profile: ${profileError.message}`, "error");
  }
  currentProfile = profile;
  showApp(currentUser, profile);
});

/* ---------- homepage data (real records only, no samples) ---------- */

async function loadHomeData() {
  if (!supabaseClient) return;
  loadFeatured();
  loadPopularTopics();
}

function emptyBox(text) {
  const p = document.createElement("p");
  p.className = "empty-box";
  p.textContent = text;
  return p;
}

async function loadFeatured() {
  const container = $("featured-research");
  const viewAll = $("featured-view-all");
  const { data, error } = await supabaseClient
    .from("research")
    .select("id, title, strand, category, academic_year")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(4);

  container.replaceChildren();
  if (error || !data?.length) {
    viewAll.hidden = true;
    container.appendChild(emptyBox("No featured research available yet."));
    return;
  }
  viewAll.hidden = false;
  data.forEach((item) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "info-card";
    const meta = document.createElement("span");
    meta.className = "info-card-meta";
    meta.textContent = [item.strand, item.academic_year].filter(Boolean).join(" · ");
    const title = document.createElement("span");
    title.className = "info-card-title";
    title.textContent = item.title || "Untitled research";
    card.append(meta, title);
    card.addEventListener("click", () => {
      $("search-input").value = item.title || "";
      showView("repository");
    });
    container.appendChild(card);
  });
}

async function loadPopularTopics() {
  const container = $("popular-topics");
  const { data, error } = await supabaseClient
    .from("research")
    .select("category")
    .eq("status", "approved")
    .not("category", "is", null)
    .limit(1000);

  container.replaceChildren();
  const counts = new Map();
  (data || []).forEach((row) => {
    const name = row.category?.trim();
    if (name) counts.set(name, (counts.get(name) || 0) + 1);
  });
  if (error || !counts.size) {
    container.appendChild(emptyBox("No popular research topics available yet."));
    return;
  }
  [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 4)
    .forEach(([name, count]) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "info-card";
      const meta = document.createElement("span");
      meta.className = "info-card-meta";
      meta.textContent = `${count} ${count === 1 ? "study" : "studies"}`;
      const title = document.createElement("span");
      title.className = "info-card-title";
      title.textContent = name;
      card.append(meta, title);
      card.addEventListener("click", () => {
        pendingCategory = name;
        $("search-input").value = "";
        showView("repository");
      });
      container.appendChild(card);
    });
}

$("home-search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  $("search-input").value = $("home-search-input").value.trim();
  showView("repository");
});

/* ---------- repository ---------- */

$("search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  loadResearch();
});

["strand-filter", "year-filter", "category-filter"].forEach((id) => $(id).addEventListener("change", loadResearch));

$("clear-filters").addEventListener("click", () => {
  $("search-input").value = "";
  $("strand-filter").value = "";
  $("year-filter").value = "";
  $("category-filter").value = "";
  loadResearch();
});

async function loadFilterOptions() {
  if (!supabaseClient) return;
  const { data, error } = await supabaseClient.from("research").select("academic_year, category").eq("status", "approved");
  if (error) {
    setMessage(repositoryMessage, `Could not load filters: ${error.message}`, "error");
    return;
  }
  populateSelect("year-filter", [...new Set(data.map((r) => r.academic_year).filter(Boolean))].sort().reverse(), "All years");
  populateSelect("category-filter", [...new Set(data.map((r) => r.category).filter(Boolean))].sort(), "All categories");
}

function populateSelect(id, values, firstLabel) {
  const select = $(id);
  const previous = select.value;
  select.replaceChildren();
  const first = document.createElement("option");
  first.value = "";
  first.textContent = firstLabel;
  select.appendChild(first);
  values.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  });
  if (values.includes(previous)) select.value = previous;
}

async function loadResearch() {
  if (!supabaseClient) return;
  setMessage(repositoryMessage, "Loading research...");
  resultsContainer.replaceChildren();

  let query = supabaseClient
    .from("research")
    .select("id, title, abstract, authors, strand, category, academic_year, keywords, document_path")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(100);

  const searchTerm = $("search-input").value.trim();
  const strand = $("strand-filter").value;
  const year = $("year-filter").value;
  const category = $("category-filter").value;

  if (searchTerm) query = query.textSearch("search_document", searchTerm, { type: "websearch", config: "english" });
  if (strand) query = query.eq("strand", strand);
  if (year) query = query.eq("academic_year", year);
  if (category) query = query.eq("category", category);

  const { data, error } = await query;
  if (error) {
    setMessage(repositoryMessage, `Search error: ${error.message}. Check your database setup and RLS policies.`, "error");
    $("result-count").textContent = "Search unavailable";
    return;
  }

  $("result-count").textContent = `${data.length} ${data.length === 1 ? "study" : "studies"}`;
  setMessage(repositoryMessage, "");

  if (!data.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No approved research matched your search. Try another keyword or clear some filters.";
    resultsContainer.appendChild(empty);
    return;
  }
  data.forEach(renderResearchCard);
}

function renderResearchCard(paper) {
  const card = document.createElement("article");
  card.className = "research-card";

  const meta = document.createElement("div");
  meta.className = "card-meta";
  [paper.strand, paper.category, paper.academic_year].filter(Boolean).forEach((value) => {
    const tag = document.createElement("span");
    tag.className = "pill";
    tag.textContent = value;
    meta.appendChild(tag);
  });

  const title = document.createElement("h3");
  title.textContent = paper.title;

  const authors = document.createElement("p");
  authors.className = "card-authors";
  authors.textContent = paper.authors ? `By ${paper.authors}` : "Authors not listed";

  const abstract = document.createElement("p");
  abstract.className = "card-abstract";
  abstract.textContent = paper.abstract || "No abstract has been added yet.";

  const actions = document.createElement("div");
  actions.className = "card-actions";
  if (paper.document_path) {
    const viewButton = document.createElement("button");
    viewButton.className = "button button-secondary";
    viewButton.type = "button";
    viewButton.textContent = "Open document";
    viewButton.addEventListener("click", () => openResearchDocument(paper.document_path));
    actions.appendChild(viewButton);
  }

  card.append(meta, title, authors, abstract, actions);
  resultsContainer.appendChild(card);
}

async function openResearchDocument(path) {
  // The research-documents bucket must be PRIVATE.
  const { data, error } = await supabaseClient.storage.from("research-documents").createSignedUrl(path, 60);
  if (error) {
    setMessage(repositoryMessage, `Could not open document: ${error.message}`, "error");
    return;
  }
  window.open(data.signedUrl, "_blank", "noopener,noreferrer");
}

/* ---------- start-up ---------- */

async function initializeARCH() {
  const url = window.ARCH_SUPABASE_URL;
  const key = window.ARCH_SUPABASE_PUBLISHABLE_KEY;

  if (!window.supabase || !url || !key || url.includes("PASTE_") || key.includes("PASTE_")) {
    showSignedOut();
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
    // Do not await Supabase calls inside this callback; hand off to the next tick.
    setTimeout(() => {
      if (event === "INITIAL_SESSION") return; // start-up already handled by routeSession above
      if (event === "SIGNED_OUT" || !session?.user) {
        routeTicket++;
        showSignedOut();
      } else if (event === "SIGNED_IN" && session.user.id !== routedUserId) {
        routeSession(session);
      }
      // TOKEN_REFRESHED / USER_UPDATED / repeat SIGNED_IN for the same user: keep the current screen.
    }, 0);
  });
}

updateAuthMode("signin");
initializeARCH();

// Last resort: if anything fails without being handled, say so on screen instead of failing silently.
window.addEventListener("unhandledrejection", (event) => {
  console.error("ARCH unhandled error:", event.reason);
  if (!authPanel.hidden) setMessage(authMessage, `Unexpected error: ${event.reason?.message || event.reason}`, "error");
});
