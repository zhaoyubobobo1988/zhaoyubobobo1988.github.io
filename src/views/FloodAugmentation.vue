<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, CircleDashed,
  Database, FileText, FlaskConical, Layers, ListChecks, Maximize2,
  Monitor, Network, Play, Radio, Server, Settings2, ShieldCheck, X,
} from '@lucide/vue'

const root = ref<HTMLElement | null>(null)
const activeSection = ref('screens')
const sections = [
  { id: 'screens', label: '系统实景', number: '01' },
  { id: 'method', label: '增强方法', number: '02' },
  { id: 'architecture', label: '工程设计', number: '03' },
  { id: 'contribution', label: '个人贡献', number: '04' },
  { id: 'materials', label: '待补充材料', number: '05' },
]

const asset = (name: string) => `/projects/flood-augmentation/${name}`
const gallery = [
  { id: 'hydrograph', title: '降雨径流', icon: Radio, src: asset('hydrograph-system.png'), alt: '实际系统截图：模型参数、洪水场次列表及降雨、生成径流与观测径流对比', caption: '洪水场次与降雨径流对比', detail: '同一时间轴对照降雨、生成径流与观测径流，结合模型参数、场次列表和评估指标查看单场洪水过程。' },
  { id: 'table', title: '数据编辑', icon: FileText, src: asset('data-table.png'), alt: '历史界面截图：可编辑的生成径流量表格', caption: '时序数据与人工编辑', detail: '按时间步查看降雨、蒸发与径流数据，对生成径流量进行人工调整。' },
  { id: 'parameters', title: '模型配置', icon: Settings2, src: asset('model-parameters.png'), alt: '历史界面截图：DHF 水文模型参数配置', caption: '水文模型参数配置', detail: '截图展示 DHF 模型的参数配置、JSON 导入与参数导出。' },
  { id: 'video', title: '完整演示', icon: Play, src: '', alt: '', caption: '端到端任务演示', detail: '待补充：选择场次、编辑数据、提交增强、查询进度、查看结果的完整录屏。' },
]
const activeGallery = ref(0)
const selectedImage = computed(() => gallery[activeGallery.value]!)
const modal = ref<HTMLDialogElement | null>(null)
const lightbox = ref<{ src: string; alt: string } | null>(null)
const methodImage = { src: asset('rainfall-method.png'), alt: '方法示意：渐进式降雨截断、强度缩放与历时雨量情景构建；非实测数据' }

const flow = [
  { name: 'FastAPI', role: '接收任务', icon: Server, title: '先保存输入，再提交计算任务', description: '创建 task_id，在 Redis 中记录 pending 状态，将用户编辑后的输入保存到 PostgreSQL，再向 augmentation_tasks 队列投递消息。', artifact: '输入快照 / task_id / event_id' },
  { name: 'RabbitMQ', role: '异步排队', icon: Layers, title: '把接口响应与耗时计算分开', description: '消息队列连接 Web 服务与独立 Worker。prefetch_count=1 限制单个消费者尚未确认的消息数，不等同于整个系统只能并发执行一个任务。', artifact: '任务消息 / 消费确认 / 消费节奏' },
  { name: 'Worker', role: '执行增强', icon: Settings2, title: '在独立进程中运行增强计算', description: 'Worker 读取任务输入、调用增强服务，并在执行过程中更新任务进度。计算完成后写入结果，或在失败时记录错误状态。', artifact: '增强计算 / 进度回调 / 结果写入' },
  { name: 'Redis + PG', role: '状态与结果', icon: Database, title: '短期状态与长期结果分别管理', description: 'Redis 承担任务状态、进度和错误查询；PostgreSQL 保存输入及增强结果，通过 task_id、event_id 关联，便于回溯一次任务的输入与输出。', artifact: '任务状态 / 输入与结果关联 / 持久化' },
]
const activeFlow = ref(0)
const selectedFlow = computed(() => flow[activeFlow.value]!)

const missingMaterials = [
  { id: 'recording', title: '完整操作录屏', type: '演示素材', text: '一条实际任务从编辑、提交到结果返回的录屏，保留进度变化与完成状态。' },
  { id: 'ownership', title: '个人贡献边界', type: '经历核对', text: '明确独立完成、协作完成和复用的模块，补充对应代码位置或提交记录。' },
  { id: 'validation', title: '可靠性验证记录', type: '工程证据', text: '补充重复消息、进程中断、失败重试等场景的复现步骤、预期结果与实际结果。' },
  { id: 'results', title: '真实实验与性能数据', type: '结果材料', text: '补充实验数据划分、样本规模、对照结果及运行环境。未经核对，不展示提升百分比。' },
  { id: 'release', title: '当前版本与公开范围', type: '发布准备', text: '已补充降雨径流实际界面；待补其余页面截图、代码版本与采集日期，并确认图表、研究内容和数据可公开。' },
]
const contributionTopics = [
  { title: '接口与异步任务', detail: '任务提交、队列投递与进度查询', evidence: '待确认本人负责的接口和 Worker 修改' },
  { title: '状态与数据管理', detail: '状态流转、输入快照与结果关联', evidence: '待补对应表结构、提交或设计记录' },
  { title: '联调与故障排查', detail: '调用异常、重复消息与状态一致性', evidence: '待区分本人修复与团队已有实现' },
]

function scrollToSection(id: string) {
  const target = root.value?.querySelector<HTMLElement>(`#${id}`)
  target?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
  activeSection.value = id
}

function selectTab(event: KeyboardEvent, index: number, group: 'gallery' | 'flow') {
  const items = group === 'gallery' ? gallery : flow
  let next = index
  if (event.key === 'ArrowRight') next = (index + 1) % items.length
  else if (event.key === 'ArrowLeft') next = (index + items.length - 1) % items.length
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = items.length - 1
  else return
  event.preventDefault()
  if (group === 'gallery') activeGallery.value = next
  else activeFlow.value = next
  root.value?.querySelector<HTMLElement>(`#${group}-tab-${next}`)?.focus()
}

async function openImage(image: { src: string; alt: string }) {
  lightbox.value = image
  await nextTick()
  modal.value?.showModal()
}

function closeImage() {
  modal.value?.close()
}

function closeOnBackdrop(event: MouseEvent) {
  if (event.target === modal.value) closeImage()
}

let observer: IntersectionObserver | undefined
let previousTitle = ''
onMounted(() => {
  previousTitle = document.title
  document.title = '水文时序数据增强系统 | 赵宇博的项目档案'
  observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) activeSection.value = entry.target.id
  }, { root: root.value, rootMargin: '-18% 0px -65% 0px' })
  root.value?.querySelectorAll<HTMLElement>('[data-section]').forEach(section => observer?.observe(section))
})
onBeforeUnmount(() => {
  observer?.disconnect()
  document.title = previousTitle
})
</script>

<template>
  <div ref="root" class="case-study">
    <header class="topbar">
      <div class="topbar-inner">
        <RouterLink to="/portfolio" class="back-link"><ArrowLeft :size="17" aria-hidden="true" /><span>赵宇博 <span class="back-divider">/</span> 个人作品集</span></RouterLink>
        <div class="topbar-meta"><span class="draft-status">展示草稿</span><a href="https://github.com/zhaoyubobobo1988" target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight :size="15" aria-hidden="true" /></a></div>
      </div>
    </header>

    <div class="case-layout">
      <aside class="case-sidebar">
        <div class="sidebar-heading"><span class="project-number">02</span><span>PROJECT<br>NOTEBOOK</span></div>
        <p class="sidebar-category">课题组项目 / 水文与数据</p>
        <nav aria-label="项目章节">
          <button v-for="section in sections" :key="section.id" type="button" :class="{ active: activeSection === section.id }" :aria-current="activeSection === section.id ? 'location' : undefined" @click="scrollToSection(section.id)">
            <span class="nav-number">{{ section.number }}</span>{{ section.label }}<ArrowUpRight v-if="activeSection === section.id" :size="14" aria-hidden="true" />
          </button>
        </nav>
        <div class="sidebar-materials">
          <ListChecks :size="19" aria-hidden="true" /><strong>材料整理中</strong>
          <p>已有界面截图、方法图与工程文档。</p>
          <button type="button" @click="scrollToSection('materials')">{{ missingMaterials.length }} 项待补充 <ArrowRight :size="14" aria-hidden="true" /></button>
        </div>
        <p class="sidebar-date">档案整理 / 2026.09</p>
      </aside>

      <main class="case-main">
        <section class="intro" aria-labelledby="case-title">
          <div class="eyebrow"><span class="accent-line" />工程实践 · 数据增强</div>
          <h1 id="case-title">水文时序数据增强系统</h1>
          <p class="intro-description">从一场洪水的数据编辑，到一组可追溯的增强样本。<br class="desktop-break">连接水文模型、异步计算与结果管理的数据工作台。</p>
          <dl class="project-meta">
            <div><dt>项目时间</dt><dd>2025.08 — 2026.04</dd></div>
            <div><dt>项目类型</dt><dd>课题组项目</dd></div>
            <div><dt>关注方向</dt><dd>后端工程 / 数据工作流</dd></div>
          </dl>
          <ul class="tech-stack" aria-label="项目技术栈"><li>Python</li><li>FastAPI</li><li>RabbitMQ</li><li>Redis</li><li>PostgreSQL</li><li>Docker</li></ul>
        </section>

        <section id="screens" data-section class="case-section screen-section" aria-labelledby="screens-title">
          <div class="section-heading"><div><span class="section-index">01 / IN PRACTICE</span><h2 id="screens-title">系统实景</h2></div><span class="source-label"><Monitor :size="14" aria-hidden="true" />{{ activeGallery === 0 ? '实际系统截图 · 用户提供' : activeGallery === 3 ? '完整任务录屏待补充' : '项目文档中的历史截图' }}</span></div>
          <div class="gallery">
            <div class="gallery-toolbar">
              <div role="tablist" aria-label="系统截图" class="gallery-tabs">
                <button v-for="(item, index) in gallery" :id="`gallery-tab-${index}`" :key="item.id" role="tab" type="button" :aria-selected="index === activeGallery" aria-controls="gallery-panel" :tabindex="index === activeGallery ? 0 : -1" @click="activeGallery = index" @keydown="selectTab($event, index, 'gallery')">
                  <component :is="item.icon" :size="15" aria-hidden="true" /><span>{{ item.title }}</span><span v-if="!item.src" class="pending-dot" aria-label="待补充" />
                </button>
              </div>
              <button v-if="selectedImage.src" type="button" class="icon-button gallery-zoom" title="查看截图大图" aria-label="查看截图大图" @click="openImage(selectedImage)"><Maximize2 :size="17" /></button>
            </div>
            <div id="gallery-panel" role="tabpanel" :aria-labelledby="`gallery-tab-${activeGallery}`" tabindex="0" class="gallery-stage">
              <button v-if="selectedImage.src" type="button" class="image-trigger" :aria-label="`放大${selectedImage.title}截图`" @click="openImage(selectedImage)"><img :src="selectedImage.src" :alt="selectedImage.alt" :width="activeGallery === 0 ? 2551 : activeGallery === 2 ? 796 : 1555" :height="activeGallery === 0 ? 1280 : activeGallery === 2 ? 749 : 517"></button>
              <div v-else class="video-missing"><Play :size="30" :stroke-width="1.4" aria-hidden="true" /><span class="pending-label">待补充 · 演示录屏</span><h3>一次完整的数据增强任务</h3><p>场次选择 → 数据编辑 → 提交增强 → 进度查询 → 结果查看</p><button type="button" class="inline-link" @click="scrollToSection('materials')">查看待补充材料 <ArrowRight :size="15" aria-hidden="true" /></button></div>
            </div>
            <div class="gallery-caption"><span class="image-counter">0{{ activeGallery + 1 }} / 04</span><div><strong>{{ selectedImage.caption }}</strong><p>{{ selectedImage.detail }}</p></div></div>
          </div>
          <div class="context-row"><h3>为什么做这件事</h3><p>洪水事件样本有限，原始过程还需要人工检查与调整。项目将数据编辑、模型计算、增强任务和结果保存串成工作流，为后续水文时序模型训练准备样本。</p></div>
          <div class="pending-note"><CircleDashed :size="16" aria-hidden="true" /><p>已补充降雨径流实际界面；数据编辑与模型配置仍沿用文档截图，完整任务录屏待补充。</p></div>
        </section>

        <section id="method" data-section class="case-section" aria-labelledby="method-title">
          <div class="section-heading"><div><span class="section-index">02 / METHOD</span><h2 id="method-title">从降雨过程构建增强情景</h2></div><FlaskConical :size="22" class="section-icon" aria-hidden="true" /></div>
          <p class="section-lead">以原始雨型为基础，逐步截取有雨时段，并缩放降雨强度，再通过水文模型生成对应的径流过程。</p>
          <ol class="method-steps"><li><span>01</span><div><strong>保留原始雨型</strong><p>保持时序位置与无雨间隔</p></div></li><li><span>02</span><div><strong>截断与强度缩放</strong><p>构建不同历时、雨量组合</p></div></li><li><span>03</span><div><strong>水文模型响应</strong><p>给定初始状态，模拟径流</p></div></li></ol>
          <figure class="method-figure"><button type="button" class="image-trigger" aria-label="放大降雨情景构建方法图" @click="openImage(methodImage)"><img :src="methodImage.src" :alt="methodImage.alt" loading="lazy" width="2048" height="1166"></button><figcaption><span><span class="figure-mark">FIG. 01</span> 渐进式降雨截断与强度缩放</span><button type="button" class="icon-button" title="查看方法图大图" aria-label="查看方法图大图" @click="openImage(methodImage)"><Maximize2 :size="16" /></button></figcaption></figure>
          <p class="figure-disclaimer">方法示意，非实测事件或实际样本分布；图中情景数量不代表实验样本量。</p>
          <div class="pending-note"><CircleDashed :size="16" aria-hidden="true" /><p>待补充真实实验数据划分、样本规模与对照结果，当前不展示效果提升指标。</p></div>
        </section>

        <section id="architecture" data-section class="case-section" aria-labelledby="architecture-title">
          <div class="section-heading"><div><span class="section-index">03 / ENGINEERING</span><h2 id="architecture-title">让耗时计算成为可追踪的任务</h2></div><Network :size="22" class="section-icon" aria-hidden="true" /></div>
          <p class="section-lead">接口负责接收请求，队列负责排队，独立 Worker 执行计算。任务状态与增强结果分别存储。</p>
          <div class="architecture-flow" role="tablist" aria-label="任务处理环节">
            <template v-for="(step, index) in flow" :key="step.name"><button :id="`flow-tab-${index}`" role="tab" type="button" :aria-selected="activeFlow === index" aria-controls="flow-panel" :tabindex="activeFlow === index ? 0 : -1" @click="activeFlow = index" @keydown="selectTab($event, index, 'flow')"><component :is="step.icon" :size="23" aria-hidden="true" /><strong>{{ step.name }}</strong><span>{{ step.role }}</span></button><ArrowRight v-if="index < flow.length - 1" :size="16" class="flow-arrow" aria-hidden="true" /></template>
          </div>
          <div id="flow-panel" role="tabpanel" :aria-labelledby="`flow-tab-${activeFlow}`" class="flow-detail" tabindex="0"><span class="flow-step-number">0{{ activeFlow + 1 }}</span><div><h3>{{ selectedFlow.title }}</h3><p>{{ selectedFlow.description }}</p><span class="flow-artifact">{{ selectedFlow.artifact }}</span></div></div>
          <p class="evidence-source">整理依据：RabbitMQ 消息队列设计、Redis 任务状态管理与 PostgreSQL 存储设计文档。</p>

          <div class="review-heading"><ShieldCheck :size="20" aria-hidden="true" /><h3>工程问题复盘</h3><span>来自已有修复记录</span></div>
          <details class="review-item" open><summary><span><b>01</b> 已完成的任务，为什么又变成运行中？</span><ChevronDown :size="18" aria-hidden="true" /></summary><div class="review-content"><p><strong>问题：</strong>消息重新投递时，直接写入 running 状态可能覆盖 completed，造成状态回退。</p><p><strong>记录中的处理：</strong>使用 Redis Lua 原子检查状态，保护 completed、cancelled 等终态，阻止不符合规则的覆盖。</p><span class="review-pending">待补充：复现步骤、对应代码版本和回归结果。</span></div></details>
          <details class="review-item"><summary><span><b>02</b> 重复消息如何避免重复执行？</span><ChevronDown :size="18" aria-hidden="true" /></summary><div class="review-content"><p><strong>问题：</strong>消息重投递或多个 Worker 竞争时，需要判断同一任务是否仍应执行。</p><p><strong>记录中的处理：</strong>执行前检查终态，通过原子抢占协调执行权，结合心跳判断任务是否仍在运行；结果写入同时考虑幂等性。</p><span class="review-pending">待补充：进程中断、并发抢占与失败恢复的实际验证记录。</span></div></details>
        </section>

        <section id="contribution" data-section class="case-section" aria-labelledby="contribution-title">
          <div class="section-heading"><div><span class="section-index">04 / MY PART</span><h2 id="contribution-title">我在项目中的工作</h2></div><span class="pending-label">贡献边界待确认</span></div>
          <p class="section-lead">以下按现有简历整理展示方向，尚未确认的具体职责先保留为待补充，不将系统全部能力归为个人成果。</p>
          <div class="contribution-list"><article v-for="(topic, index) in contributionTopics" :key="topic.title"><span class="contribution-number">0{{ index + 1 }}</span><div><h3>{{ topic.title }}</h3><p>{{ topic.detail }}</p></div><span class="contribution-pending"><CircleDashed :size="14" aria-hidden="true" />{{ topic.evidence }}</span></article></div>
        </section>

        <section id="materials" data-section class="case-section materials-section" aria-labelledby="materials-title">
          <div class="section-heading"><div><span class="section-index">05 / NEXT</span><h2 id="materials-title">还需要补充什么</h2></div><span class="missing-count">{{ missingMaterials.length }} 项待补充</span></div>
          <div class="available-materials"><Check :size="16" aria-hidden="true" /><span>已有素材：界面截图、方法示意图、系统设计文档、问题修复记录。</span></div>
          <ol class="missing-list"><li v-for="(item, index) in missingMaterials" :key="item.id"><span class="missing-number">{{ String(index + 1).padStart(2, '0') }}</span><div><div class="missing-title"><h3>{{ item.title }}</h3><span>{{ item.type }}</span></div><p>{{ item.text }}</p></div><CircleDashed :size="19" class="missing-icon" aria-label="待补充" /></li></ol>
        </section>

        <footer class="case-footer"><RouterLink to="/portfolio"><ArrowLeft :size="16" aria-hidden="true" />返回个人作品集</RouterLink><p>赵宇博 / 工程实践档案<span>本地讨论稿 · 尚未发布</span></p></footer>
      </main>
    </div>

    <dialog ref="modal" class="image-dialog" aria-label="项目图片大图" @close="lightbox = null" @click="closeOnBackdrop">
      <div v-if="lightbox" class="dialog-content"><div class="dialog-toolbar"><span>{{ lightbox.alt }}</span><button type="button" class="icon-button" title="关闭大图" aria-label="关闭大图" autofocus @click="closeImage"><X :size="21" /></button></div><img :src="lightbox.src" :alt="lightbox.alt"></div>
    </dialog>
  </div>
</template>

<style scoped>
.case-study{--ink:#252b2c;--muted:#66716f;--line:#dfe5e2;--green:#167767;--soft:#eef5f2;--amber:#976a21;height:100dvh;overflow-y:auto;overflow-x:clip;background:#fafbf9;color:var(--ink);font-family:"Microsoft YaHei","PingFang SC",sans-serif;letter-spacing:0;scroll-behavior:smooth}
.case-study *{box-sizing:border-box;letter-spacing:0}.case-study button,.case-study a{-webkit-tap-highlight-color:transparent}.case-study button{color:inherit;font:inherit}.case-study a{color:inherit;text-decoration:none}.case-study :focus-visible{outline:2px solid var(--green);outline-offset:4px}.case-study svg{flex-shrink:0}
.topbar{height:64px;background:#202a2b;color:#f1f6f3;position:sticky;top:0;z-index:20}.topbar-inner{height:100%;max-width:1320px;margin:0 auto;padding:0 48px;display:flex;align-items:center;justify-content:space-between;gap:20px}.back-link{display:flex;align-items:center;gap:12px;font-size:13px;font-weight:600}.back-divider{color:#8faaa2;padding:0 8px}.topbar-meta{display:flex;align-items:center;gap:26px}.topbar-meta a{display:flex;align-items:center;gap:4px;font-size:12px;color:#c4d0cb}.draft-status{font-size:11px;border:1px solid #526560;color:#c4d5cd;padding:4px 9px;border-radius:4px}
.case-layout{display:grid;grid-template-columns:204px minmax(0,1fr);gap:64px;max-width:1320px;margin:auto;padding:0 48px}.case-sidebar{align-self:start;position:sticky;top:106px;padding-top:8px}.sidebar-heading{display:flex;align-items:center;gap:14px}.project-number{font-size:45px;font-weight:300;line-height:1;color:#237968}.sidebar-heading>span:last-child{font:10px/1.6 Consolas,monospace;color:#717c76}.sidebar-category{font-size:11px;color:var(--muted);margin-top:17px}.case-sidebar nav{display:flex;flex-direction:column;gap:7px;margin-top:38px}.case-sidebar nav button{display:flex;align-items:center;gap:11px;text-align:left;min-height:40px;font-size:12px;padding:0 10px;border-left:2px solid transparent;color:var(--muted)}.case-sidebar nav button.active{background:#e9f2ed;color:var(--green);border-left-color:var(--green)}.case-sidebar nav button svg{margin-left:auto}.nav-number{font:10px Consolas,monospace;color:#8b9590}.sidebar-materials{margin-top:45px;padding-top:23px;border-top:1px solid var(--line);font-size:12px}.sidebar-materials>svg{vertical-align:middle;color:var(--green);margin-right:7px}.sidebar-materials strong{font-weight:600}.sidebar-materials p{font-size:11px;color:var(--muted);line-height:1.8;margin-top:12px}.sidebar-materials button{display:flex;align-items:center;gap:8px;color:var(--amber);font-size:11px;margin-top:15px}.sidebar-date{font:10px Consolas,monospace;color:#8c948e;margin-top:48px}
.case-main{min-width:0;padding-top:47px}.eyebrow{display:flex;align-items:center;gap:10px;color:var(--green);font-size:11px;font-weight:600}.accent-line{width:20px;height:2px;background:var(--green)}.intro h1{font-size:36px;line-height:1.45;font-weight:650;margin:17px 0 15px;overflow-wrap:anywhere}.intro-description{font-size:14px;line-height:1.95;color:var(--muted)}.project-meta{display:grid;grid-template-columns:1fr .8fr 1.2fr;gap:20px;margin:26px 0 20px}.project-meta dt{font-size:10px;color:#7b8781;margin-bottom:8px}.project-meta dd{font-size:12px;font-weight:500}.tech-stack{display:flex;flex-wrap:wrap;gap:7px;list-style:none;padding:0}.tech-stack li{font:10px/1.4 Consolas,monospace;border:1px solid var(--line);padding:5px 9px;border-radius:3px;color:#53625b;background:white}
.case-section{padding:47px 0 43px;border-bottom:1px solid var(--line);scroll-margin-top:88px}.screen-section{padding-top:38px}.section-heading{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:22px}.section-index{font:10px/1.5 Consolas,monospace;color:#70837b}.section-heading h2{font-size:22px;font-weight:600;line-height:1.5;margin-top:7px}.section-icon{color:#4e7c70}.source-label{font-size:10px;color:#7f8a83;display:flex;align-items:center;gap:6px;align-self:flex-end;padding-bottom:5px}.section-lead{font-size:13px;line-height:1.95;color:var(--muted);margin:0 0 26px}.gallery{border:1px solid #dce3df;background:white;border-radius:6px;overflow:hidden}.gallery-toolbar{display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1px solid var(--line);background:#f2f5f2;padding:0 12px}.gallery-tabs{display:flex;min-width:0;gap:5px}.gallery-tabs button{display:flex;align-items:center;justify-content:center;gap:7px;padding:15px 11px;font-size:11px;border-bottom:2px solid transparent;white-space:nowrap;color:#748079}.gallery-tabs button[aria-selected=true]{color:var(--green);border-bottom-color:var(--green)}.pending-dot{height:5px;width:5px;background:#b58436;border-radius:50%}.icon-button{width:34px;height:34px;display:inline-flex;align-items:center;justify-content:center;border-radius:4px;flex-shrink:0}.icon-button:hover{background:#e1eae3;color:var(--green)}.gallery-stage{width:100%;height:auto;aspect-ratio:2/1;min-height:204px;display:flex;align-items:center;justify-content:center;padding:16px;background:#fff}.image-trigger{display:block;width:100%;cursor:zoom-in;line-height:0}.gallery-stage .image-trigger{height:100%;display:flex;align-items:center;justify-content:center}.gallery-stage img{width:100%;height:100%;object-fit:contain}.gallery-caption{display:flex;gap:17px;border-top:1px solid #edf0ed;padding:15px 19px;background:#fcfdfb;min-height:79px}.image-counter{font:10px/1.7 Consolas,monospace;color:#87928b;padding-top:2px;white-space:nowrap}.gallery-caption strong{font-size:12px;font-weight:600}.gallery-caption p{font-size:11px;color:var(--muted);line-height:1.7;margin-top:5px}.video-missing{display:flex;align-items:center;justify-content:center;text-align:center;flex-direction:column;gap:13px;width:100%;height:100%;background:#f7f8f4;border:1px dashed #ccd5cc;border-radius:4px;padding:20px}.video-missing>svg{color:#799081}.video-missing h3{font-size:17px;font-weight:500}.video-missing p{font-size:11px;color:var(--muted);line-height:1.8}.inline-link{display:inline-flex;align-items:center;gap:7px;font-size:11px!important;color:var(--green)!important}.context-row{display:grid;grid-template-columns:140px 1fr;gap:28px;margin-top:28px}.context-row h3{font-size:13px;font-weight:600}.context-row p{font-size:12px;line-height:1.95;color:var(--muted)}.pending-note{display:flex;align-items:flex-start;gap:9px;margin-top:20px;padding:11px 0;color:var(--amber);font-size:11px;line-height:1.8}.pending-note svg{margin-top:2px}.pending-label{display:inline-flex;align-items:center;font-size:10px;color:var(--amber);background:#f6f0df;padding:5px 8px;border-radius:3px;line-height:1.5}
.method-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));list-style:none;padding:0;margin:0 0 24px;gap:18px}.method-steps li{display:flex;gap:10px;align-items:flex-start}.method-steps li>span{font:11px/1.7 Consolas,monospace;color:var(--green);border-top:2px solid #8fb5a5;padding-top:3px}.method-steps strong{font-size:12px;font-weight:500}.method-steps p{font-size:10px;color:var(--muted);line-height:1.8;margin-top:5px}.method-figure{margin:0;background:white;border:1px solid var(--line);border-radius:4px;overflow:hidden}.method-figure img{display:block;width:100%;height:auto}.method-figure figcaption{display:flex;align-items:center;justify-content:space-between;padding:8px 14px;border-top:1px solid var(--line);font-size:11px;color:var(--muted)}.figure-mark{font:10px Consolas,monospace;color:var(--green);margin-right:10px}.figure-disclaimer{font-size:10px;line-height:1.8;color:#778078;margin:12px 0}
.architecture-flow{display:grid;grid-template-columns:1fr 20px 1fr 20px 1fr 20px 1fr;gap:10px;align-items:center;padding:4px 0 22px}.architecture-flow button{display:flex;flex-direction:column;align-items:center;gap:9px;padding:18px 8px;border:1px solid #dce3df;background:white;border-radius:5px;min-height:113px;transition:background .15s,border-color .15s}.architecture-flow button[aria-selected=true]{background:#ebf4ef;border-color:#6cae94;color:#16674f}.architecture-flow button strong{font:600 12px/1.5 Consolas,monospace}.architecture-flow button span{font-size:10px;color:#748176}.flow-arrow{color:#9caaa1}.flow-detail{display:flex;gap:21px;min-height:173px;border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:23px 0}.flow-step-number{font:30px/1.3 Consolas,monospace;color:#a9b7ad;font-weight:300}.flow-detail h3{font-size:14px;font-weight:600;line-height:1.6;margin-bottom:9px}.flow-detail p{font-size:12px;line-height:1.95;color:var(--muted)}.flow-artifact{display:block;font-size:10px;color:#38725f;margin-top:12px}.evidence-source{font-size:10px;line-height:1.8;color:#858d87;margin-top:13px}.review-heading{display:flex;align-items:center;gap:9px;margin:31px 0 15px;color:#34735d}.review-heading h3{font-size:15px;font-weight:600;color:var(--ink)}.review-heading span{margin-left:auto;font-size:10px;color:#808d83}.review-item{border-bottom:1px solid var(--line)}.review-item summary{list-style:none;display:flex;justify-content:space-between;align-items:center;gap:15px;padding:19px 0;cursor:pointer;font-size:13px;line-height:1.8}.review-item summary::-webkit-details-marker{display:none}.review-item summary b{font:10px Consolas,monospace;color:#8a9990;margin-right:13px}.review-item[open] summary>svg{transform:rotate(180deg)}.review-content{padding:0 0 23px 29px;font-size:12px;line-height:1.9;color:var(--muted)}.review-content p+p{margin-top:10px}.review-content strong{color:#48584d;font-weight:500}.review-pending{display:block;font-size:10px;color:var(--amber);margin-top:13px}
.contribution-list article{display:grid;grid-template-columns:30px 1fr 1fr;gap:12px;padding:21px 0;border-top:1px solid var(--line);align-items:center}.contribution-number{font:11px Consolas,monospace;color:#93a097}.contribution-list h3{font-size:13px;font-weight:600;line-height:1.8}.contribution-list p{font-size:11px;line-height:1.7;color:var(--muted);margin-top:3px}.contribution-pending{display:flex;align-items:flex-start;gap:7px;font-size:10px;color:var(--amber);line-height:1.8}.contribution-pending svg{margin-top:2px}.materials-section{border-bottom:0}.missing-count{font-size:11px;color:var(--amber);border-bottom:1px solid #d9c497;padding-bottom:6px}.available-materials{display:flex;align-items:center;gap:9px;font-size:11px;line-height:1.8;color:#457961;padding-bottom:20px}.missing-list{list-style:none;padding:0;border-top:1px solid var(--line)}.missing-list li{display:grid;grid-template-columns:30px 1fr 20px;gap:15px;padding:21px 0;border-bottom:1px solid var(--line);align-items:start}.missing-number{font:11px/1.8 Consolas,monospace;color:#8b968e}.missing-title{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.missing-title h3{font-size:13px;font-weight:600;line-height:1.8}.missing-title>span{font-size:9px;color:#858e88;border-left:1px solid #ced6cf;padding-left:12px}.missing-list p{font-size:11px;color:var(--muted);line-height:1.9;margin-top:7px}.missing-icon{color:#ac8648;margin-top:2px}.case-footer{display:flex;justify-content:space-between;align-items:center;gap:20px;border-top:1px solid var(--line);padding:25px 0 38px}.case-footer>a{display:flex;gap:8px;align-items:center;color:var(--green);font-size:12px}.case-footer p{font-size:10px;text-align:right;color:#768179;line-height:1.9}.case-footer p span{display:block;color:#939b96}
.image-dialog{position:fixed;inset:0;margin:auto;border:1px solid #cdd7d0;border-radius:6px;padding:0;background:white;width:min(1380px,94vw);max-width:94vw;max-height:92dvh;color:var(--ink)}.image-dialog::backdrop{background:rgba(15,25,22,.78)}.dialog-content{display:flex;flex-direction:column;max-height:90dvh}.dialog-toolbar{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 17px;border-bottom:1px solid var(--line);font-size:12px;line-height:1.7;background:#f4f7f3}.dialog-toolbar span{overflow-wrap:anywhere}.dialog-content>img{display:block;min-height:0;width:100%;max-height:calc(90dvh - 80px);object-fit:contain;padding:12px}
@media(min-width:1600px){.case-layout,.topbar-inner{max-width:1430px}.case-layout{gap:82px;grid-template-columns:218px minmax(0,1fr)}}
@media(max-width:1100px){.case-layout{grid-template-columns:172px minmax(0,1fr);gap:35px;padding:0 32px}.topbar-inner{padding:0 32px}.intro h1{font-size:30px}.gallery-tabs button{padding:14px 8px;gap:5px}.context-row{grid-template-columns:115px 1fr;gap:20px}.architecture-flow{gap:5px}.flow-detail{min-height:200px}.contribution-list article{grid-template-columns:25px 1fr}.contribution-pending{grid-column:2}}
@media(max-width:800px){.topbar{height:58px}.topbar-inner{padding:0 24px}.case-layout{display:block;padding:0 24px;max-width:750px}.case-sidebar{position:sticky;top:58px;z-index:15;padding:0;background:#fafbf9;border-bottom:1px solid var(--line)}.sidebar-heading,.sidebar-category,.sidebar-materials,.sidebar-date{display:none}.case-sidebar nav{flex-direction:row;gap:15px;overflow-x:auto;margin:0;scrollbar-width:none}.case-sidebar nav button{min-height:49px;padding:0 0;border-left:0;border-bottom:2px solid transparent;white-space:nowrap;font-size:11px;flex-shrink:0}.case-sidebar nav button.active{background:none;border-left:0;border-bottom-color:var(--green)}.case-sidebar nav button svg{display:none}.nav-number{display:none}.case-main{padding-top:31px}.intro h1{font-size:30px}.case-section{scroll-margin-top:127px}.case-sidebar nav::-webkit-scrollbar{display:none}.flow-detail{min-height:175px}.contribution-list article{grid-template-columns:30px 1fr 1fr}.contribution-pending{grid-column:auto}}
@media(max-width:540px){.topbar-inner{padding:0 18px;gap:8px}.back-link{font-size:11px;gap:7px}.back-divider{padding:0 3px}.topbar-meta{gap:10px}.topbar-meta>a{display:none}.draft-status{font-size:9px;padding:4px 7px}.case-layout{padding:0 19px}.case-sidebar nav{gap:18px}.case-main{padding-top:27px}.intro h1{font-size:25px;margin:15px 0 13px;line-height:1.5}.eyebrow{font-size:10px}.intro-description{font-size:12px;line-height:1.95}.desktop-break{display:none}.project-meta{gap:10px;grid-template-columns:1.05fr .75fr;margin:21px 0 18px}.project-meta>div:last-child{grid-column:1/-1}.project-meta dt{font-size:9px;margin-bottom:5px}.project-meta dd{font-size:11px}.tech-stack{gap:5px}.tech-stack li{font-size:9px;padding:4px 7px}.case-section{padding:34px 0}.section-heading{align-items:flex-start;gap:12px;margin-bottom:18px}.section-heading h2{font-size:19px;line-height:1.6}.section-index{font-size:9px}.source-label{font-size:9px;max-width:100px;line-height:1.6}.source-label svg{display:none}.gallery-toolbar{padding:0 6px;gap:2px}.gallery-tabs{gap:1px;flex:1;justify-content:space-between}.gallery-tabs button{font-size:10px;padding:13px 5px;gap:4px}.gallery-tabs button>svg{display:none}.gallery-zoom{width:27px;height:30px}.gallery-stage{padding:7px}.gallery-caption{gap:10px;padding:12px;min-height:88px}.gallery-caption strong{font-size:11px}.gallery-caption p{font-size:10px}.image-counter{font-size:9px}.context-row{grid-template-columns:1fr;gap:11px;margin-top:23px}.context-row p{font-size:11px}.pending-note{font-size:10px;margin-top:15px}.section-lead{font-size:12px;line-height:1.95;margin-bottom:21px}.method-steps{grid-template-columns:1fr;gap:17px;margin-bottom:23px}.method-steps li{gap:15px}.method-steps p{margin-top:3px}.method-figure figcaption{font-size:9px;padding:7px 9px;gap:4px}.figure-mark{font-size:8px;margin-right:3px}.figure-disclaimer{font-size:9px}.architecture-flow{gap:3px;grid-template-columns:1fr 12px 1fr 12px 1fr 12px 1fr}.architecture-flow button{padding:13px 3px;gap:8px;min-height:103px}.architecture-flow button svg{width:20px}.architecture-flow button strong{font-size:9px;white-space:nowrap}.architecture-flow button span{font-size:9px}.flow-arrow{width:12px}.flow-detail{gap:13px;padding:19px 0;min-height:230px}.flow-step-number{font-size:24px}.flow-detail h3{font-size:13px}.flow-detail p{font-size:11px}.flow-artifact{font-size:9px}.review-heading{gap:7px}.review-heading h3{font-size:14px}.review-heading span{font-size:9px}.review-item summary{font-size:12px}.review-item summary b{margin-right:7px}.review-content{padding-left:0;font-size:11px}.contribution-list article{grid-template-columns:22px 1fr;padding:18px 0}.contribution-pending{grid-column:2}.pending-label{font-size:9px;max-width:105px;text-align:center}.missing-list li{grid-template-columns:22px 1fr 16px;gap:10px}.missing-list p{font-size:10px}.missing-title{gap:7px}.missing-title>span{padding-left:7px}.missing-title h3{font-size:12px}.missing-count{font-size:10px;white-space:nowrap}.available-materials{font-size:10px;align-items:flex-start}.available-materials svg{margin-top:3px}.case-footer{align-items:flex-start;gap:15px;padding-bottom:28px}.case-footer>a{font-size:11px}.case-footer p{font-size:9px}.video-missing{gap:10px;padding:13px}.video-missing h3{font-size:14px}.video-missing p{font-size:10px}.dialog-toolbar{font-size:10px;padding:10px}.dialog-content>img{padding:5px}}
@media(prefers-reduced-motion:reduce){.case-study{scroll-behavior:auto}.architecture-flow button{transition:none}}
</style>
