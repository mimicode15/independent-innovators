export default function StickerArt({ id, size = 56 }) {
  switch (id) {
    case "indie_100":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" fill="#ffc857" stroke="#1f2d2d" strokeWidth="2.5" />
          <rect x="20" y="12" width="24" height="22" rx="3" fill="#117a7a" stroke="#1f2d2d" strokeWidth="2.2" />
          <rect x="25" y="12" width="12" height="8" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2" />
          <rect x="24" y="24" width="16" height="8" rx="1" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="2" />
          <text x="32" y="49" textAnchor="middle" fontFamily="Comfortaa, sans-serif" fontWeight="700" fontSize="9.5" fill="#1f2d2d">
            100% INDIE
          </text>
        </svg>
      );
    case "spark_star":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <path d="M32 4 L39 25 L60 32 L39 39 L32 60 L25 39 L4 32 L25 25 Z" fill="#ff6b5b" stroke="#1f2d2d" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="28" cy="30" r="2.2" fill="#1f2d2d" />
          <circle cx="36" cy="30" r="2.2" fill="#1f2d2d" />
          <path d="M29 36 Q32 39 35 36" fill="none" stroke="#1f2d2d" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "wrench_gear":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="26" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="14" fill="#ffc857" stroke="#1f2d2d" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="6" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="2.3" />
          <path d="M32 10 V17 M32 47 V54 M10 32 H17 M47 32 H54" stroke="#1f2d2d" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case "ship_it":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#ffc857" stroke="#1f2d2d" strokeWidth="2.5" />
          <rect x="18" y="16" width="28" height="32" rx="4" fill="#117a7a" stroke="#1f2d2d" strokeWidth="2.3" />
          <rect x="24" y="16" width="16" height="10" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2" />
          <rect x="22" y="30" width="20" height="14" rx="2" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="2" />
          <circle cx="28" cy="36" r="1.8" fill="#1f2d2d" />
          <circle cx="36" cy="36" r="1.8" fill="#1f2d2d" />
          <path d="M29 40 Q32 43 35 40" fill="none" stroke="#1f2d2d" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "idea_garden":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <rect x="5" y="5" width="54" height="54" rx="14" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.5" />
          <circle cx="32" cy="28" r="12" fill="#ffc857" stroke="#1f2d2d" strokeWidth="2.3" />
          <path d="M32 16 C34 10 42 8 46 11 C44 17 38 18 32 16 Z" fill="#117a7a" stroke="#1f2d2d" strokeWidth="2" />
          <path d="M23 41 H41 L38 52 H26 Z" fill="#ff6b5b" stroke="#1f2d2d" strokeWidth="2.3" strokeLinejoin="round" />
        </svg>
      );
    case "crew_found":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#ff6b5b" stroke="#1f2d2d" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="22" fill="#fff6e8" stroke="#1f2d2d" strokeWidth="2.2" />
          <path d="M20 42 C20 30 26 22 31 22 L31 44 Z" fill="#ffc857" stroke="#1f2d2d" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M44 42 C44 30 38 22 33 22 L33 44 Z" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    case "build_streak":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <rect x="5" y="5" width="54" height="54" rx="14" fill="#117a7a" stroke="#1f2d2d" strokeWidth="2.5" />
          <path d="M32 11 C41 21 48 29 46 42 C45 50 40 54 32 54 C24 54 19 50 18 42 C17 30 26 22 32 11 Z" fill="#ff6b5b" stroke="#1f2d2d" strokeWidth="2.3" />
          <circle cx="27" cy="34" r="5" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2" />
          <circle cx="37" cy="34" r="5" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2" />
        </svg>
      );
    case "club_unlocked":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#bfe6e1" stroke="#1f2d2d" strokeWidth="2.5" />
          <rect x="14" y="28" width="36" height="22" rx="4" fill="#117a7a" stroke="#1f2d2d" strokeWidth="2.3" />
          <path d="M16 28 L48 28 L44 20 L20 20 Z" fill="#ff6b5b" stroke="#1f2d2d" strokeWidth="2.3" />
          <rect x="28" y="32" width="8" height="8" rx="2" fill="#ffc857" stroke="#1f2d2d" strokeWidth="2" />
        </svg>
      );
    default:
      return null;
  }
}
