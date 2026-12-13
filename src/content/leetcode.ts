/**
 * Everything that depends on LeetCode's private, undocumented endpoints lives
 * here. If detection breaks after a LeetCode update, start with this file.
 */
import { isSolveInput } from '../shared/game';
import type { SolveInput } from '../shared/types';

const ACCEPTED = 10;

/** Matches a real submission's check URL. "Run code" ids start with "runcode_". */
export function submissionIdFrom(url: string): string | null {
  return /\/submissions\/detail\/(\d+)\/(?:v\d+\/)?check\/?(?:\?|$)/.exec(url)?.[1] ?? null;
}

export const slugFrom = (path: string) => /^\/problems\/([a-z0-9-]+)/.exec(path)?.[1] ?? null;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function graphql<T>(query: string, variables: object): Promise<T> {
  const csrf = /(?:^|;\s*)csrftoken=([^;]+)/.exec(document.cookie)?.[1] ?? '';
  const res = await fetch('/graphql/', {
    method: 'POST',
    credentials: 'include',
    headers: { 'content-type': 'application/json', 'x-csrftoken': csrf },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`LeetCode GraphQL returned ${res.status}`);
  const body = await res.json();
  if (!body.data) throw new Error(body.errors?.[0]?.message ?? 'LeetCode sent no data');
  return body.data as T;
}

export interface Verdict {
  accepted: boolean;
  questionId: string | null;
}

/** Asks LeetCode for the result. Returns null if it never becomes available. */
export async function getVerdict(id: string, delay = 1500): Promise<Verdict | null> {
  for (let attempt = 0; attempt < 40; attempt++) {
    try {
      const res = await fetch(`/submissions/detail/${id}/check/`, { credentials: 'include' });
      if (res.ok) {
        const body = await res.json();
        if (body.state === 'SUCCESS') {
          return {
            accepted: body.status_code === ACCEPTED,
            questionId: body.question_id != null ? String(body.question_id) : null,
          };
        }
      }
    } catch {
      // Network hiccup: try again.
    }
    await sleep(delay);
  }
  // Fallback in case the check result can only be read once.
  try {
    const data = await graphql<{
      submissionDetails: { statusCode: number; question: { questionId: string } } | null;
    }>(
      'query($id: Int!) { submissionDetails(submissionId: $id) { statusCode question { questionId } } }',
      { id: Number(id) },
    );
    const d = data.submissionDetails;
    return d && { accepted: d.statusCode === ACCEPTED, questionId: d.question.questionId };
  } catch {
    return null;
  }
}

export async function getProblem(slug: string): Promise<SolveInput & { questionId: string }> {
  const data = await graphql<{
    question: {
      questionId: string;
      title: string;
      difficulty: string;
      topicTags: { slug: string }[] | null;
    } | null;
  }>(
    'query($slug: String!) { question(titleSlug: $slug) { questionId title difficulty topicTags { slug } } }',
    { slug },
  );
  const q = data?.question;
  if (!q) throw new Error(`Problem "${slug}" not found`);
  const problem = {
    slug,
    title: q.title,
    difficulty: q.difficulty,
    topics: (q.topicTags ?? []).map((t) => t.slug),
    questionId: q.questionId,
  };
  if (!isSolveInput(problem)) throw new Error(`Unexpected problem data for "${slug}"`);
  return problem as SolveInput & { questionId: string };
}
