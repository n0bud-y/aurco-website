import { useLayoutEffect, useRef, useState } from 'react'
import { Head } from '@inertiajs/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useContent } from '../content/useContent'
import { prefersReducedMotion } from '../motion/config'
import { scrollToElement } from '../motion/smoothScroll'
import PageHero from '../components/PageHero'
import Lightbox from '../components/Lightbox'
import SectionHeading from '../components/ui/SectionHeading'
import SectionNav from '../components/ui/SectionNav'
import { ArrowRightLong } from '../components/ui/Icons'
import './Gallery.css'
import { useT } from '../lib/i18n'

gsap.registerPlugin(ScrollTrigger)

// Each collection shows one full mosaic block first; the rest open with "Show all".
const PREVIEW = 8
const pad = (n) => String(n).padStart(2, '0')
const sectionId = (collection) => `collection-${collection.id}`

/** Collection index cards: the first is a large feature, the last row is stretched to stay full. */
function indexSpan(i, n) {
  if (i === 0) return ' is-feature'
  const rest = n - 5
  if (i < 5 || rest <= 0) return ''
  const k = rest % 4
  const lastRow = n - k
  if (!k || i < lastRow) return ''
  if (k === 1) return ' span-4'
  if (k === 2) return ' span-2'
  return i === lastRow ? ' span-2' : ''
}

/** Mosaic rhythm, repeated every 8 photos: big, tall and regular tiles that fill a 4-column grid. */
function tileShape(i) {
  const step = i % 8
  if (step === 0 || step === 5) return ' is-big'
  if (step === 2 || step === 6) return ' is-tall'
  return ''
}

const goTo = (id) => (event) => {
  const target = document.getElementById(id)
  if (!target) return
  event.preventDefault()
  scrollToElement(target)
}

function Collection({ collection, number, onOpen }) {
  const t = useT()
  const [expanded, setExpanded] = useState(false)
  const gridRef = useRef(null)
  const sectionRef = useRef(null)
  const { items } = collection
  const shown = expanded ? items : items.slice(0, PREVIEW)

  // Photos rise in with a mask wipe as each row reaches the viewport.
  useLayoutEffect(() => {
    if (prefersReducedMotion() || !gridRef.current) return undefined
    const ctx = gsap.context(() => {
      const tiles = gsap.utils.toArray(gridRef.current.querySelectorAll('.gallery-mosaic__item'))
      gsap.set(tiles, { y: 70, opacity: 0, clipPath: 'inset(22% 0% 0% 0%)' })
      ScrollTrigger.batch(tiles, {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, { y: 0, opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, stagger: 0.09, ease: 'power3.out', overwrite: true })
          gsap.fromTo(batch.map((tile) => tile.querySelector('img')), { scale: 1.25 }, { scale: 1, duration: 1.6, stagger: 0.09, ease: 'power3.out' })
        },
      })
    }, gridRef)
    return () => ctx.revert()
  }, [])

  // Newly revealed photos after "Show all".
  useLayoutEffect(() => {
    if (!expanded || prefersReducedMotion() || !gridRef.current) return
    const added = Array.from(gridRef.current.children).slice(PREVIEW)
    gsap.fromTo(added, { y: 50, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.9, stagger: 0.035, ease: 'power3.out', clearProps: 'transform',
      onComplete: () => ScrollTrigger.refresh(),
    })
  }, [expanded])

  const toggle = () => {
    if (expanded) {
      setExpanded(false)
      requestAnimationFrame(() => { ScrollTrigger.refresh(); if (sectionRef.current) scrollToElement(sectionRef.current) })
    } else {
      setExpanded(true)
    }
  }

  const titleId = `${sectionId(collection)}-title`

  return (
    <section className={`gallery-chapter section${number % 2 === 0 ? ' section--pink' : ''}`} id={sectionId(collection)} ref={sectionRef} aria-labelledby={titleId}>
      <div className="container">
        <header className="gallery-chapter__head">
          <span className="gallery-chapter__num" aria-hidden="true" data-reveal="right">{pad(number)}</span>
          <div className="gallery-chapter__titles">
            <p className="eyebrow" data-reveal="up">{t('Collection {number}', { number: pad(number) })}</p>
            <h2 className="heading-2" id={titleId} data-anim="lines">{collection.title}</h2>
          </div>
          <div className="gallery-chapter__aside" data-reveal="up" data-reveal-delay="120">
            {collection.text && <p className="gallery-chapter__text">{collection.text}</p>}
            <div className="gallery-chapter__tools">
              <span className="gallery-chapter__count"><strong>{items.length}</strong> {t('photos')}</span>
              <button type="button" className="gallery-chapter__play" onClick={() => onOpen(0)}>
                <span className="gallery-chapter__play-icon" aria-hidden="true" />
                {t('View as slideshow')}
              </button>
            </div>
          </div>
        </header>

        <ul className="gallery-mosaic" ref={gridRef}>
          {shown.map((item, i) => (
            <li className={`gallery-mosaic__item${tileShape(i)}`} key={item.src}>
              <button type="button" className="gallery__tile" onClick={() => onOpen(i)}>
                <img src={item.src} alt="" loading="lazy" decoding="async" />
                <span className="gallery__meta">
                  <span className="gallery__index">{pad(i + 1)}</span>
                  <span className="gallery__caption">{item.caption}</span>
                </span>
                <span className="gallery__zoom" aria-hidden="true">+</span>
                <span className="visually-hidden">{t('Open larger photo')}: {item.caption}</span>
              </button>
            </li>
          ))}
        </ul>

        {items.length > PREVIEW && (
          <div className="gallery-chapter__more">
            <button type="button" className="gallery-chapter__more-btn" onClick={toggle} aria-expanded={expanded}>
              <span>{expanded ? t('Show fewer photos') : t('Show all {count} photos', { count: items.length })}</span>
              <ArrowRightLong aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

export default function Gallery() {
  const t = useT()
  const { galleryPage } = useContent()
  const collections = galleryPage.collections ?? []
  const total = collections.reduce((sum, collection) => sum + collection.items.length, 0)
  const [viewer, setViewer] = useState({ id: null, index: -1 })
  const open = collections.find((collection) => collection.id === viewer.id)

  return (
    <>
      <Head title={t('Gallery')} />
      <PageHero
        title={galleryPage.hero.title}
        text={galleryPage.hero.text}
        crumb={t('Gallery')}
        image={collections[0]?.items[1]?.src ?? galleryPage.items[0]?.src}
      >
        <ul className="gallery-hero-stats">
          <li><strong>{total}</strong> {t('photos')}</li>
          <li><strong>{collections.length}</strong> {t('collections')}</li>
        </ul>
      </PageHero>

      {/* Collection index: one card per discipline, linking to its chapter below */}
      <section className="section gallery-index" aria-labelledby="gallery-title">
        <div className="container">
          <SectionHeading id="gallery-title" eyebrow={galleryPage.eyebrow} title={galleryPage.title} text={galleryPage.text} />
          <ul className="gallery-index__grid">
            {collections.map((collection, i) => (
              <li className={`gallery-index__item${indexSpan(i, collections.length)}`} key={collection.id} data-reveal="up" data-reveal-delay={String((i % 4) * 90)}>
                <a className="gallery-index__card" href={`#${sectionId(collection)}`} onClick={goTo(sectionId(collection))}>
                  <img src={collection.items[0]?.src} alt="" loading="lazy" decoding="async" />
                  <span className="gallery-index__num">{pad(i + 1)}</span>
                  <span className="gallery-index__count">{t('{count} photos', { count: collection.items.length })}</span>
                  <span className="gallery-index__body">
                    <span className="gallery-index__title">{collection.title}</span>
                    {collection.text && <span className="gallery-index__text">{collection.text}</span>}
                  </span>
                  <span className="gallery-index__arrow" aria-hidden="true"><ArrowRightLong /></span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <SectionNav items={collections.map((c) => ({ id: sectionId(c), label: c.title }))} label={t('Jump to a collection')} />

      {collections.map((collection, i) => (
        <Collection
          key={collection.id}
          collection={collection}
          number={i + 1}
          onOpen={(index) => setViewer({ id: collection.id, index })}
        />
      ))}

      <Lightbox
        items={open?.items ?? []}
        index={open ? viewer.index : -1}
        title={open?.title}
        onClose={() => setViewer({ id: null, index: -1 })}
        onNavigate={(index) => setViewer((v) => ({ ...v, index }))}
      />
    </>
  )
}
