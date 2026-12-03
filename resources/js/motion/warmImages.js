/**
 * Fetches and decodes a section's photos about one screen before the section scrolls into view.
 *
 * Lazy images otherwise load and decode at the moment they appear, which shows up as a brief
 * hitch mid-scroll (most visibly in the pinned project reel, whose cards sit off to the side).
 * Decoding ahead keeps the scroll itself free of that work.
 */
export function warmUpcomingImages(root = document.querySelector('main')) {
  if (!root || !('IntersectionObserver' in window)) return () => {}

  const warm = (img) => {
    if (img.dataset.warmed) return
    img.dataset.warmed = '1'
    if (img.loading === 'lazy') img.loading = 'eager'
    const decode = () => img.decode?.().catch(() => {})
    if (img.complete && img.naturalWidth) decode()
    else img.addEventListener('load', decode, { once: true })
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      observer.unobserve(entry.target)
      entry.target.querySelectorAll('img').forEach(warm)
    })
  }, { rootMargin: '110% 0px 110% 0px' })

  Array.from(root.children).forEach((section) => observer.observe(section))
  return () => observer.disconnect()
}
