import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';
import { careerRoleMeta, CAREERS_META } from '../../seo/siteSeo';
import { MegaFooter } from '../sections/MegaFooter';
import { CAREER_ROLES, careerTeam } from '../data/careersData';
import { ApplyLinks, JobFacts, RoleDetail } from './CareersPage';
import styles from './CareersPage.module.css';

export const CareerRolePage: React.FC = () => {
  const { roleId } = useParams<{ roleId: string }>();
  const role = CAREER_ROLES.find((r) => r.id === roleId);
  usePageMeta(role ? careerRoleMeta(role) : CAREERS_META);
  if (!role) return <Navigate to="/careers" replace />;

  return (
    <div className={styles.page} data-testid="career-role-page">
      <main id="main">
        <section className={styles.hero}>
          <div className={`hf-container ${styles.heroCopy}`}>
            <Link to="/careers" className={styles.backLink}>
              <ArrowLeft size={15} aria-hidden="true" />
              <span>All careers</span>
            </Link>
            <h1 className={`${styles.heroTitle} ${styles.roleHeroTitle}`}>{role.title} internship</h1>
            <p className={styles.heroLead}>
              {role.summary} You will work with {careerTeam(role.id)}.
            </p>
            <ApplyLinks role={role.title} />
          </div>
        </section>
        <section className={`hf-container ${styles.roleBody}`}>
          <JobFacts />
          <RoleDetail role={role} level="h2" />
        </section>
        <section className={`hf-container ${styles.others}`}>
          <h2 className={styles.groupTitle}>Other internships</h2>
          <ul className={styles.otherList}>
            {CAREER_ROLES.filter((r) => r.id !== role.id).map((r) => (
              <li key={r.id}>
                <Link to={`/careers/${r.id}`}>{r.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <MegaFooter />
    </div>
  );
};

export default CareerRolePage;
