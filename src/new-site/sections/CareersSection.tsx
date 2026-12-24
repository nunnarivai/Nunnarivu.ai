import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CAREER_ROLES } from '../data/careersData';
import { useScrollReveal } from '../hooks/useScrollReveal';
import styles from './CareersSection.module.css';

export const CareersSection: React.FC = () => {
  const ref = useRef<HTMLElement | null>(null);
  useScrollReveal(ref);

  return (
    <section id="careers" ref={ref} className={`section--light ${styles.section}`}>
      <div className={`hf-container ${styles.grid}`}>
        <div data-reveal>
          <h2 className={`hf-heading-lg ${styles.title}`}>MAKE FILMS WITH US</h2>
          <p className={styles.text}>
            We are looking for storytellers and film-makers to create short films and ad films with
            agentic AI.
          </p>
          <Link to="/careers" className={styles.cta}>
            View careers
          </Link>
        </div>
        <ul className={styles.list} data-reveal>
          {CAREER_ROLES.map((role) => (
            <li key={role.id}>
              <Link to={`/careers#${role.id}`} className={styles.role}>
                <span>{role.title}</span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
