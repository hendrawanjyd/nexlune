export default function BackgroundPattern() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transform-gpu [contain:strict]"
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 65% 38% at 50% -5%, rgba(56, 189, 248, 0.14), transparent 70%), radial-gradient(ellipse 40% 35% at 95% 95%, rgba(56, 189, 248, 0.09), transparent 70%), radial-gradient(rgba(148, 155, 166, 0.12) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 100% 100%, 32px 32px",
        }}
      />

      <svg
        viewBox="0 0 1440 1024"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="ribbonPrimary" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EAECEF" stopOpacity="0.045" />
            <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#EAECEF" stopOpacity="0.015" />
          </linearGradient>
          <linearGradient id="ribbonSecondary" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.055" />
            <stop offset="55%" stopColor="#EAECEF" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#121316" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M-180 120 C 160 -80, 420 260, 740 180 C 1060 100, 1220 -90, 1620 90"
          stroke="url(#ribbonPrimary)"
          strokeWidth="120"
          strokeLinecap="round"
        />

        <path
          d="M-140 520 C 200 320, 520 680, 880 540 C 1180 420, 1340 240, 1620 380"
          stroke="url(#ribbonSecondary)"
          strokeWidth="95"
          strokeLinecap="round"
        />

        <path
          d="M-160 880 C 240 700, 560 980, 960 840 C 1240 740, 1380 620, 1620 760"
          stroke="url(#ribbonPrimary)"
          strokeWidth="110"
          strokeLinecap="round"
        />

        <circle
          cx="1180"
          cy="220"
          r="290"
          stroke="#EAECEF"
          strokeOpacity="0.03"
          strokeWidth="52"
        />

        <circle
          cx="220"
          cy="780"
          r="340"
          stroke="#38BDF8"
          strokeOpacity="0.03"
          strokeWidth="44"
        />
      </svg>
    </div>
  );
}