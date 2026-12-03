import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Flip } from 'gsap/Flip'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from '../motion/config'
import { Head } from '@inertiajs/react'
import { useContent } from '../content/useContent'
import PageHero from '../components/PageHero'
import CtaBanner from '../components/CtaBanner'
import StatementBand from '../components/StatementBand'
import SectionHeading from '../components/ui/SectionHeading'
import FilterBar from '../components/ui/FilterBar'
import { MapPin } from '../components/ui/Icons'
import '../styles/inner.css'
import './Projects.css'

gsap.registerPlugin(Flip, ScrollTrigger)
import { useT } from '../lib/i18n'

function ProjectCard({ item, revealDelay }) {
  const t = useT()
  const facts = [
    ['Client', item.client],
    ['Year', item.year],
    ['Role', item.role],
    ['Value', item.value],
  ].filter(([, value]) => value)

  return (
    <article className="project-card" data-reveal="up" data-reveal-delay={revealDelay}>
      <div className="project-card__media">
        {item.image && <img src={item.image} alt="" loading="lazy" decoding="async" />}
        {item.category && <span className="image-card__tag">{item.category}</span>}
      </div>
      <div className="project-card__body">
        <h3 className="project-card__title">{item.title}</h3>
        {item.location && <p className="project-card__location"><MapPin />{item.location}</p>}
        {item.summary && <p className="project-card__summary">{item.summary}</p>}
        {facts.length > 0 && (
          <dl className="project-card__facts">
            {facts.map(([label, value]) => (
              <div key={label}><dt>{t(label)}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        )}
      </div>
    </article>
  )
}

/** Sum of "SAR 241M" / "241 مليون ريال" style values (all figures are in millions). */
function totalValue(rows) {
  return rows.reduce((sum, row) => {
    const n = parseFloat(String(row.value ?? '').replace(/[^\d.]/g, ''))
    return Number.isFinite(n) ? sum + n : sum
  }, 0)
}

function TrackRecord({ sections }) {
  const t = useT()
  const [active, setActive] = useState(sections[0]?.label)
  const bodyRef = useRef(null)
  const section = sections.find((s) => s.label === active) ?? sections[0]

  // Rows cascade in whenever the table changes.
  useLayoutEffect(() => {
    if (prefersReducedMotion() || !bodyRef.current) return undefined
    const tween = gsap.fromTo(bodyRef.current.children, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.025, ease: 'power2.out' })
    return () => tween.kill()
  }, [active])

  if (!section) return null
  const showValue = section.rows.some((r) => r.value)
  const total = totalValue(section.rows)

  return (
    <section className="section section--pink track" id="track-record" aria-labelledby="track-title">
      <div className="container">
        <SectionHeading
          id="track-title"
          eyebrow={t("Track record")}
          title={t("Notable completed & ongoing work")}
          text={t("A wider list of construction, temporary facilities, facility management and equipment rental contracts. Values are approximate.")}
        />
        <FilterBar options={sections.map((s) => s.label)} value={section.label} onChange={setActive} label={t("Choose a track record table")} />
        <div className="track__summary" aria-live="polite">
          <span className="track__stat"><strong>{section.rows.length}</strong> {t('projects')}</span>
          {total > 0 && <span className="track__stat"><strong>{t('SAR {value}M', { value: Math.round(total).toLocaleString('en') })}</strong> {t('combined value (approx.)')}</span>}
        </div>
        <div className="data-table-wrap">
          <table className="data-table data-table--stack">
            <caption className="visually-hidden">{section.label}</caption>
            <thead>
              <tr>
                <th scope="col">{t("Project")}</th>
                <th scope="col">{t("Client")}</th>
                <th scope="col">{t("Location")}</th>
                <th scope="col">{t("Scope")}</th>
                <th scope="col">{t("Year")}</th>
                {showValue && <th scope="col">{t("Value (approx.)")}</th>}
              </tr>
            </thead>
            <tbody ref={bodyRef}>
              {section.rows.map((row, i) => (
                <tr key={`${section.key}-${i}`}>
                  <td className="data-table__title">{row.title}</td>
                  <td data-label={t("Client")}>{row.client}</td>
                  <td data-label={t("Location")}>{row.location}</td>
                  <td data-label={t("Scope")}>{row.scope}</td>
                  <td data-label={t("Year")} className="data-table__num">{row.year}</td>
                  {showValue && <td data-label={t("Value")} className="data-table__value">{row.value ?? '—'}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

export default function Projects() {
  const t = useT()
  const { projectsPage, bands } = useContent()
  const allLabel = projectsPage.filters[0] // "All" in the current language
  const [filter, setFilter] = useState(allLabel)
  const gridRef = useRef(null)
  const flipState = useRef(null)
  const shown = (item) => filter === allLabel || item.category === filter
  const count = projectsPage.items.filter(shown).length
  const counts = { [allLabel]: projectsPage.items.length }
  projectsPage.items.forEach((item) => { counts[item.category] = (counts[item.category] ?? 0) + 1 })

  const choose = (next) => {
    if (gridRef.current && !prefersReducedMotion()) flipState.current = Flip.getState(gridRef.current.children)
    setFilter(next)
  }

  // Cards glide to their new places; leaving and entering cards fade and scale.
  useLayoutEffect(() => {
    const state = flipState.current
    if (!state) return
    flipState.current = null
    Flip.from(state, {
      duration: 0.7,
      ease: 'power3.inOut',
      stagger: 0.03,
      absolute: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.88 }, { opacity: 1, scale: 1, duration: 0.6, delay: 0.15 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.88, duration: 0.4 }),
      onComplete: () => ScrollTrigger.refresh(),
    })
  }, [filter])

  return (
    <>
      <Head title={t("Projects")} />
      <PageHero title={projectsPage.hero.title} text={projectsPage.hero.text} crumb={t("Projects")} image={projectsPage.items[2]?.image ?? projectsPage.items[0]?.image} />

      <section className="portfolio section" aria-labelledby="portfolio-title">
        <div className="container">
          <SectionHeading
            id="portfolio-title"
            eyebrow={projectsPage.eyebrow}
            title={projectsPage.title}
            text={projectsPage.text}
          />
          <FilterBar options={projectsPage.filters} value={filter} onChange={choose} label={t("Filter projects by type")} counts={counts} />
          <p className="visually-hidden" role="status">{t('{count} projects shown', { count })}</p>
          <ul className="portfolio__grid" ref={gridRef}>
            {projectsPage.items.map((item, i) => (
              <li key={item.title} data-flip-id={item.title} className={shown(item) ? undefined : 'is-filtered'}>
                <ProjectCard item={item} revealDelay={(i % 3) * 90} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <StatementBand image={bands?.projects} stats={[0, 1, 5]} />

      {projectsPage.trackRecord?.length > 0 && <TrackRecord sections={projectsPage.trackRecord} />}

      <CtaBanner />
    </>
  )
}
