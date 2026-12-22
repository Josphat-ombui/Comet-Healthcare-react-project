/** Responsive versions exist for the photographs in the gallery folder. */
export function gallerySlide(slide) {
  const { image, alt, focus } = slide
  const id = image.match(/^\/images\/gallery\/(DSC_\d+)\.jpe?g$/i)?.[1]
  return {
    id: id || image,
    src: image,
    srcSet: id
      ? `/images/hero-slider/${id}-640.webp 640w, /images/hero-slider/${id}-1080.webp 1080w, /images/hero-slider/${id}-1600.webp 1600w`
      : uploadedSrcSet(image),
    sizes: '100vw',
    alt,
    position: focus || 'center',
  }
}

/** Photos uploaded in the editor are kept in a full and a small size. */
export function uploadedSrcSet(src) {
  return /^\/api\/content\/photos\/[\w-]+$/.test(src) ? `${src}?size=small 800w, ${src} 1600w` : ''
}

/** A small version for lists and pickers. */
export function thumbnail(src) {
  if (/^\/images\/gallery\/DSC_\d+\.jpe?g$/i.test(src)) return src.replace(/\.jpe?g$/i, '-640.webp')
  return uploadedSrcSet(src) ? `${src}?size=small` : src
}
