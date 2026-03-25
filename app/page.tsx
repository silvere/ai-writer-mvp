import { formatTime, groupTasks, readTasks, Task, TaskStatus } from '@/lib/tasks';

const COLUMN_META: Record<TaskStatus, { title: string; color: string }> = {
  todo: { title: '待办', color: 'var(--todo)' },
  doing: { title: '进行中', color: 'var(--doing)' },
  done: { title: '已完成', color: 'var(--done)' },
};

function categoryClass(category: Task['category']) {
  if (category === '内容') return 'badge badge-content';
  if (category === '产品') return 'badge badge-product';
  if (category === '健康') return 'badge badge-health';
  return 'badge';
}

function TaskCard({ task }: { task: Task }) {
  return (
    <article className="card">
      <div className="cardHeader">
        <h3 className="cardTitle">{task.name}</h3>
        <span className={categoryClass(task.category)}>{task.category}</span>
      </div>
      <div className="cardMeta">
        <div>完成时间：{formatTime(task.completedAt)}</div>
        <div>状态：{COLUMN_META[task.status].title}</div>
      </div>
    </article>
  );
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default function HomePage() {
  const tasks = readTasks();
  const grouped = groupTasks(tasks);
  const lastCompleted = grouped.done[0]?.completedAt ?? null;

  return (
    <main className="page">
      <header className="header">
        <div>
          <h1 className="title">旺仔任务看板</h1>
          <p className="subtitle">
            读取 <code>memory/tasks-log.md</code>，按状态拆成三列，盯住我今天在你电脑上干了什么。
          </p>
        </div>
        <div className="meta">
          <div>数据源：memory/tasks-log.md</div>
          <div>刷新方式：浏览器刷新即可同步最新日志</div>
          <div>最后完成：{formatTime(lastCompleted)}</div>
        </div>
      </header>

      <section className="stats">
        <div className="stat">
          <div className="label">总任务数</div>
          <div className="value">{tasks.length}</div>
        </div>
        <div className="stat">
          <div className="label">待办</div>
          <div className="value">{grouped.todo.length}</div>
        </div>
        <div className="stat">
          <div className="label">进行中</div>
          <div className="value">{grouped.doing.length}</div>
        </div>
        <div className="stat">
          <div className="label">已完成</div>
          <div className="value">{grouped.done.length}</div>
        </div>
      </section>

      <section className="board">
        {(['todo', 'doing', 'done'] as TaskStatus[]).map((status) => {
          const items = grouped[status];
          const meta = COLUMN_META[status];
          return (
            <section className="column" key={status}>
              <div className="columnHeader">
                <div className="columnTitle">
                  <span className="dot" style={{ background: meta.color }} />
                  {meta.title}
                </div>
                <div className="count">{items.length} 项</div>
              </div>
              <div className="cards">
                {items.length === 0 ? (
                  <div className="empty">这里现在是空的，说明我还没往这个状态塞任务。</div>
                ) : (
                  items.map((task) => <TaskCard key={task.id} task={task} />)
                )}
              </div>
            </section>
          );
        })}
      </section>

      <p className="footer">
        日志建议格式示例：<code>[已完成][产品] 构建任务看板 @@ 2026-03-25T10:30:00Z</code> 或 JSON 行。
      </p>
    </main>
  );
}
