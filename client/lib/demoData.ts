// Demo storage using localStorage instead of Firebase
export type TaskCategory = "Math" | "History" | "Chemistry" | "English" | "Physics" | "Other";
export type TaskPriority = "low" | "medium" | "high";

export interface DemoTask {
  id: string;
  title: string;
  description: string;
  dueDate: Date;
  status: "pending" | "completed";
  userId: string;
  category: TaskCategory;
  priority: TaskPriority;
  createdAt: Date;
  updatedAt: Date;
}

const TASKS_KEY = "demoTasks";
const USERS_KEY = "demoUsers";

// Initialize demo user on first load
function initializeDemoUser() {
  const existingUsers = JSON.parse(
    localStorage.getItem(USERS_KEY) || "[]"
  );

  if (existingUsers.length === 0) {
    // Create demo user
    existingUsers.push({
      email: "demo@example.com",
      password: "demo123",
      uid: "demo_user_001"
    });
    localStorage.setItem(USERS_KEY, JSON.stringify(existingUsers));
  }
}

// Initialize with sample tasks
function initializeSampleTasks(userId: string) {
  const existingTasks = getAllTasks();
  if (existingTasks.length === 0) {
    const now = new Date();
    const sampleTasks: DemoTask[] = [
      {
        id: `task_${Date.now()}_1`,
        title: "Complete Math Assignment",
        description: "Finish chapters 5-7 exercises",
        dueDate: new Date(now.getTime() + 24 * 60 * 60 * 1000), // Tomorrow
        status: "pending",
        userId,
        category: "Math",
        priority: "high",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: `task_${Date.now()}_2`,
        title: "History Essay",
        description: "Write 2000 word essay on World War II",
        dueDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000), // In 3 days
        status: "pending",
        userId,
        category: "History",
        priority: "medium",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: `task_${Date.now()}_3`,
        title: "Chemistry Lab Report",
        description: "Complete lab experiment and submit report",
        dueDate: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000), // In 5 days
        status: "pending",
        userId,
        category: "Chemistry",
        priority: "medium",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: `task_${Date.now()}_4`,
        title: "English Literature Analysis",
        description: "Analyze themes in Shakespeare's Hamlet",
        dueDate: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000), // Yesterday
        status: "completed",
        userId,
        category: "English",
        priority: "low",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: `task_${Date.now()}_5`,
        title: "Physics Project",
        description: "Build and present renewable energy model",
        dueDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), // In 7 days
        status: "pending",
        userId,
        category: "Physics",
        priority: "high",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    localStorage.setItem(TASKS_KEY, JSON.stringify(sampleTasks));
  }
}

export function getAllTasks(): DemoTask[] {
  try {
    const tasks = localStorage.getItem(TASKS_KEY);
    if (!tasks) return [];
    return JSON.parse(tasks).map((t: any) => ({
      ...t,
      category: t.category || "Other",
      priority: t.priority || "medium",
      dueDate: new Date(t.dueDate),
      createdAt: new Date(t.createdAt),
      updatedAt: new Date(t.updatedAt),
    }));
  } catch (e) {
    console.error("Error loading tasks:", e);
    return [];
  }
}

export function getUserTasks(userId: string): DemoTask[] {
  initializeSampleTasks(userId);
  return getAllTasks().filter((task) => task.userId === userId);
}

export function getTaskById(id: string): DemoTask | undefined {
  return getAllTasks().find((task) => task.id === id);
}

export function createTask(
  title: string,
  description: string,
  dueDate: Date,
  userId: string,
  category: TaskCategory = "Other",
  priority: TaskPriority = "medium"
): DemoTask {
  const task: DemoTask = {
    id: `task_${Date.now()}`,
    title,
    description,
    dueDate,
    status: "pending",
    userId,
    category,
    priority,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const allTasks = getAllTasks();
  allTasks.push(task);
  localStorage.setItem(TASKS_KEY, JSON.stringify(allTasks));

  return task;
}

export function updateTask(
  id: string,
  updates: Partial<Omit<DemoTask, "id" | "userId" | "createdAt">>
): DemoTask | undefined {
  const allTasks = getAllTasks();
  const index = allTasks.findIndex((task) => task.id === id);

  if (index === -1) return undefined;

  const task = { ...allTasks[index], ...updates, updatedAt: new Date() };
  allTasks[index] = task;
  localStorage.setItem(TASKS_KEY, JSON.stringify(allTasks));

  return task;
}

export function deleteTask(id: string): boolean {
  const allTasks = getAllTasks();
  const filtered = allTasks.filter((task) => task.id !== id);

  if (filtered.length === allTasks.length) return false;

  localStorage.setItem(TASKS_KEY, JSON.stringify(filtered));
  return true;
}

export function subscribeToTasks(
  userId: string,
  callback: (tasks: DemoTask[]) => void
): () => void {
  initializeDemoUser();
  initializeSampleTasks(userId);
  // Initial call
  callback(getUserTasks(userId));

  // Simple polling for demo purposes
  const interval = setInterval(() => {
    callback(getUserTasks(userId));
  }, 1000);

  return () => clearInterval(interval);
}
