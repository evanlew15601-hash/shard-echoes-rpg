export type CodexCategory =
  | 'Foundations'
  | 'Places'
  | 'Arcana'
  | 'Powers'
  | 'History';

export interface CodexEntry {
  id: string;
  title: string;
  category: CodexCategory;
  summary: string;
  body: string[];

  /**
   * Optional spoiler-gating: only show this entry if all of these storyFlags
   * are truthy in the current GameState.
   */
  requiresFlags?: string[];

  relatedEntryIds?: string[];
}
