-- ============================================================
-- 城邦纪元 · v2 补丁：给 characters 表加装备字段
-- 原因：拆表时漏了 owned / equipped，导致买装备后"钱扣了但装备没存下来"
-- 在 Supabase → SQL Editor 里整段运行
-- ============================================================

alter table public.characters
  add column if not exists owned jsonb not null default '[]'::jsonb;

alter table public.characters
  add column if not exists equipped jsonb not null default '{}'::jsonb;

-- 完成。跑完应该显示 Success. No rows returned
