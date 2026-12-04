import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { pullStore, readStore, getSessionPhone } from "../../lib/store";
import { COOKIE, currentYear, currentSeason, FACTIONS, DAYS_PER_YEAR } from "../../lib/world";
import { ADMIN_COOKIE, isAdmin } from "../../lib/admin";
import AdminLogin from "../../components/AdminLogin";
import AdminPanel from "../../components/AdminPanel";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const jar = await cookies();
  const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) redirect("/login");

  // 还没过口令 -> 显示口令页
  if (!isAdmin(jar.get(ADMIN_COOKIE)?.value)) {
    return <AdminLogin />;
  }

  await pullStore(); const store = readStore();
  const year = currentYear(store.world);

  const world = {
    year,
    season: currentSeason(store.world),
    daysPerYear: store.world.daysPerYear || DAYS_PER_YEAR,
    progress: store.world.progress || 0,
  };

  const players = Object.values(store.users || {})
    .filter((u) => u.character)
    .map((u) => ({
      phone: u.phone,
      name: u.character.name,
      race: u.character.raceName,
      age: year - u.character.birthYear,
      faction: FACTIONS.find((f) => f.id === u.character.faction)?.name || "未入阵营",
      gold: u.stats?.gold || 0,
      points: u.stats?.points || 0,
      ap: u.stats?.ap || 0,
    }))
    .sort((a, b) => b.points - a.points);

  return (
    <>
      <section className="hero" style={{ padding: "44px 0 8px" }}>
        <div className="kicker">管理者后台</div>
        <h1 style={{ fontSize: 36 }}>改数值的地方</h1>
        <p className="lead">
          这里看到的就是全部真实数据。改完记得点保存——玩家那边刷新立刻生效。
        </p>
      </section>

      <AdminPanel world={world} players={players} />
    </>
  );
}
