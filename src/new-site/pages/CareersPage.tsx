import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';
import { CAREERS_META } from '../../seo/siteSeo';
import { MegaFooter } from '../sections/MegaFooter';
import { applyLinks, CAREER_GROUPS, JOB_TERMS, type CareerRole } from '../data/careersData';
import styles from './CareersPage.module.css';

const HERO_IMAGE = '/assets/images/Generative AI Media.jpeg';

export const ApplyLinks: React.FC<{ role: string }> = ({ role }) => {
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

export const JobFacts: React.FC = () => (
  <dl className={styles.facts}>
    {JOB_TERMS.facts.map(([label, value]) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
);

export const RoleDetail: React.FC<{ role: CareerRole; level: 'h2' | 'h4' }> = ({
  role,
  level: Heading,
}) => (
  <div className={styles.roleDetail}>
    <Heading className={styles.detailTitle}>What you will do</Heading>
    <ul className={styles.workList}>
      {role.work.map((w) => (
        <li key={w}>{w}</li>
      ))}
    </ul>
    <Heading className={styles.detailTitle}>Send us</Heading>
    <p>{role.bring}</p>
  </div>
);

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
                urgently looking for interns at our Thiruchi office: writers, directors, editors,
                sound people and AI artists who care about the story first.
              </p>
              <a href="#roles" className={styles.primaryBtn}>
                See the roles
              </a>
            </div>
            <img src={HERO_IMAGE} alt="Film crew working on a studio set" className={styles.heroImg} />
          </div>
        </section>

        <div id="roles" className={styles.roles}>
          <div className={`hf-container ${styles.factsRow}`}>
            <JobFacts />
          </div>
          {CAREER_GROUPS.map((group) => (
            <section key={group.title} className={`hf-container ${styles.group}`}>
              <h2 className={styles.groupTitle}>{group.title}</h2>
              <div className={styles.roleList}>
                {group.roles.map((role) => (
                  <article key={role.id} id={role.id} className={styles.role}>
                    <div className={styles.roleIntro}>
                      <h3 className={styles.roleTitle}>
                        <Link to={`/careers/${role.id}`}>{role.title}</Link>
                      </h3>
                      <p>{role.summary}</p>
                      <ApplyLinks role={role.title} />
                    </div>
                    <RoleDetail role={role} level="h4" />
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
