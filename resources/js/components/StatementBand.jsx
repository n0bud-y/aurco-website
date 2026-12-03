import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useContent } from '../content/useContent'
import { useLocale } from '../lib/i18n'
import { prefersReducedMotion } from '../motion/config'
import CountUp from './ui/CountUp'
import './StatementBand.css'

gsap.registerPlugin(ScrollTrigger)

function Figure({ value }) {
  const match = /^(\d[\d,]*)(.*)$/.exec(value ?? '')
  return match ? <CountUp value={Number(match[1].replace(/,/g, ''))} suffix={match[2]} duration={2000} /> : value
}

/**
 * Full-width photo band between inner-page sections: a site photo drifting behind two rows of
 * giant "Build · Equip · Operate" type that slide in opposite directions as the page scrolls,
 * with three key figures on top. `stats` picks figures from the CRM's "Key facts" list by position.
 */
export default function StatementBand({ image, stats: picks = [0, 3, 7] }) {
  const { hero, stats, company } = useContent()
  const rtl = useLocale() === 'ar'
  const ref = useRef(null)

  // "Build. Equip. Operate." → ["Build", "Equip", "Operate"] (or the Arabic headline's words)
  const words = (hero.title ?? '').split(/[.。،]\s*/).map((w) => w.trim()).filter(Boolean)
  const figures = picks.map((i) => stats?.items?.[i]).filter(Boolean)

  useLayoutEffect(() => {
    if (prefersReducedMotion() || !ref.current) return undefined
    const el = ref.current
    const ctx = gsap.context(() => {
      const scrub = { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true }
      const dir = rtl ? -1 : 1
      gsap.fromTo('.band__img', { yPercent: -12, scale: 1.18 }, { yPercent: 12, scale: 1.05, ease: 'none', scrollTrigger: scrub })
      gsap.fromTo('.band__row--a', { xPercent: 0 }, { xPercent: -22 * dir, ease: 'none', scrollTrigger: scrub })
      gsap.fromTo('.band__row--b', { xPercent: -22 * dir }, { xPercent: 0, ease: 'none', scrollTrigger: scrub })
      gsap.from('.band__figure', {
        y: 50, opacity: 0, duration: 1, stagger: 0.12, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 70%', once: true },
      })
    }, el)
    return () => ctx.revert()
  }, [rtl])

  if (!words.length) return null
  const row = Array.from({ length: 4 }, () => words).flat()

  return (
    <section className="band" ref={ref} aria-label={company.tagline ?? hero.title}>
      {image && <div className="band__media" aria-hidden="true"><img className="band__img" src={image} alt="" loading="lazy" decoding="async" /></div>}
      <div className="band__rows" aria-hidden="true">
        {['a', 'b'].map((key) => (
          <p className={`band__row band__row--${key}`} key={key}>
            {row.map((word, i) => <span key={i}>{word}<i /></span>)}
          </p>
        ))}
      </div>
      {figures.length > 0 && (
        <div className="container band__content">
          {company.tagline && <p className="band__tagline">{company.tagline}</p>}
          <ul className="band__figures">
            {figures.map((fact) => (
              <li className="band__figure" key={fact.label}>
                <span className="band__value"><Figure value={fact.value} /></span>
                <span className="band__label">{fact.label}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
