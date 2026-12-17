import Image from 'next/image'
import { isSecureExternalUrl, siteConfig } from '@/lib/site'
import { NewTabNote } from './ExternalLink'

/**
 * Static map preview for the Rabat design office, linking to Google Maps.
 * The map eases in on hover.
 */
export function MapPlaceholder({ label, newTabLabel }: { label: string; newTabLabel: string }) {
  const mapUrl = isSecureExternalUrl(siteConfig.address.mapUrl) ? siteConfig.address.mapUrl : undefined
  const preview = (
    <div className="relative h-56 w-full overflow-hidden bg-surface-raised">
      <Image
        src="/images/rabat-map.jpg"
        alt={label}
        fill
        sizes="(min-width: 1024px) 460px, 100vw"
        className="object-cover object-[50%_38%] transition-transform duration-700 ease-out group-hover:scale-105"
      />
    </div>
  )

  return (
    <figure className="group overflow-hidden rounded-panel border border-line">
      {mapUrl ? (
        <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="block">
          {preview}
          <NewTabNote label={newTabLabel} />
        </a>
      ) : (
        preview
      )}
      <figcaption className="border-t border-line bg-surface-raised px-5 py-3 text-small text-fg-muted">{label}</figcaption>
    </figure>
  )
}
