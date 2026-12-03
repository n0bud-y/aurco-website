import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useContent } from '../content/useContent'
import { prefersReducedMotion } from '../motion/config'
import SectionHeading from './ui/SectionHeading'
import { ArrowCircleFilled } from './ui/Icons'
import SmartLink from './ui/SmartLink'
import { useT } from '../lib/i18n'
import './Blog.css'

gsap.registerPlugin(ScrollTrigger)

export default function Blog() {
  const t = useT()
  const { blog } = useContent()
  const ref = useRef(null)

  // Cards rise in turn; inside each, the photo wipes up and settles from a slight zoom.
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return undefined
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray(el.querySelectorAll('.post-card'))
      gsap.set(cards, { y: 90, opacity: 0 })
      ScrollTrigger.batch(cards, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, { y: 0, opacity: 1, duration: 1.1, stagger: 0.14, ease: 'power3.out' })
          batch.forEach((card, i) => {
            const media = card.querySelector('.post-card__media')
            const img = card.querySelector('.post-card__img')
            if (media) gsap.fromTo(media, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, delay: 0.1 + i * 0.14, ease: 'power4.inOut' })
            if (img) gsap.fromTo(img, { scale: 1.35 }, { scale: 1, duration: 1.6, delay: 0.1 + i * 0.14, ease: 'power3.out', clearProps: 'transform' })
          })
        },
      })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section className="blog section" id="blog" aria-labelledby="blog-title" ref={ref}>
      <div className="container">
        <SectionHeading id="blog-title" eyebrow={blog.eyebrow} title={blog.title} text={blog.text} />
        <div className="blog__grid">
          {blog.posts.map((post) => (
            <article className="post-card" key={post.title}>
              {post.image && <div className="post-card__media"><img className="post-card__img" src={post.image} alt="" loading="lazy" decoding="async" /></div>}
              <div className="post-card__body">
                <h3 className="post-card__title">{post.title}</h3>
                {post.excerpt && <p className="post-card__excerpt">{post.excerpt}</p>}
                <SmartLink className="post-card__more" href={post.href}>
                  {t('Read more')}<span className="visually-hidden">: {post.title}</span>
                  <ArrowCircleFilled />
                </SmartLink>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
