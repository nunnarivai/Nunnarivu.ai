import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';
import { CAREERS_META } from '../../seo/siteSeo';
import { MegaFooter } from '../sections/MegaFooter';
import { applyLinks, CAREER_GROUPS } from '../data/careersData';
import styles from './CareersPage.module.css';

const HERO_IMAGE = '/assets/images/Generative AI Media.jpeg';

const ApplyLinks: React.FC<{ role: string }> = ({ role }) => {
  const links = applyLinks(role);
  return (
    <div className={styles.apply}>
      <a href={links.email} className={styles.primaryBtn} aria-label={`Apply by email: ${role}`}>
        Apply by email
      </a>
      <a
        href={links.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.lineBtn}
        aria-label={`Apply on WhatsApp: ${role}`}
      >
        WhatsApp
      </a>
    </div>
  );
};

export const CareersPage: React.FC = () => {
  usePageMeta(CAREERS_META);
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [hash]);

  return (
    <div className={styles.page} data-testid="careers-page">
      <main id="main">
        <section className={styles.hero}>
          <div className={`hf-container ${styles.heroGrid}`}>
            <div className={styles.heroCopy}>
              <Link to="/" className={styles.backLink}>
                <ArrowLeft size={15} aria-hidden="true" />
                <span>Back to Home</span>
              </Link>
              <h1 className={styles.heroTitle}>Make films with us, and with AI</h1>
              <p className={styles.heroLead}>
                Nunnarivu.ai makes short films and ad films with generative and agentic AI. We are
                looking for writers, directors, editors, sound people and AI artists who care about
                the story first.
              </p>
              <a href="#roles" className={styles.primaryBtn}>
                See the roles
              </a>
            </div>
            <img src={HERO_IMAGE} alt="Film crew working on a studio set" className={styles.heroImg} />
          </div>
        </section>

        <div id="roles" className={styles.roles}>
          {CAREER_GROUPS.map((group) => (
            <section key={group.title} className={`hf-container ${styles.group}`}>
              <h2 className={styles.groupTitle}>{group.title}</h2>
              <div className={styles.roleList}>
                {group.roles.map((role) => (
                  <article key={role.id} id={role.id} className={styles.role}>
                    <div className={styles.roleIntro}>
                      <h3 className={styles.roleTitle}>{role.title}</h3>
                      <p>{role.summary}</p>
                      <ApplyLinks role={role.title} />
                    </div>
                    <div className={styles.roleDetail}>
                      <h4 className={styles.detailTitle}>What you will do</h4>
                      <ul className={styles.workList}>
                        {role.work.map((w) => (
                          <li key={w}>{w}</li>
                        ))}
                      </ul>
                      <h4 className={styles.detailTitle}>Send us</h4>
                      <p>{role.bring}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>

        <section className={styles.dark}>
          <div className={`hf-container ${styles.open}`}>
            <div>
              <h2 className={styles.openTitle}>Your skill is not on the list?</h2>
              <p className={styles.openText}>
                If you make films, music, design or AI tools, show us your work and tell us where you
                would fit.
              </p>
            </div>
            <ApplyLinks role="Open application" />
          </div>
        </section>
      </main>
      <MegaFooter />
    </div>
  );
};

export default CareersPage;
