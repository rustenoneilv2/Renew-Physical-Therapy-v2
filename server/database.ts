import Database from "better-sqlite3";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const dbPath = path.resolve(process.cwd(), "data", "renewpt.db");

import fs from "fs";
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(dbPath);
db.pragma("journal_mode = WAL");

export function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      image_url TEXT DEFAULT '',
      exercise_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS videos (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      thumbnail_url TEXT,
      provider TEXT DEFAULT 'cloudinary',
      provider_video_id TEXT,
      playback_url TEXT,
      is_featured INTEGER DEFAULT 0,
      carousel_order INTEGER,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS exercises (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category_id TEXT NOT NULL,
      duration TEXT DEFAULT '3 min',
      difficulty TEXT DEFAULT 'Beginner',
      thumbnail_url TEXT,
      video_id TEXT,
      video_url TEXT,
      cues TEXT DEFAULT '[]',
      modifications TEXT DEFAULT '[]',
      contraindications TEXT DEFAULT '[]',
      tags TEXT DEFAULT '[]',
      is_featured INTEGER DEFAULT 0,
      carousel_order INTEGER,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id),
      FOREIGN KEY (video_id) REFERENCES videos(id)
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      role TEXT DEFAULT 'PATIENT',
      clinic_id TEXT,
      clinic_name TEXT,
      clinic_code TEXT,
      next_appointment TEXT,
      completed_appointments INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS plan_templates (
      id TEXT PRIMARY KEY,
      clinic_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS plan_template_items (
      id TEXT PRIMARY KEY,
      template_id TEXT NOT NULL,
      exercise_id TEXT NOT NULL,
      sets INTEGER DEFAULT 1,
      reps INTEGER,
      hold_seconds INTEGER,
      rest_seconds INTEGER,
      frequency_per_day INTEGER,
      days_per_week INTEGER,
      notes TEXT,
      sort_order INTEGER DEFAULT 0,
      FOREIGN KEY (template_id) REFERENCES plan_templates(id) ON DELETE CASCADE,
      FOREIGN KEY (exercise_id) REFERENCES exercises(id)
    );

    CREATE TABLE IF NOT EXISTS plans (
      id TEXT PRIMARY KEY,
      clinic_id TEXT NOT NULL,
      patient_id TEXT NOT NULL,
      template_id TEXT,
      name TEXT NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'active',
      start_date TEXT,
      end_date TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES users(id),
      FOREIGN KEY (template_id) REFERENCES plan_templates(id)
    );

    CREATE TABLE IF NOT EXISTS plan_items (
      id TEXT PRIMARY KEY,
      plan_id TEXT NOT NULL,
      exercise_id TEXT NOT NULL,
      sets INTEGER DEFAULT 1,
      reps INTEGER,
      hold_seconds INTEGER,
      rest_seconds INTEGER,
      frequency_per_day INTEGER,
      days_per_week INTEGER,
      notes TEXT,
      sort_order INTEGER DEFAULT 0,
      FOREIGN KEY (plan_id) REFERENCES plans(id) ON DELETE CASCADE,
      FOREIGN KEY (exercise_id) REFERENCES exercises(id)
    );

    CREATE TABLE IF NOT EXISTS completions (
      id TEXT PRIMARY KEY,
      plan_item_id TEXT NOT NULL,
      plan_id TEXT NOT NULL,
      patient_id TEXT NOT NULL,
      completed_at TEXT DEFAULT CURRENT_TIMESTAMP,
      pain_score INTEGER,
      rpe INTEGER,
      notes TEXT,
      FOREIGN KEY (plan_item_id) REFERENCES plan_items(id),
      FOREIGN KEY (plan_id) REFERENCES plans(id),
      FOREIGN KEY (patient_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS threads (
      id TEXT PRIMARY KEY,
      clinic_id TEXT NOT NULL,
      clinic_name TEXT NOT NULL,
      user_id TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      thread_id TEXT NOT NULL,
      sender_id TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      sender_type TEXT NOT NULL,
      content TEXT NOT NULL,
      timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
      status TEXT DEFAULT 'sent',
      FOREIGN KEY (thread_id) REFERENCES threads(id)
    );

    CREATE TABLE IF NOT EXISTS appointment_requests (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      preferred_slots TEXT DEFAULT '[]',
      reason TEXT,
      status TEXT DEFAULT 'pending',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT DEFAULT 'other',
      label TEXT,
      file_url TEXT,
      uploaded_at TEXT DEFAULT CURRENT_TIMESTAMP,
      status TEXT DEFAULT 'pending',
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS copays (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      amount REAL NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'pending',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      paid_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS playlists (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS playlist_items (
      id TEXT PRIMARY KEY,
      playlist_id TEXT NOT NULL,
      exercise_id TEXT NOT NULL,
      sets INTEGER DEFAULT 1,
      reps INTEGER,
      hold_seconds INTEGER,
      sort_order INTEGER DEFAULT 0,
      FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE,
      FOREIGN KEY (exercise_id) REFERENCES exercises(id)
    );

    CREATE TABLE IF NOT EXISTS magic_links (
      token TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      clinic_code TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Migration: Add next_appointment column to users if it doesn't exist
  try {
    db.exec(`ALTER TABLE users ADD COLUMN next_appointment TEXT`);
  } catch (e) {
    // Column already exists, ignore
  }

  // Migration: Add completed_appointments column to users if it doesn't exist
  try {
    db.exec(`ALTER TABLE users ADD COLUMN completed_appointments INTEGER DEFAULT 0`);
  } catch (e) {
    // Column already exists, ignore
  }

  // Migration: Set placeholder next_appointment for demo user if null
  const demoUser = db.prepare("SELECT next_appointment FROM users WHERE id = ?").get("user-1") as { next_appointment: string | null } | undefined;
  if (demoUser && !demoUser.next_appointment) {
    const nextAppointmentDate = new Date();
    nextAppointmentDate.setDate(nextAppointmentDate.getDate() + 5);
    const nextAppointmentStr = nextAppointmentDate.toISOString().split('T')[0];
    db.prepare("UPDATE users SET next_appointment = ?, completed_appointments = 3 WHERE id = ?").run(nextAppointmentStr, "user-1");
    console.log("Set placeholder appointment for demo user:", nextAppointmentStr);
  }

  console.log("Database initialized successfully");
}

export function seedDatabase() {
  const categoriesCount = db.prepare("SELECT COUNT(*) as count FROM categories").get() as { count: number };
  
  if (categoriesCount.count === 0) {
    console.log("Seeding database with initial data...");
    
    const insertCategory = db.prepare(`
      INSERT INTO categories (id, name, image_url, exercise_count)
      VALUES (?, ?, ?, ?)
    `);
    
    const categories = [
      { id: "neck", name: "Neck", imageUrl: "", exerciseCount: 2 },
      { id: "shoulders", name: "Shoulders", imageUrl: "", exerciseCount: 2 },
      { id: "back", name: "Back", imageUrl: "", exerciseCount: 2 },
      { id: "hips", name: "Hips", imageUrl: "", exerciseCount: 2 },
      { id: "knees", name: "Knees", imageUrl: "", exerciseCount: 1 },
      { id: "ankles", name: "Ankles", imageUrl: "", exerciseCount: 1 },
      { id: "wrists", name: "Wrists & Hands", imageUrl: "", exerciseCount: 0 },
      { id: "core", name: "Core", imageUrl: "", exerciseCount: 0 },
    ];
    
    for (const cat of categories) {
      insertCategory.run(cat.id, cat.name, cat.imageUrl, cat.exerciseCount);
    }

    const insertExercise = db.prepare(`
      INSERT INTO exercises (id, title, category_id, duration, difficulty, video_url, cues, modifications, contraindications, tags)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const exercises = [
      {
        id: "ex-1",
        title: "Chin Tucks",
        categoryId: "neck",
        duration: "2 min",
        difficulty: "Beginner",
        videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        cues: JSON.stringify(["Sit or stand with good posture", "Gently draw your chin straight back", "Hold for 5 seconds", "Return to start position"]),
        modifications: JSON.stringify(["Can be done lying down"]),
        contraindications: JSON.stringify(["Acute neck injury"]),
        tags: JSON.stringify(["posture", "neck pain"]),
      },
      {
        id: "ex-2",
        title: "Neck Rotations",
        categoryId: "neck",
        duration: "3 min",
        difficulty: "Beginner",
        videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        cues: JSON.stringify(["Start with neutral head position", "Slowly turn head to one side", "Hold at end range for 2-3 seconds", "Return to center, repeat other side"]),
        modifications: JSON.stringify(["Reduce range of motion if painful"]),
        contraindications: JSON.stringify(["Severe dizziness"]),
        tags: JSON.stringify(["mobility", "neck pain"]),
      },
      {
        id: "ex-3",
        title: "Cat-Cow Stretch",
        categoryId: "back",
        duration: "4 min",
        difficulty: "Beginner",
        videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        cues: JSON.stringify(["Start on hands and knees", "Inhale, arch back, look up", "Exhale, round spine, tuck chin", "Flow smoothly between positions"]),
        modifications: JSON.stringify(["Reduce range if painful"]),
        contraindications: JSON.stringify(["Acute disc herniation"]),
        tags: JSON.stringify(["mobility", "back pain"]),
      },
      {
        id: "ex-4",
        title: "Bird Dog",
        categoryId: "back",
        duration: "5 min",
        difficulty: "Intermediate",
        videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        cues: JSON.stringify(["Start on hands and knees", "Extend opposite arm and leg", "Keep spine neutral", "Return and alternate sides"]),
        modifications: JSON.stringify(["Start with just arm or just leg"]),
        contraindications: JSON.stringify(["Acute back pain"]),
        tags: JSON.stringify(["core stability", "balance"]),
      },
      {
        id: "ex-5",
        title: "Glute Bridge",
        categoryId: "hips",
        duration: "5 min",
        difficulty: "Beginner",
        videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        cues: JSON.stringify(["Lie on back with knees bent", "Feet flat on floor, hip-width apart", "Squeeze glutes and lift hips", "Hold at top, then lower slowly"]),
        modifications: JSON.stringify(["Single leg variation for more challenge"]),
        contraindications: JSON.stringify(["Acute low back pain"]),
        tags: JSON.stringify(["strength", "glutes", "core"]),
      },
      {
        id: "ex-6",
        title: "Clamshells",
        categoryId: "hips",
        duration: "4 min",
        difficulty: "Beginner",
        videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        cues: JSON.stringify(["Lie on side with knees bent 90 degrees", "Keep feet together", "Lift top knee while keeping hips stable", "Lower with control"]),
        modifications: JSON.stringify(["Add resistance band for progression"]),
        contraindications: JSON.stringify(["Hip replacement precautions"]),
        tags: JSON.stringify(["hip stability", "glute med"]),
      },
      {
        id: "ex-7",
        title: "Shoulder External Rotation",
        categoryId: "shoulders",
        duration: "4 min",
        difficulty: "Beginner",
        videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        cues: JSON.stringify(["Stand with elbow at 90 degrees at side", "Hold resistance band or light weight", "Rotate forearm outward", "Return slowly with control"]),
        modifications: JSON.stringify(["Lying on side for less resistance"]),
        contraindications: JSON.stringify(["Acute rotator cuff tear"]),
        tags: JSON.stringify(["rotator cuff", "shoulder stability"]),
      },
      {
        id: "ex-8",
        title: "Wall Angels",
        categoryId: "shoulders",
        duration: "4 min",
        difficulty: "Intermediate",
        videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        cues: JSON.stringify(["Stand with back flat against wall", "Arms at 90 degrees, elbows touching wall", "Slide arms up overhead", "Keep contact with wall throughout"]),
        modifications: JSON.stringify(["Do on floor if wall is too difficult"]),
        contraindications: JSON.stringify(["Shoulder impingement"]),
        tags: JSON.stringify(["posture", "mobility"]),
      },
      {
        id: "ex-9",
        title: "Standing Quad Stretch",
        categoryId: "knees",
        duration: "3 min",
        difficulty: "Beginner",
        videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        cues: JSON.stringify(["Stand on one leg, hold wall for balance", "Grab ankle and pull heel toward glute", "Keep knees close together", "Hold stretch"]),
        modifications: JSON.stringify(["Use strap if can't reach ankle"]),
        contraindications: JSON.stringify(["Knee replacement within 6 weeks"]),
        tags: JSON.stringify(["flexibility", "quadriceps"]),
      },
      {
        id: "ex-10",
        title: "Ankle Alphabet",
        categoryId: "ankles",
        duration: "3 min",
        difficulty: "Beginner",
        videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        cues: JSON.stringify(["Sit with leg extended", "Draw letters A-Z with your big toe", "Move only at the ankle", "Keep movements controlled"]),
        modifications: JSON.stringify(["Do half the alphabet each session"]),
        contraindications: JSON.stringify(["Recent ankle fracture"]),
        tags: JSON.stringify(["ankle mobility", "range of motion"]),
      },
    ];

    for (const ex of exercises) {
      insertExercise.run(
        ex.id, ex.title, ex.categoryId, ex.duration, ex.difficulty,
        ex.videoUrl, ex.cues, ex.modifications, ex.contraindications, ex.tags
      );
    }

    const insertUser = db.prepare(`
      INSERT INTO users (id, email, name, role, clinic_id, clinic_name, clinic_code, next_appointment, completed_appointments)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    // Set next appointment to 5 days from now as placeholder
    const nextAppointmentDate = new Date();
    nextAppointmentDate.setDate(nextAppointmentDate.getDate() + 5);
    const nextAppointmentStr = nextAppointmentDate.toISOString().split('T')[0];
    insertUser.run("user-1", "patient@renewpt.com", "John Smith", "PATIENT", "clinic-1", "Renew Physical Therapy", "RENEW01", nextAppointmentStr, 3);

    const insertThread = db.prepare(`
      INSERT INTO threads (id, clinic_id, clinic_name, user_id)
      VALUES (?, ?, ?, ?)
    `);
    insertThread.run("thread-1", "clinic-1", "Renew Physical Therapy", "user-1");

    const insertMessage = db.prepare(`
      INSERT INTO messages (id, thread_id, sender_id, sender_name, sender_type, content, timestamp, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertMessage.run("msg-1", "thread-1", "clinic-1", "Dr. Sarah Johnson", "clinic", 
      "Hi John, how are you feeling after yesterday's session?", 
      new Date(Date.now() - 86400000).toISOString(), "read");

    const insertCopay = db.prepare(`
      INSERT INTO copays (id, user_id, amount, description, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertCopay.run("copay-1", "user-1", 35, "Session - January 15, 2026", "pending", 
      new Date(Date.now() - 86400000).toISOString());

    const insertPlan = db.prepare(`
      INSERT INTO plans (id, clinic_id, patient_id, name, description, status, start_date, end_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertPlan.run("plan-1", "clinic-1", "user-1", "Lower Back Recovery Program", 
      "4-week program for lower back pain relief", "active",
      new Date(Date.now() - 3 * 86400000).toISOString(),
      new Date(Date.now() + 25 * 86400000).toISOString());

    const insertPlanItem = db.prepare(`
      INSERT INTO plan_items (id, plan_id, exercise_id, sets, reps, hold_seconds, rest_seconds, frequency_per_day, days_per_week, notes, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertPlanItem.run("plan-item-1", "plan-1", "ex-3", 3, 10, null, 30, 2, 5, "Focus on smooth, controlled movements", 1);
    insertPlanItem.run("plan-item-2", "plan-1", "ex-5", 3, 12, null, 45, 1, 5, "Squeeze glutes at top for 2 seconds", 2);
    insertPlanItem.run("plan-item-3", "plan-1", "ex-4", 2, null, 10, 30, 1, 5, "Hold each side for the full duration", 3);

    const insertCompletion = db.prepare(`
      INSERT INTO completions (id, plan_item_id, plan_id, patient_id, completed_at, pain_score, rpe)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insertCompletion.run("completion-1", "plan-item-1", "plan-1", "user-1", 
      new Date(Date.now() - 86400000).toISOString(), 3, 5);

    console.log("Database seeded successfully");
  }
}

export { db, uuidv4 };
