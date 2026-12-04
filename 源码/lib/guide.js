// ============================================================
// 新手引导：导师按玩家的进度发私信
// 每个 tag 只发一次，靠 user.mailTags 记录
// ============================================================

import { npcById, npcForRace } from "./npcs";
import { pushMail } from "./mail";
import { DARKNET_REQUIRE } from "./darknet";

export function syncGuideMails(user, store) {
  const ch = user?.character;
  if (!ch) return false;

  const npc = npcById(user.npcId) || npcForRace(ch.race);
  const points = user.stats?.points || 0;
  const owned = (user.owned || []).length;
  const progress = store.world?.progress || 0;

  let changed = false;
  const send = (tag, subject, body) => {
    if (pushMail(user, { from: npc.id, fromName: npc.name, subject, body, tag })) changed = true;
  };

  // 1. 刚建号
  send(
    "guide_hello",
    "你终于来了",
    `${ch.name}，我是${npc.name}。\n\n${npc.intro}\n\n先做一件事：打开「我的角色」，在四个城邦里挑一个站边。选完之后，你的名字才会被别人记住。`,
  );

  // 2. 还没入阵营
  if (!ch.faction) {
    send(
      "guide_faction",
      "还没选边？",
      `还没选边的人，在这儿连工钱都谈不拢。\n\n去「我的角色」挑一个城邦——灰穹有钱，熔巷有活，银狮庭有仗打，德维里亚有规矩。选错了也能改，但改了要付代价。`,
    );
  } else {
    // 3. 入了阵营但还没做过任务
    if (points === 0) {
      send(
        "guide_first_quest",
        "去工会拿第一单",
        `既然选了边，就该出去走走了。\n\n去「冒险家工会」看看，挑一单难度别太高的。记住：接单会扣行动点，交付的时候要掷一次骰子——你的六维决定成败。\n\n失败不丢人，丢的是行动点。`,
      );
    }
  }

  // 4. 赚到第一个任务点
  if (points > 0) {
    send(
      "guide_shop",
      "钱要花出去才有用",
      `你身上有钱了。\n\n去「行商」看看，买一件趁手的。装备会直接加在你的六维上——同样的任务，成功率会变。\n\n鼠标停在装备上，能看见换上去之后属性怎么变。`,
    );
  }

  // 5. 买过装备
  if (owned > 0) {
    send(
      "guide_tavern",
      "别只顾着干活",
      `这条街上的消息，一半是从「酒馆」里先传出来的。\n\n去说一句话，让别人知道你在。红名和白道在那儿坐同一张桌子。`,
    );
  }

  // 6. 够格进暗网
  if (points >= DARKNET_REQUIRE) {
    send(
      "guide_darknet",
      "有张纸条是你的",
      `你攒到 ${DARKNET_REQUIRE} 任务点了。这个数字在有些人眼里，说明你"能用"。\n\n「幽巷」的门会为你开。那里的活钱多，代价是通缉——想清楚再进。`,
    );
  }

  // 7. 世界推到了一半
  if (progress >= 50) {
    send(
      "guide_world50",
      "城里出了新的事",
      `世界往前挪了一步。井下九层那扇门，现在有人愿意花钱让人去关掉它。\n\n回工会看看，多了一单重的。`,
    );
  }

  return changed;
}
