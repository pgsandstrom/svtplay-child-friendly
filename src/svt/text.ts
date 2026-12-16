/** Search headings wrap the matched part in <em>. */
export function stripHighlight(heading: string): string {
  return heading.replaceAll(/<\/?em>/g, "")
}

/** Case-insensitive match anywhere in the title, so "tat" finds "Supertatis". */
export function titleContains(title: string, query: string): boolean {
  return title.toLocaleLowerCase("sv").includes(query.toLocaleLowerCase("sv"))
}
