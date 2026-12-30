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
