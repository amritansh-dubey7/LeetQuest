export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface SolveInput {
  slug: string;
  title: string;
  difficulty: Difficulty;
  /** LeetCode topic slugs, saved now so later phases can count past solves. */
  topics: string[];
}

export interface Solve extends SolveInput {
  xp: number;
  solvedAt: number;
  /**
   * Recovered from LeetCode's history rather than seen live. The real solve date
   * is unknown, so these never count for streaks or quests.
   */
  imported?: boolean;
}

export interface Progress {
  version: 1;
  /** Keyed by problem slug, so a problem can only be rewarded once. */
  solves: Record<string, Solve>;
  /** Boss id -> when it was defeated. Saved so victories are permanent. */
  defeated?: Record<string, number>;
  /** 'day:questId' -> XP paid. */
  quests?: Record<string, number>;
}

export interface RecordResult {
  awarded: boolean;
  xp: number;
  level: number;
  leveledUp: boolean;
  /** Ids of achievements this solve unlocked, and the XP they paid. */
  unlocked: string[];
  bonus: number;
  /** Set when this solve moved the character to a new rank. */
  newRank: string | null;
  streak: number;
  /** Boss ids and quest titles this solve completed. */
  defeated: string[];
  quests: string[];
}

export type HeroClass = 'knight' | 'mage' | 'rogue';

export interface Hero {
  name: string;
  heroClass: HeroClass;
  /** Id of the unlocked achievement worn as a title. */
  title?: string;
}

/** What an import changed, shown before applying it and again afterwards. */
export interface ImportSummary {
  added: number;
  xp: number;
  levelBefore: number;
  levelAfter: number;
  rankBefore: string;
  rankAfter: string;
  unlocked: string[];
  defeated: string[];
}

export type Message =
  | { type: 'RECORD_SOLVE'; solve: SolveInput }
  | { type: 'IMPORT_SOLVES'; solves: SolveInput[] };
export type Reply = { ok: true; result: RecordResult } | { ok: false; error: string };
export type ImportReply = { ok: true; summary: ImportSummary } | { ok: false; error: string };
