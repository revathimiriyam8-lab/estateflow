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
