// Body region categories
export interface Category {
  id: string;
  name: string;
  imageUrl: string;
  exerciseCount: number;
}

export const categories: Category[] = [
  { id: "neck", name: "Neck", imageUrl: "", exerciseCount: 8 },
  { id: "shoulders", name: "Shoulders", imageUrl: "", exerciseCount: 12 },
  { id: "back", name: "Back", imageUrl: "", exerciseCount: 15 },
  { id: "hips", name: "Hips", imageUrl: "", exerciseCount: 10 },
  { id: "knees", name: "Knees", imageUrl: "", exerciseCount: 11 },
  { id: "ankles", name: "Ankles", imageUrl: "", exerciseCount: 7 },
  { id: "wrists", name: "Wrists & Hands", imageUrl: "", exerciseCount: 6 },
  { id: "core", name: "Core", imageUrl: "", exerciseCount: 14 },
];

// Exercises
export interface Exercise {
  id: string;
  title: string;
  categoryId: string;
  duration: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  thumbnailUrl: string;
  videoUrl: string;
  cues: string[];
  modifications: string[];
  contraindications: string[];
  tags: string[];
  isFeatured?: boolean;
  carouselOrder?: number | null;
  videoId?: string | null;
}

export const exercises: Exercise[] = [
  {
    id: "ex-1",
    title: "Chin Tucks",
    categoryId: "neck",
    duration: "2 min",
    difficulty: "Beginner",
    thumbnailUrl: "",
    videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    cues: [
      "Sit or stand with good posture",
      "Gently draw your chin straight back",
      "Keep eyes level, don't look down",
      "Hold for 5 seconds, relax",
    ],
    modifications: ["Can be done lying down for less intensity"],
    contraindications: ["Acute neck injury", "Cervical radiculopathy with increased symptoms"],
    tags: ["posture", "neck pain", "desk work"],
  },
  {
    id: "ex-2",
    title: "Neck Rotations",
    categoryId: "neck",
    duration: "3 min",
    difficulty: "Beginner",
    thumbnailUrl: "",
    videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    cues: [
      "Start with neutral head position",
      "Slowly turn head to one side",
      "Hold at end range for 2-3 seconds",
      "Return to center, repeat other side",
    ],
    modifications: ["Reduce range of motion if painful"],
    contraindications: ["Severe dizziness", "Vertebral artery insufficiency"],
    tags: ["mobility", "neck pain"],
  },
  {
    id: "ex-3",
    title: "Shoulder Pendulums",
    categoryId: "shoulders",
    duration: "3 min",
    difficulty: "Beginner",
    thumbnailUrl: "",
    videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    cues: [
      "Lean forward supporting with good arm",
      "Let affected arm hang freely",
      "Gently swing in small circles",
      "Increase circle size as comfortable",
    ],
    modifications: ["Start with very small movements"],
    contraindications: ["Unstable shoulder", "Post-surgical precautions"],
    tags: ["mobility", "shoulder pain", "recovery"],
  },
  {
    id: "ex-4",
    title: "Wall Angels",
    categoryId: "shoulders",
    duration: "4 min",
    difficulty: "Intermediate",
    thumbnailUrl: "",
    videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    cues: [
      "Stand with back flat against wall",
      "Arms at 90 degrees, elbows touching wall",
      "Slide arms up overhead",
      "Keep contact with wall throughout",
    ],
    modifications: ["Do on floor if wall is too difficult"],
    contraindications: ["Shoulder impingement", "Rotator cuff tear"],
    tags: ["posture", "mobility", "strength"],
  },
  {
    id: "ex-5",
    title: "Cat-Cow Stretch",
    categoryId: "back",
    duration: "4 min",
    difficulty: "Beginner",
    thumbnailUrl: "",
    videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    cues: [
      "Start on hands and knees",
      "Inhale, arch back, look up (cow)",
      "Exhale, round back, tuck chin (cat)",
      "Move slowly through full range",
    ],
    modifications: ["Reduce range if painful", "Use padded mat for knees"],
    contraindications: ["Acute disc herniation", "Spinal fusion"],
    tags: ["mobility", "back pain", "warm-up"],
  },
  {
    id: "ex-6",
    title: "Bird Dog",
    categoryId: "back",
    duration: "5 min",
    difficulty: "Intermediate",
    thumbnailUrl: "",
    videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    cues: [
      "Start on hands and knees",
      "Extend opposite arm and leg",
      "Keep back flat, don't rotate",
      "Hold 5 seconds, alternate sides",
    ],
    modifications: ["Lift only arm or leg separately first"],
    contraindications: ["Acute low back pain with radiating symptoms"],
    tags: ["core", "stability", "back pain"],
  },
  {
    id: "ex-7",
    title: "Hip Flexor Stretch",
    categoryId: "hips",
    duration: "3 min",
    difficulty: "Beginner",
    thumbnailUrl: "",
    videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    cues: [
      "Kneel on one knee, other foot forward",
      "Keep torso upright",
      "Gently shift weight forward",
      "Feel stretch in front of hip",
    ],
    modifications: ["Use cushion under knee"],
    contraindications: ["Hip replacement precautions"],
    tags: ["flexibility", "hip pain", "desk work"],
  },
  {
    id: "ex-8",
    title: "Clamshells",
    categoryId: "hips",
    duration: "4 min",
    difficulty: "Beginner",
    thumbnailUrl: "",
    videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    cues: [
      "Lie on side, knees bent at 45 degrees",
      "Keep feet together",
      "Lift top knee, keeping pelvis stable",
      "Lower slowly with control",
    ],
    modifications: ["Add resistance band for more challenge"],
    contraindications: ["Acute hip bursitis"],
    tags: ["strength", "hip stability", "glutes"],
  },
  {
    id: "ex-9",
    title: "Quad Sets",
    categoryId: "knees",
    duration: "3 min",
    difficulty: "Beginner",
    thumbnailUrl: "",
    videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    cues: [
      "Sit or lie with leg extended",
      "Tighten thigh muscle firmly",
      "Push back of knee toward floor",
      "Hold 5-10 seconds, relax",
    ],
    modifications: ["Place small towel roll under knee"],
    contraindications: ["Post-surgical restrictions"],
    tags: ["strength", "knee pain", "recovery"],
  },
  {
    id: "ex-10",
    title: "Ankle Circles",
    categoryId: "ankles",
    duration: "2 min",
    difficulty: "Beginner",
    thumbnailUrl: "",
    videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    cues: [
      "Sit with foot off the ground",
      "Draw circles with your toes",
      "Make smooth, controlled movements",
      "Repeat in both directions",
    ],
    modifications: ["Write alphabet with toes for variation"],
    contraindications: ["Acute ankle sprain", "Fracture"],
    tags: ["mobility", "ankle pain", "warm-up"],
  },
];

// Plan items (exercises assigned with dosage)
export interface PlanItem {
  id: string;
  exerciseId: string;
  sets: number;
  reps: number;
  holdSeconds?: number;
  restSeconds?: number;
  frequency: string;
  completed: boolean;
  painScore?: number;
  rpe?: number;
}

export interface Plan {
  id: string;
  name: string;
  assignedDate: string;
  items: PlanItem[];
}

export const samplePlan: Plan = {
  id: "plan-1",
  name: "Lower Back Recovery",
  assignedDate: new Date().toISOString(),
  items: [
    {
      id: "item-1",
      exerciseId: "ex-5",
      sets: 3,
      reps: 10,
      frequency: "Daily",
      completed: false,
    },
    {
      id: "item-2",
      exerciseId: "ex-6",
      sets: 3,
      reps: 8,
      holdSeconds: 5,
      frequency: "Daily",
      completed: true,
      painScore: 3,
      rpe: 5,
    },
    {
      id: "item-3",
      exerciseId: "ex-7",
      sets: 2,
      reps: 1,
      holdSeconds: 30,
      frequency: "Daily",
      completed: false,
    },
  ],
};

// Messages
export interface Message {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  senderType: "patient" | "clinic";
  content: string;
  timestamp: string;
  status: "sent" | "delivered" | "read";
}

export interface Thread {
  id: string;
  clinicId: string;
  clinicName: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

export const sampleThreads: Thread[] = [
  {
    id: "thread-1",
    clinicId: "clinic-1",
    clinicName: "Renew Physical Therapy",
    lastMessage: "Great progress on your exercises! Keep it up.",
    lastMessageTime: new Date(Date.now() - 3600000).toISOString(),
    unreadCount: 1,
  },
];

export const sampleMessages: Message[] = [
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
  {
    id: "msg-2",
    threadId: "thread-1",
    senderId: "user-1",
    senderName: "John Smith",
    senderType: "patient",
    content: "Hi Dr. Johnson! I'm feeling much better. The stretches really helped.",
    timestamp: new Date(Date.now() - 82800000).toISOString(),
    status: "read",
  },
  {
    id: "msg-3",
    threadId: "thread-1",
    senderId: "clinic-1",
    senderName: "Dr. Sarah Johnson",
    senderType: "clinic",
    content: "Great progress on your exercises! Keep it up.",
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    status: "delivered",
  },
];

// Documents
export interface Document {
  id: string;
  userId: string;
  type: "insurance_card" | "id" | "other";
  label: string;
  imageUri: string;
  uploadedAt: string;
  status: "pending" | "verified" | "needs_review";
}

export const sampleDocuments: Document[] = [];

// Appointment Requests
export interface AppointmentRequest {
  id: string;
  userId: string;
  preferredDate: string;
  preferredTime: string;
  reason: string;
  status: "pending" | "confirmed" | "cancelled";
  createdAt: string;
}

export const sampleAppointmentRequests: AppointmentRequest[] = [];

// Copay Requests
export interface CopayRequest {
  id: string;
  userId: string;
  amount: number;
  description: string;
  status: "pending" | "paid";
  createdAt: string;
  paidAt?: string;
}

export const sampleCopays: CopayRequest[] = [
  {
    id: "copay-1",
    userId: "user-1",
    amount: 35,
    description: "Session - January 15, 2026",
    status: "pending",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];
