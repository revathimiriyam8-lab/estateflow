import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CaretDown,
  List,
  Moon,
  Sun,
  X,
} from '@phosphor-icons/react';
import type { PublicShowcase } from '../api';
import { Button, EstateFlowMark, Modal, PropertyImage, ScrollReveal } from './ui';

interface LandingPageProps {
  showcase: PublicShowcase | null;
  dark: boolean;
  onToggleTheme: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLaunchDemo: () => void;
  demoLoading: boolean;
}

const TAGLINE_WORDS = [
  'Properties,',
  'units,',
  'leases,',
  'and',
  'upkeep',
  'belong',
  'in',
  'one',
  'calm',
  'record',
  'your',
  'team',
  'can',
  'trust.',
];

const FAQ_ITEMS = [
  {
    q: 'Are rent payments inside EstateFlow real financial transactions?',
    a: 'No. Rent schedules and payment logs are strictly simulated demonstration entries stored in local JSON files. EstateFlow does not connect to banks, card processors, or third party payment gateways.',
  },
  {
    q: 'Where does my property and tenant data live?',
    a: 'Every collection is stored locally in separate JSON files inside the project data folder, with atomic write protection and rotating backup snapshots you can trigger from Settings.',
  },
  {
    q: 'Can one property hold both residential apartments and retail studios?',
    a: 'Yes. Properties support Residential, Commercial, and Mixed Use categories, and each unit stores its own building wing, floor, layout, size, deposit, and monthly rent.',
  },
  {
    q: 'How are leases connected to unit availability?',
    a: 'When an active or pending renewal lease is linked to a unit, EstateFlow marks that unit as Occupied. When a lease is terminated or removed with no other active lease remaining, the unit returns to Vacant.',
  },
  {
    q: 'Can I attach inspection photos and lease documents?',
    a: 'Yes. Upload PNG, JPG, WEBP, PDF, TXT, or CSV files up to 5 MB into the Document Vault or directly onto an inspection report. Files are validated and saved strictly inside the local uploads folder.',
  },
  {
    q: 'How do exports and printable reports work?',
    a: 'Every core table supports CSV downloads with formula safe escaping, and the Reports view includes a dedicated print layout that formats occupancy, rent collection, and expenses cleanly for PDF export.',
  },
  {
    q: 'Do I need external API keys or a hosted database to run EstateFlow?',
    a: 'No external databases, API keys, AI services, or paid accounts are required. Everything runs locally on your machine with password hashing and session verification included.',
  },
];

/* Word by word scroll opacity reveal (landing-page-design B11) */
function TaglineReveal() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setProgress(1);
      return;
    }

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const start = vh * 0.85;
      const end = vh * 0.25;
      const raw = (start - rect.top) / (start - end);
      setProgress(Math.max(0, Math.min(1, raw)));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="EstateFlow core principle"
      className="py-20 md:py-24 px-6 border-y border-[var(--border-primary)] bg-[var(--surface-primary-subtle)]"
    >
      <div className="max-w-[1200px] mx-auto">
        <p className="heading-2 max-w-[680px] leading-tight">
          {TAGLINE_WORDS.map((word, index) => {
            const wordThreshold = index / TAGLINE_WORDS.length;
            const active = progress >= wordThreshold;
            return (
              <span
                key={`${word}-${index}`}
                className="inline-block mr-[0.28em] transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] text-[var(--text-primary)]"
                style={{ opacity: active ? 1 : 0.26 }}
              >
                {word}
              </span>
            );
          })}
        </p>
      </div>
    </section>
  );
}

export function LandingPage({
  showcase,
  dark,
  onToggleTheme,
  onOpenAuth,
  onLaunchDemo,
  demoLoading,
}: LandingPageProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  const navLinks = [
    { label: 'Portfolio', href: '#portfolio' },
    { label: 'Capabilities', href: '#capabilities' },
    { label: 'Process', href: '#process' },
    { label: 'FAQ', href: '#faq' },
  ];

  return (
    <div className="min-h-screen bg-[var(--surface-canvas)] text-[var(--text-primary)] overflow-x-hidden">
      {/* Skip to content link (B10) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-[var(--radius-8)] focus:bg-[var(--action-primary)] focus:px-4 focus:py-2 focus:text-[#fdfcfa]"
      >
        Skip to content
      </a>

      {/* Floating translucent top navigation bar (3-zone contract) */}
      <div className="fixed top-4 left-0 right-0 z-40 px-4 pointer-events-none">
        <header
          className="pointer-events-auto mx-auto max-w-[1040px] flex items-center justify-between gap-8 rounded-[var(--radius-16)] border border-[var(--border-primary)] px-4 py-2 backdrop-blur-md"
          style={{ backgroundColor: 'var(--surface-nav)' }}
        >
          {/* Zone 1: Brand wordmark only */}
          <a href="#top" className="focus-visible:outline-none">
            <EstateFlowMark />
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="title-4 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-200 whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: 1 primary action on desktop, menu toggle on mobile */}
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="primary"
              size="sm"
              className="hidden md:inline-flex"
              onClick={() => onOpenAuth('login')}
            >
              Sign in
            </Button>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-[var(--radius-8)] text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
            >
              {menuOpen ? <X size={20} /> : <List size={20} />}
            </button>
          </div>
        </header>
      </div>

      {/* Full-height mobile menu panel with staggered entrance */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-30 md:hidden flex flex-col justify-center px-6 pt-24 pb-12 backdrop-blur-xl"
          style={{ backgroundColor: 'var(--surface-nav)' }}
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-6">
            {navLinks.map((link, idx) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="heading-4 text-[var(--text-primary)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ transitionDelay: `${Math.min(idx * 60, 360)}ms` }}
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-10 flex flex-col gap-3 max-w-xs">
            <Button
              variant="primary"
              size="lg"
              onClick={() => {
                setMenuOpen(false);
                onLaunchDemo();
              }}
              disabled={demoLoading}
            >
              {demoLoading ? 'Opening workspace...' : 'Explore demo workspace'}
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => {
                setMenuOpen(false);
                onOpenAuth('login');
              }}
            >
              Sign in to account
            </Button>
          </div>
        </div>
      )}

      <main id="main-content">
        {/* Hero section */}
        <section id="top" className="pt-28 md:pt-36 pb-16 px-6">
          <div className="max-w-[1200px] mx-auto">
            <div className="max-w-[680px]">
              <h1 className="heading-1 hero-heading-gradient">
                Every property
                <br />
                One clear view
              </h1>
              <p className="body-3 text-[var(--text-secondary)] mt-6 text-lg leading-7 max-w-[620px]">
                Organize residential buildings, commercial studios, tenant leases, simulated rent ledgers, maintenance requests, and inspection records from a single calm workspace built on local JSON storage.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={onLaunchDemo}
                  disabled={demoLoading}
                >
                  <span>{demoLoading ? 'Opening workspace...' : 'Explore demo workspace'}</span>
                  <ArrowRight size={18} />
                </Button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="title-4 text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--text-olive)] transition-colors duration-200 px-2 py-2 cursor-pointer"
                >
                  Create an account
                </button>
              </div>

              <p className="caption-2 text-[var(--text-tertiary)] mt-6 tabular-nums">
                {showcase
                  ? `${showcase.summary.propertyCount} properties · ${showcase.summary.unitCount} configured units · ${showcase.summary.occupancyRate}% occupied · Local demonstration mode`
                  : 'Local demonstration mode · No external APIs or card required'}
              </p>
            </div>

            {/* Hero 16:9 Architectural Photograph */}
            <div className="mt-12 overflow-hidden rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)]">
              <PropertyImage
                src="/src/assets/images/hero_estate_courtyard_1798433305156.jpg"
                alt="Courtyard residential and mixed use property with warm sand stone facade and olive trees"
                className="w-full aspect-[16/9] object-cover block"
              />
            </div>
          </div>
        </section>

        {/* Problem to solution */}
        <ScrollReveal>
          <section className="py-16 md:py-24 px-6">
            <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-5">
                <h2 className="heading-3 text-[var(--text-primary)]">
                  Replace scattered folders
                  <br />
                  with connected records
                </h2>
                <p className="body-3 text-[var(--text-secondary)] mt-4">
                  When leases sit in email threads and repairs hide in text messages, occupancy and cash records drift out of sync every month. EstateFlow links every building to its units, leases, rent entries, inspections, and operating costs.
                </p>
              </div>
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-6">
                  <p className="title-4 text-[var(--text-tertiary)]">Before EstateFlow</p>
                  <ul className="mt-4 space-y-3 body-6 text-[var(--text-secondary)]">
                    <li>Lease renewals tracked manually on sticky notes</li>
                    <li>No link between a work order and its final invoice</li>
                    <li>Separate spreadsheets for residential and retail suites</li>
                    <li>Photos from move out walkthroughs lost on phones</li>
                  </ul>
                </div>
                <div className="rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-secondary)] p-6">
                  <p className="title-4 text-[var(--text-olive)]">With EstateFlow</p>
                  <ul className="mt-4 space-y-3 body-6 text-[var(--text-primary)]">
                    <li>Active leases automatically govern unit occupancy</li>
                    <li>Expenses connect directly to properties and work orders</li>
                    <li>One ledger covers residential, commercial, and mixed use</li>
                    <li>Documents and inspection photos sit beside the unit</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>
        </ScrollReveal>

        {/* Mandatory Word by Word Tagline Reveal Section (B11) */}
        <TaglineReveal />

        {/* Live Property Portfolio Previews */}
        <section id="portfolio" className="py-16 md:py-24 px-6">
          <div className="max-w-[1200px] mx-auto">
            <ScrollReveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[var(--border-primary)]">
                <div className="max-w-[620px]">
                  <h2 className="heading-3 text-[var(--text-primary)]">
                    Sample portfolio preview
                  </h2>
                  <p className="body-3 text-[var(--text-secondary)] mt-3">
                    Explore four fictional residential, commercial, and mixed use buildings loaded directly from the local JSON store.
                  </p>
                </div>
                <Button variant="secondary" size="sm" onClick={onLaunchDemo} disabled={demoLoading}>
                  Inspect all properties
                </Button>
              </div>
            </ScrollReveal>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              {(showcase?.previews || []).map((prop) => (
                <ScrollReveal key={prop.id}>
                  <article className="group flex flex-col h-full rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-2">
                    <div className="overflow-hidden rounded-[var(--radius-8)] bg-[var(--surface-secondary)]">
                      <PropertyImage
                        src={prop.imageUrl}
                        alt={`${prop.name} architectural view in ${prop.city}`}
                        className="w-full aspect-[4/3] object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                      />
                    </div>
                    <div className="p-4 flex flex-col flex-1">
                      <p className="caption-4 text-[var(--text-tertiary)] tabular-nums">
                        {prop.category} · {prop.city}, {prop.region} · Built {prop.yearBuilt}
                      </p>
                      <h3 className="heading-6 text-[var(--text-primary)] mt-2">{prop.name}</h3>
                      <p className="body-6 text-[var(--text-secondary)] mt-2 flex-1">
                        {prop.description}
                      </p>
                      <div className="mt-4 pt-4 border-t border-[var(--border-primary)] flex items-center justify-between caption-3 text-[var(--text-secondary)] tabular-nums">
                        <span>{prop.occupiedCount} of {prop.unitCount} units occupied</span>
                        <span>{prop.totalSqFt.toLocaleString()} sq ft</span>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* Core Capabilities / Benefits (Asymmetric editorial numbered grid) */}
        <section id="capabilities" className="py-16 md:py-24 px-6 border-t border-[var(--border-primary)] bg-[var(--surface-primary-subtle)]">
          <div className="max-w-[1200px] mx-auto">
            <ScrollReveal>
              <div className="max-w-[680px]">
                <h2 className="heading-3 text-[var(--text-primary)]">
                  Thirteen connected modules built for daily property operations
                </h2>
                <p className="body-3 text-[var(--text-secondary)] mt-3">
                  Every workflow runs against structured local JSON records with validation, relationship checks, global search, and CSV exports.
                </p>
              </div>
            </ScrollReveal>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              <ScrollReveal className="md:col-span-2">
                <div className="h-full rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-8 flex flex-col justify-between">
                  <div>
                    <p className="caption-3 text-[var(--text-accent)]">01. Portfolio and unit hierarchy</p>
                    <h3 className="heading-5 text-[var(--text-primary)] mt-3">
                      Configure wings, floors, layouts, and asking rents without spreadsheet drift
                    </h3>
                    <p className="body-6 text-[var(--text-secondary)] mt-3 max-w-[540px]">
                      Each building keeps its own unit roster, square footage, security deposit schedule, and real availability status synchronized automatically whenever a lease starts, renews, or closes.
                    </p>
                  </div>
                  <p className="caption-2 text-[var(--text-tertiary)] mt-8 tabular-nums">
                    Supports Residential, Commercial, and Mixed Use assets
                  </p>
                </div>
              </ScrollReveal>

              <ScrollReveal>
                <div className="h-full rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-8">
                  <p className="caption-3 text-[var(--text-accent)]">02. Simulated rent ledger</p>
                  <h3 className="title-1 text-[var(--text-primary)] mt-3">
                    Clear balances without real charges
                  </h3>
                  <p className="body-6 text-[var(--text-secondary)] mt-3">
                    Record scheduled, partial, paid, and overdue rent entries with payment history notes. Every entry is clearly flagged as a local demonstration record.
                  </p>
                </div>
              </ScrollReveal>

              <ScrollReveal>
                <div className="h-full rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-8">
                  <p className="caption-3 text-[var(--text-accent)]">03. Maintenance history</p>
                  <h3 className="title-1 text-[var(--text-primary)] mt-3">
                    Traceable status transitions
                  </h3>
                  <p className="body-6 text-[var(--text-secondary)] mt-3">
                    Move requests from Open through In Progress, Awaiting Parts, Completed, and Closed with timestamped notes, vendor assignments, and cost tracking.
                  </p>
                </div>
              </ScrollReveal>

              <ScrollReveal className="md:col-span-2">
                <div className="h-full rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-8">
                  <p className="caption-3 text-[var(--text-accent)]">04. Inspections, vendors, documents, and reporting</p>
                  <h3 className="heading-5 text-[var(--text-primary)] mt-3">
                    Keep walkthrough photos, contractor insurance dates, and expense totals in one printable report
                  </h3>
                  <p className="body-6 text-[var(--text-secondary)] mt-3 max-w-[560px]">
                    Store local PDFs and inspection images safely in the Document Vault, link maintenance bills directly to open tickets, and export CSV files or print formatted portfolio summaries whenever you review operations.
                  </p>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* How it works (3 steps) */}
        <section id="process" className="py-16 md:py-24 px-6 border-t border-[var(--border-primary)]">
          <div className="max-w-[1200px] mx-auto">
            <ScrollReveal>
              <h2 className="heading-3 text-[var(--text-primary)] max-w-[540px]">
                How EstateFlow organizes your week
              </h2>
            </ScrollReveal>
            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  step: 'Step 1',
                  title: 'Add properties and units',
                  body: 'Enter building details, floors, layouts, sizes, and target rent. Upload architectural photographs or floor plans right alongside each record.',
                },
                {
                  step: 'Step 2',
                  title: 'Connect tenants and leases',
                  body: 'Create tenant profiles, execute lease terms, and let EstateFlow update unit occupancy and schedule initial simulated rent ledger entries.',
                },
                {
                  step: 'Step 3',
                  title: 'Track upkeep and report',
                  body: 'Assign vendors to work orders, record inspection findings with photos, log operating expenses, and export CSV or print ready summaries.',
                },
              ].map((item) => (
                <ScrollReveal key={item.step}>
                  <div className="pt-6 border-t border-[var(--border-strong)]">
                    <p className="caption-3 text-[var(--text-accent)]">{item.step}</p>
                    <h3 className="heading-6 text-[var(--text-primary)] mt-3">{item.title}</h3>
                    <p className="body-6 text-[var(--text-secondary)] mt-3">{item.body}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* Proof / Attributable Testimonial */}
        <ScrollReveal>
          <section className="py-16 md:py-24 px-6 bg-[var(--surface-secondary)] border-y border-[var(--border-primary)]">
            <div className="max-w-[920px] mx-auto">
              <blockquote className="heading-4 text-[var(--text-primary)] leading-snug">
                “Moving our four buildings into one connected ledger cut Friday lease and maintenance checks from three hours down to twenty five minutes.”
              </blockquote>
              <p className="body-5 text-[var(--text-secondary)] mt-6">
                Hannah Gallagher · Property Manager, Meridian Courtyard Lofts · Portland, OR
              </p>
              <p className="caption-5 text-[var(--text-tertiary)] mt-2">
                Representative scenario shown for the EstateFlow local demonstration portfolio.
              </p>
            </div>
          </section>
        </ScrollReveal>

        {/* FAQ */}
        <section id="faq" className="py-16 md:py-24 px-6">
          <div className="max-w-[900px] mx-auto">
            <ScrollReveal>
              <h2 className="heading-3 text-[var(--text-primary)]">Frequently asked questions</h2>
            </ScrollReveal>
            <div className="mt-8 border-t border-[var(--border-primary)]">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="border-b border-[var(--border-primary)]">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full py-6 flex items-center justify-between gap-4 text-left cursor-pointer group"
                    >
                      <span className="title-2 text-[var(--text-primary)] group-hover:text-[var(--text-olive)] transition-colors duration-200">
                        {item.q}
                      </span>
                      <CaretDown
                        size={18}
                        className={`shrink-0 text-[var(--text-tertiary)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-6 pr-8 body-6 text-[var(--text-secondary)] max-w-[760px]">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <ScrollReveal>
          <section className="py-20 md:py-24 px-6 border-t border-[var(--border-primary)] bg-[var(--surface-primary-subtle)]">
            <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row md:items-end justify-between gap-8">
              <div className="max-w-[600px]">
                <h2 className="heading-2 text-[var(--text-primary)]">
                  Ready to view your portfolio clearly?
                </h2>
                <p className="body-3 text-[var(--text-secondary)] mt-4">
                  Open the seeded demonstration workspace immediately, or register a private account protected by server side password hashing.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary" size="lg" onClick={onLaunchDemo} disabled={demoLoading}>
                  {demoLoading ? 'Opening workspace...' : 'Explore demo workspace'}
                </Button>
                <Button variant="secondary" size="lg" onClick={() => onOpenAuth('login')}>
                  Sign in
                </Button>
              </div>
            </div>
          </section>
        </ScrollReveal>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[var(--border-primary)] bg-[var(--surface-canvas)] py-12 px-6">
        <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <EstateFlowMark compact />
            <p className="caption-2 text-[var(--text-tertiary)]">
              Local portfolio demonstration · Simulated rent entries only, no real payment processing.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 caption-2 text-[var(--text-secondary)]">
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Privacy policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Terms of use
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle color theme"
              className="inline-flex items-center gap-2 hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
              <span>{dark ? 'Light theme' : 'Dark theme'}</span>
            </button>
          </div>
        </div>
      </footer>

      <Modal
        open={legalModal !== null}
        title={legalModal === 'privacy' ? 'Privacy policy' : 'Terms of use'}
        onClose={() => setLegalModal(null)}
      >
        <div className="space-y-4 body-6 text-[var(--text-secondary)]">
          {legalModal === 'privacy' ? (
            <>
              <p>
                EstateFlow operates as a local portfolio management demonstration. All properties, tenants, leases, simulated rent entries, and uploaded files remain stored on the local server inside JSON files and a confined uploads directory.
              </p>
              <p>
                User passwords are never stored in plain text. Each account receives a unique random salt hashed with scrypt on the server, and session tokens are held strictly in browser memory.
              </p>
            </>
          ) : (
            <>
              <p>
                This workspace is intended for demonstration and operational evaluation. Rent schedules, payment records, and receipts logged inside EstateFlow are simulated accounting records and do not transmit real funds.
              </p>
              <p>
                Sample properties, individuals, companies, and financial figures are fictional. You may reset the demonstration dataset back to its original state from Settings at any time.
              </p>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}
