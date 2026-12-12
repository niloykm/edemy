'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, ChevronDown } from 'lucide-react';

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
    description:
      'Explore Lesson 1 of any course, download starter study guides, and join our global learning community.',
    features: [
      'Free Lesson 1 previews across 2,400+ courses',
      'Downloadable study guides & concept maps',
      'Ndemy Community forums & study groups',
      'Interactive module knowledge checks',
    ],
    cta: 'Start learning free',
    ctaLink: '/courses',
    highlighted: false,
  },
  {
    name: 'Ndemy Plus',
    badge: 'Most Popular',
    price: '$19',
    billing: 'per month • or $180 billed annually',
    description:
      'Unlimited access to every self-paced course across business, tech, design, languages, and science — plus verified certificates.',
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
    description:
      'Guided 6-week interactive cohorts with live instructor classes, peer workshops, and personalized project feedback.',
    features: [
      'Everything in Ndemy Plus included',
      '6 weeks of live interactive classes & Q&A',
      'Personalized feedback on your capstone project',
      'Small-group accountability & study sessions',
      'Career & portfolio review with industry mentors',
      'In-person workshop invitations where available',
    ],
    cta: 'Explore live classes',
    ctaLink: '/live-classes',
    highlighted: false,
  },
];

const FAQS = [
  {
    question: 'How is Ndemy different from other online course platforms?',
    answer:
      'Ndemy brings together the breadth of Udemy, the structured rigor of Coursera, and the interactive clarity of Khan Academy in one calm, distraction-free platform — offering video, audio, downloadable PDFs, live classes, and in-person workshops.',
  },
  {
    question: 'Can I learn entirely at my own pace or do I need to attend live sessions?',
    answer:
      'All self-paced courses and Ndemy Plus modules are 100% on-demand so you can learn whenever it fits your schedule. If you prefer real-time interaction, you can join our Live Online Classes or In-Person Workshops.',
  },
  {
    question: 'Do I receive a certificate when I finish a course?',
    answer:
      'Yes! Every completed course in Ndemy Plus or individual course purchase includes a verified digital certificate you can share directly on LinkedIn, your resume, or with your employer.',
  },
  {
    question: 'Can I preview a course before enrolling?',
    answer:
      'Absolutely. Lesson 1 of every course is available as a free preview, and you can inspect the full syllabus, instructor bio, and included resources before you enroll.',
  },
  {
    question: 'What subjects are available on Ndemy?',
    answer:
      'Ndemy covers Business & Finance, Data & AI, UI/UX & Creative Design, Software & Technology, Marketing, Languages, Science & Math, and Personal Development.',
  },
  {
    question: 'Can I expense Ndemy through my employer or school?',
    answer:
      'Yes! Many learners use their company L&D stipend or university education budget. We provide itemized receipts and invoices immediately after checkout.',
  },
];

export default function PricingAndFAQ() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section className="py-20 sm:py-28 border-b border-[#E7E5E0] dark:border-[#242933] bg-white dark:bg-[#14171D] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-[60ch] mx-auto space-y-3 mb-16">
          <span className="inline-block text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
            Simple, flexible plans
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#111318] dark:text-[#F4F5F7]">
            Invest in skills that move your life and career forward.
          </h2>
          <p className="text-sm sm:text-base text-[#4B5563] dark:text-[#9CA3AF] leading-[1.65]">
            Start for free, unlock unlimited learning with Ndemy Plus, or join an interactive live
            cohort.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 mb-24 items-stretch">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-2xl border flex flex-col justify-between p-7 sm:p-8 transition-colors ${
                tier.highlighted
                  ? 'border-[#1D4ED8] dark:border-[#3B82F6] bg-[#FAF9F6] dark:bg-[#0D0F12] ring-1 ring-[#1D4ED8] dark:ring-[#3B82F6]'
                  : 'border-[#E7E5E0] dark:border-[#242933] bg-[#FAF9F6] dark:bg-[#0D0F12]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3 className="font-display font-bold text-lg text-[#111318] dark:text-[#F4F5F7]">
                    {tier.name}
                  </h3>
                  {tier.badge && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#EFF6FF] dark:bg-[#1D4ED8]/20 text-[#1D4ED8] dark:text-[#93C5FD]">
                      {tier.badge}
                    </span>
                  )}
                </div>

                <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF] leading-[1.65] mb-6">
                  {tier.description}
                </p>

                <div className="mb-6 pb-6 border-b border-[#E7E5E0] dark:border-[#242933]">
                  <div className="flex items-baseline gap-1">
                    <span className="font-display text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-[#111318] dark:text-[#F4F5F7]">
                      {tier.price}
                    </span>
                  </div>
                  <div className="text-xs text-[#6B7280] font-mono mt-1.5">{tier.billing}</div>
                </div>

                <ul className="space-y-3 text-sm text-[#4B5563] dark:text-[#9CA3AF] mb-8">
                  {tier.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#059669] dark:text-[#10B981] mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={tier.ctaLink}
                className={`w-full text-center py-3 px-4 rounded-lg text-sm font-semibold block ${
                  tier.highlighted ? 'btn-primary' : 'btn-secondary'
                }`}
              >
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>

        <div className="max-w-3xl mx-auto pt-12 border-t border-[#E7E5E0] dark:border-[#242933]">
          <div className="text-center space-y-2 mb-10">
            <h3 className="font-display text-2xl font-bold text-[#111318] dark:text-[#F4F5F7]">
              Frequently asked questions
            </h3>
            <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF]">
              Everything you need to know about courses, certificates, and live classes.
            </p>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-[#E7E5E0] dark:border-[#242933] bg-[#FAF9F6] dark:bg-[#0D0F12] overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleFaq(idx)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 hover:bg-white/60 dark:hover:bg-[#14171D]/60 transition-colors cursor-pointer"
                  >
                    <span className="font-semibold text-sm sm:text-base text-[#111318] dark:text-[#F4F5F7]">
                      {faq.question}
                    </span>
                    <div className="w-6 h-6 rounded-lg bg-white dark:bg-[#14171D] border border-[#E7E5E0] dark:border-[#242933] flex items-center justify-center text-[#4B5563] dark:text-[#9CA3AF] flex-shrink-0">
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-5 pb-5 pt-3 text-sm text-[#4B5563] dark:text-[#9CA3AF] leading-[1.68] border-t border-[#E7E5E0] dark:border-[#242933]">
                        {faq.answer}
                      </div>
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
