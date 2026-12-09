export function paged<T>(page: number, pageSize: number, total: number, results: T[]) {
  return {
    page,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    totalResults: total,
    results,
  };
}
