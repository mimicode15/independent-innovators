import ShipItBadge from "./ShipItBadge";
import IdeaGardenBadge from "./IdeaGardenBadge";
import CrewFoundBadge from "./CrewFoundBadge";
import BuildStreakBadge from "./BuildStreakBadge";
import ClubUnlockedBadge from "./ClubUnlockedBadge";

const DEFAULT_BADGES = [
  { id: "ship_it", earned: false, how: "Publish your first project in the directory.", value: 0 },
  { id: "idea_garden", earned: false, how: "Grow an idea in the Idea Garden to 10+ upvotes.", value: 0 },
  { id: "crew_found", earned: false, how: "Join or start at least one club.", value: 0 },
  { id: "build_streak", earned: false, how: "Post or update a project, blog, idea, or tracker 3 days in a row.", value: 0 },
  { id: "club_unlocked", earned: false, how: "Unlock an invite-only club with 3+ members.", value: 0 },
];

export default function BadgeGrid({ badges, size = 112 }) {
  const list = Array.isArray(badges) && badges.length > 0 ? badges : DEFAULT_BADGES;
  const byId = Object.fromEntries(list.map((b) => [b.id, b]));

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      <ShipItBadge earned={!!byId.ship_it?.earned} how={byId.ship_it?.how} size={size} />
      <IdeaGardenBadge earned={!!byId.idea_garden?.earned} how={byId.idea_garden?.how} size={size} />
      <CrewFoundBadge earned={!!byId.crew_found?.earned} how={byId.crew_found?.how} size={size} />
      <BuildStreakBadge
        earned={!!byId.build_streak?.earned}
        days={byId.build_streak?.value || 3}
        how={byId.build_streak?.how}
        size={size}
      />
      <ClubUnlockedBadge earned={!!byId.club_unlocked?.earned} how={byId.club_unlocked?.how} size={size} />
    </div>
  );
}
