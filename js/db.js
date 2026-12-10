(function () {
  const cfg =
    (typeof ARCH_CONFIG !== "undefined" && ARCH_CONFIG) ||
    (typeof SUPABASE_CONFIG !== "undefined" && SUPABASE_CONFIG) ||
    (typeof supabaseConfig !== "undefined" && supabaseConfig) ||
    (typeof CONFIG !== "undefined" && CONFIG) ||
    window.ARCH_CONFIG ||
    window.SUPABASE_CONFIG ||
    window.supabaseConfig ||
    window.CONFIG ||
    {};

  let url =
    window.ARCH_SUPABASE_URL ||
    window.SUPABASE_URL ||
    window.supabaseUrl ||
    cfg.url ||
    cfg.supabaseUrl ||
    cfg.SUPABASE_URL ||
    (typeof ARCH_SUPABASE_URL !== "undefined" ? ARCH_SUPABASE_URL : null) ||
    (typeof SUPABASE_URL !== "undefined" ? SUPABASE_URL : null) ||
    (typeof supabaseUrl !== "undefined" ? supabaseUrl : null);

  let anonKey =
    window.ARCH_SUPABASE_ANON_KEY ||
    window.SUPABASE_ANON_KEY ||
    window.SUPABASE_KEY ||
    window.supabaseAnonKey ||
    window.supabaseKey ||
    cfg.anonKey ||
    cfg.key ||
    cfg.supabaseAnonKey ||
    cfg.supabaseKey ||
    cfg.SUPABASE_ANON_KEY ||
    cfg.SUPABASE_KEY ||
    (typeof ARCH_SUPABASE_ANON_KEY !== "undefined" ? ARCH_SUPABASE_ANON_KEY : null) ||
    (typeof SUPABASE_ANON_KEY !== "undefined" ? SUPABASE_ANON_KEY : null) ||
    (typeof SUPABASE_KEY !== "undefined" ? SUPABASE_KEY : null) ||
    (typeof supabaseAnonKey !== "undefined" ? supabaseAnonKey : null) ||
    (typeof supabaseKey !== "undefined" ? supabaseKey : null);

  if (!url || !anonKey) {
    for (const k of Object.keys(window)) {
      const val = window[k];
      if (typeof val !== "string") continue;
      if (!url && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(val.trim())) {
        url = val.trim();
      }
      if (!anonKey && (/^eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+$/.test(val.trim()) || /^sb_publishable_/.test(val.trim()))) {
        anonKey = val.trim();
      }
    }
  }

  let client = null;

  if (typeof supabase !== "undefined" && supabase && supabase.auth) {
    client = supabase;
  } else if (typeof _supabase !== "undefined" && _supabase && _supabase.auth) {
    client = _supabase;
  } else if (typeof sb !== "undefined" && sb && sb.auth) {
    client = sb;
  } else if (typeof supabaseClient !== "undefined" && supabaseClient && supabaseClient.auth) {
    client = supabaseClient;
  } else if (window.supabaseClient && window.supabaseClient.auth) {
    client = window.supabaseClient;
  } else if (window._supabase && window._supabase.auth) {
    client = window._supabase;
  } else if (window.sb && window.sb.auth) {
    client = window.sb;
  } else if (window.supabase && window.supabase.auth) {
    client = window.supabase;
  } else if (window.supabase && typeof window.supabase.createClient === "function" && url && anonKey) {
    client = window.supabase.createClient(url, anonKey);
  }

  function requireClient() {
    if (!client) {
      throw new Error(
        "Supabase client could not read js/supabase-config.js. Check the variable names in js/supabase-config.js."
      );
    }
    return client;
  }

  window.archDb = {
    get client() {
      return client;
    },

    async getSession() {
      const { data, error } = await requireClient().auth.getSession();
      if (error) throw error;
      return data.session;
    },

    async signInWithEmail(email, password) {
      const { data, error } = await requireClient().auth.signInWithPassword({ email, password });
      if (error) throw error;
      return data;
    },

    async signUpWithEmail(email, password) {
      const { data, error } = await requireClient().auth.signUp({ email, password });
      if (error) throw error;
      return data;
    },

    async signInWithGoogle() {
      const { data, error } = await requireClient().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin + window.location.pathname }
      });
      if (error) throw error;
      return data;
    },

    async resetPassword(email) {
      const { error } = await requireClient().auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + window.location.pathname
      });
      if (error) throw error;
    },

    async updatePassword(newPassword) {
      const { error } = await requireClient().auth.updateUser({ password: newPassword });
      if (error) throw error;
    },

    async signOut() {
      const { error } = await requireClient().auth.signOut();
      if (error) throw error;
    },

    async getProfile(userId) {
      const { data, error } = await requireClient()
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },

    async upsertProfile(profile) {
      const { data, error } = await requireClient()
        .from("profiles")
        .upsert(profile, { onConflict: "id" })
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async updateProfile(userId, updates) {
      const { data, error } = await requireClient()
        .from("profiles")
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq("id", userId)
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async listPublicResearchers() {
      const { data, error } = await requireClient()
        .from("profiles")
        .select("id, full_name, strand, grade_level, is_graduated, research_interests, avatar_url, helpfulness_points, role")
        .eq("registration_completed", true)
        .eq("privacy_public", true)
        .order("helpfulness_points", { ascending: false });
      if (error) throw error;
      return data || [];
    },

    async listAllProfiles() {
      const { data, error } = await requireClient()
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },

    async listCategories() {
      const { data, error } = await requireClient()
        .from("categories")
        .select("*")
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data || [];
    },

    async saveCategory(category) {
      const { data, error } = await requireClient()
        .from("categories")
        .upsert(category, { onConflict: "name" })
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async listApprovedResearch() {
      const { data, error } = await requireClient()
        .from("research")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },

    async listAllResearchAdmin() {
      const { data, error } = await requireClient()
        .from("research")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },

    async listUserSubmissions(userId) {
      const { data, error } = await requireClient()
        .from("research")
        .select("*")
        .eq("submitted_by", userId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },

    async submitResearch(payload, pdfFile) {
      const dbClient = requireClient();
      let documentPath = null;
      if (pdfFile) {
        const cleanName = pdfFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        documentPath = `pending/${payload.submitted_by}/${Date.now()}_${cleanName}`;
        const { error: uploadErr } = await dbClient.storage
          .from("research-documents")
          .upload(documentPath, pdfFile, { contentType: "application/pdf", upsert: false });
        if (uploadErr) throw uploadErr;
      }

      const { data, error } = await dbClient
        .from("research")
        .insert({ ...payload, document_path: documentPath, status: "pending" })
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async updateResearch(paperId, updates) {
      const { data, error } = await requireClient()
        .from("research")
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq("id", paperId)
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async deleteResearch(paperId) {
      const { error } = await requireClient().from("research").delete().eq("id", paperId);
      if (error) throw error;
    },

    async getSignedDocumentUrl(path) {
      if (!path) return null;
      const { data, error } = await requireClient().storage
        .from("research-documents")
        .createSignedUrl(path, 3600);
      if (error) throw error;
      return data?.signedUrl || null;
    },

    async incrementView(paperId) {
      await requireClient().rpc("increment_research_view", { paper_id: paperId });
    },

    async incrementCitation(paperId) {
      const { data } = await requireClient().rpc("increment_research_citation", { paper_id: paperId });
      return data || 0;
    },

    async listUserBookmarks(userId) {
      const { data, error } = await requireClient()
        .from("bookmarks")
        .select("research_id, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },

    async toggleBookmark(userId, researchId, isCurrentlyBookmarked) {
      const dbClient = requireClient();
      if (isCurrentlyBookmarked) {
        const { error } = await dbClient
          .from("bookmarks")
          .delete()
          .eq("user_id", userId)
          .eq("research_id", researchId);
        if (error) throw error;
        return false;
      } else {
        const { error } = await dbClient
          .from("bookmarks")
          .insert({ user_id: userId, research_id: researchId });
        if (error) throw error;
        return true;
      }
    },

    async listHubPosts() {
      const { data, error } = await requireClient()
        .from("hub_posts")
        .select("*, author:profiles!hub_posts_author_id_fkey(id, full_name, strand, role, helpfulness_points), replies:hub_replies(*, author:profiles!hub_replies_author_id_fkey(id, full_name, strand, role, helpfulness_points))")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },

    async createHubPost(post) {
      const { data, error } = await requireClient()
        .from("hub_posts")
        .insert(post)
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async createHubReply(reply) {
      const { data, error } = await requireClient()
        .from("hub_replies")
        .insert(reply)
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async reportContent(report) {
      const { error } = await requireClient().from("content_reports").insert(report);
      if (error) throw error;
    },

    async listOpenReports() {
      const { data, error } = await requireClient()
        .from("content_reports")
        .select("*")
        .eq("status", "open")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },

    async resolveReport(reportId, status) {
      const { error } = await requireClient()
        .from("content_reports")
        .update({ status })
        .eq("id", reportId);
      if (error) throw error;
    },

    async listFaculty() {
      const { data, error } = await requireClient()
        .from("faculty_profiles")
        .select("*")
        .order("full_name", { ascending: true });
      if (error) throw error;
      return data || [];
    },

    async listNotifications(userId) {
      const { data, error } = await requireClient()
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(25);
      if (error) throw error;
      return data || [];
    },

    async markNotificationRead(notifId) {
      await requireClient().from("notifications").update({ is_read: true }).eq("id", notifId);
    },

    async markAllNotificationsRead(userId) {
      await requireClient().from("notifications").update({ is_read: true }).eq("user_id", userId).eq("is_read", false);
    },

    async uploadAvatar(userId, file) {
      const dbClient = requireClient();
      const ext = (file.name.split(".").pop() || "png").toLowerCase();
      const path = `${userId}/avatar_${Date.now()}.${ext}`;
      const { error } = await dbClient.storage
        .from("avatars")
        .upload(path, file, { upsert: true, contentType: file.type });
      if (error) throw error;
      const { data } = dbClient.storage.from("avatars").getPublicUrl(path);
      return data.publicUrl;
    }
  };
})();
