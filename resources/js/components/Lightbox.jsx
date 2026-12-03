import { useEffect, useRef, useState } from 'react'
import { ArrowRightLong, CloseIcon } from './ui/Icons'
import './Lightbox.css'
import { useT } from '../lib/i18n'

// Small photos are capped at a gentle upscale so they never look soft.
const MAX_UPSCALE = 1.6

/** Full-screen photo viewer. With `title` (a gallery collection) it also shows a thumbnail strip. */
export default function Lightbox({ items, index, onClose, onNavigate, title }) {
  const t = useT()
  const dialogRef = useRef(null)
  const [size, setSize] = useState(null)
  const open = index >= 0 && index < items.length

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const item = open ? items[index] : null
  const strip = Boolean(title) && items.length > 1
  const stripRef = useRef(null)

  // Keep the current thumbnail centred in the strip.
  useEffect(() => {
    const list = stripRef.current
    const thumb = list?.children[index]
    if (!list || !thumb) return
    list.scrollTo({ left: thumb.offsetLeft - (list.clientWidth - thumb.offsetWidth) / 2, behavior: 'smooth' })
  }, [index, open])
  const go = (step) => onNavigate((index + step + items.length) % items.length)

  const handleKeyDown = (event) => {
    if (!open) return
    if (event.key === 'ArrowRight') { event.preventDefault(); go(1) }
    if (event.key === 'ArrowLeft') { event.preventDefault(); go(-1) }
  }

  return (
    <dialog
      className={`lightbox${strip ? ' has-strip' : ''}`}
      ref={dialogRef}
      aria-label={t("Photo viewer")}
      onClose={onClose}
      onKeyDown={handleKeyDown}
      onClick={(event) => { if (event.target === event.currentTarget) onClose() }}
    >
      <button type="button" className="lightbox__close" onClick={onClose}>
        <CloseIcon /><span className="visually-hidden">{t("Close")}</span>
      </button>
      {items.length > 1 && (
        <>
          <button type="button" className="lightbox__nav lightbox__nav--prev" onClick={() => go(-1)}>
            <ArrowRightLong /><span className="visually-hidden">{t("Previous photo")}</span>
          </button>
          <button type="button" className="lightbox__nav lightbox__nav--next" onClick={() => go(1)}>
            <ArrowRightLong /><span className="visually-hidden">{t("Next photo")}</span>
          </button>
        </>
      )}
      {item && (
        <figure
          className="lightbox__figure"
          style={size ? { width: `min(${Math.round(size.w * MAX_UPSCALE)}px, 88vw, ${((strip ? 66 : 78) * size.w / size.h).toFixed(1)}vh)` } : undefined}
        >
          <div className="lightbox__media">
            <img
              src={item.src}
              alt={item.caption}
              onLoad={(event) => setSize({ w: event.currentTarget.naturalWidth, h: event.currentTarget.naturalHeight })}
            />
          </div>
          <figcaption>
            <span className="lightbox__caption">
              {title && <small>{title}</small>}
              {item.caption}
            </span>
            <span>{index + 1} / {items.length}</span>
          </figcaption>
        </figure>
      )}
      {open && strip && (
        <ol className="lightbox__strip" ref={stripRef}>
          {items.map((thumb, i) => (
            <li key={thumb.src}>
              <button type="button" className={i === index ? 'is-current' : undefined} aria-current={i === index ? 'true' : undefined} onClick={() => onNavigate(i)}>
                <img src={thumb.src} alt="" loading="lazy" decoding="async" />
                <span className="visually-hidden">{thumb.caption}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </dialog>
  )
}
