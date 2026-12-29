export function MentorDomainWatermark({ id }: { id: string }) {
  if (id === 'CDG-M01') {
    // Distributed Systems: interconnected node lattice & drafting compass arcs
    return (
      <svg
        className="mentors__watermark"
        viewBox="0 0 220 220"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="110" cy="110" r="82" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 6" />
        <circle cx="110" cy="110" r="56" stroke="currentColor" strokeWidth="1" />
        <path
          d="M42 74L110 42L178 74L178 146L110 178L42 146Z"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M42 74L110 110L178 74M110 42V178M42 146L110 110L178 146"
          stroke="currentColor"
          strokeWidth="1.1"
          opacity="0.7"
        />
        {[
          [110, 42],
          [178, 74],
          [178, 146],
          [110, 178],
          [42, 146],
          [42, 74],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="5" fill="currentColor" />
        ))}
      </svg>
    );
  }
  if (id === 'CDG-M02') {
    // Agentic AI: luminous thought-bulb fused with neural reasoning arcs
    return (
      <svg
        className="mentors__watermark"
        viewBox="0 0 220 220"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M84 148C66 135 56 116 56 96a54 54 0 1 1 108 0c0 20-10 39-28 52l-6 18H90Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M92 178h36M98 188h24" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path
          d="M78 96C86 76 102 68 110 68s24 8 32 28M76 116c12-10 26-14 34-14s22 4 34 14M110 68v80"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path d="M110 20v14M44 48l10 10M176 48l-10 10M28 96h14M178 96h14" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        {[
          [110, 68],
          [82, 96],
          [138, 96],
          [110, 102],
          [90, 124],
          [130, 124],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4" fill="currentColor" />
        ))}
      </svg>
    );
  }
  if (id === 'CDG-M03') {
    // Data & BI: ascending growth bars inside an editorial calibration ring
    return (
      <svg
        className="mentors__watermark"
        viewBox="0 0 220 220"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="110" cy="110" r="84" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 5" />
        <path d="M44 162H176M56 54V162" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        <rect x="72" y="130" width="16" height="32" rx="3" stroke="currentColor" strokeWidth="1.3" />
        <rect x="98" y="110" width="16" height="52" rx="3" stroke="currentColor" strokeWidth="1.3" />
        <rect x="124" y="88" width="16" height="74" rx="3" stroke="currentColor" strokeWidth="1.3" />
        <rect x="150" y="66" width="16" height="96" rx="3" stroke="currentColor" strokeWidth="1.3" />
        <path
          d="M68 122L106 98L132 76L160 52"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="160" cy="52" r="5" fill="currentColor" />
      </svg>
    );
  }
  // Platform Engineering: blueprint grid, compass caliper & precision gear arc
  return (
    <svg
      className="mentors__watermark"
      viewBox="0 0 220 220"
      fill="none"
      aria-hidden="true"
    >
      <rect x="42" y="42" width="136" height="136" rx="18" stroke="currentColor" strokeWidth="1.2" strokeDasharray="5 5" />
      <path d="M42 92H178M42 128H178M92 42V178M128 42V178" stroke="currentColor" strokeWidth="0.9" opacity="0.55" />
      <circle cx="110" cy="110" r="46" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="110" cy="110" r="24" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M110 50L158 154M110 50L62 154M74 134C96 144 124 144 146 134"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="110" cy="50" r="5.5" fill="currentColor" />
    </svg>
  );
}
