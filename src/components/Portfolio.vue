<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowUpRight } from '@lucide/vue'

const router = useRouter()
const active = ref('about')
const sections = [
  { id: 'about', label: '关于我' },
  { id: 'experience', label: '经历' },
  { id: 'projects', label: '项目' },
  { id: 'writing', label: '论文' },
  { id: 'interests', label: '兴趣' },
]

const projects = [
  {
    no: '01',
    title: '实时水文预报服务与智能查询平台',
    period: '2026.01 - 2026.06',
    summary: '在知讯平台中接入实时预报与飞书查询，支持按站点、起报时间现场计算并返回图文结果，已用于实际业务。',
    flow: ['MSWEP', 'FastAPI', 'LSTM', 'MinIO', 'MCP', 'OpenClaw'],
    tags: ['FastAPI', 'LSTM', 'MSWEP', 'MinIO', 'MCP', 'OpenClaw'],
    points: [
      '将业务侧数据组织与 LSTM 模型计算分离，基于 FastAPI 构建独立推理服务，封装模型加载、输入校验、归一化及流量换算',
      '打通 MSWEP 数据同步、MinIO 存储、处理入库及查询链路，支持按站点和时间范围查询降雨输入',
      '将实时预报计算、已有结果查询封装为 MCP 工具，映射站点与起报时间等业务参数',
      '基于 OpenClaw 接入自然语言请求、工具执行、文字摘要及流量曲线回传流程',
    ],
  },
  {
    no: '02',
    title: '企业内部知识库与商品检索问答系统',
    period: '2026.06 - 2026.09',
    summary: '面向企业内部产品管理场景，建设供内部工作人员使用的知识库与商品检索问答系统。',
    flow: ['PDF / Office', 'OCR', 'pgvector', 'RRF', 'MCP', 'LangGraph'],
    tags: ['Python', 'FastAPI', 'LangGraph', 'Pydantic', 'PostgreSQL', 'pgvector', 'MinIO', 'Docker'],
    points: [
      '接入文档解析及 OCR 工具，处理 PDF、Word、Excel、PPT 和扫描图片等商品资料，完成内容提取、格式统一与基础清洗',
      '围绕商品名称、规格及描述性查询，对比单路向量与稠密 / 稀疏混合检索，结合商品过滤、RRF 融合及 BGE 重排调整候选筛选策略',
      '通过 MCP 接入网络搜索，基于商品公开属性构造竞品检索条件，完成候选去重、来源保留和外部信息整理',
      '按来源组织内部文档、外部资料与对话上下文，设计提示词、引用及信息缺失处理规则，支持问答与候选商品补充',
      '在 50 条人工标注的独立测试问题上，Hit@10 由 76% 提升至 88%',
    ],
  },
]

const skills = [
  { name: 'LLM 应用', items: ['RAG', 'Prompt', 'Context', 'Harness Engineering'] },
  { name: 'Agent 工作流', items: ['ReAct', 'Plan-and-Execute', 'Memory', 'Tool Calling', 'Intent Routing'] },
  { name: '后端与基础设施', items: ['FastAPI', 'PostgreSQL', 'Redis', 'RabbitMQ', 'MinIO', 'Docker'] },
  { name: '模型与工程工具', items: ['LSTM', 'Transformer', 'Seq2Seq', 'Claude Code', 'Codex', 'OpenClaw'] },
]

let observer: IntersectionObserver | null = null
onMounted(() => {
  observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) active.value = entry.target.id
    }
  }, { rootMargin: '-18% 0px -65% 0px' })
  for (const section of sections) {
    const element = document.getElementById(section.id)
    if (element) observer.observe(element)
  }
})
onBeforeUnmount(() => observer?.disconnect())

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <div class="portfolio">
    <a class="skip-link" href="#about">跳转到正文</a>
    <div class="layout">
      <header class="identity">
        <div>
          <button type="button" class="home-link" title="返回交互主页" @click="router.push('/')">ZY / HOME</button>
          <h1>赵宇博</h1>
          <h2>AI 应用开发工程师</h2>
          <p class="tagline">专注企业知识库、Agent 工作流和水文智能预报的工程落地。</p>
          <nav aria-label="页面导航">
            <button v-for="section in sections" :key="section.id" type="button"
              :class="{ active: active === section.id }" @click="scrollTo(section.id)">
              <span class="nav-rule" aria-hidden="true" />
              <span>{{ section.label }}</span>
            </button>
          </nav>
        </div>
        <div class="identity-footer">
          <div class="social-links">
            <a href="https://github.com/zhaoyubobobo1988" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            <a href="mailto:2360828996@qq.com">Email ↗</a>
            <a href="/赵宇博.pdf" download="赵宇博_简历.pdf">简历 PDF ↓</a>
          </div>
          <p>大连 · 大连理工大学</p>
          <p>18992361210 · 微信 zyb18992361210</p>
        </div>
      </header>

      <main id="content">
        <section id="about" class="content-section about" aria-labelledby="about-title">
          <h2 id="about-title" class="section-label">关于我</h2>
          <p>我目前在大连理工大学攻读计算机技术硕士，本科毕业于西安工业大学软件工程专业，求职方向是 AI 应用开发工程师。</p>
          <p>我关注 LLM 应用、Agent 工作流、企业知识库和水文智能预报，习惯从数据处理、检索策略、工具调用到服务部署完整拆解问题，让模型能力真正进入业务流程。</p>
          <p>近期使用过的技术：</p>
          <div class="skill-list">
            <div v-for="group in skills" :key="group.name">
              <h3>{{ group.name }}</h3>
              <ul><li v-for="item in group.items" :key="item">{{ item }}</li></ul>
            </div>
          </div>
        </section>

        <section id="experience" class="content-section experience" aria-labelledby="experience-title">
          <h2 id="experience-title" class="section-label">经历</h2>
          <article class="list-row education-row">
            <time>2026.06 — 2026.09</time>
            <div>
              <h3>AI 产品工程师 · 宜信科创有限公司</h3>
              <p>面向企业内部产品管理场景，参与知识库与商品检索问答系统建设。</p>
              <ul class="tags"><li>2026.06 — 2026.09</li><li>AI 产品工程</li><li>RAG</li></ul>
            </div>
          </article>
          <article class="list-row education-row">
            <time>2024 — 预计 2027</time>
            <div>
              <h3>计算机技术硕士 · 大连理工大学</h3>
              <p>硕士在读。持续开展后端服务、AI 应用与水文智能预报相关实践。</p>
              <ul class="tags"><li>计算机技术</li><li>后端工程</li><li>AI 应用</li></ul>
            </div>
          </article>
          <article class="list-row education-row">
            <time>2019 — 2023</time>
            <div>
              <h3>软件工程学士 · 西安工业大学</h3>
              <p>软件工程本科。</p>
              <ul class="tags"><li>软件工程</li></ul>
            </div>
          </article>
          <a class="text-link" href="/赵宇博.pdf" download="赵宇博_简历.pdf">下载完整简历 <span aria-hidden="true">↗</span></a>
        </section>

        <section id="projects" class="content-section projects" aria-labelledby="projects-title">
          <h2 id="projects-title" class="section-label">项目</h2>
          <article v-for="project in projects" :key="project.no" class="list-row project-row">
            <div class="project-thumb" aria-hidden="true">
              <span>PROJECT / {{ project.no }}</span>
              <div class="thumb-flow">
                <b v-for="node in project.flow.slice(0, 4)" :key="node">{{ node }}</b>
              </div>
            </div>
            <div class="project-body">
              <time>{{ project.period }}</time>
              <h3>{{ project.title }}</h3>
              <p>{{ project.summary }}</p>
              <details>
                <summary>项目职责</summary>
                <ul class="points"><li v-for="point in project.points" :key="point">{{ point }}</li></ul>
              </details>
              <ul class="tags"><li v-for="tag in project.tags" :key="tag">{{ tag }}</li></ul>
            </div>
          </article>
        </section>

        <section id="writing" class="content-section writing" aria-labelledby="writing-title">
          <h2 id="writing-title" class="section-label">论文</h2>
          <article class="list-row writing-row">
            <time>Under Review</time>
            <div>
              <h3>
                <RouterLink class="paper-link" to="/projects/flood-augmentation" aria-describedby="paper-system">
                  <span>Hydrological Process-Guided Data Augmentation for Flood Forecasting with Limited Observed Events</span>
                  <ArrowUpRight :size="20" aria-hidden="true" />
                </RouterLink>
              </h3>
              <p>围绕有限观测事件下的洪水预报数据增强，探索水文过程约束与模型训练之间的结合。</p>
              <p id="paper-system" class="paper-system">配套系统：水文时序数据增强系统 · 系统设计与实现</p>
            </div>
          </article>
        </section>

        <section id="interests" class="content-section interests" aria-labelledby="interests-title">
          <h2 id="interests-title" class="section-label">兴趣</h2>
          <article class="list-row interest-row">
            <img src="/cinema-time.png" alt="以时间和非线性空间为主题的电影场景">
            <div>
              <h3>电影 · 克里斯托弗·诺兰</h3>
              <p>我喜欢他对时间、记忆与现实边界的探索，也欣赏复杂线索最终汇聚为完整叙事的方式。</p>
            </div>
          </article>
          <article class="list-row interest-row history-row">
            <div class="history-mark" aria-hidden="true">史</div>
            <div>
              <h3>历史 · 中国古代史</h3>
              <p>尤其关注西汉、两晋南北朝和隋唐，留意政权结构、人物选择与社会秩序的变迁。</p>
              <ul class="tags"><li>西汉</li><li>两晋南北朝</li><li>隋唐</li></ul>
            </div>
          </article>
        </section>

        <footer>
          <p>联系我：<a href="mailto:2360828996@qq.com">2360828996@qq.com</a></p>
          <p>页面结构参考 <a href="https://brittanychiang.com/" target="_blank" rel="noopener noreferrer">Brittany Chiang</a>。本站内容与代码为独立实现。</p>
        </footer>
      </main>
    </div>
  </div>
</template>

<style scoped>
:global(*){box-sizing:border-box}
:global(html){scroll-behavior:smooth}
:global(body){margin:0;background:#f5f1ea;color:#2c2723;font-family:Inter,"PingFang SC","Microsoft YaHei",sans-serif;letter-spacing:0}
.portfolio{--bg:#f5f1ea;--surface:#fffaf3;--text:#2c2723;--muted:#71665d;--accent:#d97757;--accent-dark:#b9573d;--line:#dfd4c7;height:100dvh;overflow-y:auto;overflow-x:clip;background:var(--bg);color:var(--text)}
.paper-link{display:flex;align-items:flex-start;gap:12px;color:var(--text);text-decoration:none}
.paper-link span{min-width:0;overflow-wrap:anywhere}
.paper-link svg{flex-shrink:0;margin-top:2px;color:var(--accent-dark)}
.paper-link:hover{color:var(--accent-dark)}
.paper-link:focus-visible{outline:2px solid var(--accent-dark);outline-offset:5px}
.writing-row .paper-system{margin-top:12px;font-size:12px;color:var(--accent-dark)}
.project-photo{display:block;width:135px;height:90px;background:#fff;border-radius:4px;overflow:hidden}.project-photo img{width:100%;height:100%;object-fit:contain}
.case-link{display:inline-flex;align-items:center;gap:7px;margin-top:18px;font-size:12px;color:var(--accent-dark)}.case-link:hover{text-decoration:underline}
button,a{font:inherit}
.skip-link{position:absolute;z-index:20;top:-60px;left:20px;background:var(--accent);color:#fffaf3;padding:10px}
.skip-link:focus{top:20px}
.layout{max-width:1320px;min-height:100vh;margin:0 auto;padding:0 clamp(30px,5vw,80px);display:grid;grid-template-columns:minmax(310px,.85fr) minmax(0,1.15fr);gap:clamp(65px,8vw,135px)}
.identity{position:sticky;top:0;height:100vh;padding:84px 0 56px;display:flex;flex-direction:column;justify-content:space-between}
.home-link{border:0;background:none;color:var(--accent-dark);font:11px Consolas,monospace;padding:0;cursor:pointer;margin-bottom:24px}
.identity h1{font-size:56px;line-height:1.1;margin:0 0 16px;font-weight:740}
.identity h2{font-size:21px;line-height:1.4;margin:0 0 16px;font-weight:600}
.tagline{color:var(--muted);line-height:1.7;font-size:14px;max-width:310px;margin:0}
.identity nav{display:flex;flex-direction:column;align-items:flex-start;gap:12px;margin-top:74px}
.identity nav button{display:flex;align-items:center;gap:15px;border:0;background:none;color:#a59689;cursor:pointer;padding:8px 0;font:700 11px Consolas,monospace;letter-spacing:1px}
.nav-rule{display:block;width:32px;height:1px;background:#c4b5a7;transition:width .2s,background .2s}
.identity nav button:hover,.identity nav button.active{color:var(--text)}
.identity nav button:hover .nav-rule,.identity nav button.active .nav-rule{width:64px;background:var(--accent)}
.social-links{display:flex;gap:20px;flex-wrap:wrap}
.social-links a{color:#75695f;text-decoration:none;font:12px Consolas,monospace}
.social-links a:hover,.text-link:hover,footer a:hover{color:var(--accent)}
.identity-footer p{font-size:11px;color:#97897d;margin:16px 0 0}
main{min-width:0;padding:95px 0 80px}
.content-section{scroll-margin-top:90px;margin-bottom:100px}
.section-label{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.about>p{font-size:15px;color:var(--muted);line-height:1.9;margin:0 0 20px}
.about>p:first-of-type{color:#4b423b}
.skill-list{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:34px}
.skill-list h3{font-size:12px;margin:0 0 10px;color:#453a32}
.skill-list ul{list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:7px}
.skill-list li,.tags li{font-size:11px;line-height:1.3;background:#f0ddd2;color:var(--accent-dark);padding:6px 10px;border-radius:18px}
.list-row{position:relative;display:grid;grid-template-columns:145px minmax(0,1fr);gap:20px;padding:22px 18px;margin:0 -18px 10px;border-radius:6px;transition:background .2s}
.list-row:hover{background:rgba(217,119,87,.055)}
.list-row time{font:11px Consolas,monospace;color:#9a897b;padding-top:5px}
.list-row h3{font-size:16px;line-height:1.45;margin:0 0 9px}
.list-row p{font-size:13px;line-height:1.8;color:var(--muted);margin:0}
.tags{list-style:none;padding:0;margin:17px 0 0;display:flex;flex-wrap:wrap;gap:8px}
.text-link{display:inline-block;color:#584940;text-decoration:none;border-bottom:1px solid var(--accent);padding-bottom:5px;font-size:13px;font-weight:600;margin:24px 0 0 0}
.text-link span{color:var(--accent)}
.project-row{grid-template-columns:135px minmax(0,1fr);gap:22px;margin-bottom:22px}
.project-thumb{width:135px;height:90px;background:#ead8ca;border:1px solid #d7b9a7;padding:10px;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden}
.project-thumb>span{font:8px Consolas,monospace;color:var(--accent-dark)}
.thumb-flow{display:grid;grid-template-columns:1fr 1fr;gap:5px}
.thumb-flow b{font:8px Consolas,monospace;color:#5c473b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.project-body h3{margin-top:3px}
.project-body time{display:block;margin-bottom:6px}
.project-body details{margin-top:13px}
.project-body summary{width:max-content;color:#8b5b49;font-size:12px;cursor:pointer}
.project-body summary:hover{color:var(--accent)}
.points{color:var(--muted);font-size:12px;line-height:1.7;padding-left:18px;margin:10px 0 0}
.points li{margin:6px 0}
.interest-row{grid-template-columns:135px minmax(0,1fr);gap:22px}
.interest-row img{width:135px;height:90px;object-fit:cover;border-radius:3px}
.history-mark{width:135px;height:90px;display:grid;place-items:center;background:#ead8ca;color:#8b5b49;font-size:38px;font-family:serif}
footer{border-top:1px solid var(--line);padding:30px 0;font-size:11px;line-height:1.7;color:#8d7e72}
footer p{margin:0 0 8px}footer a{color:#9b5947;text-decoration:none}
@media(max-width:950px){
  .layout{grid-template-columns:1fr;gap:0;max-width:700px;padding:0 32px}
  .identity{position:static;height:auto;min-height:0;padding:78px 0 28px}
  .identity nav{display:none}.identity-footer{margin-top:34px}
  main{padding:44px 0 60px}
  .content-section{scroll-margin-top:24px;margin-bottom:85px}
  .section-label{position:sticky;top:0;z-index:3;width:auto;height:auto;margin:0 0 28px;padding:16px 0;overflow:visible;clip:auto;white-space:normal;background:var(--bg);color:var(--text);font:700 12px Consolas,monospace;letter-spacing:1px}
}
@media(max-width:540px){
  .layout{padding:0 22px}.identity{padding-top:60px}.identity h1{font-size:45px}.identity h2{font-size:18px}
  .social-links{gap:14px}.skill-list{grid-template-columns:1fr 1fr;gap:22px 14px}
  .list-row,.project-row,.interest-row{grid-template-columns:1fr;gap:12px;padding:18px 8px;margin-inline:-8px}
  .education-row{gap:7px}.project-thumb,.interest-row img,.history-mark{width:155px;height:100px}
  .project-body time{padding-top:0}.content-section{margin-bottom:65px}
}
@media(prefers-reduced-motion:reduce){:global(html){scroll-behavior:auto}.list-row,.nav-rule{transition:none}}
</style>
