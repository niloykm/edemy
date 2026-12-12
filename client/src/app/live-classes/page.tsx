import React from 'react';
import CoursesPageClient from '../courses/CoursesPageClient';
import { getCoursesWithStatusServerSide } from '@/data/coursesService';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Live Online Classes & Cohorts — Ndemy',
  description: 'Join real-time interactive cohorts with expert instructors. Live workshops, Q&A, breakout rooms, and recordings.',
};

export default async function LiveClassesPage() {
  const { courses, backendStatus, backendMessage } = await getCoursesWithStatusServerSide('online');
  return (
    <CoursesPageClient
      initialCourses={courses}
      initialBackendStatus={backendStatus}
      initialBackendMessage={backendMessage}
      forceType="online"
    />
  );
}
