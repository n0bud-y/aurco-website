import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useContent } from '../content/useContent'
import { prefersReducedMotion } from '../motion/config'
import SectionHeading from './ui/SectionHeading'
import { ArrowRightLong, Star } from './ui/Icons'
import { useLocale, useT } from '../lib/i18n'
import './Testimonials.css'

gsap.registerPlugin(ScrollTrigger, SplitText)
const pad = (n) => String(n).padStart(2, '0')

const DURATION = 8000

/** One large quote at a time, cycling automatically; pauses while hovered or focused. */
export default function Testimonials() {
  const t = useT()
  const { testimonials } = useContent()
  const rtl = useLocale() === 'ar'
  const items = testimonials.items
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const quoteRef = useRef(null)
  const barRef = useRef(null)
  const stageRef = useRef(null)
  const countRef = useRef(null)

  const go = useCallback((step) => setIndex((i) => (i + step + items.length) % items.length), [items.length])

  // The stage grows into place as it scrolls up, and the big quote mark swings in.
  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage || prefersReducedMotion()) return undefined
    const ctx = gsap.context(() => {
      gsap.fromTo(stage, { scale: 0.88, y: 60 }, {
        scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: stage, start: 'top bottom', end: 'top 35%', scrub: true },
      })
      gsap.from('.quote-stage__mark', {
        scale: 0.3, rotate: -25, opacity: 0, duration: 1.4, ease: 'back.out(1.6)',
        scrollTrigger: { trigger: stage, start: 'top 70%', once: true },
      })
    }, stage)
    return () => ctx.revert()
  }, [])

  // Each new quote: words rise out of a mask, then the author and the counter follow.
  useLayoutEffect(() => {
    const figure = quoteRef.current
    if (prefersReducedMotion() || !figure) return undefined
    let split = null
    const ctx = gsap.context(() => {
      const quote = figure.querySelector('.quote-stage__quote p')
      if (quote) {
        split = SplitText.create(quote, { type: 'words', mask: 'words', wordsClass: 'split-word' })
        gsap.from(split.words, { yPercent: 105, duration: 0.8, stagger: 0.018, ease: 'power3.out' })
      }
      gsap.from(figure.querySelectorAll('.testimonial__stars svg'), { scale: 0, rotate: -90, duration: 0.5, stagger: 0.06, ease: 'back.out(2)' })
      gsap.from(figure.querySelector('.quote-stage__author'), { x: rtl ? 40 : -40, opacity: 0, duration: 0.9, delay: 0.35, ease: 'power3.out' })
      if (countRef.current) gsap.from(countRef.current, { yPercent: 60, opacity: 0, duration: 0.7, ease: 'power3.out' })
    }, figure)
    return () => { ctx.revert(); split?.revert() }
  }, [index, rtl])

  // Progress bar drives the auto-advance.
  useEffect(() => {
    if (items.length < 2 || prefersReducedMotion() || !barRef.current) return undefined
    const tween = gsap.fromTo(barRef.current, { scaleX: 0 }, {
      scaleX: 1, duration: DURATION / 1000, ease: 'none', onComplete: () => go(1),
    })
    if (paused) tween.pause()
    return () => tween.kill()
  }, [index, paused, go, items.length])

  if (!items.length) return null
  const item = items[index]

  return (
    <section className="testimonials section" id="testimonials" aria-labelledby="testimonials-title">
      <div className="container">
        <SectionHeading id="testimonials-title" eyebrow={testimonials.eyebrow} title={testimonials.title} text={testimonials.text} />

        <div
          className="quote-stage"
          ref={stageRef}
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <span className="quote-stage__mark" aria-hidden="true">“</span>
          {items.length > 1 && (
            <span className="quote-stage__count" aria-hidden="true">
              <span ref={countRef} key={index}>{pad(index + 1)}</span><small>/ {pad(items.length)}</small>
            </span>
          )}
          <figure className="quote-stage__figure" ref={quoteRef} aria-live="polite">
            {item.rating > 0 && (
              <div className="testimonial__stars" role="img" aria-label={t('Rated {rating} out of 5', { rating: item.rating })}>
                {Array.from({ length: item.rating }, (_, i) => <Star key={i} />)}
              </div>
            )}
            <blockquote className="quote-stage__quote"><p>{item.quote}</p></blockquote>
            <figcaption className="quote-stage__author">
              {item.avatar && <img src={item.avatar} alt="" width="56" height="56" loading="lazy" />}
              <span>
                <span className="quote-stage__name">{item.name}</span>
                <span className="quote-stage__role">{item.role}</span>
              </span>
            </figcaption>
          </figure>

          {items.length > 1 && (
            <div className="quote-stage__controls">
              <div className="quote-stage__dots" role="tablist" aria-label={t('Testimonials')}>
                {items.map((q, i) => (
                  <button
                    key={q.name}
                    type="button"
                    role="tab"
                    aria-selected={i === index}
                    className={`quote-stage__dot${i === index ? ' is-active' : ''}`}
                    onClick={() => setIndex(i)}
                  >
                    <span className="visually-hidden">{q.name}</span>
                    {i === index && <span className="quote-stage__bar" ref={barRef} />}
                  </button>
                ))}
              </div>
              <div className="quote-stage__arrows">
                <button type="button" className="quote-stage__arrow is-prev" onClick={() => go(-1)}>
                  <ArrowRightLong /><span className="visually-hidden">{t('Previous quote')}</span>
                </button>
                <button type="button" className="quote-stage__arrow" onClick={() => go(1)}>
                  <ArrowRightLong /><span className="visually-hidden">{t('Next quote')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
