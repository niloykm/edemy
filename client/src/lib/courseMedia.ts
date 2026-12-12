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
