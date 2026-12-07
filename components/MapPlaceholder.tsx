import Image from 'next/image'
import { isSecureExternalUrl, siteConfig } from '@/lib/site'

/**
 * Static map preview for the Rabat design office, linking to Google Maps.
 */
export function MapPlaceholder({ label }: { label: string }) {
  const mapUrl = isSecureExternalUrl(siteConfig.address.mapUrl) ? siteConfig.address.mapUrl : undefined
  const preview = (
    <div className="relative h-52 w-full overflow-hidden bg-mist">
      <Image
        src="/images/rabat-map.jpg"
        alt={label}
        fill
        sizes="(min-width: 1024px) 460px, 100vw"
        className="object-cover object-[50%_38%]"
      />
    </div>
  )

  return (
    <figure className="border hairline">
      {mapUrl ? (
        <a
          href={mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block transition-opacity duration-150 hover:opacity-95"
        >
          {preview}
        </a>
      ) : (
        preview
      )}
      <figcaption className="border-t hairline px-4 py-3 font-mono text-small uppercase text-secondary">
        {label}
      </figcaption>
    </figure>
  )
}
