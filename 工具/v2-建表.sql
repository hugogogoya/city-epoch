-- ============================================================
-- 城邦纪元 · v2 数据结构
-- 在 Supabase → SQL Editor 里整段运行
-- 拆成 8 张表：world / users / characters / quests / mails / messages / bounties / sessions
-- 旧表 store 先留着（v2 切换完成前当备份，不要删）
-- ============================================================

-- ---------- 世界：永远只有一行 ----------
create table if not exists public.world (
  id             text primary key default 'main',
  base_year      int     not null default 121,
  launch_at      bigint  not null,
  season         int     not null default 1,
  progress       numeric not null default 0,
  settled_season int     not null default 1,
  updated_at     timestamptz not null default now()
);

-- ---------- 玩家：一行一个人 ----------
create table if not exists public.users (
  phone      text primary key,
  npc_id     text,
  wanted     int  not null default 0,
  ap         int  not null default 20,
  ap_at      bigint not null default 0,
  points     int  not null default 0,
  gold       int  not null default 0,
  mail_tags  jsonb not null default '[]'::jsonb,
  created_at bigint
);

-- ---------- 角色：一个人一个 ----------
create table if not exists public.characters (
  phone       text primary key references public.users(phone) on delete cascade,
  name        text not null,
  race        text not null,
  race_name   text,
  gender      text,
  birth_year  int,
  start_age   int,
  birth_month int,
  birth_day   int,
  avatar      text,
  attrs       jsonb not null default '{}'::jsonb,
  faction     text,
  created_at  bigint
);

-- ---------- 任务状态：一个人 × 一个任务 ----------
create table if not exists public.quests (
  phone       text not null references public.users(phone) on delete cascade,
  task_id     int  not null,
  status      text not null,
  accepted_at bigint,
  done_at     bigint,
  primary key (phone, task_id)
);

-- ---------- 信件 ----------
create table if not exists public.mails (
  id        text primary key,
  phone     text not null references public.users(phone) on delete cascade,
  from_id   text,
  from_name text,
  subject   text,
  body      text,
  tag       text,
  is_read   boolean not null default false,
  at        bigint not null
);

-- ---------- 酒馆留言 ----------
create table if not exists public.messages (
  id      text primary key,
  phone   text not null,
  name    text,
  race    text,
  content text not null,
  at      bigint not null
);

-- ---------- 悬赏 ----------
create table if not exists public.bounties (
  id           text primary key,
  target_phone text not null,
  target_name  text,
  by_phone     text not null,
  by_name      text,
  reward       int  not null,
  status       text not null default 'open',
  taker_phone  text,
  at           bigint not null
);

-- ---------- 登录会话 ----------
create table if not exists public.sessions (
  sid   text primary key,
  phone text not null,
  exp   bigint
);

-- ---------- 索引：这几个字段会被反复排序/查询 ----------
create index if not exists users_points_idx   on public.users (points desc);
create index if not exists messages_at_idx    on public.messages (at desc);
create index if not exists mails_phone_idx    on public.mails (phone, at desc);
create index if not exists quests_phone_idx   on public.quests (phone);
create index if not exists bounties_status_idx on public.bounties (status);

-- ---------- 权限：先关 RLS，让服务端用 anon key 能读写 ----------
alter table public.world      disable row level security;
alter table public.users      disable row level security;
alter table public.characters disable row level security;
alter table public.quests     disable row level security;
alter table public.mails      disable row level security;
alter table public.messages   disable row level security;
alter table public.bounties   disable row level security;
alter table public.sessions   disable row level security;

grant select, insert, update, delete
  on public.world, public.users, public.characters, public.quests,
     public.mails, public.messages, public.bounties, public.sessions
  to anon, authenticated;

-- 完成。跑完应该显示 Success. No rows returned
