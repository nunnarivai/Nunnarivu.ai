import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';
import { serviceMeta, SERVICES_META, NOT_FOUND_META } from '../../seo/siteSeo';
import { MegaFooter } from '../sections/MegaFooter';
import { SERVICE_PAGES } from '../data/servicesData';
import { PORTFOLIO_CASE_STUDIES } from '../data/portfolioData';
import type { ContactServiceOption } from '../data/enterpriseData';
import base from './CareersPage.module.css';
import styles from './ServicesPage.module.css';

interface Props {
  onSelectService?: (service: ContactServiceOption) => void;
}

const BackLink: React.FC<{ to: string; label: string }> = ({ to, label }) => (
  <Link to={to} className={base.backLink}>
    <ArrowLeft size={15} aria-hidden="true" />
    <span>{label}</span>
  </Link>
);

export const ServicesPage: React.FC = () => {
  usePageMeta(SERVICES_META);
  return (
    <div className={base.page} data-testid="services-page">
      <main id="main">
        <section className={base.hero}>
          <div className={`hf-container ${base.heroCopy}`}>
            <BackLink to="/" label="Back to Home" />
            <h1 className={`${base.heroTitle} ${base.roleHeroTitle}`}>AI services for media and business</h1>
            <p className={base.heroLead}>
              Nunnarivu.ai makes AI video, images, voice and films, and builds AI automation and custom
              software for companies. We work from Thiruchi (Trichy), India and Manchester, UK.
            </p>
            <Link to="/#enterprise-contact" className={base.primaryBtn}>
              Contact Sales
            </Link>
          </div>
        </section>
        <section className={`hf-container ${styles.hub}`}>
          <div className={styles.cards}>
            {SERVICE_PAGES.map((s) => (
              <Link key={s.slug} to={`/services/${s.slug}`} className={styles.card}>
                <img src={s.image} alt="" width={s.imageSize[0]} height={s.imageSize[1]} loading="lazy" />
                <h2>{s.name}</h2>
                <p>{s.deliverables.slice(0, 2).join('. ')}.</p>
              </Link>
            ))}
            <Link to="/academy" className={styles.card}>
              <img src="/assets/new-site/enterprise/images/concept-v1.webp" alt="" width={1200} height={800} loading="lazy" />
              <h2>AI Training</h2>
              <p>Practical courses in AI video, images, voice and prompt writing at Nunnarivu.ai Academy.</p>
            </Link>
          </div>
        </section>
      </main>
      <MegaFooter />
    </div>
  );
};

export const ServicePage: React.FC<Props> = ({ onSelectService }) => {
  const { slug } = useParams<{ slug: string }>();
  const service = SERVICE_PAGES.find((s) => s.slug === slug);
  usePageMeta(service ? serviceMeta(service) : SERVICES_META);
  if (!service) return <Navigate to="/services" replace />;
  const work = PORTFOLIO_CASE_STUDIES.filter((c) => service.workSlugs.includes(c.slug));

  return (
    <div className={base.page} data-testid="service-page">
      <main id="main">
        <section className={base.hero}>
          <div className={`hf-container ${base.heroGrid}`}>
            <div className={base.heroCopy}>
              <BackLink to="/services" label="All services" />
              <h1 className={`${base.heroTitle} ${base.roleHeroTitle}`}>{service.h1}</h1>
              <p className={base.heroLead}>{service.answer}</p>
              <div className={styles.actions}>
                <Link
                  to="/#enterprise-contact"
                  className={base.primaryBtn}
                  onClick={() => onSelectService?.(service.contactService)}
                >
                  Contact Sales
                </Link>
                <a href="#work" className={base.lineBtn}>
                  See our work
                </a>
              </div>
            </div>
            <img
              src={service.image}
              alt={service.imageAlt}
              width={service.imageSize[0]}
              height={service.imageSize[1]}
              className={styles.heroImg}
              fetchPriority="high"
            />
          </div>
        </section>

        <div className={`hf-container ${styles.split}`}>
          <section>
            <h2 className={styles.title}>What you get</h2>
            <ul className={styles.list}>
              {service.deliverables.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className={styles.title}>How it works</h2>
            <ol className={styles.steps}>
              {service.steps.map(([title, text]) => (
                <li key={title}>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <section id="work" className={`hf-container ${styles.section}`}>
          <h2 className={styles.title}>Our work</h2>
          <div className={styles.cards}>
            {work.map((c) => (
              <Link key={c.slug} to={`/case-studies/${c.slug}`} className={styles.card}>
                <img src={c.heroImage} alt="" loading="lazy" />
                <h3>{c.title}</h3>
                <p>{c.summary}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className={`hf-container ${styles.section}`}>
          <h2 className={styles.title}>Common questions</h2>
          <div className={styles.faq}>
            {service.faqs.map((f) => (
              <div key={f.question}>
                <h3>{f.question}</h3>
                <p>{f.answer}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={`hf-container ${base.others}`}>
          <h2 className={base.groupTitle}>Other services</h2>
          <ul className={base.otherList}>
            {SERVICE_PAGES.filter((s) => s.slug !== service.slug).map((s) => (
              <li key={s.slug}>
                <Link to={`/services/${s.slug}`}>{s.name}</Link>
              </li>
            ))}
            <li>
              <Link to="/academy">AI Training</Link>
            </li>
          </ul>
        </section>
      </main>
      <MegaFooter />
    </div>
  );
};

export const NotFoundPage: React.FC = () => {
  usePageMeta(NOT_FOUND_META);
  return (
    <div className={base.page}>
      <main id="main">
        <section className={`${base.hero} ${styles.notFound}`}>
          <div className={`hf-container ${base.heroCopy}`}>
            <h1 className={`${base.heroTitle} ${base.roleHeroTitle}`}>Page not found</h1>
            <p className={base.heroLead}>This address does not exist or has moved. Try one of these pages.</p>
            <div className={styles.actions}>
              <Link to="/" className={base.primaryBtn}>Home</Link>
              <Link to="/services" className={base.lineBtn}>Services</Link>
              <Link to="/blogs" className={base.lineBtn}>Blogs</Link>
              <Link to="/careers" className={base.lineBtn}>Careers</Link>
            </div>
          </div>
        </section>
      </main>
      <MegaFooter />
    </div>
  );
};
