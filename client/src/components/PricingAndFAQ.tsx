'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, useMotionValueEvent, useSpring } from 'motion/react';
import { Check, ChevronDown, ArrowRight } from 'lucide-react';
import { GLIDE_SPRING, useSafeReducedMotion } from '@/lib/motion';

type BillingCadence = 'monthly' | 'annual';

interface Tier {
  index: string;
  name: string;
  tag?: string;
  monthlyPrice: number;
  annualPrice: number;
  monthlyNote: string;
  annualNote: string;
  description: string;
  features: string[];
  cta: string;
  ctaLink: string;
  highlighted?: boolean;
}

const TIERS: Tier[] = [
  {
    index: '01',
    name: 'Free Starter',
    monthlyPrice: 0,
    annualPrice: 0,
    monthlyNote: 'Free forever · no card required',
    annualNote: 'Free forever · no card required',
    description:
      'Explore Lesson 1 of every monograph, download starter study guides, and join peer study discussions.',
    features: [
      'Lesson 1 previews across 2,400+ courses',
      'Downloadable study guides & concept maps',
      'Community reading rooms & forums',
      'Starter module knowledge checks',
    ],
    cta: 'Start learning free',
    ctaLink: '/courses',
    highlighted: false,
  },
  {
    index: '02',
    name: 'Ndemy Plus',
    tag: 'Recommended',
    monthlyPrice: 19,
    annualPrice: 15,
    monthlyNote: 'per month · cancel anytime',
    annualNote: 'per month · billed $180 annually',
    description:
      'Unlimited access to all self-paced monographs across business, design, technology, languages, and science.',
    features: [
      'All 2,400+ monographs & new releases',
      'Full interactive quizzes & workbooks',
      'PDF guides, templates & audio deep-dives',
      'Verified completion certificates',
      'Desktop & mobile reading sync',
      'Priority instructor Q&A access',
    ],
    cta: 'Begin Ndemy Plus',
    ctaLink: '/auth/register',
    highlighted: true,
  },
  {
    index: '03',
    name: 'Live Cohort',
    tag: '25 seats max',
    monthlyPrice: 299,
    annualPrice: 249,
    monthlyNote: 'per 6-week cohort · standard rate',
    annualNote: 'per 6-week cohort · Plus member rate',
    description:
      'Guided 6-week interactive cohorts with live seminars, peer studio critiques, and direct capstone feedback.',
    features: [
      'Everything inside Ndemy Plus included',
      '6 weeks of live seminars & Q&A clinics',
      'Written feedback on your capstone',
      'Small-group accountability reviews',
      'Portfolio & career review sessions',
      'Priority workshop invitations',
    ],
    cta: 'Explore live cohorts',
    ctaLink: '/live-classes',
    highlighted: false,
  },
];

const FAQS = [
  {
    index: '01',
    question: 'How is Ndemy different from other online course platforms?',
    answer:
      'Ndemy pairs structured curriculum rigor with calm editorial readability — combining video lectures, audio deep-dives, downloadable PDF workbooks, live online cohorts, and in-person workshops without marketplace clutter.',
  },
  {
    index: '02',
    question: 'Can I learn entirely at my own pace or do I need to attend live sessions?',
    answer:
      'All self-paced monographs and Ndemy Plus modules are 100% on-demand. Whenever you want real-time critique and peer discussion, you can opt into a Live Online Cohort or In-Person Workshop.',
  },
  {
    index: '03',
    question: 'Do I receive a certificate when I finish a course?',
    answer:
      'Yes. Every completed monograph on Ndemy Plus or individual enrollment includes a verified digital certificate suitable for LinkedIn, resumes, and employer L&D records.',
  },
  {
    index: '04',
    question: 'Can I preview a course before enrolling?',
    answer:
      'Yes. Lesson 1 of every course is available to preview free of charge, and you can inspect the full module index, deliverable summary, and instructor credentials before enrolling.',
  },
  {
    index: '05',
    question: 'What subjects are available on Ndemy?',
    answer:
      'Ndemy covers Business & Finance, Data & AI, UI/UX & Creative Design, Software Architecture, Marketing, Languages, Science & Humanities, and Executive Communication.',
  },
  {
    index: '06',
    question: 'Can I expense Ndemy through my employer or school?',
    answer:
      'Yes. Many learners use company L&D stipends or university study budgets. Itemized receipts and invoices are issued immediately after checkout.',
  },
];

function RollingPrice({
  amount,
  reducedMotion,
}: {
  amount: number;
  reducedMotion: boolean;
}) {
  const spring = useSpring(amount, {
    stiffness: 260,
    damping: 30,
    mass: 0.8,
  });
  const [display, setDisplay] = useState<number>(amount);

  useEffect(() => {
    if (reducedMotion) {
      spring.jump(amount);
      setDisplay(amount);
    } else {
      spring.set(amount);
    }
  }, [amount, reducedMotion, spring]);

  useMotionValueEvent(spring, 'change', (latest) => {
    setDisplay(Math.round(latest));
  });

  return (
    <span className="font-mono text-4xl sm:text-[42px] leading-none font-semibold tracking-[-0.03em] tabular-nums text-[var(--text-primary)]">
      ${display}
    </span>
  );
}

export default function PricingAndFAQ() {
  const reducedMotion = useSafeReducedMotion();
  const [billing, setBilling] = useState<BillingCadence>('annual');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      id="tuition"
      className="py-20 sm:py-24 lg:py-28 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header + Billing Cadence Toggle */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-3 max-w-[60ch]">
            <span className="font-mono text-xs tabular-nums text-[var(--accent)] font-medium block">
              06 / Tuition ledger
            </span>
            <h2 className="font-display text-[clamp(1.9rem,3.6vw,2.85rem)] font-medium tracking-[-0.025em] leading-[1.1] text-[var(--text-primary)]">
              Transparent tuition for every stage of study.
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-muted)] leading-[1.65]">
              Start free with Lesson 1 previews, unlock the full monograph index with Ndemy Plus,
              or join a mentored live cohort.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Billing cadence"
            className="inline-flex items-center p-1 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] self-start md:self-auto"
          >
            {(
              [
                { id: 'monthly', label: 'Monthly' },
                { id: 'annual', label: 'Annual · save 21%' },
              ] as const
            ).map((opt) => {
              const isActive = billing === opt.id;
              return (
                <motion.button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                  onClick={() => setBilling(opt.id)}
                  className={`relative min-h-[44px] px-4 rounded-[4px] font-mono text-xs tabular-nums whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[var(--accent-ink)] font-semibold'
                      : 'text-[var(--text-muted)] font-medium hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="pricing-billing-toggle"
                      transition={reducedMotion ? { duration: 0 } : GLIDE_SPRING}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-[4px] bg-[var(--accent)] pointer-events-none"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Architectural Hairline Pricing Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border border-[var(--border-subtle)] rounded-[8px] bg-[var(--bg-canvas)] divide-y md:divide-y-0 md:divide-x divide-[var(--border-subtle)] overflow-hidden mb-20 sm:mb-24">
          {TIERS.map((tier) => {
            const activePrice =
              billing === 'annual' ? tier.annualPrice : tier.monthlyPrice;
            const activeNote =
              billing === 'annual' ? tier.annualNote : tier.monthlyNote;

            return (
              <div
                key={tier.name}
                className={`p-6 sm:p-8 flex flex-col justify-between gap-8 ${
                  tier.highlighted
                    ? 'bg-[var(--bg-surface)] border-t-2 border-t-[var(--accent)]'
                    : 'bg-[var(--bg-canvas)]'
                }`}
              >
                <div className="space-y-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 font-mono text-xs tabular-nums">
                      <span className="text-[var(--text-muted)]">{tier.index}</span>
                      {tier.tag && (
                        <span
                          className={
                            tier.highlighted
                              ? 'text-[var(--accent)] font-semibold'
                              : 'text-[var(--text-muted)]'
                          }
                        >
                          {tier.tag}
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                      {tier.name}
                    </h3>

                    <p className="text-sm text-[var(--text-muted)] leading-[1.6]">
                      {tier.description}
                    </p>
                  </div>

                  <div className="py-5 border-y border-[var(--border-subtle)] space-y-2">
                    <div className="flex items-baseline gap-2">
                      <RollingPrice
                        amount={activePrice}
                        reducedMotion={reducedMotion}
                      />
                    </div>
                    <div className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                      {activeNote}
                    </div>
                  </div>

                  <ul className="space-y-3 text-sm text-[var(--text-primary)]">
                    {tier.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2.5 leading-[1.5]">
                        <Check
                          className="w-4 h-4 text-[var(--signal)] mt-0.5 flex-shrink-0"
                          strokeWidth={2.25}
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <motion.div whileTap={reducedMotion ? undefined : { scale: 0.98 }}>
                  <Link
                    href={tier.ctaLink}
                    className={`w-full min-h-[48px] text-sm ${
                      tier.highlighted ? 'btn-primary' : 'btn-secondary'
                    }`}
                  >
                    <span>{tier.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </motion.div>
              </div>
            );
          })}
        </div>

        {/* Clean Hairline FAQ Accordion */}
        <div
          id="faq"
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start pt-4"
        >
          <div className="lg:col-span-4 space-y-3">
            <span className="font-mono text-xs tabular-nums text-[var(--accent)] font-medium block">
              07 / Reference FAQ
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.02em] leading-[1.15] text-[var(--text-primary)]">
              Frequently asked questions.
            </h3>
            <p className="text-sm text-[var(--text-muted)] leading-[1.65] max-w-[38ch]">
              Key details about course previews, self-paced access, certificates, and employer
              reimbursement.
            </p>
          </div>

          <div className="lg:col-span-8 border-y border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={faq.index}>
                  <motion.button
                    type="button"
                    whileTap={reducedMotion ? undefined : { scale: 0.995 }}
                    aria-expanded={isOpen}
                    onClick={() => toggleFaq(idx)}
                    className="w-full min-h-[56px] py-4 sm:py-5 text-left flex items-center justify-between gap-4 hover:text-[var(--accent)] transition-colors cursor-pointer"
                  >
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span className="font-mono text-xs tabular-nums text-[var(--text-muted)] flex-shrink-0">
                        {faq.index}
                      </span>
                      <span className="font-display text-base sm:text-lg font-medium text-[var(--text-primary)] leading-snug">
                        {faq.question}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className="w-8 h-8 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex items-center justify-center text-[var(--text-muted)] flex-shrink-0"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </span>
                  </motion.button>

                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-5 pl-8 sm:pl-9 pr-4 text-sm text-[var(--text-muted)] leading-[1.68] max-w-[65ch]">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
