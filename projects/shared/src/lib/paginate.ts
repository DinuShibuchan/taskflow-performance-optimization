/** Returns the items for a page. Pages start at 1. */
export function paginate<T>(items: T[], page: number, size: number): T[] {
  const start = (page - 1) * size;
  return items.slice(start, start + size);
}

export function totalPages(count: number, size: number): number {
  return Math.max(1, Math.ceil(count / size));
}
