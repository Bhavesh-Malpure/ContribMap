export function parsePagination(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const perPage = Math.min(50, Math.max(1, Number(query.perPage) || 20));
  return { page, perPage, offset: (page - 1) * perPage };
}

export function paginated(items, total, page, perPage) {
  return {
    items,
    page,
    perPage,
    total,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}
