(function () {
  const url = window.ARCH_SUPABASE_URL || window.SUPABASE_URL;
  const anonKey = window.ARCH_SUPABASE_ANON_KEY || window.SUPABASE_ANON_KEY;

  const client =
    window.supabaseClient ||
    (window.supabase && url && anonKey
      ? window.supabase.createClient(url, anonKey)
      : null);

  if (!client) {
    console.error("ARCH: Supabase client could not be initialized. Check js/supabase-config.js.");
  }

  window.archDb = {
    client,

    async getSession() {
      const { data, error } = await client.auth.getSession();
      if (error) throw error;
      return data.session;
    },

    async signInWithEmail(email, password) {
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return data;
    },

    async signUpWithEmail(email, password) {
      const { data, error } = await client.auth.signUp({ email, password });
      if (error) throw error;
      return data;
    },

    async signInWithGoogle() {
      const { data, error } = await client.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin + window.location.pathname }
      });
      if (error) throw error;
      return data;
    },

    async resetPassword(email) {
      const { error } = await client.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + window.location.pathname
      });
      if (error) throw error;
    },

    async updatePassword(newPassword) {
      const { error } = await client.auth.updateUser({ password: newPassword });
      if (error) throw error;
    },

    async signOut() {
      const { error } = await client.auth.signOut();
      if (error) throw error;
    },

    async getProfile(userId) {
      const { data, error } = await client
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },

    async upsertProfile(profile) {
      const { data, error } = await client
        .from("profiles")
        .upsert(profile, { onConflict: "id" })
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async updateProfile(userId, updates) {
      const { data, error } = await client
        .from("profiles")
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq("id", userId)
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async listPublicResearchers() {
      const { data, error } = await client
        .from("profiles")
        .select("id, full_name, strand, grade_level, is_graduated, research_interests, avatar_url, helpfulness_points, role")
        .eq("registration_completed", true)
        .eq("privacy_public", true)
        .order("helpfulness_points", { ascending: false });
      if (error) throw error;
      return data || [];
    },

    async listAllProfiles() {
      const { data, error } = await client
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },

    async listCategories() {
      const { data, error } = await client
        .from("categories")
        .select("*")
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data || [];
    },

    async saveCategory(category) {
      const { data, error } = await client
        .from("categories")
        .upsert(category, { onConflict: "name" })
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async listApprovedResearch() {
      const { data, error } = await client
        .from("research")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },

    async listAllResearchAdmin() {
      const { data, error } = await client
        .from("research")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },

    async listUserSubmissions(userId) {
      const { data, error } = await client
        .from("research")
        .select("*")
        .eq("submitted_by", userId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },

    async submitResearch(payload, pdfFile) {
      let documentPath = null;
      if (pdfFile) {
        const cleanName = pdfFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        documentPath = `pending/${payload.submitted_by}/${Date.now()}_${cleanName}`;
        const { error: uploadErr } = await client.storage
          .from("research-documents")
          .upload(documentPath, pdfFile, { contentType: "application/pdf", upsert: false });
        if (uploadErr) throw uploadErr;
      }

      const { data, error } = await client
        .from("research")
        .insert({ ...payload, document_path: documentPath, status: "pending" })
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async updateResearch(paperId, updates) {
      const { data, error } = await client
        .from("research")
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq("id", paperId)
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async deleteResearch(paperId) {
      const { error } = await client.from("research").delete().eq("id", paperId);
      if (error) throw error;
    },

    async getSignedDocumentUrl(path) {
      if (!path) return null;
      const { data, error } = await client.storage
        .from("research-documents")
        .createSignedUrl(path, 3600);
      if (error) throw error;
      return data?.signedUrl || null;
    },

    async incrementView(paperId) {
      await client.rpc("increment_research_view", { paper_id: paperId });
    },

    async incrementCitation(paperId) {
      const { data } = await client.rpc("increment_research_citation", { paper_id: paperId });
      return data || 0;
    },

    async listUserBookmarks(userId) {
      const { data, error } = await client
        .from("bookmarks")
        .select("research_id, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },

    async toggleBookmark(userId, researchId, isCurrentlyBookmarked) {
      if (isCurrentlyBookmarked) {
        const { error } = await client
          .from("bookmarks")
          .delete()
          .eq("user_id", userId)
          .eq("research_id", researchId);
        if (error) throw error;
        return false;
      } else {
        const { error } = await client
          .from("bookmarks")
          .insert({ user_id: userId, research_id: researchId });
        if (error) throw error;
        return true;
      }
    },

    async listHubPosts() {
      const { data, error } = await client
        .from("hub_posts")
        .select("*, author:profiles!hub_posts_author_id_fkey(id, full_name, strand, role, helpfulness_points), replies:hub_replies(*, author:profiles!hub_replies_author_id_fkey(id, full_name, strand, role, helpfulness_points))")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },

    async createHubPost(post) {
      const { data, error } = await client
        .from("hub_posts")
        .insert(post)
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async createHubReply(reply) {
      const { data, error } = await client
        .from("hub_replies")
        .insert(reply)
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async reportContent(report) {
      const { error } = await client.from("content_reports").insert(report);
      if (error) throw error;
    },

    async listOpenReports() {
      const { data, error } = await client
        .from("content_reports")
        .select("*")
        .eq("status", "open")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },

    async resolveReport(reportId, status) {
      const { error } = await client
        .from("content_reports")
        .update({ status })
        .eq("id", reportId);
      if (error) throw error;
    },

    async listFaculty() {
      const { data, error } = await client
        .from("faculty_profiles")
        .select("*")
        .order("full_name", { ascending: true });
      if (error) throw error;
      return data || [];
    },

    async listNotifications(userId) {
      const { data, error } = await client
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(25);
      if (error) throw error;
      return data || [];
    },

    async markNotificationRead(notifId) {
      await client.from("notifications").update({ is_read: true }).eq("id", notifId);
    },

    async markAllNotificationsRead(userId) {
      await client.from("notifications").update({ is_read: true }).eq("user_id", userId).eq("is_read", false);
    },

    async uploadAvatar(userId, file) {
      const ext = (file.name.split(".").pop() || "png").toLowerCase();
      const path = `${userId}/avatar_${Date.now()}.${ext}`;
      const { error } = await client.storage
        .from("avatars")
        .upload(path, file, { upsert: true, contentType: file.type });
      if (error) throw error;
      const { data } = client.storage.from("avatars").getPublicUrl(path);
      return data.publicUrl;
    }
  };
})();