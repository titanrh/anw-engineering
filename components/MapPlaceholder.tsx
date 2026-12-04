/**
 * Minimal map placeholder for the Rabat design office.
 * Replace with a real map (embed or static image) when ready.
 */
export function MapPlaceholder({ label }: { label: string }) {
  return (
    <figure className="border hairline">
      <svg viewBox="0 0 400 240" className="h-52 w-full" role="img" aria-label={label}>
        <defs>
          <pattern id="mapgrid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M32 0H0V32" fill="none" stroke="#0A1F4B" strokeOpacity="0.08" />
          </pattern>
        </defs>
        <rect width="400" height="240" fill="#F3F4F8" />
        <rect width="400" height="240" fill="url(#mapgrid)" />
        <path
          d="M40 240 C120 185 150 150 210 112 C260 82 300 55 360 0"
          fill="none"
          stroke="#1A3A8A"
          strokeOpacity="0.3"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path d="M0 140 H400 M120 0 V240 M260 0 V240" stroke="#0A1F4B" strokeOpacity="0.12" strokeWidth="2" />
        <g transform="translate(200 120)">
          <circle r="22" fill="#1A3A8A" fillOpacity="0.1" />
          <circle r="5" fill="#1A3A8A" />
        </g>
      </svg>
      <figcaption className="border-t hairline px-4 py-3 font-mono text-small uppercase text-secondary">
        {label}
      </figcaption>
    </figure>
  )
}
