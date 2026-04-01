import { NextRequest, NextResponse } from 'next/server';

type RequestBody = {
  topic?: string;
  platform?: string;
  audience?: string;
  style?: string;
  extra?: string;
};

const MODEL = process.env.OPENAI_MODEL || 'gpt-4.1-mini';
const OPENAI_BASE_URL = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');

function buildPrompt({ topic, platform, audience, style, extra }: Required<RequestBody>) {
  return `你是一个擅长为中文内容创作者生成高质量文章初稿的写作助手。

请根据以下输入，为用户生成一套“可直接进入修改发布阶段”的内容包。

【输入信息】
主题：${topic}
目标平台：${platform}
目标读者：${audience}
写作风格：${style}
补充信息：${extra || '无'}

【输出要求】
请严格输出以下 4 个部分：

1. 标题候选（给出 3 个）
2. 文章提纲（3-5 个一级部分，每部分附一句说明）
3. 文章初稿（中文，1200-1800 字，结构完整，适合直接修改后发布）
4. 一句话摘要（50 字以内）

【写作要求】
- 不要空话套话
- 观点要清晰，有判断
- 要贴近真实创作者写作场景
- 如果补充信息为空，也要基于主题合理生成
- 风格要符合目标平台和目标读者`;
}

function buildMockResponse({ topic, platform, audience, style, extra }: Required<RequestBody>) {
  return `1. 标题候选
- ${topic}：为什么第一步必须做窄
- 别急着做平台，先把「${topic}」这把小刀磨锋利
- 给 ${audience} 的提醒：${topic}

2. 文章提纲
- 为什么这个问题会反复出现：很多人天然会高估“大而全”的吸引力，低估单点解决方案的威力。
- 为什么用户不会为愿景买单：在 ${platform} 场景里，用户更愿意为立刻可用的结果停留。
- 怎么把问题做窄：围绕单一高频任务定义边界，而不是让产品看起来什么都能做。
- 什么时候再扩张：先验证一个动作能稳定交付价值，再考虑加流程、加平台、加协作。
- 给 ${audience} 的执行建议：先做可展示、可复用、可验证的最小成品。

3. 文章初稿
如果你现在正在做内容产品，或者正在思考怎么把大模型能力落到真实用户痛点上，那你大概率已经被一个问题反复绊住：到底应该先做一个“看起来很大”的平台，还是先做一个“只解决一个问题”的工具。

我的判断很明确：第一步必须做窄。不是因为窄更性感，而是因为它更容易打穿真实使用场景。尤其是在 ${platform} 这种竞争极其激烈、信息密度又高的内容环境里，用户根本不会因为你讲了一个宏大的系统故事就自动留下来。用户只关心一件事：你能不能在当下帮我省时间、减轻脑力负担，或者让我更快拿到结果。

很多人做 AI 产品时，最容易犯的错误，就是把“模型能力很强”误以为“产品应该做得很大”。于是上来就想做平台、做工作流、做知识库、做多端协同、做团队版本管理。看起来很完整，实际上每一项都在拖慢交付速度。更糟的是，当产品边界模糊时，用户也说不清你到底解决了什么问题。最后的结果往往是：功能不少，价值不清；页面很满，留存很空。

真正有效的路径，恰恰相反。你应该先找到一个高频、重复、低效，又足够让人烦的脑力任务，然后只砍这一刀。比如，针对 ${audience}，你就可以把任务定义成：从一个主题出发，在 10 分钟内产出标题、提纲和初稿。这件事之所以有价值，不是因为“写作”本身有多伟大，而是因为它背后替代的是一整套非常耗脑的前置劳动：找资料、理观点、搭结构、起草第一版。只要这一步被显著压缩，用户就会感觉到真实收益。

这里有一个很容易被忽略的细节：做窄，并不意味着格局小，而是意味着你在用更低的成本验证真正的价值密度。一个锋利的小刀产品，往往比一个臃肿的大工具箱更容易被记住、被传播、被复用。因为用户会很自然地告诉别人：这个东西就干一件事，但它把那件事干快了、干顺了、干明白了。

当然，做窄也不代表永远不扩张。问题在于顺序。正确的顺序是：先把单点场景打透，让用户愿意回来；再围绕相邻需求逐步扩展。先证明你能稳定地交付一个清晰价值，再谈平台化、流程化、系统化。否则你只是把一堆未来可能成立的功能，提前堆在了一个今天还没被验证的产品里。

如果你今天就要做一个最小产品，我的建议很简单：别再写宏大的功能清单，先问自己一句更现实的话——我到底要替用户砍掉哪一段最烦的脑力劳动？只要这个答案足够具体，产品方向就不会太偏。${extra ? `而你现在手里的这些补充判断，其实已经足够支撑第一版：${extra}` : ''}

说到底，MVP 不是用来证明你想得多全面，而是用来证明你能不能让一个用户更快得到结果。先做一把小刀，先砍穿一个场景。等你真的切开了，再去想工具箱。顺序一反，产品就容易从“解决问题”退化成“展示野心”。

4. 一句话摘要
先把一个高频痛点砍穿，再谈平台化，不然大概率只是在做一个看起来很努力的空壳。`;
}

async function generateWithOpenAI(prompt: string) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const response = await fetch(`${OPENAI_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.7,
      messages: [
        {
          role: 'system',
          content: '你是一个专业、直接、擅长中文长文结构化输出的内容助手。',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`模型接口失败：${response.status} ${errorText}`);
  }

  const data = await response.json();
  return data?.choices?.[0]?.message?.content?.trim() || null;
}

function extractSection(content: string, index: number, nextIndex?: number) {
  const escapedIndex = String(index).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const startRegex = new RegExp(`(?:^|\\n)${escapedIndex}\\.\\s*[^\\n]*\\n?`, 'm');
  const startMatch = startRegex.exec(content);
  if (!startMatch) return '';

  const start = startMatch.index + startMatch[0].length;
  const endRegex = nextIndex
    ? new RegExp(`(?:^|\\n)${String(nextIndex).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\.\\s*[^\\n]*`, 'm')
    : null;
  const tail = content.slice(start);
  const endMatch = endRegex ? endRegex.exec(tail) : null;
  const raw = endMatch ? tail.slice(0, endMatch.index) : tail;
  return raw.trim();
}

function parseSections(content: string) {
  return {
    titles: extractSection(content, 1, 2),
    outline: extractSection(content, 2, 3),
    draft: extractSection(content, 3, 4),
    summary: extractSection(content, 4),
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as RequestBody;
    const topic = body.topic?.trim();
    const platform = body.platform?.trim() || '公众号';
    const audience = body.audience?.trim();
    const style = body.style?.trim() || '专业';
    const extra = body.extra?.trim() || '';

    if (!topic || !audience) {
      return NextResponse.json({ error: '主题和目标读者不能为空。' }, { status: 400 });
    }

    const payload = { topic, platform, audience, style, extra };
    const prompt = buildPrompt(payload);

    let content: string | null = null;
    let mode: 'live' | 'fallback-mock' | 'mock' = 'mock';
    try {
      content = await generateWithOpenAI(prompt);
      if (content) mode = 'live';
    } catch (error) {
      console.error(error);
    }

    if (!content) {
      content = buildMockResponse(payload);
      mode = process.env.OPENAI_API_KEY ? 'fallback-mock' : 'mock';
    }

    return NextResponse.json({ content, sections: parseSections(content), mode });
  } catch (error) {
    const message = error instanceof Error ? error.message : '服务端炸了。';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
