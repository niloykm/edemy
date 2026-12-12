'use client';

import React from 'react';
import { BookOpen, Sparkles, Award, Check } from 'lucide-react';
import ScrollReveal from '@/components/ScrollReveal';

const STEPS = [
  {
    step: '01',
    title: 'Structured Video & Visual Lessons',
    tagline: 'Clear concepts from world-class instructors',
    description:
      'Learn through concise HD video lectures, visual concept maps, audio deep-dives, and downloadable PDF study guides.',
    icon: BookOpen,
    features: [
      'Bite-sized HD video & audio lessons',
      'Downloadable PDF workbooks & cheat sheets',
      'Visual diagrams for complex topics',
    ],
    deliverable: 'Study_Workbook_Module_01.pdf',
  },
  {
    step: '02',
    title: 'Interactive Quizzes & Guided Practice',
    tagline: 'Active recall that makes knowledge stick',
    description:
      'Reinforce every lesson with instant-feedback quizzes, real-world case studies, and hands-on exercises tailored to your subject.',
    icon: Sparkles,
    features: [
      'Instant knowledge checks after every module',
      'Real-world case studies & downloadable templates',
      'Self-paced practice with guided solutions',
    ],
    deliverable: 'Module 02 Knowledge Check',
  },
  {
    step: '03',
    title: 'Live Classes, Projects & Certificates',
    tagline: 'Verifiable proof of what you mastered',
    description:
      'Join live Q&A sessions, complete portfolio-worthy projects with instructor feedback, and earn verified certificates for your resume.',
    icon: Award,
    features: [
      'Live online classes & in-person workshops',
      'Direct instructor & peer feedback',
      'Verified LinkedIn-ready completion certificates',
    ],
    deliverable: 'Verified Course Certificate',
  },
];

export default function LearningWorkflow() {
  return (
    <section className="py-20 sm:py-28 border-b border-[#E7E5E0] dark:border-[#242933] bg-white dark:bg-[#14171D] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-[65ch] space-y-3 mb-14">
          <span className="inline-block text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
            The Ndemy learning method
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#111318] dark:text-[#F4F5F7]">
            How learners turn curiosity into real mastery.
          </h2>
          <p className="text-sm sm:text-base text-[#4B5563] dark:text-[#9CA3AF] leading-[1.65]">
            Passive watching fades fast. Ndemy combines crystal-clear instruction, active recall
            quizzes, and real-world projects so every skill stays with you.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <ScrollReveal
                key={item.step}
                delay={idx * 0.03}
                className="rounded-xl border border-[#E7E5E0] dark:border-[#242933] bg-[#FAF9F6] dark:bg-[#0D0F12] p-7 flex flex-col justify-between gap-6"
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-semibold text-[#6B7280] tabular-nums">
                      PHASE {item.step}
                    </span>
                    <div className="w-9 h-9 rounded-lg bg-white dark:bg-[#14171D] border border-[#E7E5E0] dark:border-[#242933] flex items-center justify-center text-[#1D4ED8] dark:text-[#60A5FA]">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display text-lg font-semibold text-[#111318] dark:text-[#F4F5F7]">
                      {item.title}
                    </h3>
                    <p className="text-xs font-medium text-[#059669] dark:text-[#10B981]">
                      {item.tagline}
                    </p>
                    <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF] leading-[1.65] pt-1">
                      {item.description}
                    </p>
                  </div>

                  <ul className="space-y-2.5 pt-4 border-t border-[#E7E5E0] dark:border-[#242933] text-sm text-[#4B5563] dark:text-[#9CA3AF]">
                    {item.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#059669] dark:text-[#10B981] mt-0.5 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-[#E7E5E0] dark:border-[#242933] flex items-center justify-between text-xs text-[#6B7280] font-mono">
                  <span>Included artifact</span>
                  <span className="text-[#111318] dark:text-[#F4F5F7] font-medium truncate max-w-[60%]">
                    {item.deliverable}
                  </span>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
