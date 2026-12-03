import { useLayoutEffect, useRef } from 'react'
import { useForm } from '@inertiajs/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useContent } from '../content/useContent'
import { prefersReducedMotion } from '../motion/config'
import worldMap from '../assets/images/deco-worldmap.png'
import Button from './ui/Button'
import { MailAt, PhoneRing } from './ui/Icons'
import './Contact.css'
import { useT } from '../lib/i18n'

gsap.registerPlugin(ScrollTrigger)

const fields = [
  { name: 'name', label: 'Enter Your Name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Enter Your Email', type: 'email', autoComplete: 'email' },
  { name: 'phone', label: 'Phone Number', type: 'tel', autoComplete: 'tel' },
  { name: 'subject', label: 'Subject', type: 'text' },
]

function ContactForm() {
  const t = useT()
  const { data, setData, post, processing, errors, wasSuccessful, reset } = useForm({
    name: '', email: '', phone: '', subject: '', message: '', website: '',
  })

  function handleSubmit(event) {
    event.preventDefault()
    post('/contact', { preserveScroll: true, onSuccess: () => reset() })
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      {fields.map((field) => (
        <div className="field" key={field.name}>
          <label className="visually-hidden" htmlFor={`contact-${field.name}`}>{t(field.label)}</label>
          <input
            id={`contact-${field.name}`}
            name={field.name}
            type={field.type}
            placeholder={t(field.label)}
            autoComplete={field.autoComplete}
            value={data[field.name]}
            onChange={(event) => setData(field.name, event.target.value)}
            aria-invalid={Boolean(errors[field.name])}
            aria-describedby={errors[field.name] ? `${field.name}-error` : undefined}
          />
          {errors[field.name] && <span className="field__error" id={`${field.name}-error`}>{errors[field.name]}</span>}
        </div>
      ))}

      <div className="field field--full">
        <label className="visually-hidden" htmlFor="contact-message">{t("Message")}</label>
        <textarea
          id="contact-message"
          name="message"
          placeholder={t("Message")}
          value={data.message}
          onChange={(event) => setData('message', event.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'message-error' : undefined}
        />
        {errors.message && <span className="field__error" id="message-error">{errors.message}</span>}
      </div>

      {/* Hidden from people, tempting to bots. */}
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor="contact-website">{t("Leave this field empty")}</label>
        <input
          id="contact-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={data.website}
          onChange={(event) => setData('website', event.target.value)}
        />
      </div>

      <Button type="submit" className="contact-form__submit" disabled={processing}>
        {processing ? t('Sending…') : t('Submit')}
      </Button>
      <p className="contact-form__status" role="status">
        {wasSuccessful ? t('Message sent. Our team will reply within one business day.') : ''}
      </p>
    </form>
  )
}

export default function Contact() {
  const t = useT()
  const { company, contact } = useContent()
  const ref = useRef(null)

  // The photo card wipes up and its details pop in; the form fields follow one after another.
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return undefined
    const ctx = gsap.context(() => {
      const card = el.querySelector('.contact__card')
      const tl = gsap.timeline({ scrollTrigger: { trigger: el.querySelector('.contact__grid'), start: 'top 75%', once: true } })
      tl.fromTo(card, { clipPath: 'inset(100% 0% 0% 0% round 34px)' }, { clipPath: 'inset(0% 0% 0% 0% round 34px)', duration: 1.3, ease: 'power4.inOut' })
        .from(card.querySelectorAll('.contact__agent'), { scale: 1.35, duration: 1.8, ease: 'power3.out' }, 0)
        .from(card.querySelectorAll('.contact__icon'), { scale: 0, rotate: -60, duration: 0.7, stagger: 0.15, ease: 'back.out(2)' }, 0.6)
        .from(card.querySelectorAll('.contact__label, .contact__value, .contact__tagline'), { y: 22, opacity: 0, duration: 0.7, stagger: 0.07, ease: 'power3.out' }, 0.7)
        .from('.contact__panel', { y: 70, opacity: 0, duration: 1.1, ease: 'power3.out' }, 0.15)
        .from('.contact__panel .eyebrow', { y: 20, opacity: 0, duration: 0.7 }, 0.5)
        .from('.contact-form > *', { y: 30, opacity: 0, duration: 0.7, stagger: 0.07, ease: 'power3.out' }, 0.75)
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section className="contact section section--pink" id="contact" aria-labelledby="contact-title" ref={ref}>
      <img className="deco contact__map" src={worldMap} alt="" aria-hidden="true" data-parallax="0.05" />
      <div className="container contact__grid">
        <aside className={`contact__card${contact.agentImage ? ' has-photo' : ''}`} aria-label={t("Contact details")}>
          {contact.agentImage && <img className="contact__agent" src={contact.agentImage} alt="" loading="lazy" />}
          <PhoneRing className="contact__icon" />
          <p className="contact__label">{contact.callLabel}</p>
          <a className="contact__value" href={company.phoneHref}>{company.phone}</a>
          <MailAt className="contact__icon contact__icon--mail" />
          <p className="contact__label">{contact.writeLabel}</p>
          <a className="contact__value contact__value--email" href={`mailto:${company.email}`}>{company.email}</a>
          {company.tagline && <p className="contact__tagline">{company.tagline}</p>}
        </aside>

        <div className="contact__panel">
          <p className="eyebrow">{contact.eyebrow}</p>
          <h2 className="heading-2 contact__title" id="contact-title" data-anim="lines">{contact.title}</h2>
          <ContactForm />
        </div>
      </div>
    </section>
  )
}
