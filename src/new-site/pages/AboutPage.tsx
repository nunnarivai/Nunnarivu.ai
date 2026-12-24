import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Mail, MapPin } from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';
import { ABOUT_META } from '../../seo/siteSeo';
import { BrandLogo } from '../../components/common/BrandLogo';
import { MegaFooter } from '../sections/MegaFooter';
import { ABOUT_DIVISIONS, ABOUT_FOUNDER, ABOUT_STAGES } from '../data/aboutData';
import {
  BODHI_MULTIVERSE_URL,
  CONTACT_EMAILS,
  NUNNARIVU_OFFICE_ADDRESS,
  UK_OFFICE_ADDRESS_LINES,
} from '../data/enterpriseData';
import styles from './AboutPage.module.css';

export const AboutPage: React.FC = () => {
  usePageMeta(ABOUT_META);

  return (
    <div className={styles.page} data-testid="about-page">
      <main id="main">
        <section className={styles.hero}>
          <div className={`hf-container ${styles.heroGrid}`}>
            <div className={styles.heroCopy}>
              <Link to="/" className={styles.backLink}>
                <ArrowLeft size={15} aria-hidden="true" />
                <span>Back to Home</span>
              </Link>
              <h1 className={styles.heroTitle}>
                An AI company that makes films, builds automation and teaches both
              </h1>
              <p className={styles.heroLead}>
                Nunnarivu.ai produces AI video, images, voice and films, builds enterprise AI
                automation and custom software, and trains teams through Nunnarivu.ai Academy. We
                work from Thiruchi, India and Manchester, UK.
              </p>
              <div className={styles.actions}>
                <Link to="/#enterprise-contact" className={styles.primaryBtn}>
                  Contact Sales
                </Link>
                <Link to="/#our-work" className={styles.ghostBtn}>
                  See our work
                </Link>
              </div>
            </div>
            <div className={styles.heroMark}>
              <BrandLogo variant="preloader" decorative loading="eager" className={styles.heroLogo} />
              <p className={styles.tagline}>Orchestrating Artificial into Ficial Art</p>
            </div>
          </div>
        </section>

        <section className={styles.light}>
          <div className={`hf-container ${styles.split}`}>
            <h2 className={styles.heading}>
              What the name means
            </h2>
            <div className={styles.prose}>
              <p>
                <strong lang="ta">நுண்ணறிவு</strong> (Nunnarivu) is the Tamil word for intelligence.
                The bird in our emblem is drawn from the letter <span lang="ta">நு</span>, the first
                letter of the word.
              </p>
              <p>
                We don&rsquo;t simply use AI. We build businesses, media and products with it, and we
                offer it on subscription so companies of every size can grow on it.
              </p>
            </div>
          </div>
        </section>

        <section className={`${styles.light} ${styles.tight}`}>
          <div className="hf-container">
            <h2 className={styles.heading}>Three divisions, one intelligence</h2>
            <div className={styles.cards}>
              {ABOUT_DIVISIONS.map((d) => (
                <article key={d.title} className={styles.card}>
                  <img src={d.image} alt="" loading="lazy" decoding="async" className={styles.cardImg} />
                  <div className={styles.cardBody}>
                    <h3 className={styles.cardTitle}>{d.title}</h3>
                    <p>{d.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.dark}>
          <div className={`hf-container ${styles.split}`}>
            <h2 className={styles.heading}>How we work with a business</h2>
            <ol className={styles.stages}>
              {ABOUT_STAGES.map(([title, text], i) => (
                <li key={title} className={styles.stage}>
                  <span className={styles.stageNum} aria-hidden="true">{i + 1}</span>
                  <div>
                    <h3 className={styles.stageTitle}>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={styles.light}>
          <div className={`hf-container ${styles.split}`}>
            <h2 className={styles.heading}>Leadership and group</h2>
            <div className={styles.prose}>
              <p>
                Nunnarivu.ai was founded by <strong>{ABOUT_FOUNDER.name}</strong>, who leads the
                company as {ABOUT_FOUNDER.role}.
              </p>
              <p>
                We are part of{' '}
                <a href={BODHI_MULTIVERSE_URL} target="_blank" rel="noopener noreferrer">
                  Bodhi Multiverse
                </a>
                , alongside ProFrontend, Bodhi Greens and ProDigit. Our cinema work is released under{' '}
                <a href="https://nunnarivucinemas.com" target="_blank" rel="noopener noreferrer">
                  Nunnarivu Thirai (Nunnarivu Cinemas)
                </a>
                .
              </p>
            </div>
          </div>
        </section>

        <section className={`${styles.light} ${styles.tight}`}>
          <div className={`hf-container ${styles.contact}`}>
            <div className={styles.contactItem}>
              <h2 className={styles.contactTitle}>
                <MapPin size={17} aria-hidden="true" /> Thiruchi, India
              </h2>
              <address>{NUNNARIVU_OFFICE_ADDRESS}</address>
            </div>
            <div className={styles.contactItem}>
              <h2 className={styles.contactTitle}>
                <MapPin size={17} aria-hidden="true" /> Manchester, UK
              </h2>
              <address>{UK_OFFICE_ADDRESS_LINES.join(' ')}</address>
            </div>
            <div className={styles.contactItem}>
              <h2 className={styles.contactTitle}>
                <Mail size={17} aria-hidden="true" /> Email
              </h2>
              {CONTACT_EMAILS.map((e) => (
                <a key={e} href={`mailto:${e}`} className={styles.mail}>
                  {e}
                </a>
              ))}
            </div>
            <Link to="/#enterprise-contact" className={styles.primaryBtn}>
              <span>Start a project</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <MegaFooter />
    </div>
  );
};

export default AboutPage;
