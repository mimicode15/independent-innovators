import ShipItBadge from "./ShipItBadge";
import IdeaGardenBadge from "./IdeaGardenBadge";
import CrewFoundBadge from "./CrewFoundBadge";
import BuildStreakBadge from "./BuildStreakBadge";
import ClubUnlockedBadge from "./ClubUnlockedBadge";

const DEFAULT_BADGES = [
  { id: "ship_it", earned: false, private: false, how: "Publish your first project in the directory.", value: 0 },
  { id: "idea_garden", earned: false, private: false, how: "Grow an idea in the Idea Garden to 10+ upvotes.", value: 0 },
  { id: "crew_found", earned: false, private: false, how: "Join or start at least one public club.", value: 0 },
  { id: "build_streak", earned: false, private: true, how: "Post or update a project, blog, idea, or tracker 3 days in a row. Private — only you see this.", value: 0 },
  { id: "club_unlocked", earned: false, private: true, how: "Unlock an invite-only club with 3+ members. Private — only you see this.", value: 0 },
];

export default function BadgeGrid({ badges, size = 128, publicOnly = false }) {
  if (publicOnly) {
    const earnedList = Array.isArray(badges)
      ? badges.filter((b) => b.earned)
      : [];
    if (earnedList.length === 0) return null;
    const byId = Object.fromEntries(earnedList.map((b) => [b.id, b]));
    return (
      <div className="flex flex-wrap gap-6">
        {byId.ship_it && <ShipItBadge earned size={size} />}
        {byId.idea_garden && <IdeaGardenBadge earned size={size} />}
        {byId.crew_found && <CrewFoundBadge earned size={size} />}
      </div>
    );
  }

  const list =
    Array.isArray(badges) && badges.length > 0 ? badges : DEFAULT_BADGES;
  const byId = Object.fromEntries(list.map((b) => [b.id, b]));

  return (
    <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
      <ShipItBadge
        earned={!!byId.ship_it?.earned}
        how={byId.ship_it?.how}
        size={size}
      />
      <IdeaGardenBadge
        earned={!!byId.idea_garden?.earned}
        how={byId.idea_garden?.how}
        size={size}
      />
      <CrewFoundBadge
        earned={!!byId.crew_found?.earned}
        how={byId.crew_found?.how}
        size={size}
      />
      <BuildStreakBadge
        earned={!!byId.build_streak?.earned}
        isPrivate
        days={byId.build_streak?.value || 3}
        how={byId.build_streak?.how}
        size={size}
      />
      <ClubUnlockedBadge
        earned={!!byId.club_unlocked?.earned}
        isPrivate
        how={byId.club_unlocked?.how}
        size={size}
      />
    </div>
  );
}
