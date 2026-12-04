// ============================================================
// 世界状态：全服共享的进度、阶段、每日事件
// 想改世界怎么演变，只改这个文件
// ============================================================

export const PROGRESS_MAX = 100; // 数值：世界进度条满值

// 数值：每完成一条"世界任务"，世界进度加多少 = 任务点 ÷ 这个数
// 现在 10：一条 80 点的世界任务推进 8 点，大约 12 条推满
export const PROGRESS_DIVISOR = 10;

// ------------------------------------------------------------
// 阶段：进度到哪一档，首页说哪句话
// ------------------------------------------------------------
export const STAGES = [
  {
    at: 0,
    name: "起火",
    text: "第七抽能站还在冒烟。灰穹说是一次事故，熔巷说不是。",
  },
  {
    at: 25,
    name: "传开",
    text: "锤声从井下一直传到上城。有人开始打听，是谁在查这件事。",
  },
  {
    at: 50,
    name: "开门",
    text: "议会第一次开了门。门口站着的人，比里面坐着的人多。",
  },
  {
    at: 75,
    name: "动摇",
    text: "有人开始销毁账本，也有人开始抄写副本。两边都在抢时间。",
  },
  {
    at: 100,
    name: "落幕",
    text: "这一期结束了。火会烧到别的地方去，但烧过的地方会留下灰。",
  },
];

export function stageOf(progress) {
  let cur = STAGES[0];
  for (const s of STAGES) {
    if (progress >= s.at) cur = s;
  }
  return cur;
}

export function nextStageOf(progress) {
  for (const s of STAGES) {
    if (progress < s.at) return s;
  }
  return null;
}

// ------------------------------------------------------------
// 每日事件：全服每天同一条（按日期取模，不用存库）
// target 指影响哪类任务："全部" / "世界" / "阵营" / "委托"
// chance 是成功率的加减（0.05 = +5%）
// ------------------------------------------------------------
export const DAILY_EVENTS = [
  {
    id: "blackout",
    title: "熔巷又断电了",
    desc: "三个街区整夜没灯，工坊停工。工艺类的活今天不好干。",
    target: "世界",
    chance: -0.05,
  },
  {
    id: "calmsea",
    title: "港口风平浪静",
    desc: "没有风，也没有检查。今天在码头说话的人，气氛比平时好。",
    target: "阵营",
    chance: 0.05,
  },
  {
    id: "rain",
    title: "下了一整天的雨",
    desc: "山道泥泞，脚印留不住。找人、追人的活今天都难一点。",
    target: "委托",
    chance: -0.05,
  },
  {
    id: "bounty",
    title: "行会发了赏钱",
    desc: "工会账房今天心情好，据说上面拨了一笔款子。",
    target: "全部",
    chance: 0.03,
  },
  {
    id: "audit",
    title: "议会在查账",
    desc: "上城的人来了三个，坐在工会门口记名字。今天没人敢接私活。",
    target: "委托",
    chance: -0.08,
  },
  {
    id: "ash",
    title: "火山灰飘了半城",
    desc: "眼睛睁不开，鼻子也不通。今天看东西都模糊。",
    target: "全部",
    chance: -0.03,
  },
  {
    id: "goodday",
    title: "难得的好日子",
    desc: "太阳出来了，集市也开了。做什么都顺手。",
    target: "全部",
    chance: 0.05,
  },
];

// 数值：今天是第几天（用它挑当日事件，保证全服同一条）
export function dayIndex() {
  return Math.floor(Date.now() / 86400000);
}

export function todayEvent() {
  return DAILY_EVENTS[dayIndex() % DAILY_EVENTS.length];
}

// 数值：这条事件对某个任务的成功率影响
export function eventBonus(event, task) {
  if (!event) return 0;
  if (event.target === "全部" || event.target === task.kind) return event.chance;
  return 0;
}
