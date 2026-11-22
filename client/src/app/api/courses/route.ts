import { NextResponse } from 'next/server';
import { ALL_COURSES, SEED_COURSES, SEED_LIVE_CLASSES, SEED_WORKSHOPS } from '@/data/coursesData';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');

  if (type === 'online') {
    return NextResponse.json(SEED_LIVE_CLASSES);
  }
  if (type === 'offline') {
    return NextResponse.json(SEED_WORKSHOPS);
  }
  if (type === 'featured') {
    return NextResponse.json(SEED_COURSES);
  }

  return NextResponse.json(ALL_COURSES);
}
