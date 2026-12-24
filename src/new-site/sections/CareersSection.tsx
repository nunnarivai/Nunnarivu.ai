import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CAREER_GROUPS } from '../data/careersData';
import { useScrollReveal } from '../hooks/useScrollReveal';
import styles from './CareersSection.module.css';

export const CareersSection: React.FC = () => {
  const ref = useRef<HTMLElement | null>(null);
  useScrollReveal(ref);

  return (
    <section id="careers" ref={ref} className={`section--light ${styles.section}`}>
      <div className={`hf-container ${styles.grid}`}>
        <div data-reveal>
          <h2 className={`hf-heading-lg ${styles.title}`}>BUILD AI WITH US</h2>
          <p className={styles.text}>
            AI internships at our Thiruchi office, open now. Build AI software for industry with
            Nunnarivu.ai, or teach it at Nunnarivu.ai Academy.
          </p>
          <Link to="/careers" className={styles.cta}>
            View careers
          </Link>
        </div>
        <div className={styles.teams} data-reveal>
          {CAREER_GROUPS.map((group) => (
            <div key={group.team}>
              <h3 className={styles.team}>{group.team}</h3>
              <ul className={styles.list}>
                {group.roles.map((role) => (
                  <li key={role.id}>
                    <Link to={`/careers/${role.id}`} className={styles.role}>
                      <span>{role.title}</span>
                      <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
