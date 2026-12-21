// Responsive photo. Gallery photographs have 640px and 1080px WebP versions, so
// phones download a small file; anything else falls back to the original URL.
const GALLERY = /^\/images\/gallery\/(DSC_\d+)\.jpe?g$/i

export default function Photo({ src, alt = '', sizes = '100vw', eager = false, className = '', ...rest }) {
  const id = String(src || '').match(GALLERY)?.[1]
  return (
    <picture className="contents">
      {id && (
        <source
          type="image/webp"
          srcSet={`/images/gallery/${id}-640.webp 640w, /images/gallery/${id}-1080.webp 1080w`}
          sizes={sizes}
        />
      )}
      <img
        src={src}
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
