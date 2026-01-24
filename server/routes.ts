import type { Express, Request, Response } from "express";
import { createServer, type Server } from "node:http";
import { db, initializeDatabase, seedDatabase, uuidv4 } from "./database";
import { adminAuth } from "./middleware/admin-auth";
import { videoHostingService } from "./services/video-hosting";

export async function registerRoutes(app: Express): Promise<Server> {
  initializeDatabase();
  seedDatabase();

  // Health check endpoint
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      database: "connected",
      videoHosting: videoHostingService.isConfigured() ? "configured" : "not configured",
    });
  });

  // Auth routes
  app.post("/api/auth/login", (req: Request, res: Response) => {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const token = "demo123";
    const link = `renewpt://auth?token=${token}`;

    console.log("\n========================================");
    console.log("MAGIC LINK LOGIN");
    console.log(`Email: ${email}`);
    console.log(`Token: ${token}`);
    console.log(`Link: ${link}`);
    console.log("========================================\n");

    const expiresAt = Date.now() + 15 * 60 * 1000;
    db.prepare(`
      INSERT OR REPLACE INTO magic_links (token, email, clinic_code, expires_at)
      VALUES (?, ?, ?, ?)
    `).run(token, email, "RENEW01", expiresAt);

    res.json({ success: true, message: "Check your email for a sign-in link." });
  });

  app.post("/api/auth/enroll", (req: Request, res: Response) => {
    const { email, clinicCode, inviteCode } = req.body;

    if (!email || !clinicCode || !inviteCode) {
      return res.status(400).json({ message: "Email, clinic code, and invite code are required" });
    }

    if (clinicCode.toUpperCase() !== "RENEW01") {
      return res.status(400).json({ message: "Invalid clinic code" });
    }

    const token = "demo123";
    const link = `renewpt://auth?token=${token}`;

    console.log("\n========================================");
    console.log("MAGIC LINK ENROLLMENT");
    console.log(`Email: ${email}`);
    console.log(`Clinic Code: ${clinicCode}`);
    console.log(`Invite Code: ${inviteCode}`);
    console.log(`Token: ${token}`);
    console.log(`Link: ${link}`);
    console.log("========================================\n");

    const expiresAt = Date.now() + 15 * 60 * 1000;
    db.prepare(`
      INSERT OR REPLACE INTO magic_links (token, email, clinic_code, expires_at)
      VALUES (?, ?, ?, ?)
    `).run(token, email, clinicCode, expiresAt);

    res.json({ success: true, message: "Check your email for a sign-in link." });
  });

  app.post("/api/auth/request-link", (req: Request, res: Response) => {
    const { email, clinicCode } = req.body;

    if (!email || !clinicCode) {
      return res.status(400).json({ error: "Email and clinic code required" });
    }

    if (clinicCode.toUpperCase() !== "RENEW01") {
      return res.status(400).json({ error: "Invalid clinic code" });
    }

    const token = "demo123";
    const link = `renewpt://auth?token=${token}`;

    console.log("\n========================================");
    console.log("MAGIC LINK LOGIN");
    console.log(`Email: ${email}`);
    console.log(`Token: ${token}`);
    console.log(`Link: ${link}`);
    console.log("========================================\n");

    const expiresAt = Date.now() + 15 * 60 * 1000;
    db.prepare(`
      INSERT OR REPLACE INTO magic_links (token, email, clinic_code, expires_at)
      VALUES (?, ?, ?, ?)
    `).run(token, email, clinicCode, expiresAt);

    res.json({ success: true, message: "Check your email for login link" });
  });

  app.post("/api/auth/exchange", (req: Request, res: Response) => {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ error: "Token required" });
    }

    if (token === "demo123" || token === "demo") {
      const user = db.prepare("SELECT * FROM users WHERE id = ?").get("user-1") as any;
      if (user) {
        return res.json({
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            clinicId: user.clinic_id,
            clinicName: user.clinic_name,
            clinicCode: user.clinic_code,
          },
          accessToken: "jwt-token-here",
        });
      }
    }

    const linkData = db.prepare("SELECT * FROM magic_links WHERE token = ?").get(token) as any;
    if (!linkData || Date.now() > linkData.expires_at) {
      return res.status(401).json({ error: "Invalid or expired token" });
    }

    db.prepare("DELETE FROM magic_links WHERE token = ?").run(token);

    const user = db.prepare("SELECT * FROM users WHERE id = ?").get("user-1") as any;
    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        clinicId: user.clinic_id,
        clinicName: user.clinic_name,
        clinicCode: user.clinic_code,
      },
      accessToken: "jwt-token-here",
    });
  });

  app.get("/api/me", (_req: Request, res: Response) => {
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get("user-1") as any;
    if (!user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      clinicId: user.clinic_id,
      clinicName: user.clinic_name,
      clinicCode: user.clinic_code,
      nextAppointment: user.next_appointment,
    });
  });

  // Activity Stats - tracks user activity for last 30 days
  app.get("/api/activity-stats", (_req: Request, res: Response) => {
    const userId = "user-1"; // TODO: get from auth
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split('T')[0];

    // Ensure standalone_completions table exists
    db.prepare(`
      CREATE TABLE IF NOT EXISTS standalone_completions (
        id TEXT PRIMARY KEY,
        exercise_id TEXT NOT NULL,
        patient_id TEXT NOT NULL,
        completed_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `).run();

    // Count unique days with completions in last 30 days (both plan and standalone)
    const activeDaysResult = db.prepare(`
      SELECT COUNT(DISTINCT completion_date) as active_days FROM (
        SELECT DATE(completed_at) as completion_date FROM completions 
        WHERE patient_id = ? AND DATE(completed_at) >= ?
        UNION
        SELECT DATE(completed_at) as completion_date FROM standalone_completions 
        WHERE patient_id = ? AND DATE(completed_at) >= ?
      )
    `).get(userId, thirtyDaysAgoStr, userId, thirtyDaysAgoStr) as { active_days: number };

    // Count total completed exercises (all time - both plan and standalone)
    const planCompletions = db.prepare(`
      SELECT COUNT(*) as total FROM completions WHERE patient_id = ?
    `).get(userId) as { total: number };
    
    const standaloneCompletions = db.prepare(`
      SELECT COUNT(*) as total FROM standalone_completions WHERE patient_id = ?
    `).get(userId) as { total: number };
    
    const completedClassesResult = { total: planCompletions.total + standaloneCompletions.total };

    // Get next appointment date
    const user = db.prepare("SELECT next_appointment FROM users WHERE id = ?").get(userId) as { next_appointment: string | null };

    let daysUntilAppointment: number | null = null;
    if (user?.next_appointment) {
      const appointmentDate = new Date(user.next_appointment);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      appointmentDate.setHours(0, 0, 0, 0);
      const diffTime = appointmentDate.getTime() - today.getTime();
      daysUntilAppointment = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (daysUntilAppointment < 0) daysUntilAppointment = null; // Past appointment
    }

    res.json({
      activeDays: activeDaysResult.active_days,
      completedClasses: completedClassesResult.total,
      daysUntilAppointment,
      nextAppointment: user?.next_appointment || null,
    });
  });

  // Appointment History - for patient profile page
  app.get("/api/appointment-history", (_req: Request, res: Response) => {
    const userId = "user-1"; // TODO: get from auth

    const user = db.prepare("SELECT next_appointment, completed_appointments FROM users WHERE id = ?").get(userId) as { 
      next_appointment: string | null;
      completed_appointments: number | null;
    };

    res.json({
      nextAppointment: user?.next_appointment || null,
      completedAppointments: user?.completed_appointments || 0,
    });
  });

  // Admin: Set patient's next appointment
  app.put("/api/admin/users/:id/appointment", adminAuth, (req: Request, res: Response) => {
    const { nextAppointment } = req.body;
    const userId = req.params.id;

    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    db.prepare(`
      UPDATE users SET next_appointment = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(nextAppointment || null, userId);

    res.json({ success: true, nextAppointment: nextAppointment || null });
  });

  // Admin: Increment completed appointments
  app.post("/api/admin/users/:id/completed-appointment", adminAuth, (req: Request, res: Response) => {
    const userId = req.params.id;

    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    db.prepare(`
      UPDATE users SET completed_appointments = COALESCE(completed_appointments, 0) + 1, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(userId);

    const updated = db.prepare("SELECT completed_appointments FROM users WHERE id = ?").get(userId) as { completed_appointments: number };
    res.json({ success: true, completedAppointments: updated.completed_appointments });
  });

  // Admin: List all patients
  app.get("/api/admin/patients", adminAuth, (_req: Request, res: Response) => {
    const patients = db.prepare("SELECT * FROM users WHERE role = 'PATIENT'").all() as any[];
    res.json(patients.map(p => ({
      id: p.id,
      email: p.email,
      name: p.name,
      clinicName: p.clinic_name,
      nextAppointment: p.next_appointment,
      completedAppointments: p.completed_appointments || 0,
    })));
  });

  // Categories
  app.get("/api/categories", (_req: Request, res: Response) => {
    const categories = db.prepare("SELECT * FROM categories ORDER BY name").all() as any[];
    res.json(categories.map(c => ({
      id: c.id,
      name: c.name,
      imageUrl: c.image_url,
      exerciseCount: c.exercise_count,
    })));
  });

  app.post("/api/categories", (req: Request, res: Response) => {
    const { name, imageUrl } = req.body;
    const id = name.toLowerCase().replace(/\s+/g, '-');
    
    db.prepare(`
      INSERT INTO categories (id, name, image_url, exercise_count)
      VALUES (?, ?, ?, 0)
    `).run(id, name, imageUrl || "");
    
    res.status(201).json({ id, name, imageUrl: imageUrl || "", exerciseCount: 0 });
  });

  app.put("/api/categories/:id", (req: Request, res: Response) => {
    const { name, imageUrl } = req.body;
    const category = db.prepare("SELECT * FROM categories WHERE id = ?").get(req.params.id);
    
    if (!category) {
      return res.status(404).json({ error: "Category not found" });
    }
    
    db.prepare(`
      UPDATE categories SET name = COALESCE(?, name), image_url = COALESCE(?, image_url), updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(name, imageUrl, req.params.id);
    
    const updated = db.prepare("SELECT * FROM categories WHERE id = ?").get(req.params.id) as any;
    res.json({
      id: updated.id,
      name: updated.name,
      imageUrl: updated.image_url,
      exerciseCount: updated.exercise_count,
    });
  });

  // Exercises
  app.get("/api/exercises", (req: Request, res: Response) => {
    const { category, q, featured } = req.query;
    
    let sql = "SELECT * FROM exercises WHERE 1=1";
    const params: any[] = [];
    
    if (category) {
      sql += " AND category_id = ?";
      params.push(category);
    }
    
    if (q && typeof q === "string") {
      sql += " AND (LOWER(title) LIKE ? OR LOWER(tags) LIKE ?)";
      params.push(`%${q.toLowerCase()}%`, `%${q.toLowerCase()}%`);
    }
    
    if (featured === "true") {
      sql += " AND is_featured = 1";
    }
    
    sql += " ORDER BY carousel_order ASC, created_at DESC";
    
    const exercises = db.prepare(sql).all(...params) as any[];
    res.json(exercises.map(e => ({
      id: e.id,
      title: e.title,
      categoryId: e.category_id,
      duration: e.duration,
      difficulty: e.difficulty,
      thumbnailUrl: e.thumbnail_url || "",
      videoUrl: e.video_url || "",
      videoId: e.video_id,
      cues: JSON.parse(e.cues || "[]"),
      modifications: JSON.parse(e.modifications || "[]"),
      contraindications: JSON.parse(e.contraindications || "[]"),
      tags: JSON.parse(e.tags || "[]"),
      isFeatured: Boolean(e.is_featured),
      carouselOrder: e.carousel_order,
    })));
  });

  app.get("/api/exercises/:id", (req: Request, res: Response) => {
    const exercise = db.prepare("SELECT * FROM exercises WHERE id = ?").get(req.params.id) as any;
    if (!exercise) {
      return res.status(404).json({ error: "Exercise not found" });
    }
    res.json({
      id: exercise.id,
      title: exercise.title,
      categoryId: exercise.category_id,
      duration: exercise.duration,
      difficulty: exercise.difficulty,
      thumbnailUrl: exercise.thumbnail_url || "",
      videoUrl: exercise.video_url || "",
      videoId: exercise.video_id,
      cues: JSON.parse(exercise.cues || "[]"),
      modifications: JSON.parse(exercise.modifications || "[]"),
      contraindications: JSON.parse(exercise.contraindications || "[]"),
      tags: JSON.parse(exercise.tags || "[]"),
      isFeatured: Boolean(exercise.is_featured),
      carouselOrder: exercise.carousel_order,
    });
  });

  app.post("/api/exercises", (req: Request, res: Response) => {
    const { title, categoryId, duration, thumbnailUrl, videoUrl, videoId, cues, modifications, contraindications, tags, difficulty, isFeatured, carouselOrder } = req.body;
    
    const id = `ex-${Date.now()}`;
    db.prepare(`
      INSERT INTO exercises (id, title, category_id, duration, difficulty, thumbnail_url, video_url, video_id, cues, modifications, contraindications, tags, is_featured, carousel_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, title, categoryId, duration || "3 min", difficulty || "Beginner",
      thumbnailUrl || "", videoUrl || "", videoId || null,
      JSON.stringify(cues || []), JSON.stringify(modifications || []),
      JSON.stringify(contraindications || []), JSON.stringify(tags || []),
      isFeatured ? 1 : 0, carouselOrder || null
    );
    
    db.prepare(`
      UPDATE categories SET exercise_count = exercise_count + 1 WHERE id = ?
    `).run(categoryId);
    
    res.status(201).json({
      id, title, categoryId, duration: duration || "3 min", difficulty: difficulty || "Beginner",
      thumbnailUrl: thumbnailUrl || "", videoUrl: videoUrl || "", videoId: videoId || null,
      cues: cues || [], modifications: modifications || [], contraindications: contraindications || [],
      tags: tags || [], isFeatured: Boolean(isFeatured), carouselOrder: carouselOrder || null,
    });
  });

  app.put("/api/exercises/:id", (req: Request, res: Response) => {
    const existing = db.prepare("SELECT * FROM exercises WHERE id = ?").get(req.params.id) as any;
    if (!existing) {
      return res.status(404).json({ error: "Exercise not found" });
    }
    
    const { title, categoryId, duration, thumbnailUrl, videoUrl, videoId, cues, modifications, contraindications, tags, difficulty, isFeatured, carouselOrder } = req.body;
    
    if (categoryId && categoryId !== existing.category_id) {
      db.prepare("UPDATE categories SET exercise_count = MAX(0, exercise_count - 1) WHERE id = ?").run(existing.category_id);
      db.prepare("UPDATE categories SET exercise_count = exercise_count + 1 WHERE id = ?").run(categoryId);
    }
    
    db.prepare(`
      UPDATE exercises SET
        title = COALESCE(?, title),
        category_id = COALESCE(?, category_id),
        duration = COALESCE(?, duration),
        difficulty = COALESCE(?, difficulty),
        thumbnail_url = COALESCE(?, thumbnail_url),
        video_url = COALESCE(?, video_url),
        video_id = COALESCE(?, video_id),
        cues = COALESCE(?, cues),
        modifications = COALESCE(?, modifications),
        contraindications = COALESCE(?, contraindications),
        tags = COALESCE(?, tags),
        is_featured = COALESCE(?, is_featured),
        carousel_order = COALESCE(?, carousel_order),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      title, categoryId, duration, difficulty, thumbnailUrl, videoUrl, videoId,
      cues ? JSON.stringify(cues) : null,
      modifications ? JSON.stringify(modifications) : null,
      contraindications ? JSON.stringify(contraindications) : null,
      tags ? JSON.stringify(tags) : null,
      isFeatured !== undefined ? (isFeatured ? 1 : 0) : null,
      carouselOrder,
      req.params.id
    );
    
    const updated = db.prepare("SELECT * FROM exercises WHERE id = ?").get(req.params.id) as any;
    res.json({
      id: updated.id,
      title: updated.title,
      categoryId: updated.category_id,
      duration: updated.duration,
      difficulty: updated.difficulty,
      thumbnailUrl: updated.thumbnail_url || "",
      videoUrl: updated.video_url || "",
      videoId: updated.video_id,
      cues: JSON.parse(updated.cues || "[]"),
      modifications: JSON.parse(updated.modifications || "[]"),
      contraindications: JSON.parse(updated.contraindications || "[]"),
      tags: JSON.parse(updated.tags || "[]"),
      isFeatured: Boolean(updated.is_featured),
      carouselOrder: updated.carousel_order,
    });
  });

  app.delete("/api/exercises/:id", (req: Request, res: Response) => {
    const existing = db.prepare("SELECT * FROM exercises WHERE id = ?").get(req.params.id) as any;
    if (!existing) {
      return res.status(404).json({ error: "Exercise not found" });
    }
    
    db.prepare("DELETE FROM exercises WHERE id = ?").run(req.params.id);
    db.prepare("UPDATE categories SET exercise_count = MAX(0, exercise_count - 1) WHERE id = ?").run(existing.category_id);
    
    res.status(204).send();
  });

  // Videos (standalone video management)
  app.get("/api/videos", (req: Request, res: Response) => {
    const { featured } = req.query;
    
    let sql = "SELECT * FROM videos WHERE 1=1";
    if (featured === "true") {
      sql += " AND is_featured = 1";
    }
    sql += " ORDER BY carousel_order ASC, created_at DESC";
    
    const videos = db.prepare(sql).all() as any[];
    res.json(videos.map(v => ({
      id: v.id,
      title: v.title,
      description: v.description,
      thumbnailUrl: v.thumbnail_url,
      provider: v.provider,
      providerVideoId: v.provider_video_id,
      playbackUrl: v.playback_url,
      isFeatured: Boolean(v.is_featured),
      carouselOrder: v.carousel_order,
      createdAt: v.created_at,
    })));
  });

  app.get("/api/videos/:id", (req: Request, res: Response) => {
    const video = db.prepare("SELECT * FROM videos WHERE id = ?").get(req.params.id) as any;
    if (!video) {
      return res.status(404).json({ error: "Video not found" });
    }
    res.json({
      id: video.id,
      title: video.title,
      description: video.description,
      thumbnailUrl: video.thumbnail_url,
      provider: video.provider,
      providerVideoId: video.provider_video_id,
      playbackUrl: video.playback_url,
      isFeatured: Boolean(video.is_featured),
      carouselOrder: video.carousel_order,
      createdAt: video.created_at,
    });
  });

  // Admin-protected video upload endpoints
  app.post("/api/admin/videos/upload-params", adminAuth, async (req: Request, res: Response) => {
    try {
      if (!videoHostingService.isConfigured()) {
        return res.status(503).json({ error: "Video hosting not configured" });
      }
      
      const { type } = req.body;
      const params = type === "thumbnail" 
        ? await videoHostingService.getSignedThumbnailUploadParams()
        : await videoHostingService.getSignedVideoUploadParams();
      
      res.json(params);
    } catch (error) {
      console.error("Error getting upload params:", error);
      res.status(500).json({ error: "Failed to generate upload parameters" });
    }
  });

  app.post("/api/admin/videos", adminAuth, (req: Request, res: Response) => {
    const { title, description, thumbnailUrl, provider, providerVideoId, playbackUrl, isFeatured, carouselOrder } = req.body;
    
    const id = uuidv4();
    db.prepare(`
      INSERT INTO videos (id, title, description, thumbnail_url, provider, provider_video_id, playback_url, is_featured, carousel_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, title, description, thumbnailUrl, provider || "cloudinary", providerVideoId, playbackUrl, isFeatured ? 1 : 0, carouselOrder);
    
    res.status(201).json({
      id, title, description, thumbnailUrl, provider: provider || "cloudinary",
      providerVideoId, playbackUrl, isFeatured: Boolean(isFeatured), carouselOrder,
    });
  });

  app.put("/api/admin/videos/:id", adminAuth, (req: Request, res: Response) => {
    const existing = db.prepare("SELECT * FROM videos WHERE id = ?").get(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: "Video not found" });
    }
    
    const { title, description, thumbnailUrl, providerVideoId, playbackUrl, isFeatured, carouselOrder } = req.body;
    
    db.prepare(`
      UPDATE videos SET
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        thumbnail_url = COALESCE(?, thumbnail_url),
        provider_video_id = COALESCE(?, provider_video_id),
        playback_url = COALESCE(?, playback_url),
        is_featured = COALESCE(?, is_featured),
        carousel_order = COALESCE(?, carousel_order),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(title, description, thumbnailUrl, providerVideoId, playbackUrl, 
      isFeatured !== undefined ? (isFeatured ? 1 : 0) : null, carouselOrder, req.params.id);
    
    const updated = db.prepare("SELECT * FROM videos WHERE id = ?").get(req.params.id) as any;
    res.json({
      id: updated.id,
      title: updated.title,
      description: updated.description,
      thumbnailUrl: updated.thumbnail_url,
      provider: updated.provider,
      providerVideoId: updated.provider_video_id,
      playbackUrl: updated.playback_url,
      isFeatured: Boolean(updated.is_featured),
      carouselOrder: updated.carousel_order,
    });
  });

  app.delete("/api/admin/videos/:id", adminAuth, async (req: Request, res: Response) => {
    const existing = db.prepare("SELECT * FROM videos WHERE id = ?").get(req.params.id) as any;
    if (!existing) {
      return res.status(404).json({ error: "Video not found" });
    }
    
    if (existing.provider_video_id && videoHostingService.isConfigured()) {
      try {
        await videoHostingService.deleteVideo(existing.provider_video_id);
      } catch (error) {
        console.error("Error deleting video from provider:", error);
      }
    }
    
    db.prepare("DELETE FROM videos WHERE id = ?").run(req.params.id);
    res.status(204).send();
  });

  // Admin exercise endpoints (with auth)
  app.post("/api/admin/exercises", adminAuth, (req: Request, res: Response) => {
    const { title, categoryId, duration, thumbnailUrl, videoUrl, videoId, cues, modifications, contraindications, tags, difficulty, isFeatured, carouselOrder } = req.body;
    
    const id = `ex-${Date.now()}`;
    db.prepare(`
      INSERT INTO exercises (id, title, category_id, duration, difficulty, thumbnail_url, video_url, video_id, cues, modifications, contraindications, tags, is_featured, carousel_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, title, categoryId, duration || "3 min", difficulty || "Beginner",
      thumbnailUrl || "", videoUrl || "", videoId || null,
      JSON.stringify(cues || []), JSON.stringify(modifications || []),
      JSON.stringify(contraindications || []), JSON.stringify(tags || []),
      isFeatured ? 1 : 0, carouselOrder || null
    );
    
    db.prepare(`
      UPDATE categories SET exercise_count = exercise_count + 1 WHERE id = ?
    `).run(categoryId);
    
    res.status(201).json({ id, title, categoryId });
  });

  app.put("/api/admin/exercises/:id", adminAuth, (req: Request, res: Response) => {
    const existing = db.prepare("SELECT * FROM exercises WHERE id = ?").get(req.params.id) as any;
    if (!existing) {
      return res.status(404).json({ error: "Exercise not found" });
    }
    
    const { title, categoryId, duration, thumbnailUrl, videoUrl, videoId, cues, modifications, contraindications, tags, difficulty, isFeatured, carouselOrder } = req.body;
    
    if (categoryId && categoryId !== existing.category_id) {
      db.prepare("UPDATE categories SET exercise_count = MAX(0, exercise_count - 1) WHERE id = ?").run(existing.category_id);
      db.prepare("UPDATE categories SET exercise_count = exercise_count + 1 WHERE id = ?").run(categoryId);
    }
    
    db.prepare(`
      UPDATE exercises SET
        title = COALESCE(?, title),
        category_id = COALESCE(?, category_id),
        duration = COALESCE(?, duration),
        difficulty = COALESCE(?, difficulty),
        thumbnail_url = COALESCE(?, thumbnail_url),
        video_url = COALESCE(?, video_url),
        video_id = COALESCE(?, video_id),
        cues = COALESCE(?, cues),
        modifications = COALESCE(?, modifications),
        contraindications = COALESCE(?, contraindications),
        tags = COALESCE(?, tags),
        is_featured = COALESCE(?, is_featured),
        carousel_order = COALESCE(?, carousel_order),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      title, categoryId, duration, difficulty, thumbnailUrl, videoUrl, videoId,
      cues ? JSON.stringify(cues) : null,
      modifications ? JSON.stringify(modifications) : null,
      contraindications ? JSON.stringify(contraindications) : null,
      tags ? JSON.stringify(tags) : null,
      isFeatured !== undefined ? (isFeatured ? 1 : 0) : null,
      carouselOrder,
      req.params.id
    );
    
    res.json({ id: req.params.id, updated: true });
  });

  app.delete("/api/admin/exercises/:id", adminAuth, (req: Request, res: Response) => {
    const existing = db.prepare("SELECT * FROM exercises WHERE id = ?").get(req.params.id) as any;
    if (!existing) {
      return res.status(404).json({ error: "Exercise not found" });
    }
    
    db.prepare("DELETE FROM exercises WHERE id = ?").run(req.params.id);
    db.prepare("UPDATE categories SET exercise_count = MAX(0, exercise_count - 1) WHERE id = ?").run(existing.category_id);
    
    res.status(204).send();
  });

  // Threads & Messages
  app.get("/api/threads", (_req: Request, res: Response) => {
    const threads = db.prepare("SELECT * FROM threads").all() as any[];
    const result = threads.map(thread => {
      const messages = db.prepare("SELECT * FROM messages WHERE thread_id = ? ORDER BY timestamp DESC LIMIT 1").all(thread.id) as any[];
      const lastMessage = messages[0];
      const unreadCount = db.prepare("SELECT COUNT(*) as count FROM messages WHERE thread_id = ? AND status != 'read' AND sender_type = 'clinic'").get(thread.id) as any;
      
      return {
        id: thread.id,
        clinicId: thread.clinic_id,
        clinicName: thread.clinic_name,
        userId: thread.user_id,
        lastMessage: lastMessage?.content || "",
        lastMessageTime: lastMessage?.timestamp || thread.created_at,
        unreadCount: unreadCount?.count || 0,
      };
    });
    res.json(result);
  });

  app.get("/api/threads/:id/messages", (req: Request, res: Response) => {
    const messages = db.prepare("SELECT * FROM messages WHERE thread_id = ? ORDER BY timestamp ASC").all(req.params.id) as any[];
    res.json(messages.map(m => ({
      id: m.id,
      threadId: m.thread_id,
      senderId: m.sender_id,
      senderName: m.sender_name,
      senderType: m.sender_type,
      content: m.content,
      timestamp: m.timestamp,
      status: m.status,
    })));
  });

  app.post("/api/threads/:id/messages", (req: Request, res: Response) => {
    const { content } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get("user-1") as any;

    const id = `msg-${Date.now()}`;
    const timestamp = new Date().toISOString();
    
    db.prepare(`
      INSERT INTO messages (id, thread_id, sender_id, sender_name, sender_type, content, timestamp, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, req.params.id, user?.id, user?.name, "patient", content, timestamp, "sent");

    res.json({
      id,
      threadId: req.params.id,
      senderId: user?.id,
      senderName: user?.name,
      senderType: "patient",
      content,
      timestamp,
      status: "sent",
    });
  });

  // Appointment requests
  app.post("/api/appointment-requests", (req: Request, res: Response) => {
    const { preferredSlots, reason } = req.body;

    if (!preferredSlots || !Array.isArray(preferredSlots) || preferredSlots.length === 0) {
      return res.status(400).json({ error: "At least one preferred time slot is required" });
    }

    const now = new Date();
    now.setHours(0, 0, 0, 0);

    for (const slot of preferredSlots) {
      if (slot.date) {
        const slotDate = new Date(slot.date);
        slotDate.setHours(0, 0, 0, 0);
        if (slotDate < now) {
          return res.status(400).json({ error: "Cannot request appointments for dates in the past" });
        }
      }
    }

    const id = `apt-${Date.now()}`;
    db.prepare(`
      INSERT INTO appointment_requests (id, user_id, preferred_slots, reason, status)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, "user-1", JSON.stringify(preferredSlots || []), reason, "pending");

    res.json({ id, userId: "user-1", preferredSlots, reason, status: "pending" });
  });

  app.get("/api/appointment-requests", (_req: Request, res: Response) => {
    const requests = db.prepare("SELECT * FROM appointment_requests WHERE user_id = ?").all("user-1") as any[];
    res.json(requests.map(r => ({
      id: r.id,
      userId: r.user_id,
      preferredSlots: JSON.parse(r.preferred_slots || "[]"),
      reason: r.reason,
      status: r.status,
      createdAt: r.created_at,
    })));
  });

  // Documents
  app.post("/api/documents/upload", (req: Request, res: Response) => {
    const { type, label, fileUrl } = req.body;

    const id = `doc-${Date.now()}`;
    db.prepare(`
      INSERT INTO documents (id, user_id, type, label, file_url, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, "user-1", type || "other", label || "Document", fileUrl || "", "pending");

    res.json({ id, userId: "user-1", type: type || "other", label: label || "Document", status: "pending" });
  });

  app.get("/api/documents", (_req: Request, res: Response) => {
    const docs = db.prepare("SELECT * FROM documents WHERE user_id = ?").all("user-1") as any[];
    res.json(docs.map(d => ({
      id: d.id,
      userId: d.user_id,
      type: d.type,
      label: d.label,
      fileUrl: d.file_url,
      uploadedAt: d.uploaded_at,
      status: d.status,
    })));
  });

  // Copays
  app.get("/api/copays", (_req: Request, res: Response) => {
    const copays = db.prepare("SELECT * FROM copays WHERE user_id = ?").all("user-1") as any[];
    res.json(copays.map(c => ({
      id: c.id,
      userId: c.user_id,
      amount: c.amount,
      description: c.description,
      status: c.status,
      createdAt: c.created_at,
      paidAt: c.paid_at,
    })));
  });

  // Payment intent
  app.post("/api/payments/intent", (req: Request, res: Response) => {
    const { copayId, amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: "Payment amount must be greater than zero" });
    }

    const copay = db.prepare("SELECT * FROM copays WHERE id = ?").get(copayId) as any;
    
    if (!copay) {
      return res.status(404).json({ error: "Copay not found" });
    }

    if (copay.status === "paid") {
      return res.status(400).json({ error: "This charge has already been paid" });
    }

    if (amount > copay.amount) {
      return res.status(400).json({ error: `Payment amount cannot exceed outstanding balance of $${copay.amount.toFixed(2)}` });
    }

    console.log(`Creating payment intent for copay ${copayId}: $${amount}`);

    if (amount < copay.amount) {
      const remainingBalance = copay.amount - amount;
      db.prepare(`
        UPDATE copays SET amount = ? WHERE id = ?
      `).run(remainingBalance, copayId);
      
      res.json({
        success: true,
        clientSecret: "stub_client_secret",
        message: `Partial payment of $${amount.toFixed(2)} processed. Remaining balance: $${remainingBalance.toFixed(2)}`,
        remainingBalance,
      });
    } else {
      db.prepare(`
        UPDATE copays SET status = 'paid', paid_at = CURRENT_TIMESTAMP WHERE id = ?
      `).run(copayId);

      res.json({
        success: true,
        clientSecret: "stub_client_secret",
        message: "Payment processed",
      });
    }
  });

  // Plans
  app.get("/api/plans/today", (_req: Request, res: Response) => {
    const patientId = "user-1";
    const plan = db.prepare(`
      SELECT * FROM plans WHERE patient_id = ? AND status = 'active'
      ORDER BY start_date DESC LIMIT 1
    `).get(patientId) as any;

    if (!plan) {
      return res.json(null);
    }

    const items = db.prepare(`
      SELECT pi.*, e.title, e.duration, e.video_url, e.thumbnail_url
      FROM plan_items pi
      JOIN exercises e ON pi.exercise_id = e.id
      WHERE pi.plan_id = ?
      ORDER BY pi.sort_order
    `).all(plan.id) as any[];

    const today = new Date().toISOString().split("T")[0];
    const completions = db.prepare(`
      SELECT * FROM completions WHERE plan_id = ? AND DATE(completed_at) = ?
    `).all(plan.id, today) as any[];

    const completedIds = new Set(completions.map(c => c.plan_item_id));

    res.json({
      id: plan.id,
      name: plan.name,
      description: plan.description,
      status: plan.status,
      startDate: plan.start_date,
      endDate: plan.end_date,
      items: items.map(item => ({
        id: item.id,
        exerciseId: item.exercise_id,
        exerciseTitle: item.title,
        duration: item.duration,
        videoUrl: item.video_url,
        thumbnailUrl: item.thumbnail_url,
        sets: item.sets,
        reps: item.reps,
        holdSeconds: item.hold_seconds,
        restSeconds: item.rest_seconds,
        frequencyPerDay: item.frequency_per_day,
        daysPerWeek: item.days_per_week,
        notes: item.notes,
        order: item.sort_order,
        completed: completedIds.has(item.id),
      })),
      progress: {
        completed: completions.length,
        total: items.length,
        percentage: items.length > 0 ? Math.round((completions.length / items.length) * 100) : 0,
      },
    });
  });

  app.get("/api/plans/:id", (req: Request, res: Response) => {
    const plan = db.prepare("SELECT * FROM plans WHERE id = ?").get(req.params.id) as any;
    if (!plan) {
      return res.status(404).json({ error: "Plan not found" });
    }

    const items = db.prepare(`
      SELECT pi.*, e.title, e.duration, e.video_url, e.thumbnail_url
      FROM plan_items pi
      JOIN exercises e ON pi.exercise_id = e.id
      WHERE pi.plan_id = ?
      ORDER BY pi.sort_order
    `).all(plan.id) as any[];

    const completions = db.prepare("SELECT * FROM completions WHERE plan_id = ?").all(plan.id) as any[];

    res.json({
      id: plan.id,
      name: plan.name,
      description: plan.description,
      status: plan.status,
      startDate: plan.start_date,
      endDate: plan.end_date,
      items: items.map(item => ({
        id: item.id,
        exerciseId: item.exercise_id,
        exerciseTitle: item.title,
        duration: item.duration,
        videoUrl: item.video_url,
        thumbnailUrl: item.thumbnail_url,
        sets: item.sets,
        reps: item.reps,
        holdSeconds: item.hold_seconds,
        restSeconds: item.rest_seconds,
        notes: item.notes,
        order: item.sort_order,
      })),
      completions: completions.map(c => ({
        id: c.id,
        planItemId: c.plan_item_id,
        completedAt: c.completed_at,
        painScore: c.pain_score,
        rpe: c.rpe,
        notes: c.notes,
      })),
    });
  });

  app.post("/api/plans/:planId/items/:itemId/complete", (req: Request, res: Response) => {
    const { planId, itemId } = req.params;
    const { painScore, rpe, notes } = req.body;

    const id = `completion-${Date.now()}`;
    db.prepare(`
      INSERT INTO completions (id, plan_item_id, plan_id, patient_id, pain_score, rpe, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, itemId, planId, "user-1", painScore, rpe, notes);

    res.json({ id, planItemId: itemId, planId, painScore, rpe, notes, completedAt: new Date().toISOString() });
  });

  // Complete exercise standalone (not part of a plan)
  app.post("/api/exercises/:exerciseId/complete", (req: Request, res: Response) => {
    const { exerciseId } = req.params;
    const userId = "user-1"; // TODO: get from auth

    const id = `completion-${Date.now()}`;
    const completedAt = new Date().toISOString();

    try {
      // Use a separate table for standalone completions to avoid FK constraints
      db.prepare(`
        CREATE TABLE IF NOT EXISTS standalone_completions (
          id TEXT PRIMARY KEY,
          exercise_id TEXT NOT NULL,
          patient_id TEXT NOT NULL,
          completed_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
      `).run();

      db.prepare(`
        INSERT INTO standalone_completions (id, exercise_id, patient_id, completed_at)
        VALUES (?, ?, ?, ?)
      `).run(id, exerciseId, userId, completedAt);

      res.json({ 
        id, 
        exerciseId, 
        completedAt,
        message: "Exercise completed successfully"
      });
    } catch (error) {
      console.error("Error completing exercise:", error);
      res.status(500).json({ error: "Failed to complete exercise" });
    }
  });

  // Playlists
  app.post("/api/playlists", (req: Request, res: Response) => {
    const { name, exercises } = req.body;
    const userId = "user-1";

    const playlistId = `playlist-${Date.now()}`;
    db.prepare(`
      INSERT INTO playlists (id, user_id, name)
      VALUES (?, ?, ?)
    `).run(playlistId, userId, name);

    if (exercises && Array.isArray(exercises)) {
      const insertItem = db.prepare(`
        INSERT INTO playlist_items (id, playlist_id, exercise_id, sets, reps, hold_seconds, sort_order)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      exercises.forEach((ex: any, index: number) => {
        insertItem.run(`pli-${Date.now()}-${index}`, playlistId, ex.exerciseId, ex.sets || 1, ex.reps, ex.holdSeconds, index);
      });
    }

    res.status(201).json({ id: playlistId, name, userId });
  });

  app.get("/api/playlists", (_req: Request, res: Response) => {
    const userId = "user-1";
    const playlists = db.prepare("SELECT * FROM playlists WHERE user_id = ?").all(userId) as any[];

    const result = playlists.map(pl => {
      const items = db.prepare(`
        SELECT pli.*, e.title, e.duration, e.thumbnail_url
        FROM playlist_items pli
        JOIN exercises e ON pli.exercise_id = e.id
        WHERE pli.playlist_id = ?
        ORDER BY pli.sort_order
      `).all(pl.id) as any[];

      return {
        id: pl.id,
        name: pl.name,
        createdAt: pl.created_at,
        exercises: items.map(item => ({
          id: item.id,
          exerciseId: item.exercise_id,
          exerciseTitle: item.title,
          duration: item.duration,
          thumbnailUrl: item.thumbnail_url,
          sets: item.sets,
          reps: item.reps,
          holdSeconds: item.hold_seconds,
        })),
      };
    });

    res.json(result);
  });

  app.delete("/api/playlists/:id", (req: Request, res: Response) => {
    const existing = db.prepare("SELECT * FROM playlists WHERE id = ?").get(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: "Playlist not found" });
    }

    db.prepare("DELETE FROM playlist_items WHERE playlist_id = ?").run(req.params.id);
    db.prepare("DELETE FROM playlists WHERE id = ?").run(req.params.id);

    res.status(204).send();
  });

  // Admin: Add copay
  app.post("/api/admin/copays", adminAuth, (req: Request, res: Response) => {
    const { userId, amount, description } = req.body;

    const id = `copay-${Date.now()}`;
    db.prepare(`
      INSERT INTO copays (id, user_id, amount, description, status)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, userId || "user-1", amount, description, "pending");

    res.status(201).json({ id, userId: userId || "user-1", amount, description, status: "pending" });
  });

  const httpServer = createServer(app);
  return httpServer;
}
