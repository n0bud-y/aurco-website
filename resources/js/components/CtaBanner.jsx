import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useContent } from '../content/useContent'
import { prefersReducedMotion } from '../motion/config'
import Button from './ui/Button'
import { PhoneRing } from './ui/Icons'
import './CtaBanner.css'

gsap.registerPlugin(ScrollTrigger, SplitText)

/**
 * Closing call to action on every page: a full-width site photo that opens out from a rounded
 * card as it scrolls in, a word-by-word headline and a ticker of the business lines.
 */
export default function CtaBanner() {
  const { ctaBanner, company, services } = useContent()
  const ref = useRef(null)
  const lines = (services?.items ?? []).map((s) => s.title).filter(Boolean)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return undefined
    let split = null
    const ctx = gsap.context(() => {
      // The banner opens from an inset rounded card to the full width while it scrolls in.
      gsap.fromTo('.cta__frame',
        { clipPath: 'inset(9% 6% 9% 6% round 44px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 20%', scrub: true } })
      gsap.fromTo('.cta__photo', { yPercent: -10, scale: 1.25 }, {
        yPercent: 10, scale: 1.05, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
      })
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 62%', once: true }, defaults: { ease: 'power3.out' } })
      tl.from('.cta__kicker', { y: 24, opacity: 0, duration: 0.8 })
      const title = el.querySelector('.cta__title')
      if (title) {
        split = SplitText.create(title, { type: 'words', mask: 'words', wordsClass: 'split-word' })
        tl.from(split.words, { yPercent: 110, rotate: 4, duration: 1, stagger: 0.05, ease: 'power4.out' }, 0.1)
      }
      tl.from('.cta__text', { y: 26, opacity: 0, duration: 0.9 }, 0.45)
        .from('.cta__actions > *', { y: 26, opacity: 0, duration: 0.8, stagger: 0.12 }, 0.6)
        .from('.cta__ticker', { yPercent: 100, duration: 0.9 }, 0.5)
    }, el)
    return () => { ctx.revert(); split?.revert() }
  }, [ctaBanner.title])

  return (
    <section className="cta" ref={ref} aria-labelledby="cta-title">
      <div className="cta__frame">
        {ctaBanner.image && <img className="cta__photo" src={ctaBanner.image} alt="" aria-hidden="true" loading="lazy" decoding="async" />}
        <div className="container cta__inner">
          {company.tagline && <p className="cta__kicker"><span aria-hidden="true" />{company.tagline}</p>}
          <h2 className="heading-2 cta__title" id="cta-title">{ctaBanner.title}</h2>
          {ctaBanner.text && <p className="cta__text">{ctaBanner.text}</p>}
          <div className="cta__actions">
            <Button to="/contact" icon className="cta__button">{ctaBanner.cta}</Button>
            {company.phone && (
              <a className="cta__phone" href={company.phoneHref}>
                <PhoneRing aria-hidden="true" />
                <bdi dir="ltr">{company.phone}</bdi>
              </a>
            )}
          </div>
        </div>
        {lines.length > 0 && (
          <div className="cta__ticker" aria-hidden="true">
            <div className="cta__ticker-track">
              {[0, 1].map((copy) => (
                <span className="cta__ticker-group" key={copy}>
                  {[...lines, ...lines].map((line, i) => <span key={i}>{line}<i /></span>)}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
