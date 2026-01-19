import type { Express, Request, Response } from "express";
import { createServer, type Server } from "node:http";

// In-memory storage for MVP (would use database in production)
interface StorageData {
  users: Map<string, any>;
  magicLinks: Map<string, any>;
  exercises: any[];
  categories: any[];
  plans: Map<string, any>;
  planItems: Map<string, any>;
  threads: Map<string, any>;
  messages: any[];
  appointmentRequests: any[];
  documents: any[];
  copays: any[];
}

const storage: StorageData = {
  users: new Map(),
  magicLinks: new Map(),
  exercises: [],
  categories: [],
  plans: new Map(),
  planItems: new Map(),
  threads: new Map(),
  messages: [],
  appointmentRequests: [],
  documents: [],
  copays: [],
};

// Initialize with seed data
function seedData() {
  // Categories
  storage.categories = [
    { id: "neck", name: "Neck", exerciseCount: 8 },
    { id: "shoulders", name: "Shoulders", exerciseCount: 12 },
    { id: "back", name: "Back", exerciseCount: 15 },
    { id: "hips", name: "Hips", exerciseCount: 10 },
    { id: "knees", name: "Knees", exerciseCount: 11 },
    { id: "ankles", name: "Ankles", exerciseCount: 7 },
    { id: "wrists", name: "Wrists & Hands", exerciseCount: 6 },
    { id: "core", name: "Core", exerciseCount: 14 },
  ];

  // Sample exercises
  storage.exercises = [
    {
      id: "ex-1",
      title: "Chin Tucks",
      categoryId: "neck",
      duration: "2 min",
      difficulty: "Beginner",
      videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      cues: ["Sit or stand with good posture", "Gently draw your chin straight back"],
      modifications: ["Can be done lying down"],
      contraindications: ["Acute neck injury"],
      tags: ["posture", "neck pain"],
    },
    {
      id: "ex-2",
      title: "Cat-Cow Stretch",
      categoryId: "back",
      duration: "4 min",
      difficulty: "Beginner",
      videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      cues: ["Start on hands and knees", "Inhale, arch back, look up"],
      modifications: ["Reduce range if painful"],
      contraindications: ["Acute disc herniation"],
      tags: ["mobility", "back pain"],
    },
  ];

  // Demo user
  storage.users.set("user-1", {
    id: "user-1",
    email: "patient@renewpt.com",
    name: "John Smith",
    role: "PATIENT",
    clinicId: "clinic-1",
    clinicName: "Renew Physical Therapy",
    clinicCode: "RENEW01",
  });

  // Sample thread
  storage.threads.set("thread-1", {
    id: "thread-1",
    clinicId: "clinic-1",
    clinicName: "Renew Physical Therapy",
    userId: "user-1",
  });

  // Sample messages
  storage.messages = [
    {
      id: "msg-1",
      threadId: "thread-1",
      senderId: "clinic-1",
      senderName: "Dr. Sarah Johnson",
      senderType: "clinic",
      content: "Hi John, how are you feeling after yesterday's session?",
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      status: "read",
    },
  ];

  // Sample copay
  storage.copays = [
    {
      id: "copay-1",
      userId: "user-1",
      amount: 35,
      description: "Session - January 15, 2026",
      status: "pending",
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ];

  console.log("Seed data initialized");
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize seed data
  seedData();

  // Auth routes
  app.post("/api/auth/request-link", (req: Request, res: Response) => {
    const { email, clinicCode } = req.body;

    if (!email || !clinicCode) {
      return res.status(400).json({ error: "Email and clinic code required" });
    }

    if (clinicCode.toUpperCase() !== "RENEW01") {
      return res.status(400).json({ error: "Invalid clinic code" });
    }

    // Generate magic link token (MVP: log to console)
    const token = "demo123";
    const link = `renewpt://auth?token=${token}`;

    console.log("\n========================================");
    console.log("MAGIC LINK LOGIN");
    console.log(`Email: ${email}`);
    console.log(`Token: ${token}`);
    console.log(`Link: ${link}`);
    console.log("========================================\n");

    storage.magicLinks.set(token, {
      email,
      clinicCode,
      expiresAt: Date.now() + 15 * 60 * 1000, // 15 minutes
    });

    res.json({ success: true, message: "Check your email for login link" });
  });

  app.post("/api/auth/exchange", (req: Request, res: Response) => {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ error: "Token required" });
    }

    // MVP: Accept demo123 as valid token
    if (token === "demo123" || token === "demo") {
      const user = storage.users.get("user-1");
      return res.json({
        user,
        accessToken: "jwt-token-here",
      });
    }

    const linkData = storage.magicLinks.get(token);
    if (!linkData || Date.now() > linkData.expiresAt) {
      return res.status(401).json({ error: "Invalid or expired token" });
    }

    storage.magicLinks.delete(token);

    const user = storage.users.get("user-1");
    res.json({
      user,
      accessToken: "jwt-token-here",
    });
  });

  app.get("/api/me", (req: Request, res: Response) => {
    // MVP: Return demo user
    const user = storage.users.get("user-1");
    if (!user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    res.json(user);
  });

  // Categories
  app.get("/api/categories", (_req: Request, res: Response) => {
    res.json(storage.categories);
  });

  // Exercises
  app.get("/api/exercises", (req: Request, res: Response) => {
    const { category, q } = req.query;
    let filtered = storage.exercises;

    if (category) {
      filtered = filtered.filter((e) => e.categoryId === category);
    }

    if (q && typeof q === "string") {
      const query = q.toLowerCase();
      filtered = filtered.filter(
        (e) =>
          e.title.toLowerCase().includes(query) ||
          e.tags.some((t: string) => t.toLowerCase().includes(query))
      );
    }

    res.json(filtered);
  });

  app.get("/api/exercises/:id", (req: Request, res: Response) => {
    const exercise = storage.exercises.find((e) => e.id === req.params.id);
    if (!exercise) {
      return res.status(404).json({ error: "Exercise not found" });
    }
    res.json(exercise);
  });

  // Threads & Messages
  app.get("/api/threads", (_req: Request, res: Response) => {
    const threads = Array.from(storage.threads.values()).map((thread) => {
      const messages = storage.messages.filter((m) => m.threadId === thread.id);
      const lastMessage = messages[messages.length - 1];
      return {
        ...thread,
        lastMessage: lastMessage?.content || "",
        lastMessageTime: lastMessage?.timestamp || new Date().toISOString(),
        unreadCount: messages.filter((m) => m.status !== "read" && m.senderType === "clinic").length,
      };
    });
    res.json(threads);
  });

  app.get("/api/threads/:id/messages", (req: Request, res: Response) => {
    const messages = storage.messages.filter((m) => m.threadId === req.params.id);
    res.json(messages);
  });

  app.post("/api/threads/:id/messages", (req: Request, res: Response) => {
    const { content } = req.body;
    const user = storage.users.get("user-1");

    const message = {
      id: `msg-${Date.now()}`,
      threadId: req.params.id,
      senderId: user?.id,
      senderName: user?.name,
      senderType: "patient",
      content,
      timestamp: new Date().toISOString(),
      status: "sent",
    };

    storage.messages.push(message);
    res.json(message);
  });

  // Appointment requests
  app.post("/api/appointment-requests", (req: Request, res: Response) => {
    const { preferredDate, preferredTime, reason } = req.body;

    const request = {
      id: `apt-${Date.now()}`,
      userId: "user-1",
      preferredDate,
      preferredTime,
      reason,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    storage.appointmentRequests.push(request);
    res.json(request);
  });

  app.get("/api/appointment-requests", (_req: Request, res: Response) => {
    res.json(storage.appointmentRequests);
  });

  // Documents
  app.post("/api/documents/upload", (req: Request, res: Response) => {
    // MVP: Stub - in production would handle file upload
    const { type, label } = req.body;

    const doc = {
      id: `doc-${Date.now()}`,
      userId: "user-1",
      type: type || "other",
      label: label || "Document",
      imageUri: "",
      uploadedAt: new Date().toISOString(),
      status: "pending",
    };

    storage.documents.push(doc);
    res.json(doc);
  });

  app.get("/api/documents", (_req: Request, res: Response) => {
    const userDocs = storage.documents.filter((d) => d.userId === "user-1");
    res.json(userDocs);
  });

  // Copays
  app.get("/api/copays", (_req: Request, res: Response) => {
    const userCopays = storage.copays.filter((c) => c.userId === "user-1");
    res.json(userCopays);
  });

  // Payment intent (Stripe stub)
  app.post("/api/payments/intent", (req: Request, res: Response) => {
    const { copayId, amount } = req.body;

    // MVP: Stub for Stripe integration
    // In production: Create actual PaymentIntent with Stripe SDK
    console.log(`Creating payment intent for copay ${copayId}: $${amount}`);

    // Mark copay as paid (MVP simulation)
    const copayIndex = storage.copays.findIndex((c) => c.id === copayId);
    if (copayIndex !== -1) {
      storage.copays[copayIndex] = {
        ...storage.copays[copayIndex],
        status: "paid",
        paidAt: new Date().toISOString(),
      };
    }

    res.json({
      clientSecret: "pi_stub_secret",
      success: true,
    });
  });

  // Health check
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  const httpServer = createServer(app);
  return httpServer;
}
