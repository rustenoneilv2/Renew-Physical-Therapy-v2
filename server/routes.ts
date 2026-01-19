import type { Express, Request, Response } from "express";
import { createServer, type Server } from "node:http";

// In-memory storage for MVP (would use database in production)
interface PlanTemplateItem {
  id: string;
  exerciseId: string;
  sets: number;
  reps: number | null;
  holdSeconds: number | null;
  restSeconds: number | null;
  frequencyPerDay: number | null;
  daysPerWeek: number | null;
  notes: string | null;
  order: number;
}

interface PlanTemplate {
  id: string;
  clinicId: string;
  name: string;
  description: string | null;
  items: PlanTemplateItem[];
  createdAt: string;
  updatedAt: string;
}

interface PlanItem {
  id: string;
  planId: string;
  exerciseId: string;
  sets: number;
  reps: number | null;
  holdSeconds: number | null;
  restSeconds: number | null;
  frequencyPerDay: number | null;
  daysPerWeek: number | null;
  notes: string | null;
  order: number;
}

interface Plan {
  id: string;
  clinicId: string;
  patientId: string;
  templateId: string | null;
  name: string;
  description: string | null;
  status: "active" | "completed" | "paused";
  startDate: string;
  endDate: string | null;
  createdAt: string;
  updatedAt: string;
}

interface Completion {
  id: string;
  planItemId: string;
  planId: string;
  patientId: string;
  completedAt: string;
  painScore: number | null;
  rpe: number | null;
  notes: string | null;
}

interface StorageData {
  users: Map<string, any>;
  magicLinks: Map<string, any>;
  exercises: any[];
  categories: any[];
  planTemplates: Map<string, PlanTemplate>;
  plans: Map<string, Plan>;
  planItems: Map<string, PlanItem>;
  completions: Completion[];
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
  planTemplates: new Map(),
  plans: new Map(),
  planItems: new Map(),
  completions: [],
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
      cues: ["Sit or stand with good posture", "Gently draw your chin straight back", "Hold for 5 seconds", "Return to start position"],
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
      cues: ["Start on hands and knees", "Inhale, arch back, look up", "Exhale, round spine, tuck chin", "Flow smoothly between positions"],
      modifications: ["Reduce range if painful"],
      contraindications: ["Acute disc herniation"],
      tags: ["mobility", "back pain"],
    },
    {
      id: "ex-3",
      title: "Glute Bridge",
      categoryId: "hips",
      duration: "5 min",
      difficulty: "Beginner",
      videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      cues: ["Lie on back with knees bent", "Feet flat on floor, hip-width apart", "Squeeze glutes and lift hips", "Hold at top, then lower slowly"],
      modifications: ["Single leg variation for more challenge"],
      contraindications: ["Acute low back pain"],
      tags: ["strength", "glutes", "core"],
    },
    {
      id: "ex-4",
      title: "Clamshells",
      categoryId: "hips",
      duration: "4 min",
      difficulty: "Beginner",
      videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      cues: ["Lie on side with knees bent 90 degrees", "Keep feet together", "Lift top knee while keeping hips stable", "Lower with control"],
      modifications: ["Add resistance band for progression"],
      contraindications: ["Hip replacement precautions"],
      tags: ["hip stability", "glute med"],
    },
    {
      id: "ex-5",
      title: "Standing Quad Stretch",
      categoryId: "knees",
      duration: "3 min",
      difficulty: "Beginner",
      videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      cues: ["Stand on one leg, hold wall for balance", "Grab ankle and pull heel toward glute", "Keep knees close together", "Hold stretch, feel front of thigh"],
      modifications: ["Use strap if can't reach ankle"],
      contraindications: ["Knee replacement within 6 weeks"],
      tags: ["flexibility", "quadriceps"],
    },
    {
      id: "ex-6",
      title: "Bird Dog",
      categoryId: "core",
      duration: "5 min",
      difficulty: "Intermediate",
      videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      cues: ["Start on hands and knees", "Extend opposite arm and leg", "Keep spine neutral", "Return and alternate sides"],
      modifications: ["Start with just arm or just leg"],
      contraindications: ["Acute back pain"],
      tags: ["core stability", "balance"],
    },
    {
      id: "ex-7",
      title: "Shoulder External Rotation",
      categoryId: "shoulders",
      duration: "4 min",
      difficulty: "Beginner",
      videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      cues: ["Stand with elbow at 90 degrees at side", "Hold resistance band or light weight", "Rotate forearm outward", "Return slowly with control"],
      modifications: ["Lying on side for less resistance"],
      contraindications: ["Acute rotator cuff tear"],
      tags: ["rotator cuff", "shoulder stability"],
    },
    {
      id: "ex-8",
      title: "Ankle Alphabet",
      categoryId: "ankles",
      duration: "3 min",
      difficulty: "Beginner",
      videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      cues: ["Sit with leg extended", "Draw letters A-Z with your big toe", "Move only at the ankle", "Keep movements controlled"],
      modifications: ["Do half the alphabet each session"],
      contraindications: ["Recent ankle fracture"],
      tags: ["ankle mobility", "range of motion"],
    },
  ];

  // Seed plan template (created by clinic admin)
  const planTemplateId = "template-1";
  storage.planTemplates.set(planTemplateId, {
    id: planTemplateId,
    clinicId: "clinic-1",
    name: "Lower Back Recovery Program",
    description: "4-week program for lower back pain relief",
    items: [
      {
        id: "tpl-item-1",
        exerciseId: "ex-2",
        sets: 3,
        reps: 10,
        holdSeconds: null,
        restSeconds: 30,
        frequencyPerDay: 2,
        daysPerWeek: 5,
        notes: "Focus on smooth, controlled movements",
        order: 1,
      },
      {
        id: "tpl-item-2",
        exerciseId: "ex-3",
        sets: 3,
        reps: 12,
        holdSeconds: null,
        restSeconds: 45,
        frequencyPerDay: 1,
        daysPerWeek: 5,
        notes: "Squeeze glutes at top for 2 seconds",
        order: 2,
      },
      {
        id: "tpl-item-3",
        exerciseId: "ex-6",
        sets: 2,
        reps: null,
        holdSeconds: 10,
        restSeconds: 30,
        frequencyPerDay: 1,
        daysPerWeek: 5,
        notes: "Hold each side for the full duration",
        order: 3,
      },
    ],
    createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 7 * 86400000).toISOString(),
  });

  // Seed an assigned plan for the demo patient
  const planId = "plan-1";
  storage.plans.set(planId, {
    id: planId,
    clinicId: "clinic-1",
    patientId: "user-1",
    templateId: planTemplateId,
    name: "Lower Back Recovery Program",
    description: "4-week program for lower back pain relief",
    status: "active",
    startDate: new Date(Date.now() - 3 * 86400000).toISOString(),
    endDate: new Date(Date.now() + 25 * 86400000).toISOString(),
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  });

  // Seed plan items for the assigned plan
  storage.planItems.set("plan-item-1", {
    id: "plan-item-1",
    planId: planId,
    exerciseId: "ex-2",
    sets: 3,
    reps: 10,
    holdSeconds: null,
    restSeconds: 30,
    frequencyPerDay: 2,
    daysPerWeek: 5,
    notes: "Focus on smooth, controlled movements",
    order: 1,
  });

  storage.planItems.set("plan-item-2", {
    id: "plan-item-2",
    planId: planId,
    exerciseId: "ex-3",
    sets: 3,
    reps: 12,
    holdSeconds: null,
    restSeconds: 45,
    frequencyPerDay: 1,
    daysPerWeek: 5,
    notes: "Squeeze glutes at top for 2 seconds",
    order: 2,
  });

  storage.planItems.set("plan-item-3", {
    id: "plan-item-3",
    planId: planId,
    exerciseId: "ex-6",
    sets: 2,
    reps: null,
    holdSeconds: 10,
    restSeconds: 30,
    frequencyPerDay: 1,
    daysPerWeek: 5,
    notes: "Hold each side for the full duration",
    order: 3,
  });

  // Seed one completion for yesterday (to show progress)
  storage.completions.push({
    id: "completion-1",
    planItemId: "plan-item-1",
    planId: planId,
    patientId: "user-1",
    completedAt: new Date(Date.now() - 86400000).toISOString(),
    painScore: 3,
    rpe: 5,
    notes: null,
  });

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

  // Create exercise
  app.post("/api/exercises", (req: Request, res: Response) => {
    const { title, categoryId, duration, thumbnailUrl, videoUrl, cues, modifications, contraindications, tags, difficulty } = req.body;
    
    const exercise = {
      id: `ex-${Date.now()}`,
      title,
      categoryId,
      duration: duration || "3 min",
      difficulty: difficulty || "Beginner",
      thumbnailUrl: thumbnailUrl || "",
      videoUrl: videoUrl || "",
      cues: cues || [],
      modifications: modifications || [],
      contraindications: contraindications || [],
      tags: tags || [],
    };
    
    storage.exercises.push(exercise);
    
    // Update category exercise count
    const catIndex = storage.categories.findIndex(c => c.id === categoryId);
    if (catIndex !== -1) {
      storage.categories[catIndex].exerciseCount = (storage.categories[catIndex].exerciseCount || 0) + 1;
    }
    
    res.status(201).json(exercise);
  });

  // Update exercise
  app.put("/api/exercises/:id", (req: Request, res: Response) => {
    const index = storage.exercises.findIndex((e) => e.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: "Exercise not found" });
    }
    
    const oldCategoryId = storage.exercises[index].categoryId;
    const { title, categoryId, duration, thumbnailUrl, videoUrl, cues, modifications, contraindications, tags, difficulty } = req.body;
    
    storage.exercises[index] = {
      ...storage.exercises[index],
      title: title ?? storage.exercises[index].title,
      categoryId: categoryId ?? storage.exercises[index].categoryId,
      duration: duration ?? storage.exercises[index].duration,
      difficulty: difficulty ?? storage.exercises[index].difficulty,
      thumbnailUrl: thumbnailUrl ?? storage.exercises[index].thumbnailUrl,
      videoUrl: videoUrl ?? storage.exercises[index].videoUrl,
      cues: cues ?? storage.exercises[index].cues,
      modifications: modifications ?? storage.exercises[index].modifications,
      contraindications: contraindications ?? storage.exercises[index].contraindications,
      tags: tags ?? storage.exercises[index].tags,
    };
    
    // Update category counts if category changed
    if (oldCategoryId !== categoryId) {
      const oldCatIndex = storage.categories.findIndex(c => c.id === oldCategoryId);
      const newCatIndex = storage.categories.findIndex(c => c.id === categoryId);
      if (oldCatIndex !== -1) {
        storage.categories[oldCatIndex].exerciseCount = Math.max(0, (storage.categories[oldCatIndex].exerciseCount || 1) - 1);
      }
      if (newCatIndex !== -1) {
        storage.categories[newCatIndex].exerciseCount = (storage.categories[newCatIndex].exerciseCount || 0) + 1;
      }
    }
    
    res.json(storage.exercises[index]);
  });

  // Delete exercise
  app.delete("/api/exercises/:id", (req: Request, res: Response) => {
    const index = storage.exercises.findIndex((e) => e.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: "Exercise not found" });
    }
    
    const categoryId = storage.exercises[index].categoryId;
    storage.exercises.splice(index, 1);
    
    // Update category exercise count
    const catIndex = storage.categories.findIndex(c => c.id === categoryId);
    if (catIndex !== -1) {
      storage.categories[catIndex].exerciseCount = Math.max(0, (storage.categories[catIndex].exerciseCount || 1) - 1);
    }
    
    res.status(204).send();
  });

  // Create category
  app.post("/api/categories", (req: Request, res: Response) => {
    const { name, imageUrl } = req.body;
    
    const category = {
      id: name.toLowerCase().replace(/\s+/g, '-'),
      name,
      imageUrl: imageUrl || "",
      exerciseCount: 0,
    };
    
    storage.categories.push(category);
    res.status(201).json(category);
  });

  // Update category
  app.put("/api/categories/:id", (req: Request, res: Response) => {
    const index = storage.categories.findIndex((c) => c.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: "Category not found" });
    }
    
    const { name, imageUrl } = req.body;
    storage.categories[index] = {
      ...storage.categories[index],
      name: name ?? storage.categories[index].name,
      imageUrl: imageUrl ?? storage.categories[index].imageUrl,
    };
    
    res.json(storage.categories[index]);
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

  // ==========================================
  // PLAN & PLAN TEMPLATE ENDPOINTS
  // ==========================================

  // Get all plan templates (admin)
  app.get("/api/plan-templates", (_req: Request, res: Response) => {
    const templates = Array.from(storage.planTemplates.values()).map((template) => ({
      ...template,
      itemCount: template.items.length,
    }));
    res.json(templates);
  });

  // Get single plan template with items
  app.get("/api/plan-templates/:id", (req: Request, res: Response) => {
    const template = storage.planTemplates.get(req.params.id);
    if (!template) {
      return res.status(404).json({ error: "Plan template not found" });
    }
    const itemsWithExercises = template.items.map((item) => {
      const exercise = storage.exercises.find((e) => e.id === item.exerciseId);
      return { ...item, exercise };
    });
    res.json({ ...template, items: itemsWithExercises });
  });

  // Create plan template (admin)
  app.post("/api/plan-templates", (req: Request, res: Response) => {
    const { name, description, items } = req.body;

    if (!name || !items || !Array.isArray(items)) {
      return res.status(400).json({ error: "Name and items are required" });
    }

    const templateId = `template-${Date.now()}`;
    const templateItems: PlanTemplateItem[] = items.map((item: any, index: number) => ({
      id: `tpl-item-${Date.now()}-${index}`,
      exerciseId: item.exerciseId,
      sets: item.sets || 3,
      reps: item.reps ?? null,
      holdSeconds: item.holdSeconds ?? null,
      restSeconds: item.restSeconds ?? null,
      frequencyPerDay: item.frequencyPerDay ?? null,
      daysPerWeek: item.daysPerWeek ?? null,
      notes: item.notes ?? null,
      order: index + 1,
    }));

    const template: PlanTemplate = {
      id: templateId,
      clinicId: "clinic-1",
      name,
      description: description ?? null,
      items: templateItems,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    storage.planTemplates.set(templateId, template);
    res.json(template);
  });

  // Assign plan to patient (admin)
  app.post("/api/plans/assign", (req: Request, res: Response) => {
    const { templateId, patientId, startDate, endDate, name, description } = req.body;

    const template = storage.planTemplates.get(templateId);
    if (!template) {
      return res.status(404).json({ error: "Plan template not found" });
    }

    const patient = storage.users.get(patientId);
    if (!patient) {
      return res.status(404).json({ error: "Patient not found" });
    }

    const planId = `plan-${Date.now()}`;
    const plan: Plan = {
      id: planId,
      clinicId: "clinic-1",
      patientId,
      templateId,
      name: name || template.name,
      description: description || template.description,
      status: "active",
      startDate: startDate || new Date().toISOString(),
      endDate: endDate ?? null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    storage.plans.set(planId, plan);

    template.items.forEach((templateItem, index) => {
      const planItem: PlanItem = {
        id: `plan-item-${Date.now()}-${index}`,
        planId,
        exerciseId: templateItem.exerciseId,
        sets: templateItem.sets,
        reps: templateItem.reps,
        holdSeconds: templateItem.holdSeconds,
        restSeconds: templateItem.restSeconds,
        frequencyPerDay: templateItem.frequencyPerDay,
        daysPerWeek: templateItem.daysPerWeek,
        notes: templateItem.notes,
        order: templateItem.order,
      };
      storage.planItems.set(planItem.id, planItem);
    });

    res.json(plan);
  });

  // Get today's plan for patient (patient)
  app.get("/api/plans/today", (_req: Request, res: Response) => {
    const patientId = "user-1";
    const now = new Date();

    const activePlans = Array.from(storage.plans.values()).filter(
      (plan) =>
        plan.patientId === patientId &&
        plan.status === "active" &&
        new Date(plan.startDate) <= now &&
        (plan.endDate === null || new Date(plan.endDate) >= now)
    );

    if (activePlans.length === 0) {
      return res.json(null);
    }

    const plan = activePlans[0];
    const items = Array.from(storage.planItems.values())
      .filter((item) => item.planId === plan.id)
      .sort((a, b) => a.order - b.order)
      .map((item) => {
        const exercise = storage.exercises.find((e) => e.id === item.exerciseId);
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayCompletions = storage.completions.filter(
          (c) =>
            c.planItemId === item.id &&
            new Date(c.completedAt) >= todayStart
        );
        return {
          ...item,
          exercise,
          completedToday: todayCompletions.length > 0,
          completionCount: todayCompletions.length,
        };
      });

    const completedCount = items.filter((i) => i.completedToday).length;

    res.json({
      ...plan,
      items,
      progress: {
        completed: completedCount,
        total: items.length,
        percentage: Math.round((completedCount / items.length) * 100),
      },
    });
  });

  // Get all plans for a patient (for admin adherence view)
  app.get("/api/patients/:patientId/plans", (req: Request, res: Response) => {
    const { patientId } = req.params;

    const patientPlans = Array.from(storage.plans.values())
      .filter((plan) => plan.patientId === patientId)
      .map((plan) => {
        const items = Array.from(storage.planItems.values()).filter(
          (item) => item.planId === plan.id
        );
        const completions = storage.completions.filter((c) => c.planId === plan.id);
        return {
          ...plan,
          itemCount: items.length,
          totalCompletions: completions.length,
          recentCompletions: completions.slice(-5),
        };
      });

    res.json(patientPlans);
  });

  // Get single plan with items and completions
  app.get("/api/plans/:planId", (req: Request, res: Response) => {
    const plan = storage.plans.get(req.params.planId);
    if (!plan) {
      return res.status(404).json({ error: "Plan not found" });
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const items = Array.from(storage.planItems.values())
      .filter((item) => item.planId === plan.id)
      .sort((a, b) => a.order - b.order)
      .map((item) => {
        const exercise = storage.exercises.find((e) => e.id === item.exerciseId);
        const itemCompletions = storage.completions.filter((c) => c.planItemId === item.id);
        const todayCompletions = itemCompletions.filter(
          (c) => new Date(c.completedAt) >= todayStart
        );
        return {
          ...item,
          exercise,
          completedToday: todayCompletions.length > 0,
          completionCount: itemCompletions.length,
          recentCompletion: itemCompletions[itemCompletions.length - 1] || null,
        };
      });

    const completedCount = items.filter((i) => i.completedToday).length;

    res.json({
      ...plan,
      items,
      progress: {
        completed: completedCount,
        total: items.length,
        percentage: items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0,
      },
    });
  });

  // Complete a plan item (patient)
  app.post("/api/plans/:planId/items/:itemId/complete", (req: Request, res: Response) => {
    const { planId, itemId } = req.params;
    const { painScore, rpe, notes } = req.body;
    const patientId = "user-1";

    const plan = storage.plans.get(planId);
    if (!plan) {
      return res.status(404).json({ error: "Plan not found" });
    }

    const planItem = storage.planItems.get(itemId);
    if (!planItem || planItem.planId !== planId) {
      return res.status(404).json({ error: "Plan item not found" });
    }

    const completion: Completion = {
      id: `completion-${Date.now()}`,
      planItemId: itemId,
      planId,
      patientId,
      completedAt: new Date().toISOString(),
      painScore: painScore ?? null,
      rpe: rpe ?? null,
      notes: notes ?? null,
    };

    storage.completions.push(completion);
    res.json(completion);
  });

  // Get completions for adherence tracking (admin)
  app.get("/api/plans/:planId/completions", (req: Request, res: Response) => {
    const { planId } = req.params;
    const completions = storage.completions
      .filter((c) => c.planId === planId)
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
    res.json(completions);
  });

  // ==========================================
  // USER-CREATED PLAYLISTS
  // ==========================================

  // Get user's custom playlists
  app.get("/api/playlists", (_req: Request, res: Response) => {
    const patientId = "user-1";
    const userPlaylists = Array.from(storage.plans.values())
      .filter((plan) => plan.patientId === patientId && plan.templateId === null)
      .map((plan) => {
        const items = Array.from(storage.planItems.values()).filter(
          (item) => item.planId === plan.id
        );
        return {
          ...plan,
          itemCount: items.length,
        };
      });
    res.json(userPlaylists);
  });

  // Create a custom playlist (patient or therapist in-app)
  app.post("/api/playlists", (req: Request, res: Response) => {
    const { name, description, items, assignToPatientId } = req.body;
    const patientId = assignToPatientId || "user-1";

    if (!name || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Name and at least one exercise are required" });
    }

    const planId = `plan-${Date.now()}`;
    const plan: Plan = {
      id: planId,
      clinicId: "clinic-1",
      patientId,
      templateId: null,
      name,
      description: description ?? null,
      status: "active",
      startDate: new Date().toISOString(),
      endDate: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    storage.plans.set(planId, plan);

    items.forEach((item: any, index: number) => {
      const planItem: PlanItem = {
        id: `plan-item-${Date.now()}-${index}`,
        planId,
        exerciseId: item.exerciseId,
        sets: item.sets || 3,
        reps: item.reps ?? null,
        holdSeconds: item.holdSeconds ?? null,
        restSeconds: item.restSeconds ?? null,
        frequencyPerDay: item.frequencyPerDay ?? null,
        daysPerWeek: item.daysPerWeek ?? null,
        notes: item.notes ?? null,
        order: item.order ?? index + 1,
      };
      storage.planItems.set(planItem.id, planItem);
    });

    const createdItems = Array.from(storage.planItems.values())
      .filter((item) => item.planId === planId)
      .map((item) => {
        const exercise = storage.exercises.find((e) => e.id === item.exerciseId);
        return { ...item, exercise };
      });

    res.json({
      ...plan,
      items: createdItems,
    });
  });

  // Delete a custom playlist
  app.delete("/api/playlists/:id", (req: Request, res: Response) => {
    const { id } = req.params;
    const plan = storage.plans.get(id);
    
    if (!plan) {
      return res.status(404).json({ error: "Playlist not found" });
    }

    // Delete plan items
    Array.from(storage.planItems.values())
      .filter((item) => item.planId === id)
      .forEach((item) => storage.planItems.delete(item.id));

    // Delete completions
    storage.completions = storage.completions.filter((c) => c.planId !== id);

    // Delete plan
    storage.plans.delete(id);

    res.json({ success: true });
  });

  // Health check
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  const httpServer = createServer(app);
  return httpServer;
}
