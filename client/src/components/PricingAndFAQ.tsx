'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronDown, Zap } from 'lucide-react';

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
    name: 'Free Starter',
    price: '$0',
    billing: 'Free forever • No credit card needed',
    description: 'Explore Lesson 1 of any course, download starter study guides, and join our global learning community.',
    features: [
      'Free Lesson 1 previews across 2,400+ courses',
      'Downloadable study guides & concept maps',
      'Ndemy Community forums & study groups',
      'Interactive module knowledge checks',
    ],
    cta: 'Start Learning Free',
    ctaLink: '/courses',
    highlighted: false,
  },
  {
    name: 'Ndemy Plus',
    badge: 'Most Popular',
    price: '$19',
    billing: 'per month • or $180 billed annually',
    description: 'Unlimited access to every self-paced course across business, tech, design, languages, and science — plus verified certificates.',
    features: [
      'Unlimited access to all 2,400+ courses & new releases',
      'Unlimited interactive quizzes & practice workbooks',
      'Downloadable PDF guides, templates & audio lessons',
      'Verified completion certificates for LinkedIn & resumes',
      'Learn on desktop or mobile at your own pace',
      'Priority instructor Q&A access',
    ],
    cta: 'Get Ndemy Plus',
    ctaLink: '/auth/register',
    highlighted: true,
  },
  {
    name: 'Live Cohort & Mentorship',
    badge: 'Limited to 25 / cohort',
    price: '$299',
    billing: 'one-time payment per 6-week cohort',
    description: 'Guided 6-week interactive cohorts with live instructor classes, peer workshops, and personalized project feedback.',
    features: [
      'Everything in Ndemy Plus included',
      '6 weeks of live interactive classes & Q&A',
      'Personalized feedback on your capstone project',
      'Small-group accountability & study sessions',
      'Career & portfolio review with industry mentors',
      'In-person workshop invitations where available',
    ],
    cta: 'Explore Live Classes',
    ctaLink: '/live-classes',
    highlighted: false,
  },
];

const FAQS = [
  {
    question: 'How is Ndemy different from other online course platforms?',
    answer: 'Ndemy brings together the breadth of Udemy, the structured rigor of Coursera, and the interactive clarity of Khan Academy in one fast, distraction-free platform — offering video, audio, downloadable PDFs, live classes, and in-person workshops.',
  },
  {
    question: 'Can I learn entirely at my own pace or do I need to attend live sessions?',
    answer: 'All self-paced courses and Ndemy Plus modules are 100% on-demand so you can learn whenever it fits your schedule. If you prefer real-time interaction, you can join our Live Online Classes or In-Person Workshops.',
  },
  {
    question: 'Do I receive a certificate when I finish a course?',
    answer: 'Yes! Every completed course in Ndemy Plus or individual course purchase includes a verified digital certificate you can share directly on LinkedIn, your resume, or with your employer.',
  },
  {
    question: 'Can I preview a course before enrolling?',
    answer: 'Absolutely. Lesson 1 of every course is available as a free preview, and you can inspect the full syllabus, instructor bio, and included resources before you enroll.',
  },
  {
    question: 'What subjects are available on Ndemy?',
    answer: 'Ndemy covers Business & Finance, Data & AI, UI/UX & Creative Design, Software & Technology, Marketing, Languages, Science & Math, and Personal Development.',
  },
  {
    question: 'Can I expense Ndemy through my employer or school?',
    answer: 'Yes! Many learners use their company L&D stipend or university education budget. We provide itemized receipts and invoices immediately after checkout.',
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
            <span>Simple, Flexible Plans</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Invest in skills that move your life and career forward.
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Start for free, unlock unlimited learning with Ndemy Plus, or join an interactive live cohort.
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
                    <span className="text-3xl sm:text-4xl font-bold font-mono tracking-tight tabular-nums text-neutral-900 dark:text-neutral-100">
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
              Everything you need to know about courses, certificates, and live classes.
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
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleFaq(idx)}
                    className="w-full p-4 text-left flex items-center justify-between gap-4 hover:bg-neutral-50 dark:hover:bg-[#18181b]/50 transition-colors cursor-pointer"
                  >
                    <span className="font-semibold text-xs sm:text-sm text-neutral-900 dark:text-neutral-100">
                      {faq.question}
                    </span>
                    <div className="w-5 h-5 rounded bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-600 dark:text-neutral-400 flex-shrink-0">
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-4 pt-2 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed border-t border-neutral-100 dark:border-neutral-800/80">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
