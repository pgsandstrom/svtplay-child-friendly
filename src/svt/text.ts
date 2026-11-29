/** Search headings wrap the matched part in <em>. */
export function stripHighlight(heading: string): string {
  return heading.replaceAll(/<\/?em>/g, "")
}
