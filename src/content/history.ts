/**
 * Reads the list of problems you had already solved, for the one-off import.
 * LeetCode does not document any of this, so three sources are tried in turn
 * and every item's own status is checked: a filter that LeetCode ignores must
 * never turn the whole problem list into "solved".
 */
import { isSolveInput } from '../shared/game';
import type { Difficulty, SolveInput } from '../shared/types';
import { graphql } from './leetcode';

const PAGE = 100;
const MAX_PAGES = 100;

export interface History {
  solves: SolveInput[];
  /** Solved total shown on the profile, when it could be read. */
  expected: number | null;
  /** False when some problems came from the fallback list, which has no topics. */
  hasTopics: boolean;
}

interface Row {
  titleSlug: string;
  title: string;
  difficulty: string;
  status: string | null;
  topicTags: { slug: string }[] | null;
}

const isSolved = (status: unknown) => typeof status === 'string' && ['ac', 'solved'].includes(status.toLowerCase());

const difficultyOf = (d: string) =>
  ({ easy: 'Easy', medium: 'Medium', hard: 'Hard' })[d.toLowerCase()] as Difficulty | undefined;

function toSolve(row: Row): SolveInput | null {
  const solve = {
    slug: row.titleSlug,
    title: row.title,
    difficulty: difficultyOf(String(row.difficulty)),
    topics: (row.topicTags ?? []).map((t) => t.slug),
  };
  return isSolveInput(solve) ? solve : null;
}

const pause = () => new Promise((r) => setTimeout(r, 150));

/** Walks a paged list, keeping solved rows only. */
async function paged(
  page: (skip: number) => Promise<{ rows: Row[]; total: number }>,
  onCount: (n: number) => void,
) {
  const found = new Map<string, SolveInput>();
  for (let i = 0, skip = 0; i < MAX_PAGES; i++) {
    const { rows, total } = await page(skip);
    for (const row of rows) {
      const solve = isSolved(row.status) && toSolve(row);
      if (solve) found.set(solve.slug, solve);
    }
    onCount(found.size);
    skip += rows.length;
    if (!rows.length || skip >= total) break;
    await pause();
  }
  return [...found.values()];
}

const FIELDS = 'titleSlug title difficulty status topicTags { slug }';

/** The long-standing problem list query. */
const classic = (onCount: (n: number) => void) =>
  paged(async (skip) => {
    const data = await graphql<{ list: { total: number; questions: Row[] } }>(
      `query($limit: Int, $skip: Int, $filters: QuestionListFilterInput) {
        list: questionList(categorySlug: "", limit: $limit, skip: $skip, filters: $filters) {
          total: totalNum questions: data { ${FIELDS} }
        }
      }`,
      { limit: PAGE, skip, filters: { status: 'AC' } },
    );
    return { rows: data.list.questions, total: data.list.total };
  }, onCount);

/** The newer list query. */
const v2 = (onCount: (n: number) => void) =>
  paged(async (skip) => {
    const data = await graphql<{ list: { totalLength: number; questions: Row[] } }>(
      `query($limit: Int, $skip: Int, $filters: QuestionFilterInput) {
        list: problemsetQuestionListV2(categorySlug: "all-code-essentials", limit: $limit, skip: $skip, filters: $filters) {
          totalLength questions { ${FIELDS} }
        }
      }`,
      {
        limit: PAGE,
        skip,
        filters: { filterCombineType: 'ALL', statusFilter: { questionStatuses: ['SOLVED'], operator: 'IS' } },
      },
    );
    return { rows: data.list.questions, total: data.list.totalLength };
  }, onCount);

/** Old REST list: no topics. */
async function rest(onCount: (n: number) => void) {
  const res = await fetch('/api/problems/all/', { credentials: 'include' });
  if (!res.ok) throw new Error(`LeetCode returned ${res.status}`);
  const body = (await res.json()) as {
    stat_status_pairs: {
      status: string | null;
      stat: { question__title_slug: string; question__title: string };
      difficulty: { level: number };
    }[];
  };
  const solves = body.stat_status_pairs
    .filter((x) => isSolved(x.status))
    .map((x) =>
      toSolve({
        titleSlug: x.stat.question__title_slug,
        title: x.stat.question__title,
        difficulty: ['easy', 'medium', 'hard'][x.difficulty.level - 1] ?? '',
        status: x.status,
        topicTags: [],
      }),
    )
    .filter((x): x is SolveInput => !!x);
  onCount(solves.length);
  return solves;
}

async function profileTotal(username: string): Promise<number | null> {
  try {
    const data = await graphql<{
      matchedUser: { submitStatsGlobal: { acSubmissionNum: { difficulty: string; count: number }[] } } | null;
    }>(
      'query($username: String!) { matchedUser(username: $username) { submitStatsGlobal { acSubmissionNum { difficulty count } } } }',
      { username },
    );
    return data.matchedUser?.submitStatsGlobal.acSubmissionNum.find((x) => x.difficulty === 'All')?.count ?? null;
  } catch {
    return null;
  }
}

/** `onCount` reports how many solved problems have been read so far. */
export async function fetchHistory(onCount: (n: number) => void): Promise<History> {
  const me = await graphql<{ userStatus: { isSignedIn: boolean; username: string } }>(
    'query { userStatus { isSignedIn username } }',
    {},
  );
  if (!me.userStatus?.isSignedIn) throw new Error('Sign in to LeetCode in this browser, then try again.');
  const expected = await profileTotal(me.userStatus.username);

  // Keep the first copy of each problem, so entries with topics are never replaced.
  const found = new Map<string, SolveInput>();
  let worked = false;
  let hasTopics = true;
  for (const [source, tagged] of [[classic, true], [v2, true], [rest, false]] as const) {
    try {
      for (const solve of await source(onCount)) {
        if (found.has(solve.slug)) continue;
        found.set(solve.slug, solve);
        hasTopics &&= tagged;
      }
      worked = true;
      if (found.size && found.size >= (expected ?? 0)) break;
    } catch (e) {
      console.warn('[LeetQuest] history source failed', e);
    }
  }
  if (!worked) throw new Error('LeetCode did not return your problem list. Please try again later.');
  return { solves: [...found.values()], expected, hasTopics };
}
