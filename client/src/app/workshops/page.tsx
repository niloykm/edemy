import React from 'react';
import CoursesPageClient from '../courses/CoursesPageClient';
import { getCoursesWithStatusServerSide } from '@/data/coursesService';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'In-Person Hands-on Workshops — Ndemy',
  description: 'Attend physical weekend workshops across global learning hubs with hands-on labs and mentor feedback.',
};

export default async function WorkshopsPage() {
  const { courses, backendStatus, backendMessage } = await getCoursesWithStatusServerSide('offline');
  return (
    <CoursesPageClient
      initialCourses={courses}
      initialBackendStatus={backendStatus}
      initialBackendMessage={backendMessage}
      forceType="offline"
    />
  );
}
