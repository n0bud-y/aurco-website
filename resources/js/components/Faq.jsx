import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useContent } from '../content/useContent'
import { prefersReducedMotion } from '../motion/config'
import { useLocale } from '../lib/i18n'
import buildingSketch from '../assets/images/deco-building.png'
import SectionHeading from './ui/SectionHeading'
import { ArrowDownLong, ArrowRightLong, BuildingsIcon } from './ui/Icons'
import './Faq.css'

gsap.registerPlugin(ScrollTrigger)

// Each collage photo wipes in from a different side.
const WIPES = ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 100%)', 'inset(0% 100% 0% 0%)', 'inset(0% 0% 100% 0%)']

export default function Faq() {
  const { faq } = useContent()
  const [openIndex, setOpenIndex] = useState(0)
  const ref = useRef(null)
  const rtl = useLocale() === 'ar'
  const firstRender = useRef(true)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return undefined
    const ctx = gsap.context(() => {
      const collage = el.querySelector('.faq__collage')
      const tl = gsap.timeline({ scrollTrigger: { trigger: collage, start: 'top 75%', once: true } })
      el.querySelectorAll('.faq__img').forEach((img, i) => {
        tl.fromTo(img, { clipPath: WIPES[i % WIPES.length], scale: 1.15 }, {
          clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.3, ease: 'power4.inOut', clearProps: 'scale',
        }, i * 0.16)
      })
      tl.from('.faq__badge', { scale: 0, rotate: -180, duration: 1, ease: 'back.out(1.7)' }, 0.75)
      gsap.from('.faq-item', {
        x: rtl ? -70 : 70, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: el.querySelector('.faq__list'), start: 'top 78%', once: true },
      })
    }, el)
    return () => ctx.revert()
  }, [rtl])

  // The answer's text drifts up each time a question opens.
  useLayoutEffect(() => {
    if (firstRender.current) { firstRender.current = false; return }
    if (prefersReducedMotion() || openIndex < 0) return
    const p = ref.current?.querySelector(`#faq-panel-${openIndex} p`)
    if (p) gsap.fromTo(p, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, delay: 0.08, ease: 'power3.out' })
  }, [openIndex])

  return (
    <section className="faq section section--pink" id="faq" aria-labelledby="faq-title" ref={ref}>
      <img className="deco faq__deco" src={buildingSketch} alt="" aria-hidden="true" data-parallax="0.14" />
      <div className="container">
        <SectionHeading id="faq-title" eyebrow={faq.eyebrow} title={faq.title} text={faq.text} />
        <div className="faq__layout">
          <div className="faq__collage" aria-hidden="true">
            {faq.images.map((src, i) => (
              <img
                key={src}
                className={`faq__img faq__img--${i + 1}`}
                src={src}
                alt=""
                loading="lazy"
                decoding="async"
                data-parallax={i % 2 === 1 ? '0.07' : undefined}
              />
            ))}
            <span className="faq__badge"><BuildingsIcon /></span>
          </div>

          <div className="faq__list">
            {faq.items.map((item, i) => {
              const open = openIndex === i
              return (
                <div className={`faq-item${open ? ' is-open' : ''}`} key={item.q}>
                  <h3>
                    <button
                      type="button"
                      className="faq-item__trigger"
                      id={`faq-trigger-${i}`}
                      aria-expanded={open}
                      aria-controls={`faq-panel-${i}`}
                      onClick={() => setOpenIndex(open ? -1 : i)}
                    >
                      <span>{item.q}</span>
                      {open ? <ArrowRightLong className="faq-item__icon" /> : <ArrowDownLong className="faq-item__icon" />}
                    </button>
                  </h3>
                  <div
                    className="faq-item__panel"
                    id={`faq-panel-${i}`}
                    role="region"
                    aria-labelledby={`faq-trigger-${i}`}
                    inert={!open}
                  >
                    <div><p>{item.a}</p></div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
