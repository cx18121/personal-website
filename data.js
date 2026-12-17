// The /projects index. Everything the list rows, inline previews,
// /open autocomplete, and reader headers need — shipped in the first payload
// so the landing screen paints in a single frame with zero fetches.
// Full-page writeup prose and screenshots live in content/projects/{name}.md
// for entries with `writeup: true` and are loaded on demand.
export const PROJECTS = [
  {
    name: 'evidence-weighting',
    summary:
      'Research on how models can misweight cumulative evidence when used as direct probability gates (accepted to AAAI-27 student abstract program).',
    paper: '/papers/evidence-weighting.pdf',
    post: 'https://www.cornellgenai.dev/projects/evidence-weighting/',
    repo: 'https://github.com/cx18121/evidence-weighting',
    featured: true,
    writeup: false,
  },
  {
    name: 'afd-tpu-serving',
    summary:
      'Optimizing attention-FFN disaggregation in sglang-jax on TPUs for Qwen3-30B-A3B, reaching up to 46% higher output throughput and 3x lower TPOT than colocated serving at 512 concurrent users.',
    repo: 'https://github.com/cx18121/afd-tpu-serving',
    featured: true,
    writeup: false,
  },
  {
    name: 'ae-bench',
    summary:
      'Multi-step benchmark evaluating how well AI account executives manage B2B sales deals end-to-end, without deal-killing mistakes.',
    live: 'https://aebench.vercel.app/',
    liveLabel: 'view results',
    repo: 'https://github.com/cx18121/ae-bench',
    featured: true,
    writeup: false,
  },
  {
    name: 'sparrow',
    summary:
      'Cold-outreach tool that finds startups from VC portfolios, researches each company, and drafts personalized emails automatically.',
    live: 'https://usesparrow.dev',
    repo: 'https://github.com/cx18121/sparrow',
    featured: true,
    writeup: true,
  },
  {
    name: 'spectre',
    summary:
      'Real-time 1v1 fighting game using your phone camera as a motion controller to track punches and kicks, letting you fight anyone from anywhere.',
    repo: 'https://github.com/cx18121/spectre',
    featured: true,
    writeup: true,
  },
  {
    name: 'cve-intel',
    summary:
      'Natural-language CVE search and analysis engine over 65k+ NVD vulnerabilities that returns relevant matches and cited briefings for any query.',
    live: 'https://cve-intel.vercel.app',
    repo: 'https://github.com/cx18121/cve-intel',
    writeup: true,
  },
  {
    name: 'podium',
    summary:
      'On-device speech practice app that analyzes your webcam and mic in the browser to give feedback on ways to improve eye contact, filler words, and pacing.',
    live: 'https://podium-speech-practice.vercel.app/',
    repo: 'https://github.com/cx18121/podium',
    writeup: true,
  },
  {
    name: 'philly-vibe-map',
    summary:
      'Interactive map of Philadelphia neighborhood vibes built from 1.1M Yelp reviews, to visualize how neighborhoods change over time.',
    live: 'https://philly-vibe-map.vercel.app',
    repo: 'https://github.com/cx18121/philly-vibe-map',
    writeup: true,
  },
  {
    name: 'auto-shorts',
    summary:
      'End-to-end pipeline that finds trending posts, writes scripts and creates short-form videos, and publishes them automatically.',
    repo: 'https://github.com/cx18121/auto-shorts',
    writeup: true,
  },
  {
    name: 'algotrader-bridge',
    summary:
      'Platform to turn TradingView signals into automatic Interactive Brokers trades, with a live dashboard for tracking positions and fills.',
    repo: 'https://github.com/cx18121/algotrader-bridge',
    writeup: true,
  },
];

export const WRITING = [
  {
    title: 'forward-only rule invalidation under context compaction',
    url: 'https://www.cornellgenai.dev/projects/context-compaction/',
  },
  {
    title: 'evidence weighting in model probabilities',
    url: 'https://www.cornellgenai.dev/projects/evidence-weighting/',
  },
  {
    title: 'reducing the overhead of agent memory',
    url: 'https://www.cornellgenai.dev/projects/pi-memory/',
  },
];

// Each trip has a matching entry at /content/travels/{name}.md.
export const TRAVELS = [
  { name: 'yunnan', country: 'china', month: 'jul', year: 2024 },
  { name: 'peru', country: 'peru', month: 'jun', endMonth: 'jul', year: 2025 },
];

export const ABOUT = `Hi, I'm Charlie. I'm studying Computer Science at Cornell University.

I'm interested in optimizing agent harnesses, inference, and ML systems.

I'm currently a software engineer at Pango (YC S26) where I build agents to automate e-commerce operations.

In my free time, I enjoy rock climbing, hiking, and skiing. I was also 7x challenger and peaked at top 20 in North America (top 0.004%) in Teamfight Tactics.`;

const EMAIL = `<button type="button" class="copy" data-copy="cx267@cornell.edu">cx267@cornell.edu</button>`;
const GITHUB = `<a href="https://github.com/cx18121" target="_blank" rel="noreferrer">github.com/cx18121</a>`;
const LINKEDIN = `<a href="https://www.linkedin.com/in/charles-xue/" target="_blank" rel="noreferrer">linkedin.com/in/charles-xue</a>`;
const X = `<a href="https://x.com/charlie__xue" target="_blank" rel="noreferrer">x.com/charlie__xue</a>`;

export const CONTACT = `email     ${EMAIL}
github    ${GITHUB}
linkedin  ${LINKEDIN}
x         ${X}`;

export const COMMANDS = [
  { cmd: '/projects', desc: 'some things I’ve built' },
  { cmd: '/writing', desc: 'posts and research notes' },
  { cmd: '/travels', desc: 'places I’ve visited' },
  { cmd: '/about', desc: 'a bit about me' },
  { cmd: '/contact', desc: 'where to reach me' },
  { cmd: '/theme', desc: 'change the color scheme' },
  { cmd: '/clear', desc: 'clear terminal output' },
  { cmd: '/help', desc: 'list commands' },
];

// Each theme is six tones. Only the accent carries hue; it is the theme's
// signature color, chosen so the three rows in /theme read as different.
export const THEMES = [
  {
    name: 'tokyo-night-day',
    bg: '#e1e2e7',
    fg: '#343b58',
    accent: '#343b58',
    dim: '#6172b0',
    mute: '#b4b5b9',
    red: '#f52a65',
    light: true,
  },
  {
    name: 'tokyo-night',
    bg: '#1a1b26',
    fg: '#c0caf5',
    accent: '#c0caf5',
    dim: '#737aa2',
    mute: '#414868',
    red: '#f7768e',
  },
  {
    name: 'everforest',
    bg: '#1e2326',
    fg: '#d3c6aa',
    accent: '#a7c080',
    dim: '#9da9a0',
    mute: '#414b50',
    red: '#e67e80',
  },
];
