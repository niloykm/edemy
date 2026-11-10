'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, ChevronDown, ChevronUp, Sparkles, HelpCircle, Shield, Zap } from 'lucide-react';

interface Tier {
  name: string;
  badge?: string;
  price: string;
  billing: string;
  description: string;
  features: string[];
  cta: string;
  ctaLink: string;
  highlighted?: boolean;
}

const TIERS: Tier[] = [
  {
    name: 'Community Tier',
    price: '$0',
    billing: 'Free forever • No CC needed',
    description: 'Instant access to foundational modules, architecture blueprints, and developer community.',
    features: [
      'Free Module 1 access across all 12+ flagship tracks',
      'Downloadable system RFC blueprints & cheatsheets',
      'Ndemy Community Discord & study groups',
      'In-browser sandbox basic test runner runs',
    ],
    cta: 'Start Free Lesson',
    ctaLink: '/courses',
    highlighted: false,
  },
  {
    name: 'Pro All-Access Pass',
    badge: 'Most Popular',
    price: '$29',
    billing: 'per month • or $290 billed annually',
    description: 'Full unconstrained access to every engineering track, in-browser test runner, and verifiable certifications.',
    features: [
      'Unlimited access to all 12+ tracks & future releases',
      'Unlimited in-browser containerized lab test runs',
      'Downloadable production Dockerfiles & repo templates',
      'Verified completion certificates for LinkedIn',
      'Continuous curriculum updates matching latest Node/React/Go versions',
      'Priority Discord role & instructor Q&A access',
    ],
    cta: 'Get Pro All-Access',
    ctaLink: '/auth/register',
    highlighted: true,
  },
  {
    name: 'Cohort Mentorship',
    badge: 'Limited to 25 / cohort',
    price: '$499',
    billing: 'one-time payment per 8-week sprint',
    description: 'Intensive 8-week guided sprint with live teardowns and 1-on-1 PR reviews from Staff Engineers.',
    features: [
      'Everything in Pro All-Access Pass included',
      '8 weeks of live weekly architecture teardowns via Google Meet',
      '1-on-1 pull request code reviews by Staff Engineers',
      'Capstone project defense & portfolio audit',
      'Direct referrals to hiring partner engineering managers',
      'Physical campus workshop invitations where available',
    ],
    cta: 'Apply for Next Cohort',
    ctaLink: '/live-classes',
    highlighted: false,
  },
];

const FAQS = [
  {
    question: 'How is Ndemy different from video playlists on YouTube or Udemy?',
    answer: 'Most platforms sell passive video tutorials where you copy code with zero deep comprehension. Ndemy is an active developer workstation: every lesson requires passing real in-browser test suites, understanding memory layouts via RFC diagrams, and shipping production-grade capstone architectures.',
  },
  {
    question: 'Can I learn entirely at my own pace or do I need to attend live sessions?',
    answer: 'All self-paced tracks and Pro All-Access modules are 100% on-demand with instant in-browser test runners. If you want synchronous live mentorship, our Live Online Cohorts and In-Person Workshops meet weekly for hands-on code reviews and architecture teardowns.',
  },
  {
    question: 'Do I get access to future curriculum updates and new modules?',
    answer: 'Yes! Pro All-Access subscribers receive automatic access to all updated modules (e.g. Next.js 15 upgrades, React 19 revisions, Go releases) as soon as they are benchmarked by our staff engineering team.',
  },
  {
    question: 'Who owns the code and capstone projects I build during the coursework?',
    answer: 'You own 100% of the code, repositories, and architectural artifacts you build. We encourage students to publish their capstones to GitHub, deploy them to live URLs, and present them in interviews.',
  },
  {
    question: 'What prerequisites do I need before taking advanced tracks?',
    answer: 'Each track page clearly lists prerequisites. Foundational tracks start from scratch, while advanced tracks (like Raft Consensus or AI Swarms) expect familiarity with general programming syntax. Module 1 is always free so you can assess the track difficulty without risk.',
  },
  {
    question: 'Can I get this reimbursed by my employer or learning budget?',
    answer: 'Yes! Over 60% of our active practitioners expense their Pro pass or Cohort enrollment using their corporate professional development or L&D stipend. We generate standard tax-compliant company invoices immediately upon checkout.',
  },
];

export default function PricingAndFAQ() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section className="py-16 sm:py-20 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0c0c0e] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Pricing Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-14">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-mono font-semibold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            <Zap className="w-3.5 h-3.5" />
            <span>Transparent Enrollment Tiers</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Invest in skills that change your engineering trajectory.
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            No hidden fees. Free foundational access to get started, transparent monthly plans, or cohort mentorship sprints.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-20 items-stretch">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-xl border flex flex-col justify-between p-6 sm:p-8 transition-all ${
                tier.highlighted
                  ? 'border-emerald-500 bg-white dark:bg-[#121215] shadow-lg relative ring-1 ring-emerald-500'
                  : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#121215]'
              }`}
            >
              <div>
                {/* Header */}
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-base text-neutral-900 dark:text-neutral-100">
                    {tier.name}
                  </h3>
                  {tier.badge && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider bg-emerald-500 text-neutral-950">
                      {tier.badge}
                    </span>
                  )}
                </div>

                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed mb-5">
                  {tier.description}
                </p>

                {/* Price */}
                <div className="mb-6 pb-6 border-b border-neutral-100 dark:border-neutral-800">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl sm:text-4xl font-bold font-mono tracking-tight text-neutral-900 dark:text-neutral-100">
                      {tier.price}
                    </span>
                  </div>
                  <div className="text-xs text-neutral-500 font-mono mt-1">
                    {tier.billing}
                  </div>
                </div>

                {/* Feature List */}
                <ul className="space-y-2.5 text-xs text-neutral-600 dark:text-neutral-400 mb-8">
                  {tier.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Button */}
              <Link
                href={tier.ctaLink}
                className={`w-full text-center py-2.5 px-4 rounded-md text-xs font-semibold transition-colors block ${
                  tier.highlighted
                    ? 'btn-primary bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-600'
                    : 'btn-secondary'
                }`}
              >
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="max-w-3xl mx-auto pt-8 border-t border-neutral-200 dark:border-neutral-800">
          <div className="text-center space-y-2 mb-8">
            <h3 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">
              Frequently Asked Questions
            </h3>
            <p className="text-xs text-neutral-500">
              Everything you need to know about curriculums, labs, and mentorship.
            </p>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#121215] overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full p-4 text-left flex items-center justify-between gap-4 hover:bg-neutral-50 dark:hover:bg-[#18181b]/50 transition-colors"
                  >
                    <span className="font-semibold text-xs sm:text-sm text-neutral-900 dark:text-neutral-100">
                      {faq.question}
                    </span>
                    <div className="w-5 h-5 rounded bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-500 flex-shrink-0">
                      {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </div>
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed border-t border-neutral-100 dark:border-neutral-800/80">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
