// ============================================================
// 邮箱：收件、未读、去重
// ============================================================

export function mailsOf(user) {
  if (!Array.isArray(user.mails)) user.mails = [];
  return user.mails;
}

export function unreadCount(user) {
  return mailsOf(user).filter((m) => !m.read).length;
}

// 推一封邮件；同 tag 的只发一次（防止每次刷新都刷屏）
export function pushMail(user, { from, fromName, subject, body, tag }) {
  const mails = mailsOf(user);
  if (tag) {
    if (!Array.isArray(user.mailTags)) user.mailTags = [];
    if (user.mailTags.includes(tag)) return false;
    user.mailTags.push(tag);
  }
  mails.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    from,
    fromName,
    subject,
    body,
    at: Date.now(),
    read: false,
  });
  // 最多留 50 封
  if (mails.length > 50) user.mails = mails.slice(-50);
  return true;
}

export function markAllRead(user) {
  let changed = false;
  for (const m of mailsOf(user)) {
    if (!m.read) {
      m.read = true;
      changed = true;
    }
  }
  return changed;
}
