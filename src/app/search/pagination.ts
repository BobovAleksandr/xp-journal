// IGDB отбрасывает часть записей уже после применения limit, поэтому порция почти никогда
// не бывает полной (на практике 19-23 из 24). Признак конца: порция пустая или совсем короткая.
export function hasMorePages(rawCount: number, pageSize: number): boolean {
  return rawCount >= pageSize / 2;
}
