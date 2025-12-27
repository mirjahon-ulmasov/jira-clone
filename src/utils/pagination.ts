export function normalizePaginationWithCursor(query: any) {
    const limit = Math.min(Number(query.limit) || 20, 100);
    const cursor = typeof query.cursor === 'string' ? query.cursor : undefined;

    return { limit, cursor };
}

export function normalizePaginationWithPage(query: any) {
    const page = Math.max(Number(query.page) || 1, 1);
    const pageSize = Math.min(Number(query.page_size) || 20, 100);

    return { page, pageSize };
}
