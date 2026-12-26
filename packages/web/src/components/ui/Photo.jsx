import { uploadedSrcSet } from '../../lib/media.js'

// Responsive photo. Gallery photographs have 640px and 1080px WebP versions, so
// phones download a small file; photos uploaded in
// the website editor have a small and a full size. Others use the original URL.
const GALLERY = /^\/images\/gallery\/(DSC_\d+)\.jpe?g$/i

export default function Photo({ src, alt = '', sizes = '100vw', eager = false, className = '', ...rest }) {
  if (!src) return null
  const id = src.match(GALLERY)?.[1]
  return (
    <picture className="contents">
      {id && (
        <source
          className="hidden" // A visible source would take a grid cell of its own.
          type="image/webp"
          srcSet={`/images/gallery/${id}-640.webp 640w, /images/gallery/${id}-1080.webp 1080w`}
          sizes={sizes}
        />
      )}
      <img
        src={src}
        srcSet={uploadedSrcSet(src) || undefined}
        sizes={sizes}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
        className={className}
        {...rest}
      />
    </picture>
  )
}
