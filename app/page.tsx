'use client';

import { FormEvent, useMemo, useState } from 'react';

type FormState = {
  topic: string;
  platform: '公众号' | '小红书' | '博客';
  audience: string;
  style: '专业' | '通俗' | '犀利';
  extra: string;
};

type Sections = {
  titles: string;
  outline: string;
  draft: string;
  summary: string;
};

type ResultState = {
  content: string;
  sections: Sections;
  mode: 'live' | 'fallback-mock' | 'mock';
} | null;

const DEMO_FORM: FormState = {
  topic: '为什么 AI 产品第一步要做窄，而不是一开始做平台',
  platform: '公众号',
  audience: '想做 AI 产品的独立开发者',
  style: '专业',
  extra:
    '很多 AI 创业者容易一开始就想做平台；但 MVP 阶段更应该聚焦一个高频痛点；用户不会为“大而全”买单，只会为“马上解决问题”买单；想强调“先做锋利的小刀，再考虑工具箱”。',
};

const EMPTY_SECTIONS: Sections = {
  titles: '',
  outline: '',
  draft: '',
  summary: '',
};

const MODE_LABEL: Record<NonNullable<ResultState>['mode'], string> = {
  live: '真模型输出',
  'fallback-mock': '模型失败，已回退到 mock',
  mock: 'mock 输出',
};

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!text.trim()) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  return (
    <button className="ghostButton smallButton" type="button" onClick={handleCopy} disabled={!text.trim()}>
      {copied ? '已复制' : label}
    </button>
  );
}

function ResultBlock({
  title,
  content,
  copyLabel,
  large = false,
}: {
  title: string;
  content: string;
  copyLabel: string;
  large?: boolean;
}) {
  return (
    <section className={`resultBlock ${large ? 'resultBlockLarge' : ''}`}>
      <div className="resultBlockHeader">
        <h3>{title}</h3>
        <CopyButton text={content} label={copyLabel} />
      </div>
      <pre>{content || '这一块还没内容。'}</pre>
    </section>
  );
}

export default function HomePage() {
  const [form, setForm] = useState<FormState>(DEMO_FORM);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ResultState>(null);
  const [error, setError] = useState<string>('');

  const canSubmit = useMemo(() => form.topic.trim().length > 0 && form.audience.trim().length > 0, [form]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || '生成失败，后端接口掉链子了。');
      }

      setResult({
        content: data.content || '',
        sections: data.sections || EMPTY_SECTIONS,
        mode: data.mode || 'mock',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : '生成失败，请稍后重试。';
      setError(message);
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="writerPage">
      <section className="heroCard">
        <div className="heroCopy">
          <span className="heroBadge">马上能用的 MVP</span>
          <h1>AI 内容创作者选题到初稿助手</h1>
          <p>
            输入主题、平台、读者和一些碎片信息，10 分钟内拿到标题、提纲、初稿和一句话摘要。
            第一版先解决最烦的前置脑力劳动：搜资料、理结构、起草初稿。
          </p>
          <ul className="heroList">
            <li>适合：AI / Agent 方向的公众号、小红书、博客创作者</li>
            <li>目标：把 1~2 小时的前置整理压缩到几分钟</li>
            <li>策略：先做锋利的小刀，不做大而全的平台</li>
          </ul>
        </div>
        <div className="heroMeta cardShell">
          <div className="metaRow">
            <span>当前输出</span>
            <strong>标题 / 提纲 / 初稿 / 摘要</strong>
          </div>
          <div className="metaRow">
            <span>推荐场景</span>
            <strong>选题已定，但资料和结构卡壳</strong>
          </div>
          <div className="metaRow">
            <span>接口模式</span>
            <strong>{result ? MODE_LABEL[result.mode] : '有 API Key 走真模型；没有就先走 mock'}</strong>
          </div>
        </div>
      </section>

      <section className="workspaceGrid">
        <form className="cardShell formCard" onSubmit={onSubmit}>
          <div className="sectionHeader">
            <div>
              <h2>输入区</h2>
              <p>别磨叽，先把主题和读者填进去。</p>
            </div>
            <button
              type="button"
              className="ghostButton"
              onClick={() => {
                setForm(DEMO_FORM);
                setError('');
              }}
            >
              填充示例
            </button>
          </div>

          <label className="field">
            <span>主题</span>
            <input
              value={form.topic}
              onChange={(event) => setForm((current) => ({ ...current, topic: event.target.value }))}
              placeholder="比如：为什么 AI 产品第一步要做窄，而不是做平台"
            />
          </label>

          <div className="gridTwo">
            <label className="field">
              <span>目标平台</span>
              <select
                value={form.platform}
                onChange={(event) =>
                  setForm((current) => ({ ...current, platform: event.target.value as FormState['platform'] }))
                }
              >
                <option value="公众号">公众号</option>
                <option value="小红书">小红书</option>
                <option value="博客">博客</option>
              </select>
            </label>

            <label className="field">
              <span>写作风格</span>
              <select
                value={form.style}
                onChange={(event) =>
                  setForm((current) => ({ ...current, style: event.target.value as FormState['style'] }))
                }
              >
                <option value="专业">专业</option>
                <option value="通俗">通俗</option>
                <option value="犀利">犀利</option>
              </select>
            </label>
          </div>

          <label className="field">
            <span>目标读者</span>
            <input
              value={form.audience}
              onChange={(event) => setForm((current) => ({ ...current, audience: event.target.value }))}
              placeholder="比如：想做 AI 产品的独立开发者"
            />
          </label>

          <label className="field">
            <span>补充信息</span>
            <textarea
              value={form.extra}
              onChange={(event) => setForm((current) => ({ ...current, extra: event.target.value }))}
              placeholder="把你脑子里的碎片观点、资料、判断全扔进来。没有也能生成。"
              rows={8}
            />
          </label>

          <div className="actionRow">
            <button className="primaryButton" type="submit" disabled={!canSubmit || loading}>
              {loading ? '生成中…' : '生成内容包'}
            </button>
            <p className="hint">完成标准很简单：点一下，吐出能改能发的初稿。</p>
          </div>

          {error ? <div className="errorBox">{error}</div> : null}
        </form>

        <section className="cardShell resultCard">
          <div className="sectionHeader">
            <div>
              <h2>输出区</h2>
              <p>现在不是一坨大文本了，拆成能直接复制使用的块。</p>
            </div>
            {result ? <CopyButton text={result.content} label="复制全文" /> : null}
          </div>

          {result ? (
            <div className="resultGrid">
              <ResultBlock title="标题候选" content={result.sections.titles} copyLabel="复制标题" />
              <ResultBlock title="文章提纲" content={result.sections.outline} copyLabel="复制提纲" />
              <ResultBlock title="一句话摘要" content={result.sections.summary} copyLabel="复制摘要" />
              <ResultBlock title="文章初稿" content={result.sections.draft} copyLabel="复制初稿" large />
            </div>
          ) : (
            <div className="emptyState">
              <strong>还没生成内容。</strong>
              <p>左边填完直接点「生成内容包」，右边就会拆成标题、提纲、初稿和摘要。</p>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
