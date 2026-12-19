export function getCategoryFallbackCover(category?: string): string {
  const cat = (category || '').toLowerCase();
  if (cat.includes('business') || cat.includes('finance') || cat.includes('marketing')) {
    return '/images/courses/business.svg';
  }
  if (cat.includes('design') || cat.includes('ui/ux') || cat.includes('creative')) {
    return '/images/courses/design.svg';
  }
  if (
    cat.includes('artificial') ||
    cat.includes('ai') ||
    cat.includes('web') ||
    cat.includes('cloud') ||
    cat.includes('database') ||
    cat.includes('cyber') ||
    cat.includes('mobile') ||
    cat.includes('data')
  ) {
    return '/images/courses/technology.svg';
  }
  if (cat.includes('science') || cat.includes('humanities') || cat.includes('language')) {
    return '/images/courses/science.svg';
  }
  if (cat.includes('personal') || cat.includes('leadership')) {
    return '/images/courses/growth.svg';
  }
  return '/images/courses/default.svg';
}

export function getInitials(name?: string): string {
  const parts = (name || 'Ndemy Learner')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'NL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const CATALOG_CODE_MAP: Record<string, string> = {
  'business-strategy-financial-modeling': 'ND-101',
  'public-speaking-executive-communication': 'ND-102',
  'digital-photography-visual-storytelling': 'ND-201',
  'behavioral-economics-decision-making': 'ND-103',
  'digital-marketing-growth-analytics': 'ND-104',
  'conversational-spanish-fluency-mastery': 'ND-105',
  'ai-agent-engineering-mastery': 'ND-301',
  'nextjs-production-architecture': 'ND-302',
  'distributed-systems-design': 'ND-303',
  'modern-devops-kubernetes-platform': 'ND-304',
  'postgresql-database-internals': 'ND-305',
  'rust-systems-performance': 'ND-306',
  'applied-data-science-machine-learning': 'ND-307',
  'offensive-security-ethical-hacking': 'ND-309',
  'react-native-cross-platform-mastery': 'ND-310',
  'design-systems-modern-ui-ux': 'ND-204',
  'enterprise-typescript-patterns': 'ND-311',
  'generative-ai-rag-application-mastery': 'ND-308',
  'live-agentic-rag-masterclass': 'LV-401',
  'live-nextjs-server-actions-clinic': 'LV-402',
  'live-system-design-mock-interview': 'LV-403',
  'live-kubernetes-production-outage': 'LV-404',
  'workshop-san-francisco-ai-hardware': 'WS-501',
  'workshop-new-york-distributed-systems': 'WS-502',
  'workshop-london-cloud-platform': 'WS-503',
  'workshop-seattle-rust-systems': 'WS-504',
};

function hashCatalogSlug(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function getCourseCatalogCode(slug?: string, category?: string): string {
  const normalizedSlug = (slug || '').trim().toLowerCase();
  if (normalizedSlug && CATALOG_CODE_MAP[normalizedSlug]) {
    return CATALOG_CODE_MAP[normalizedSlug];
  }
  const hash = hashCatalogSlug(`${normalizedSlug}:${category || 'course'}`);
  return `ND-${101 + (hash % 899)}`;
}
