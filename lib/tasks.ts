import fs from 'node:fs';
import path from 'node:path';

export type TaskStatus = 'todo' | 'doing' | 'done';
export type TaskCategory = '内容' | '产品' | '健康' | '未分类';

export type Task = {
  id: string;
  name: string;
  status: TaskStatus;
  category: TaskCategory;
  completedAt: string | null;
  raw: string;
};

const TASKS_LOG_PATH = path.join(process.cwd(), '..', 'memory', 'tasks-log.md');

const STATUS_MAP: Record<string, TaskStatus> = {
  '待办': 'todo',
  'TODO': 'todo',
  '进行中': 'doing',
  'IN_PROGRESS': 'doing',
  '已完成': 'done',
  'DONE': 'done',
};

const CATEGORY_MAP: Record<string, TaskCategory> = {
  '内容': '内容',
  'product': '产品',
  '产品': '产品',
  '健康': '健康',
  'health': '健康',
  'content': '内容',
};

const DEFAULT_TASKS: Task[] = [
  {
    id: 'seed-todo-1',
    name: '研究当天 Agent / 大模型热点并整理可发选题',
    status: 'todo',
    category: '内容',
    completedAt: null,
    raw: 'seed',
  },
  {
    id: 'seed-doing-1',
    name: '构建 Next.js 任务看板，实时展示执行进度',
    status: 'doing',
    category: '产品',
    completedAt: null,
    raw: 'seed',
  },
  {
    id: 'seed-done-1',
    name: '记录长期目标并建立今日任务看板',
    status: 'done',
    category: '产品',
    completedAt: new Date().toISOString(),
    raw: 'seed',
  },
];

function normalizeStatus(value?: string): TaskStatus {
  if (!value) return 'todo';
  return STATUS_MAP[value.trim()] ?? 'todo';
}

function normalizeCategory(value?: string): TaskCategory {
  if (!value) return '未分类';
  return CATEGORY_MAP[value.trim()] ?? '未分类';
}

function parseLine(line: string, index: number): Task | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  const jsonStart = trimmed.indexOf('{');
  if (jsonStart >= 0) {
    try {
      const payload = JSON.parse(trimmed.slice(jsonStart)) as {
        task?: string;
        name?: string;
        status?: string;
        category?: string;
        completedAt?: string | null;
      };
      const name = payload.task || payload.name;
      if (!name) return null;
      return {
        id: `json-${index}`,
        name,
        status: normalizeStatus(payload.status),
        category: normalizeCategory(payload.category),
        completedAt: payload.completedAt ?? null,
        raw: line,
      };
    } catch {
      // fall through to regex parsing
    }
  }

  const regexes = [
    /^(?:-|\*)?\s*[✅🟡🔄⬜]?\s*(?<name>.+?)\s*[|｜]\s*(?<category>内容|产品|健康)\s*[|｜]\s*(?<status>待办|进行中|已完成)(?:\s*[|｜]\s*(?<completedAt>.+))?$/,
    /^\[(?<status>待办|进行中|已完成)\]\s*\[(?<category>内容|产品|健康)\]\s*(?<name>.+?)(?:\s*[@@]\s*(?<completedAt>.+))?$/,
  ];

  for (const regex of regexes) {
    const match = trimmed.match(regex);
    if (!match?.groups?.name) continue;
    return {
      id: `line-${index}`,
      name: match.groups.name.trim(),
      status: normalizeStatus(match.groups.status),
      category: normalizeCategory(match.groups.category),
      completedAt: match.groups.completedAt?.trim() ?? null,
      raw: line,
    };
  }

  return {
    id: `fallback-${index}`,
    name: trimmed.replace(/^[\-\*]\s*/, ''),
    status: trimmed.includes('✅') ? 'done' : trimmed.includes('进行中') || trimmed.includes('🔄') ? 'doing' : 'todo',
    category: trimmed.includes('健康') ? '健康' : trimmed.includes('内容') ? '内容' : trimmed.includes('产品') ? '产品' : '未分类',
    completedAt: trimmed.includes('✅') ? new Date().toISOString() : null,
    raw: line,
  };
}

export function readTasks(): Task[] {
  if (!fs.existsSync(TASKS_LOG_PATH)) return DEFAULT_TASKS;

  const content = fs.readFileSync(TASKS_LOG_PATH, 'utf8');
  const tasks = content
    .split(/\r?\n/)
    .map((line, index) => parseLine(line, index))
    .filter((task): task is Task => Boolean(task));

  return tasks.length > 0 ? tasks : DEFAULT_TASKS;
}

export function groupTasks(tasks: Task[]) {
  return {
    todo: tasks.filter((task) => task.status === 'todo'),
    doing: tasks.filter((task) => task.status === 'doing'),
    done: tasks.filter((task) => task.status === 'done'),
  };
}

export function formatTime(value: string | null) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}
