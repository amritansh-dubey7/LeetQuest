import type { Difficulty } from '../shared/types';

/** Boss id -> LeetCode slugs with difficulty. A boss with no list stays sealed. */
const LISTS: Record<string, string> = {
  'array-overlord': 'two-sum:E best-time-to-buy-and-sell-stock:E move-zeroes:E majority-element:E missing-number:E rotate-array:M maximum-subarray:M next-permutation:M',
  'string-reaper': 'valid-palindrome:E valid-anagram:E longest-common-prefix:E isomorphic-strings:E reverse-words-in-a-string:M longest-palindromic-substring:M',
  'hashing-phantom': 'two-sum:E contains-duplicate:E group-anagrams:M top-k-frequent-elements:M longest-consecutive-sequence:M',
  'prefix-specter': 'running-sum-of-1d-array:E find-pivot-index:E product-of-array-except-self:M subarray-sum-equals-k:M contiguous-array:M',
  'linked-list-hydra': 'reverse-linked-list:E merge-two-sorted-lists:E remove-nth-node-from-end-of-list:M add-two-numbers:M odd-even-linked-list:M',
  'pointer-wraith': 'middle-of-the-linked-list:E linked-list-cycle:E palindrome-linked-list:E linked-list-cycle-ii:M find-the-duplicate-number:M',
  'sorting-colossus': 'sort-colors:M merge-intervals:M merge-sorted-array:E sort-an-array:M largest-number:M',
  'binary-search-titan': 'binary-search:E search-insert-position:E find-first-and-last-position-of-element-in-sorted-array:M search-in-rotated-sorted-array:M find-peak-element:M',
  'search-executioner': 'koko-eating-bananas:M capacity-to-ship-packages-within-d-days:M split-array-largest-sum:H minimum-number-of-days-to-make-m-bouquets:M find-the-smallest-divisor-given-a-threshold:M',
  'recursion-demon': 'powx-n:M fibonacci-number:E generate-parentheses:M count-good-numbers:M k-th-symbol-in-grammar:M',
  'backtracking-beast': 'subsets:M permutations:M combination-sum:M word-search:M n-queens:H',
  'stack-devourer': 'valid-parentheses:E min-stack:M evaluate-reverse-polish-notation:M simplify-path:M decode-string:M',
  'queue-guardian': 'implement-queue-using-stacks:E implement-stack-using-queues:E number-of-recent-calls:E design-circular-queue:M design-circular-deque:M',
  'monotonic-serpent': 'next-greater-element-i:E daily-temperatures:M trapping-rain-water:H largest-rectangle-in-histogram:H sliding-window-maximum:H',
  'window-stalker': 'longest-substring-without-repeating-characters:M max-consecutive-ones-iii:M fruit-into-baskets:M minimum-window-substring:H longest-repeating-character-replacement:M',
  'two-pointer-executioner': 'two-sum-ii-input-array-is-sorted:M 3sum:M container-with-most-water:M remove-duplicates-from-sorted-array:E squares-of-a-sorted-array:E',
  'binary-tree-behemoth': 'maximum-depth-of-binary-tree:E diameter-of-binary-tree:E balanced-binary-tree:E same-tree:E binary-tree-maximum-path-sum:H',
  'bst-monarch': 'search-in-a-binary-search-tree:E insert-into-a-binary-search-tree:M validate-binary-search-tree:M kth-smallest-element-in-a-bst:M delete-node-in-a-bst:M',
  'traversal-phantom': 'binary-tree-inorder-traversal:E binary-tree-preorder-traversal:E binary-tree-postorder-traversal:E binary-tree-level-order-traversal:M binary-tree-zigzag-level-order-traversal:M',
  'graph-conqueror': 'number-of-islands:M flood-fill:E number-of-provinces:M rotting-oranges:M clone-graph:M',
  'cycle-destroyer': 'course-schedule:M find-eventual-safe-states:M redundant-connection:M detect-cycles-in-2d-grid:M longest-cycle-in-a-graph:H',
  'shortest-path-overlord': 'network-delay-time:M path-with-minimum-effort:M cheapest-flights-within-k-stops:M shortest-path-in-binary-matrix:M word-ladder:H',
  'spanning-tree-dragon': 'min-cost-to-connect-all-points:M find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree:H remove-max-number-of-edges-to-keep-graph-fully-traversable:H',
  'topological-lich': 'course-schedule-ii:M minimum-height-trees:M parallel-courses-iii:H largest-color-value-in-a-directed-graph:H find-all-possible-recipes-from-given-supplies:M',
  'dsu-overlord': 'accounts-merge:M most-stones-removed-with-same-row-or-column:M number-of-operations-to-make-network-connected:M satisfiability-of-equality-equations:M making-a-large-island:H',
  'dynamic-programming-dragon': 'climbing-stairs:E house-robber:M house-robber-ii:M unique-paths:M minimum-path-sum:M',
  'knapsack-nightmare': 'partition-equal-subset-sum:M coin-change:M coin-change-ii:M target-sum:M last-stone-weight-ii:M',
  'subsequence-emperor': 'longest-increasing-subsequence:M longest-common-subsequence:M edit-distance:M number-of-longest-increasing-subsequence:M longest-palindromic-subsequence:M',
  'partition-tyrant': 'palindrome-partitioning-ii:H burst-balloons:H partition-array-for-maximum-sum:M minimum-cost-to-cut-a-stick:H',
  'dp-grandmaster': 'regular-expression-matching:H best-time-to-buy-and-sell-stock-iv:H maximal-rectangle:H distinct-subsequences:H wildcard-matching:H',
  'greedy-executioner': 'assign-cookies:E lemonade-change:E jump-game:M gas-station:M candy:H',
  'interval-warlord': 'insert-interval:M non-overlapping-intervals:M minimum-number-of-arrows-to-burst-balloons:M interval-list-intersections:M',
  'xor-phantom': 'single-number:E single-number-ii:M single-number-iii:M number-of-1-bits:E counting-bits:E',
  'bitmask-overlord': 'partition-to-k-equal-sum-subsets:M shortest-path-visiting-all-nodes:H find-the-shortest-superstring:H smallest-sufficient-team:H',
  'number-theory-titan': 'count-primes:M ugly-number:E greatest-common-divisor-of-strings:E x-of-a-kind-in-a-deck-of-cards:E',
  'combinatorics-witch': 'pascals-triangle:E unique-binary-search-trees:M permutation-sequence:H count-sorted-vowel-strings:M',
  'mathematics-warden': 'reverse-integer:M palindrome-number:E sqrtx:E excel-sheet-column-number:E multiply-strings:M',
  'heap-behemoth': 'kth-largest-element-in-an-array:M last-stone-weight:E k-closest-points-to-origin:M task-scheduler:M find-median-from-data-stream:H',
  'trie-guardian': 'implement-trie-prefix-tree:M design-add-and-search-words-data-structure:M word-search-ii:H replace-words:M maximum-xor-of-two-numbers-in-an-array:M',
  'segment-tree-titan': 'range-sum-query-mutable:M my-calendar-iii:H falling-squares:H longest-increasing-subsequence-ii:H',
  'fenwick-phantom': 'count-of-smaller-numbers-after-self:H reverse-pairs:H create-sorted-array-through-instructions:H count-good-triplets-in-an-array:H',
  'range-query-destroyer': 'range-sum-query-2d-immutable:M xor-queries-of-a-subarray:M count-of-range-sum:H range-module:H',
  'pointer-apocalypse': '4sum:M subarrays-with-k-different-integers:H minimum-size-subarray-sum:M 3sum-closest:M',
  'recursive-nightmare': 'sudoku-solver:H n-queens-ii:H letter-combinations-of-a-phone-number:M palindrome-partitioning:M',
  'tree-annihilator': 'serialize-and-deserialize-binary-tree:H lowest-common-ancestor-of-a-binary-tree:M construct-binary-tree-from-preorder-and-inorder-traversal:M recover-binary-search-tree:M',
  'graph-cataclysm': 'word-ladder-ii:H critical-connections-in-a-network:H swim-in-rising-water:H reconstruct-itinerary:H',
  'dp-devourer': 'longest-valid-parentheses:H russian-doll-envelopes:H interleaving-string:M super-egg-drop:H',
  'algorithmic-executioner': 'median-of-two-sorted-arrays:H merge-k-sorted-lists:H first-missing-positive:H basic-calculator:H',
  'algorithmic-nightmare': 'reverse-nodes-in-k-group:H text-justification:H max-points-on-a-line:H the-skyline-problem:H minimum-number-of-refueling-stops:H shortest-palindrome:H',
};

const LEVEL: Record<string, Difficulty> = { E: 'Easy', M: 'Medium', H: 'Hard' };
const title = (slug: string) =>
  slug.split('-').map((w) => (/^i+$/.test(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1))).join(' ');

export const PROBLEMS = Object.fromEntries(
  Object.entries(LISTS).map(([boss, list]) => [
    boss,
    list.split(' ').map((item) => {
      const [slug, d] = item.split(':');
      return { slug, title: title(slug), difficulty: LEVEL[d] };
    }),
  ]),
);
