import React from 'react';
import CoursesPageClient from './CoursesPageClient';
import { getCoursesWithStatusServerSide } from '@/data/coursesService';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Course Catalog — Ndemy Learning Platform',
  description:
    'Explore expert-led courses across business, design, technology, AI, science, and languages with structured syllabi and interactive lessons.',
};

export default async function CoursesPage() {
  const { courses, backendStatus, backendMessage } = await getCoursesWithStatusServerSide('all');
  return (
    <CoursesPageClient
      initialCourses={courses}
      initialBackendStatus={backendStatus}
      initialBackendMessage={backendMessage}
    />
  );
}
