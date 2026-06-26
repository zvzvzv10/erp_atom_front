// Ported from Helm.dc.html <script data-dc-script> (class Component extends DCLogic).
// Static data + computeVals() — the flat object the template renders against.

export const initialState = {
  screen: 'dashboard',
  collapsed: false,
  projView: 'cards',
  projFilter: 'All',
  relSel: 0,
  draftTeams: [],
  draftName: '',
  generated: null,
  peopleSel: null,
  taskView: 'kanban',
  taskSel: null,
  aiMsgs: [
    {
      role: 'ai',
      text: 'Hi Alex — I monitor every team, project and release in real time. Ask me anything, or pick a question below.',
    },
  ],
};

const nav = [
  { id: 'dashboard', label: 'Main Dashboard', icon: 'layout-dashboard' },
  { id: 'projects', label: 'Projects', icon: 'folder-kanban' },
  { id: 'teams', label: 'Teams', icon: 'users' },
  { id: 'tasks', label: 'Tasks', icon: 'list-checks' },
  { id: 'releases', label: 'Releases', icon: 'rocket' },
  { id: 'docs', label: 'Documentation', icon: 'file-text' },
  { id: 'vault', label: 'Access Vault', icon: 'shield' },
  { id: 'chats', label: 'Chats', icon: 'message-square' },
  { id: 'people', label: 'People Tracking', icon: 'activity' },
  { id: 'analytics', label: 'Analytics', icon: 'bar-chart-2' },
  { id: 'ai', label: 'AI Insights', icon: 'sparkles' },
];
const bottomNav = [
  { id: 'notifications', label: 'Notifications', icon: 'bell', badge: '5' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
  { id: 'account', label: 'Account', icon: 'user' },
];
const titles = {
  dashboard: ['Main Dashboard', 'Company-wide overview'],
  projects: ['Projects', 'All projects across teams'],
  teams: ['Teams', 'Workload & dependencies'],
  tasks: ['Tasks', 'Kanban · Table · Calendar'],
  releases: ['Releases', 'Features & cross-team rollout'],
  docs: ['Documentation', 'Company knowledge hub'],
  vault: ['Access Vault', 'Secure credentials & audit'],
  chats: ['Chats', 'Project & team discussions'],
  people: ['People Tracking', 'Workload & performance'],
  analytics: ['Analytics', 'Company intelligence'],
  ai: ['AI Insights', 'Risk & action center'],
  notifications: ['Notifications', 'Mentions, approvals & alerts'],
  settings: ['Settings', 'Platform configuration'],
  account: ['Account', 'Your profile'],
};

const projectHealth = { total: 42, onTrack: 24, delayed: 11, blocked: 7 };

const teams = [
  { name: 'Backend', lead: 'Marcus Reed', members: 14, workload: 87, projects: 6, overdue: 4, blockers: 2, score: 82, health: 'At Risk' },
  { name: 'Frontend', lead: 'Elena Volkova', members: 12, workload: 74, projects: 5, overdue: 8, blockers: 3, score: 76, health: 'On Track' },
  { name: 'QA', lead: 'Priya Nair', members: 9, workload: 93, projects: 7, overdue: 5, blockers: 1, score: 88, health: 'At Risk' },
  { name: 'Design', lead: 'Theo Lindqvist', members: 7, workload: 48, projects: 4, overdue: 1, blockers: 0, score: 91, health: 'Healthy' },
  { name: 'DevOps', lead: 'Sam Okafor', members: 6, workload: 81, projects: 8, overdue: 2, blockers: 2, score: 84, health: 'On Track' },
  { name: 'Data', lead: 'Hana Kim', members: 8, workload: 63, projects: 3, overdue: 2, blockers: 1, score: 79, health: 'Healthy' },
];

const releases = [
  { name: 'Payments v2', owner: 'Backend', affected: ['QA', 'Frontend', 'DevOps'], status: 'At Risk', deadline: '28 Jun 2026', risk: 'High' },
  { name: 'Unified Search', owner: 'Platform', affected: ['Frontend', 'Data'], status: 'On Track', deadline: '12 Jul 2026', risk: 'Low' },
  { name: 'Mobile 3.0', owner: 'Mobile', affected: ['QA', 'Backend', 'Design'], status: 'Delayed', deadline: '15 Oct 2026', risk: 'High' },
  { name: 'SSO + SCIM', owner: 'Backend', affected: ['DevOps', 'Frontend'], status: 'On Track', deadline: '05 Aug 2026', risk: 'Medium' },
  { name: 'Analytics revamp', owner: 'Data', affected: ['Frontend', 'QA'], status: 'On Track', deadline: '19 Sep 2026', risk: 'Low' },
];

const blockersData = [
  { blocked: 'QA', blocking: 'Backend', reason: 'Awaiting payment service deploy', time: '2d 4h', person: 'Marcus Reed', sev: 'Critical' },
  { blocked: 'Frontend', blocking: 'Design', reason: 'Final design tokens not delivered', time: '1d 6h', person: 'Theo Lindqvist', sev: 'High' },
  { blocked: 'Mobile', blocking: 'Backend', reason: 'Push API not versioned', time: '3d 1h', person: 'Marcus Reed', sev: 'Critical' },
  { blocked: 'QA', blocking: 'DevOps', reason: 'Staging environment unstable', time: '9h', person: 'Sam Okafor', sev: 'Medium' },
];

function metaFor(s) {
  const m = {
    'On Track': ['rgba(255,255,255,0.42)', '#1c1c1e', '#16C784'], Healthy: ['rgba(255,255,255,0.42)', '#1c1c1e', '#16C784'], Done: ['rgba(255,255,255,0.42)', '#1c1c1e', '#16C784'], Active: ['rgba(255,255,255,0.42)', '#1c1c1e', '#16C784'], Approved: ['rgba(255,255,255,0.42)', '#1c1c1e', '#16C784'], Resolved: ['rgba(255,255,255,0.42)', '#1c1c1e', '#16C784'], Low: ['rgba(255,255,255,0.42)', '#1c1c1e', '#16C784'], Completed: ['rgba(255,255,255,0.42)', '#1c1c1e', '#16C784'],
    'Off Track': ['rgba(255,255,255,0.42)', '#1c1c1e', '#FF9F0A'], 'At Risk': ['rgba(255,255,255,0.42)', '#1c1c1e', '#FF9F0A'], Medium: ['rgba(255,255,255,0.42)', '#1c1c1e', '#FF9F0A'], Review: ['rgba(255,255,255,0.42)', '#1c1c1e', '#FF9F0A'], Overloaded: ['rgba(255,255,255,0.42)', '#1c1c1e', '#FF9F0A'], 'In Review': ['rgba(255,255,255,0.42)', '#1c1c1e', '#FF9F0A'],
    Pending: ['rgba(255,255,255,0.42)', '#1c1c1e', '#d2d2d7'], 'In Progress': ['rgba(255,255,255,0.42)', '#1c1c1e', '#d2d2d7'],
    Planned: ['rgba(255,255,255,0.42)', '#6B7280', '#9CA3AF'], Idle: ['rgba(255,255,255,0.42)', '#6B7280', '#9CA3AF'], Backlog: ['rgba(255,255,255,0.42)', '#6B7280', '#9CA3AF'],
    Delayed: ['rgba(255,255,255,0.42)', '#1c1c1e', '#FF453A'], Blocked: ['rgba(255,255,255,0.42)', '#1c1c1e', '#FF453A'], Critical: ['rgba(255,255,255,0.42)', '#1c1c1e', '#FF453A'], High: ['rgba(255,255,255,0.42)', '#1c1c1e', '#FF453A'], Overdue: ['rgba(255,255,255,0.42)', '#1c1c1e', '#FF453A'],
  };
  const v = m[s] || ['rgba(255,255,255,0.42)', '#6B7280', '#9CA3AF'];
  return { bg: 'transparent', color: '#6E6E73', dot: v[2] };
}
function wlColor() { return '#c7c7cc'; }

const teamLeads = { Backend: 'Marcus Reed', Frontend: 'Elena Volkova', QA: 'Priya Nair', Design: 'Theo Lindqvist', DevOps: 'Sam Okafor', Data: 'Hana Kim', Mobile: 'Diego Santos', Platform: 'Alex Chen' };
const allTeams = ['Backend', 'Frontend', 'QA', 'Design', 'DevOps', 'Data', 'Mobile', 'Platform'];

const projectsData = [
  { name: 'MS Sharepoint deployment', client: 'Northwind', progress: 42, health: 'At Risk', owner: 'Marcus Reed', teams: ['Backend', 'DevOps'], blockers: 2, tasks: 38, deadline: '17 Jul 2026', sched: 'Off Track', budget: 'On Track', update: 'API gateway blocked on infra provisioning' },
  { name: 'Salesforce integration', client: 'Acme Corp', progress: 67, health: 'On Track', owner: 'Elena Volkova', teams: ['Frontend', 'Backend', 'QA'], blockers: 1, tasks: 52, deadline: '21 Aug 2026', sched: 'On Track', budget: 'On Track', update: 'Sandbox connected, mapping fields' },
  { name: 'Website redesign', client: 'Globex', progress: 55, health: 'Delayed', owner: 'Theo Lindqvist', teams: ['Design', 'Frontend'], blockers: 3, tasks: 44, deadline: '10 Sep 2026', sched: 'Delayed', budget: 'Off Track', update: 'Awaiting brand approval from client' },
  { name: 'Mobile app update', client: 'Initech', progress: 31, health: 'Blocked', owner: 'Priya Nair', teams: ['Mobile', 'QA', 'Backend'], blockers: 4, tasks: 61, deadline: '15 Oct 2026', sched: 'Delayed', budget: 'Delayed', update: 'Blocked on backend push API deploy' },
  { name: 'Data warehouse migration', client: 'Umbrella', progress: 73, health: 'On Track', owner: 'Hana Kim', teams: ['Data', 'DevOps'], blockers: 0, tasks: 29, deadline: '02 Nov 2026', sched: 'On Track', budget: 'On Track', update: 'Phase 2 complete, validating loads' },
  { name: 'Payments v2 rollout', client: 'Stripe Inc', progress: 88, health: 'At Risk', owner: 'Sam Okafor', teams: ['Backend', 'QA', 'DevOps'], blockers: 2, tasks: 47, deadline: '28 Jun 2026', sched: 'Off Track', budget: 'On Track', update: 'PCI compliance review pending' },
];

const peopleData = [
  { name: 'Marcus Reed', role: 'Backend Lead', team: 'Backend', task: 'Payments ledger refactor', wl: 92, active: 7, overdue: 3, hours: 38, update: '12m ago', status: 'Overloaded', score: 84 },
  { name: 'Elena Volkova', role: 'Frontend Lead', team: 'Frontend', task: 'Design system migration', wl: 74, active: 5, overdue: 2, hours: 32, update: '40m ago', status: 'Active', score: 88 },
  { name: 'Priya Nair', role: 'QA Lead', team: 'QA', task: 'Release regression suite', wl: 93, active: 9, overdue: 5, hours: 41, update: '5m ago', status: 'Overloaded', score: 81 },
  { name: 'Theo Lindqvist', role: 'Product Designer', team: 'Design', task: 'Mobile 3.0 redlines', wl: 48, active: 3, overdue: 0, hours: 24, update: '2h ago', status: 'Active', score: 91 },
  { name: 'Sam Okafor', role: 'DevOps Engineer', team: 'DevOps', task: 'Staging stability fixes', wl: 81, active: 6, overdue: 1, hours: 36, update: '25m ago', status: 'Active', score: 86 },
  { name: 'Hana Kim', role: 'Data Engineer', team: 'Data', task: 'Warehouse phase 3 loads', wl: 63, active: 4, overdue: 1, hours: 30, update: '1h ago', status: 'Active', score: 79 },
  { name: 'Diego Santos', role: 'Backend Engineer', team: 'Backend', task: 'Webhook retry queue', wl: 69, active: 5, overdue: 0, hours: 33, update: '3h ago', status: 'Active', score: 83 },
  { name: 'Mei Lin', role: 'QA Engineer', team: 'QA', task: 'Mobile smoke tests', wl: 58, active: 4, overdue: 2, hours: 28, update: '1d ago', status: 'No update', score: 74 },
  { name: 'Jonas Weber', role: 'Frontend Engineer', team: 'Frontend', task: 'Search results UI', wl: 77, active: 6, overdue: 3, hours: 35, update: '18m ago', status: 'Active', score: 80 },
  { name: 'Aisha Bello', role: 'Product Designer', team: 'Design', task: 'Brand token kit', wl: 35, active: 2, overdue: 0, hours: 19, update: '4h ago', status: 'Idle', score: 90 },
];

const tasksData = [
  { title: 'Refactor payments ledger', status: 'In Progress', priority: 'Critical', assignee: 'Marcus Reed', team: 'Backend', project: 'Payments v2 rollout', deadline: '26 Jun 2026', blockers: 1, comments: 8, attachments: 3, time: '14h' },
  { title: 'Design system migration', status: 'In Progress', priority: 'High', assignee: 'Elena Volkova', team: 'Frontend', project: 'Salesforce integration', deadline: '24 Jun 2026', blockers: 0, comments: 5, attachments: 2, time: '9h' },
  { title: 'Release regression suite', status: 'Review', priority: 'High', assignee: 'Priya Nair', team: 'QA', project: 'Payments v2 rollout', deadline: '25 Jun 2026', blockers: 0, comments: 12, attachments: 1, time: '21h' },
  { title: 'Mobile 3.0 redlines', status: 'Review', priority: 'Medium', assignee: 'Theo Lindqvist', team: 'Design', project: 'Mobile app update', deadline: '27 Jun 2026', blockers: 0, comments: 3, attachments: 6, time: '7h' },
  { title: 'Staging stability fixes', status: 'In Progress', priority: 'High', assignee: 'Sam Okafor', team: 'DevOps', project: 'Payments v2 rollout', deadline: '23 Jun 2026', blockers: 2, comments: 6, attachments: 0, time: '11h' },
  { title: 'Warehouse phase 3 loads', status: 'Backlog', priority: 'Medium', assignee: 'Hana Kim', team: 'Data', project: 'Data warehouse migration', deadline: '02 Jul 2026', blockers: 0, comments: 1, attachments: 2, time: '3h' },
  { title: 'Webhook retry queue', status: 'Done', priority: 'Medium', assignee: 'Diego Santos', team: 'Backend', project: 'Salesforce integration', deadline: '20 Jun 2026', blockers: 0, comments: 4, attachments: 1, time: '16h' },
  { title: 'Search results UI', status: 'In Progress', priority: 'Medium', assignee: 'Jonas Weber', team: 'Frontend', project: 'Website redesign', deadline: '28 Jun 2026', blockers: 1, comments: 2, attachments: 0, time: '6h' },
  { title: 'Mobile smoke tests', status: 'Backlog', priority: 'Low', assignee: 'Mei Lin', team: 'QA', project: 'Mobile app update', deadline: '29 Jun 2026', blockers: 0, comments: 0, attachments: 0, time: '1h' },
  { title: 'Brand token kit', status: 'Done', priority: 'Low', assignee: 'Aisha Bello', team: 'Design', project: 'Website redesign', deadline: '19 Jun 2026', blockers: 0, comments: 7, attachments: 9, time: '12h' },
  { title: 'PCI compliance review', status: 'Review', priority: 'Critical', assignee: 'Marcus Reed', team: 'Backend', project: 'Payments v2 rollout', deadline: '25 Jun 2026', blockers: 1, comments: 15, attachments: 4, time: '19h' },
  { title: 'SSO provider config', status: 'Backlog', priority: 'High', assignee: 'Sam Okafor', team: 'DevOps', project: 'SSO + SCIM', deadline: '30 Jun 2026', blockers: 0, comments: 2, attachments: 1, time: '4h' },
];
const depsData = [
  { from: 'QA', to: 'Backend', reason: 'Waiting on payment service deploy', status: 'Blocked' },
  { from: 'Frontend', to: 'Design', reason: 'Final design tokens not delivered', status: 'Blocked' },
  { from: 'Mobile', to: 'Backend', reason: 'Push API not versioned', status: 'Blocked' },
  { from: 'QA', to: 'DevOps', reason: 'Staging environment unstable', status: 'In Progress' },
  { from: 'Data', to: 'DevOps', reason: 'Warehouse infra provisioning', status: 'On Track' },
];

function cannedAnswer(q) {
  const k = q.toLowerCase();
  if (k.includes('risk')) return 'Right now 4 projects are at risk: Payments v2 (PCI review overdue), Mobile app update (blocked on backend), Website redesign (awaiting brand approval) and the Payments v2 rollout. Payments v2 is most urgent — it ships in 4 days with QA blocked for 2 days.';
  if (k.includes('overload')) return 'This week 9 people are over 85% workload. The most overloaded are Priya Nair (QA, 93%), Marcus Reed (Backend, 92%) and Jonas Weber (Frontend, 77%). I suggest rebalancing 3 of Priya regression tasks to Mei Lin, who is at 58%.';
  if (k.includes('block')) return 'Backend is currently blocking 4 teams (QA, Frontend, Mobile, DevOps) — mostly the unversioned push API and the pending payment-service deploy. Design is blocking Frontend on final tokens. Resolving the Backend deploy would unblock 2 critical releases.';
  if (k.includes('frontend')) return 'Frontend today: 12 members at 74% avg workload. 8 overdue tasks across Sprint 24, 3 owners unassigned. Elena shipped the design-system migration PR; Jonas is on the search results UI. Main risk is the 8 overdue items plus a dependency on Design tokens.';
  if (k.includes('document')) return 'Active releases missing documentation: Payments v2 (API spec + release notes), SSO + SCIM (setup guide), Mobile 3.0 (release notes). 6 documents total. I can draft skeletons and assign owners for each.';
  return 'I have scanned all teams, projects and releases. Everything is indexed — ask me about risks, workloads, blockers, documentation or any specific team and I will summarize in real time.';
}

const avColors = ['#7c766b', '#6e6a61', '#86807a', '#736d63', '#807a6f', '#6a665d', '#847f78', '#777167'];
const initials = (n) => n.split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase();
const avColor = (n) => avColors[(n.charCodeAt(0) + (n.charCodeAt(1) || 0)) % avColors.length];

const descs = {
  'Payments v2': 'New ledger, payout engine and PCI-compliant checkout flow.',
  'Unified Search': 'Company-wide search across projects, docs and people.',
  'Mobile 3.0': 'Full rebuild of the mobile client with offline mode.',
  'SSO + SCIM': 'Enterprise SSO and automated user provisioning.',
  'Analytics revamp': 'New analytics warehouse and dashboard suite.',
};

// Build the flat render object. setState merges (supports patch object or updater fn).
export function computeVals(state, setState, props = {}) {
  const accent = props.accent || '#d2d2d7';
  const screen = state.screen;

  const go = (id) => {
    setState({ screen: id, peopleSel: null, taskSel: null });
    if (typeof document === 'undefined') return;
    const m = document.querySelector('main');
    if (m) m.scrollTop = 0;
  };
  const setProjView = (v) => setState({ projView: v });
  const selRelease = (i) => setState({ relSel: i });
  const toggleDraftTeam = (t) => setState((s) => {
    const d = s.draftTeams.slice();
    const i = d.indexOf(t);
    if (i >= 0) d.splice(i, 1); else d.push(t);
    return { draftTeams: d, generated: null };
  });
  const setDraftName = (e) => setState({ draftName: e.target.value });
  const generateTasks = () => setState((s) => {
    const name = s.draftName || 'Untitled release';
    const gen = s.draftTeams.map((t) => ({ team: t, person: teamLeads[t] || 'Unassigned', action: 'Implement ' + name + ' changes', status: 'Planned' }));
    return { generated: gen };
  });
  const selPerson = (p) => setState({ peopleSel: p });
  const askAI = (q) => {
    setState((s) => ({ aiMsgs: s.aiMsgs.concat([{ role: 'user', text: q }]) }));
    setTimeout(() => { const c = document.getElementById('aiScroll'); if (c) c.scrollTop = c.scrollHeight; }, 40);
    setTimeout(() => {
      setState((s) => ({ aiMsgs: s.aiMsgs.concat([{ role: 'ai', text: cannedAnswer(q) }]) }));
      setTimeout(() => { const c = document.getElementById('aiScroll'); if (c) c.scrollTop = c.scrollHeight; }, 40);
    }, 650);
  };

  const itemStyle = (active) =>
    'display:flex;align-items:center;gap:11px;padding:8px 12px;border-radius:11px;cursor:pointer;font-size:13.5px;transition:background .15s;' +
    (active
      ? 'background:rgba(255,255,255,0.96);backdrop-filter:blur(12px);box-shadow:0 4px 16px rgba(0,0,0,0.05);color:#0F0F10;font-weight:500;'
      : 'background:transparent;color:#6b7280;font-weight:500;');
  const navItems = nav.map((n) => ({ ...n, style: itemStyle(n.id === screen), onClick: () => go(n.id) }));
  const bottomItems = bottomNav.map((n) => ({ ...n, style: itemStyle(n.id === screen), onClick: () => go(n.id) }));

  const insights = [
    { dot: '#FF453A', glow: '#FF453A22', t: 'Payments v2 release is at risk', s: 'PCI review pending · QA blocked 2d' },
    { dot: '#FF9F0A', glow: '#FF9F0A22', t: 'Frontend team has 8 overdue tasks', s: 'Sprint 24 · 3 owners unassigned' },
    { dot: '#d2d2d7', glow: '#d2d2d733', t: 'QA is waiting for backend deployment', s: 'Staging unstable since 09:00' },
  ];
  const workload = teams.map((t) => ({ name: t.name, pct: t.workload, color: wlColor(t.workload) }));
  const releasesV = releases.map((r) => ({ ...r, affectedStr: r.affected.join(', '), st: metaFor(r.status), rk: metaFor(r.risk) }));
  const blockers = blockersData.map((b) => ({ ...b, sv: metaFor(b.sev) }));

  const t = titles[screen] || ['', ''];
  const built = ['dashboard', 'projects', 'releases', 'people', 'ai', 'teams', 'tasks'];

  // PROJECTS
  const pf = state.projFilter;
  const pv = state.projView;
  const projects = projectsData
    .filter((p) => pf === 'All' || p.health === pf)
    .map((p) => ({ ...p, hl: metaFor(p.health), sch: metaFor(p.sched), bud: metaFor(p.budget), progColor: '#c7c7cc', blockColor: '#1c1c1e', ownerInit: initials(p.owner), ownerColor: avColor(p.owner) }));
  const filterChips = ['All', 'On Track', 'At Risk', 'Delayed', 'Blocked'].map((f) => ({
    label: f,
    onClick: () => setState({ projFilter: f }),
    style: (f === pf ? 'background:#0F0F10;color:#fff;border:1.5px solid #0F0F10;' : 'background:rgba(255,255,255,0.5);backdrop-filter:blur(12px);color:#6E6E73;border:1.5px solid rgba(255,255,255,0.7);') + 'font-size:13px;font-weight:500;padding:8px 15px;border-radius:11px;cursor:pointer;',
  }));
  const segStyle = (a) => 'font-size:13px;font-weight:500;padding:7px 16px;border-radius:9px;cursor:pointer;' + (a ? 'background:#0F0F10;color:#fff;' : 'color:#8E8E93;');

  // RELEASES
  const relSel = state.relSel;
  const releasesFull = releases.map((r, i) => ({
    ...r, idx: i, desc: descs[r.name] || '', affectedStr: r.affected.join(' · '), st: metaFor(r.status), rk: metaFor(r.risk), onClick: () => selRelease(i),
    cardStyle: 'border-radius:16px;padding:15px 14px;cursor:pointer;transition:all .15s;background:' + (i === relSel ? 'rgba(255,255,255,0.62)' : 'transparent') + ';border:1px solid ' + (i === relSel ? 'rgba(255,255,255,0.75)' : 'transparent'),
  }));
  const rel = releases[relSel];
  const relActions = ['Integrate API changes', 'Update UI components', 'Run regression suite', 'Update infra config', 'Update documentation'];
  const relAffected = rel.affected.map((team, i) => {
    const status = ['In Progress', 'Planned', 'Review', 'Done'][(i + relSel) % 4];
    const approval = ['Approved', 'Pending', 'Pending'][i % 3];
    const person = teamLeads[team] || 'Unassigned';
    return { team, person, action: relActions[i % relActions.length], status, approval, deadline: rel.deadline, st: metaFor(status), ap: metaFor(approval), init: initials(person), color: avColor(person) };
  });
  const relSelData = { ...rel, st: metaFor(rel.status), rk: metaFor(rel.risk), desc: descs[rel.name] || '', affectedStr: rel.affected.join(' · ') };
  const draftTeamChips = allTeams.map((tm) => {
    const sel = state.draftTeams.includes(tm);
    return { name: tm, onClick: () => toggleDraftTeam(tm), sel, style: 'font-size:13px;font-weight:500;padding:8px 15px;border-radius:999px;cursor:pointer;transition:all .12s;border:1.5px solid ' + (sel ? '#0F0F10' : '#E9E9EB') + ';background:' + (sel ? '#0F0F10' : '#fff') + ';color:' + (sel ? '#fff' : '#6E6E73') + ';' };
  });
  const generated = state.generated;
  const generatedR = generated ? generated.map((g) => ({ ...g, st: metaFor(g.status), init: initials(g.person), color: avColor(g.person) })) : [];

  // PEOPLE
  const people = peopleData.map((p) => ({ ...p, st: metaFor(p.status), init: initials(p.name), color: avColor(p.name), wlc: wlColor(p.wl), onClick: () => selPerson(p) }));
  const peopleStats = [
    { label: 'Active today', value: '142', icon: 'users', c: '#1c1c1e', bg: 'rgba(255,255,255,0.42)' },
    { label: 'Overloaded', value: '9', icon: 'flame', c: '#1c1c1e', bg: 'rgba(255,255,255,0.42)' },
    { label: 'No updates 24h', value: '6', icon: 'moon', c: '#6B7280', bg: 'rgba(255,255,255,0.42)' },
    { label: 'Overdue owners', value: '11', icon: 'clock-alert', c: '#1c1c1e', bg: 'rgba(255,255,255,0.42)' },
    { label: 'Top performers', value: '14', icon: 'trophy', c: '#1c1c1e', bg: 'rgba(255,255,255,0.42)' },
    { label: 'Blocked people', value: '3', icon: 'ban', c: '#1c1c1e', bg: 'rgba(255,255,255,0.42)' },
  ];
  const psSel = state.peopleSel;
  const personR = psSel
    ? {
        ...psSel, st: metaFor(psSel.status), init: initials(psSel.name), color: avColor(psSel.name), wlc: wlColor(psSel.wl),
        perf: [
          { label: 'Completed tasks', value: String(psSel.active * 6 + 12) }, { label: 'Overdue tasks', value: String(psSel.overdue) }, { label: 'Avg completion', value: '2.4d' }, { label: 'Estimate accuracy', value: '87%' }, { label: 'Response speed', value: '18m' }, { label: 'Blockers created', value: '1' }, { label: 'Blockers resolved', value: '5' }, { label: 'Collaboration', value: psSel.score + '%' },
        ],
      }
    : { perf: [] };

  // AI
  const aiCards = [
    { icon: 'triangle-alert', c: '#1c1c1e', bg: 'rgba(255,255,255,0.42)', title: 'Critical risks', count: '3', items: ['Payments v2 PCI review overdue', 'Mobile 3.0 blocked 3 days', 'QA capacity at 93%'] },
    { icon: 'wand-sparkles', c: '#1c1c1e', bg: 'rgba(255,255,255,0.42)', title: 'Suggested actions', count: '5', items: ['Reassign 3 frontend tasks to balance load', 'Approve staging hotfix for QA', 'Escalate push API versioning'] },
    { icon: 'clock', c: '#1c1c1e', bg: 'rgba(255,255,255,0.42)', title: 'Delayed projects', count: '4', items: ['Website redesign', 'Mobile app update', 'Payments v2 rollout'] },
    { icon: 'git-merge', c: '#6E6E73', bg: 'rgba(255,255,255,0.42)', title: 'Team bottlenecks', count: '2', items: ['Backend → 4 teams waiting', 'Design → Frontend blocked'] },
    { icon: 'file-x', c: '#6B7280', bg: 'rgba(255,255,255,0.42)', title: 'Missing documentation', count: '6', items: ['Payments v2 API spec', 'SSO setup guide', 'Mobile 3.0 release notes'] },
    { icon: 'flame', c: '#1c1c1e', bg: 'rgba(255,255,255,0.42)', title: 'People overloaded', count: '9', items: ['Priya Nair 93%', 'Marcus Reed 92%', 'Jonas Weber 77%'] },
  ];
  const aiMsgItems = state.aiMsgs.map((m) => ({
    text: m.text, isAI: m.role === 'ai', isUser: m.role !== 'ai',
    wrap: m.role === 'ai' ? 'display:flex;gap:10px;align-items:flex-start;' : 'display:flex;gap:10px;align-items:flex-start;flex-direction:row-reverse;',
    bubble: (m.role === 'ai' ? 'max-width:84%;background:#F0F0F2;color:#27272a;border-radius:4px 16px 16px 16px;' : 'max-width:84%;background:#0F0F10;color:#fff;border-radius:16px 4px 16px 16px;') + 'padding:11px 14px;font-size:13px;line-height:1.5;',
  }));
  const aiPromptItems = ['What projects are at risk?', 'Who is overloaded this week?', 'Which teams are blocking releases?', 'Summarize frontend team today', 'Find missing documentation'].map((q) => ({ q, onClick: () => askAI(q) }));

  // TEAMS
  const teamsR = teams.map((tm) => ({ ...tm, hl: metaFor(tm.health), init: tm.name.slice(0, 2).toUpperCase(), color: avColor(tm.name), leadInit: initials(tm.lead), leadColor: avColor(tm.lead) }));
  const deps = depsData.map((d) => ({ ...d, sv: metaFor(d.status) }));

  // TASKS
  const tasksR = tasksData.map((tk) => ({ ...tk, st: metaFor(tk.status), pr: metaFor(tk.priority), init: initials(tk.assignee), color: avColor(tk.assignee), onClick: () => setState({ taskSel: tk }) }));
  const colNames = ['Backlog', 'In Progress', 'Review', 'Done'];
  const kanbanCols = colNames.map((name) => { const items = tasksR.filter((x) => x.status === name); return { name, count: items.length, items }; });
  const tv = state.taskView;
  const segT = (a) => 'font-size:13px;font-weight:500;padding:7px 16px;border-radius:9px;cursor:pointer;' + (a ? 'background:#0F0F10;color:#fff;' : 'color:#8E8E93;');
  const jsFirst = new Date(2026, 5, 1).getDay();
  const firstW = (jsFirst + 6) % 7;
  const cells = [];
  for (let i = 0; i < firstW; i++) cells.push(null);
  for (let d = 1; d <= 30; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  const calDays = cells.map((d) => ({
    day: d ? String(d) : '',
    items: d ? tasksR.filter((x) => { const m = /^(\d+) Jun/.exec(x.deadline); return m && +m[1] === d; }) : [],
  }));
  const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const ts = state.taskSel;
  const taskSelData = ts ? { ...ts, st: metaFor(ts.status), pr: metaFor(ts.priority), init: initials(ts.assignee), color: avColor(ts.assignee) } : {};

  return {
    accent,
    navItems, bottomItems,
    screenTitle: t[0], screenSub: t[1],
    teamCount: teams.length, projTotal: projectHealth.total,
    dDashboard: screen === 'dashboard' ? 'block' : 'none',
    dProjects: screen === 'projects' ? 'block' : 'none',
    dReleases: screen === 'releases' ? 'block' : 'none',
    dPeople: screen === 'people' ? 'block' : 'none',
    dAI: screen === 'ai' ? 'block' : 'none',
    dPlaceholder: built.includes(screen) ? 'none' : 'block',
    dTeams: screen === 'teams' ? 'block' : 'none',
    dTasks: screen === 'tasks' ? 'block' : 'none',
    teamsR, deps, kanbanCols, tasksR, calDays, weekdays, taskSelData,
    tKanbanDisp: tv === 'kanban' ? 'flex' : 'none', tTableDisp: tv === 'table' ? 'block' : 'none', tCalDisp: tv === 'calendar' ? 'block' : 'none',
    segKanban: segT(tv === 'kanban'), segTable: segT(tv === 'table'), segCal: segT(tv === 'calendar'),
    setKanban: () => setState({ taskView: 'kanban' }), setTaskTable: () => setState({ taskView: 'table' }), setCal: () => setState({ taskView: 'calendar' }),
    closeTask: () => setState({ taskSel: null }), dTaskModal: ts ? 'flex' : 'none',
    insights, workload, releases: releasesV, blockers,
    ph: projectHealth,
    rev: { total: '$14,331,440' },
    collapsed: state.collapsed ? 'true' : 'false',
    toggleSidebar: () => setState((s) => ({ collapsed: !s.collapsed })),
    goAI: () => go('ai'), goPeople: () => go('people'), goTeams: () => go('teams'), goReleases: () => go('releases'),
    projects, filterChips,
    projCardsDisp: pv === 'cards' ? 'block' : 'none', projTableDisp: pv === 'table' ? 'block' : 'none',
    cardsSegStyle: segStyle(pv === 'cards'), tableSegStyle: segStyle(pv === 'table'),
    setCards: () => setProjView('cards'), setTable: () => setProjView('table'),
    releasesFull, relSelData, relAffected, draftTeamChips, generatedR, generated,
    genCount: generatedR.length, draftCount: state.draftTeams.length, draftName: state.draftName,
    generateTasks, setDraftName,
    people, peopleStats, personR, dPersonDrawer: psSel ? 'flex' : 'none', selPersonClose: () => selPerson(null),
    aiCards, aiMsgItems, aiPromptItems,
  };
}
