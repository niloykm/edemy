import {
  Course,
  Lesson,
  SEED_COURSES,
  SEED_LIVE_CLASSES,
  SEED_WORKSHOPS,
  ALL_COURSES,
  getCourseByIdOrSlug,
} from './coursesData';
import { BackendStatus, classifyApiError, normalizeRemoteApiBase } from '@/lib/apiConfig';
import { getCategoryFallbackCover } from '@/lib/courseMedia';

const API_BASE = normalizeRemoteApiBase(process.env.NEXT_PUBLIC_API_URL);

export interface CoursesWithStatusResult {
  courses: Course[];
  backendStatus: BackendStatus;
  backendMessage: string;
}

export function mapLesson(item: any, idx: number, fallbackPreview?: string): Lesson {
  const type = item.type || item.lessonType || 'video';
  return {
    id: String(item.id || item.lessonId || `lesson-${idx}`),
    lessonId: String(item.lessonId || item.id || `lesson-${idx}`),
    title: item.title || item.lessonTitle || `Lesson ${idx + 1}`,
    lessonTitle: item.lessonTitle || item.title || `Lesson ${idx + 1}`,
    duration:
      typeof item.duration === 'number'
        ? `${item.duration} mins`
        : item.duration || '15 mins',
    durationMinutes: Number(
      item.durationMinutes || (typeof item.duration === 'number' ? item.duration : 15),
    ),
    type,
    lessonType: type,
    isFreePreview: Boolean(item.isFreePreview || idx === 0),
    videoUrl: item.videoUrl || (type === 'video' ? fallbackPreview : undefined),
    audioUrl: item.audioUrl,
    imageUrl: item.imageUrl,
    imageCaption: item.imageCaption,
    pdfUrl: item.pdfUrl,
    docUrl: item.docUrl,
    fileUrl: item.fileUrl,
    fileName: item.fileName,
    fileSize: item.fileSize,
    fileType: item.fileType,
    webLink: item.webLink,
    webLinkDomain: item.webLinkDomain,
    meetLink: item.meetLink,
    locationDetails: item.locationDetails,
    timeSchedule: item.timeSchedule,
    summary: item.summary,
    content: item.content,
  };
}

export function mapRemoteCourse(
  item: any,
  defaultType: 'video' | 'online' | 'offline' | 'all' = 'video',
): Course {
  const category = item.category || 'Web Development';
  const fallbackThumb = getCategoryFallbackCover(category);
  const rawThumb = item.courseThumbnail || item.thumbnailUrl || fallbackThumb;

  return {
    ...item,
    id: String(item._id || item.id),
    _id: String(item._id || item.id),
    slug: item.slug || String(item._id || item.id),
    title: item.courseTitle || item.title || 'Untitled Course',
    courseTitle: item.courseTitle || item.title || 'Untitled Course',
    subtitle: item.courseDescription || item.subtitle || '',
    courseDescription: item.courseDescription || item.subtitle || '',
    category,
    level: item.level || 'All Levels',
    price: Number(item.coursePrice ?? item.price ?? 99),
    coursePrice: Number(item.coursePrice ?? item.price ?? 99),
    originalPrice: Number(
      item.originalPrice ?? (item.coursePrice ? Number(item.coursePrice) * 1.5 : 149),
    ),
    discount: Number(item.discount || 0),
    rating: Number(item.rating || 4.8),
    ratings: Array.isArray(item.ratings) ? item.ratings : [{ rating: 5 }],
    reviewsCount: Number(item.reviewsCount || 120),
    duration: item.duration || '18h 30m',
    durationMinutes: Number(item.durationMinutes || 1110),
    lessonsCount: Number(item.lessons?.length || item.lessonsCount || 12),
    thumbnailUrl: rawThumb,
    courseThumbnail: rawThumb,
    previewVideoUrl:
      item.previewVideoUrl ||
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    instructor: item.instructor || {
      name: item.tutorNames || 'Ndemy Instructor',
      role: item.institutionName || 'Lead Specialist',
      avatarUrl: '',
      bio: 'Senior practitioner and course creator.',
    },
    tutorNames: item.tutorNames || item.instructor?.name || 'Ndemy Instructor',
    institutionName: item.institutionName || 'Ndemy Platform',
    curriculum:
      item.curriculum && Array.isArray(item.curriculum)
        ? item.curriculum.map((mod: any, mIdx: number) => ({
            id: String(mod.id || `mod-${mIdx}`),
            title: mod.title || `Module ${mIdx + 1}`,
            description: mod.description,
            lessons: Array.isArray(mod.lessons)
              ? mod.lessons.map((l: any, lIdx: number) =>
                  mapLesson(l, lIdx, item.previewVideoUrl),
                )
              : [],
          }))
        : [
            {
              id: 'mod-1',
              title: 'Module 1: Getting Started',
              lessons: Array.isArray(item.lessons)
                ? item.lessons.map((l: any, lIdx: number) =>
                    mapLesson(l, lIdx, item.previewVideoUrl),
                  )
                : [],
            },
          ],
    lessons: Array.isArray(item.lessons)
      ? item.lessons.map((l: any, lIdx: number) =>
          mapLesson(l, lIdx, item.previewVideoUrl),
        )
      : [],
    enrolledStudents: item.enrolledStudents || [],
    type: item.type || (defaultType && defaultType !== 'all' ? defaultType : 'video'),
    createdAt: item.createdAt || new Date().toISOString(),
  };
}

function getFallbackCourses(type?: 'video' | 'online' | 'offline' | 'all'): Course[] {
  if (type === 'online') return SEED_LIVE_CLASSES;
  if (type === 'offline') return SEED_WORKSHOPS;
  if (type === 'all') return ALL_COURSES;
  return SEED_COURSES;
}

/**
 * Fetch courses server-side with backend health classification and resilient fallback.
 */
export async function getCoursesWithStatusServerSide(
  type?: 'video' | 'online' | 'offline' | 'all',
): Promise<CoursesWithStatusResult> {
  const fallback = getFallbackCourses(type);

  if (!API_BASE) {
    return {
      courses: fallback,
      backendStatus: 'demo',
      backendMessage:
        'Running with instant local course catalog. Connect a live backend anytime.',
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 1800);

  try {
    const query = type && type !== 'all' ? `?type=${type}` : '';
    const res = await fetch(`${API_BASE}/courses${query}`, {
      signal: controller.signal,
      next: { revalidate: 60 },
      headers: {
        Accept: 'application/json',
      },
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const mappedBackend: Course[] = data.map((item: any) =>
          mapRemoteCourse(item, type || 'video'),
        );
        const merged =
          mappedBackend.length >= fallback.length
            ? mappedBackend
            : [...mappedBackend, ...fallback.slice(mappedBackend.length)];
        return {
          courses: merged,
          backendStatus: 'connected',
          backendMessage: 'Live backend connected.',
        };
      }
      return {
        courses: fallback,
        backendStatus: 'connected',
        backendMessage: 'Live backend connected.',
      };
    }

    const isPausedCode = [502, 503, 504].includes(res.status);
    return {
      courses: fallback,
      backendStatus: isPausedCode ? 'paused' : 'offline',
      backendMessage: isPausedCode
        ? 'Live backend service appears paused or waking up. Showing local catalog & interactive preview.'
        : `Live backend returned HTTP ${res.status}. Showing local catalog & interactive preview.`,
    };
  } catch (err) {
    clearTimeout(timeoutId);
    const classified = classifyApiError(err);
    return {
      courses: fallback,
      backendStatus: classified.status,
      backendMessage:
        'Live backend service appears paused or waking up. Showing local catalog & interactive preview.',
    };
  }
}

/**
 * Fetch courses server-side with an aggressive timeout (1.8s).
 */
export async function getCoursesServerSide(
  type?: 'video' | 'online' | 'offline' | 'all',
): Promise<Course[]> {
  const result = await getCoursesWithStatusServerSide(type);
  return result.courses;
}

/**
 * Fetch a single course by id or slug with fallback
 */
export async function getCourseByIdOrSlugServerSide(
  idOrSlug: string,
): Promise<Course | null> {
  if (!idOrSlug) return null;

  const localMatch = getCourseByIdOrSlug(idOrSlug);
  if (localMatch) {
    return localMatch;
  }

  if (!API_BASE) {
    return SEED_COURSES[0];
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 1800);

  try {
    const res = await fetch(`${API_BASE}/courses/${idOrSlug}`, {
      signal: controller.signal,
      next: { revalidate: 60 },
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const item = await res.json();
      if (item) {
        return mapRemoteCourse(item);
      }
    }
  } catch (err) {
    clearTimeout(timeoutId);
    console.warn(
      `Failed to fetch course ${idOrSlug} from API:`,
      err instanceof Error ? err.message : err,
    );
  }

  return SEED_COURSES[0];
}
