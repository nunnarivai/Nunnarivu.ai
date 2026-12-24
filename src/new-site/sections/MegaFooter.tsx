/** @jsxRuntime classic */
import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import {
  VERIFIED_SOCIAL_LINKS,
  NUNNARIVU_OFFICE_ADDRESS_LINES,
  BODHI_MULTIVERSE_URL,
  type ShowcaseCategoryId,
  type ContactServiceOption,
} from '../data/enterpriseData';
import styles from './MegaFooter.module.css';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elementName: string]: any;
    }
  }
}

interface MegaFooterProps {
  variant?: 'enterprise' | 'blog';
  onSelectShowcaseCategory?: (category: ShowcaseCategoryId) => void;
  onRequestService?: (service: ContactServiceOption) => void;
}

/** Let the browser handle new-tab / new-window clicks. */
const opensElsewhere = (e: React.MouseEvent) =>
  e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;

export const MegaFooter: React.FC<MegaFooterProps> = ({
  variant = 'enterprise',
  onSelectShowcaseCategory,
  onRequestService,
}) => {
  const isBlogVariant = variant === 'blog';
  const navigate = useNavigate();
  const location = useLocation();
  const currentYear = new Date().getFullYear();

  const isLanding =
    location.pathname === '/' ||
    location.pathname === '/enterprise' ||
    location.pathname === '/new-site' ||
    location.pathname === '/new-site/';

  const scrollToSection = (sectionId: string) => {
    if (isLanding) {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate(`/#${sectionId}`);
    }
  };

  const handleEnterpriseLink = () => {
    if (onRequestService && isLanding) onRequestService('Enterprise AI Solutions');
    else scrollToSection('enterprise-contact');
  };

  const handleServiceLink = (categoryId: ShowcaseCategoryId) => {
    if (onSelectShowcaseCategory && isLanding) {
      onSelectShowcaseCategory(categoryId);
      document.getElementById('creative-showcase')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/#creative-showcase');
    }
  };

  return (
    <footer
      id="footer"
      className={`section--light ${styles.footer} ${isBlogVariant ? styles.footerBlog : ''}`}
      data-testid={isBlogVariant ? 'blog-footer' : 'mega-footer'}
      data-footer-variant={variant}
    >
      <div className={`hf-container ${styles.inner}`}>
        <div className={`${styles.topSection} ${isBlogVariant ? styles.topSectionBlog : ''}`}>
          {/* SECTION 1 — BRAND & OFFICE ADDRESSES */}
          <div className={styles.brandCol}>
            <Link to="/" className={styles.brandMarkRow} aria-label="Nunnarivu.ai home" data-testid="footer-brand-link">
              <BrandLogo variant="footer" decorative />
              <span className={styles.brandName} data-testid="footer-brand-name">
                Nunnarivu.ai
              </span>
            </Link>

            <div className={`${styles.officesList} ${isBlogVariant ? styles.officesListBlog : ''}`}>
              <div className={styles.officeBlock} data-office="uk">
                <h3 className={styles.officeHeading}>
                  <MapPin size={14} className={styles.officePin} aria-hidden="true" />
                  <span>Our Manchester Office</span>
                </h3>
                <address className={styles.officeAddress}>
                  Pro Frontend UK Pvt Ltd
                  <br />
                  Withington Works, Burton Road,
                  <br />
                  Withington, Manchester M20 3EB
                  <br />
                  United Kingdom
                </address>
              </div>

              <div className={styles.officeBlock} data-office="trichy">
                <h3 className={styles.officeHeading}>
                  <MapPin size={14} className={styles.officePin} aria-hidden="true" />
                  <span>Our Thiruchi Office</span>
                </h3>
                <address className={styles.officeAddress}>
                  {NUNNARIVU_OFFICE_ADDRESS_LINES.map((line, idx) => (
                    <React.Fragment key={line}>
                      {idx > 0 && <br />}
                      {line}
                    </React.Fragment>
                  ))}
                </address>
              </div>
            </div>
          </div>

          {/* Link Columns (Blog variant excludes Quick Links & Services) */}
          <div className={`${styles.columnsGrid} ${isBlogVariant ? styles.columnsGridBlog : ''}`}>
            {!isBlogVariant && (
              <>
                {/* SECTION 2 — QUICK LINKS */}
                <nav className={styles.column} aria-label="Quick Links">
                  <h3 className={styles.colHeading}>Quick Links</h3>
                  <ul className={styles.linkList}>
                    <li>
                      <Link
                        to="/"
                        className={styles.footerLink}
                        onClick={(e: React.MouseEvent) => {
                          if (opensElsewhere(e)) return;
                          e.preventDefault();
                          scrollToSection('hero');
                        }}
                      >
                        Home
                      </Link>
                    </li>
                    <li>
                      <Link to="/about" className={styles.footerLink}>
                        About
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/#creative-showcase"
                        className={styles.footerLink}
                        onClick={(e: React.MouseEvent) => {
                          if (opensElsewhere(e)) return;
                          e.preventDefault();
                          scrollToSection('creative-showcase');
                        }}
                      >
                        Our Services
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/#our-work"
                        className={styles.footerLink}
                        onClick={(e: React.MouseEvent) => {
                          if (opensElsewhere(e)) return;
                          e.preventDefault();
                          scrollToSection('our-work');
                        }}
                      >
                        Creative Work
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/#studios"
                        className={styles.footerLink}
                        onClick={(e: React.MouseEvent) => {
                          if (opensElsewhere(e)) return;
                          e.preventDefault();
                          scrollToSection('studios');
                        }}
                      >
                        Cinema Studio
                      </Link>
                    </li>
                    <li>
                      <Link to="/academy" className={styles.footerLink}>
                        Academy
                      </Link>
                    </li>
                    <li>
                      <Link to="/careers" className={styles.footerLink}>
                        Careers
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/#enterprise-contact"
                        className={styles.footerLink}
                        onClick={(e: React.MouseEvent) => {
                          if (opensElsewhere(e)) return;
                          e.preventDefault();
                          scrollToSection('enterprise-contact');
                        }}
                      >
                        Contact
                      </Link>
                    </li>
                  </ul>
                </nav>

                {/* SECTION 3 — SERVICES */}
                <nav className={styles.column} aria-label="Services">
                  <h3 className={styles.colHeading}>Services</h3>
                  <ul className={styles.linkList}>
                    <li>
                      <Link
                        to="/#creative-showcase"
                        className={styles.footerLink}
                        onClick={(e: React.MouseEvent) => {
                          if (opensElsewhere(e)) return;
                          e.preventDefault();
                          handleServiceLink('video-generation');
                        }}
                      >
                        AI Video
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/#creative-showcase"
                        className={styles.footerLink}
                        onClick={(e: React.MouseEvent) => {
                          if (opensElsewhere(e)) return;
                          e.preventDefault();
                          handleServiceLink('image-generation');
                        }}
                      >
                        AI Image
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/#creative-showcase"
                        className={styles.footerLink}
                        onClick={(e: React.MouseEvent) => {
                          if (opensElsewhere(e)) return;
                          e.preventDefault();
                          handleServiceLink('voice-generation');
                        }}
                      >
                        AI Voice
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/#creative-showcase"
                        className={styles.footerLink}
                        onClick={(e: React.MouseEvent) => {
                          if (opensElsewhere(e)) return;
                          e.preventDefault();
                          handleServiceLink('movie-creation');
                        }}
                      >
                        AI Movie Creation
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/#enterprise-contact"
                        className={styles.footerLink}
                        onClick={(e: React.MouseEvent) => {
                          if (opensElsewhere(e)) return;
                          e.preventDefault();
                          handleEnterpriseLink();
                        }}
                      >
                        Enterprise AI Solutions
                      </Link>
                    </li>
                  </ul>
                </nav>
              </>
            )}

            {/* SECTION 4 — CONNECT */}
            <nav className={styles.column} aria-label="Connect">
              <h3 className={styles.colHeading}>Connect</h3>
              <ul className={`${styles.linkList} ${isBlogVariant ? styles.linkListBlog : ''}`}>
                {VERIFIED_SOCIAL_LINKS.map((soc) => (
                  <li key={soc.id}>
                    <a
                      href={soc.href}
                      className={styles.footerLink}
                      target={soc.external ? '_blank' : undefined}
                      rel={soc.external ? 'noopener noreferrer' : undefined}
                    >
                      {soc.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* SECTION 5 — BODHI MULTIVERSE PARENT ECOSYSTEM LOGO */}
          <div className={styles.partnerCol} data-testid="bodhi-multiverse-badge">
            <a
              href={BODHI_MULTIVERSE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.bodhiLink}
              aria-label="Visit Bodhi Multiverse"
              title="Visit Bodhi Multiverse"
            >
              <img
                src="/assets/new-site/enterprise/brand/bodhi-multiverse-logo.png"
                alt="Bodhi Multiverse"
                className={styles.bodhiLogo}
                width={148}
                height={148}
                loading="lazy"
              />
            </a>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className={styles.bottomBar}>
          <p className={styles.copyright}>
            Copyright © {currentYear} Nunnarivu.ai. All rights reserved.
          </p>

          <button
            type="button"
            className={styles.backToTopBtn}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
};
