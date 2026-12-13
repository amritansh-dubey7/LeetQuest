/** Every region and boss. Add a line here to add a boss. Format: name:topic:difficulty(1-3) */
const DATA: [string, string][] = [
  ['The Forgotten Plains', 'Array Overlord:Arrays:1,String Reaper:Strings:1,Hashing Phantom:Hashing:2,Prefix Specter:Prefix Sums:2'],
  ['The Sunken Kingdom', 'Linked List Hydra:Linked Lists:1,Pointer Wraith:Fast and Slow Pointers:2'],
  ['The Sorting Grounds', 'Sorting Colossus:Sorting:1,Binary Search Titan:Binary Search:2,Search Executioner:Binary Search on Answers:3'],
  ['The Recursive Abyss', 'Recursion Demon:Recursion:2,Backtracking Beast:Backtracking:3'],
  ['The Stacks of Doom', 'Stack Devourer:Stacks:1,Queue Guardian:Queues and Deques:1,Monotonic Serpent:Monotonic Stacks and Queues:3'],
  ['The Sliding Wastes', 'Window Stalker:Sliding Window:2,Two-Pointer Executioner:Two Pointers:2'],
  ['The Tree Kingdom', 'Binary Tree Behemoth:Binary Trees:2,BST Monarch:Binary Search Trees:2,Traversal Phantom:Tree Traversals:1'],
  ['The Graph Dominion', 'Graph Conqueror:Graph Basics:1,Cycle Destroyer:Cycle Detection:2,Shortest Path Overlord:Shortest Paths:3,Spanning Tree Dragon:Minimum Spanning Trees:3,Topological Lich:Topological Sort:2,DSU Overlord:Disjoint Set Union:2'],
  ['The Dynamic Realm', 'Dynamic Programming Dragon:Intro to DP:1,Knapsack Nightmare:Knapsack DP:2,Subsequence Emperor:LIS and LCS:2,Partition Tyrant:Partition DP:3,DP Grandmaster:Advanced DP:3'],
  ['The Greedy Wasteland', 'Greedy Executioner:Greedy:2,Interval Warlord:Intervals:2'],
  ['The Bitwise Crypt', 'XOR Phantom:Bit Manipulation:1,Bitmask Overlord:Bitmasking:3'],
  ['The Mathematical Citadel', 'Number Theory Titan:Number Theory:2,Combinatorics Witch:Combinatorics:3,Mathematics Warden:Math Algorithms:2'],
  ['The Heap Highlands', 'Heap Behemoth:Heaps:2'],
  ['The Trie Forest', 'Trie Guardian:Tries:2'],
  ['The Advanced Arena', 'Segment Tree Titan:Segment Trees:3,Fenwick Phantom:Fenwick Trees:3,Range Query Destroyer:Range Queries:3'],
  ['The Elite Sanctum', 'Pointer Apocalypse:Arrays + Two Pointers + Sliding Window:3,Recursive Nightmare:Recursion + Backtracking:3,Tree Annihilator:Trees + BST + Traversals:3,Graph Cataclysm:Graphs + BFS + DFS + Shortest Paths:3,DP Devourer:Mixed DP Patterns:3,Algorithmic Executioner:Mixed Medium and Hard:3'],
  ['The Throne of Legends', 'DSA Overlord:Every Core Region:3,Algorithmic Nightmare:Hard Problems:3,The Grandmaster:Elite Bosses:3'],
];

/** Elite and legendary bosses: which bosses must fall first. */
const GATES: Record<string, string> = {
  'pointer-apocalypse': 'array-overlord two-pointer-executioner window-stalker',
  'recursive-nightmare': 'recursion-demon backtracking-beast',
  'tree-annihilator': 'binary-tree-behemoth bst-monarch traversal-phantom',
  'graph-cataclysm': 'graph-conqueror shortest-path-overlord',
  'dp-devourer': 'dynamic-programming-dragon knapsack-nightmare subsequence-emperor',
  'algorithmic-executioner': 'binary-search-titan heap-behemoth greedy-executioner',
  'dsa-overlord': 'array-overlord linked-list-hydra sorting-colossus recursion-demon stack-devourer window-stalker binary-tree-behemoth graph-conqueror dynamic-programming-dragon greedy-executioner xor-phantom number-theory-titan heap-behemoth trie-guardian segment-tree-titan',
  'algorithmic-nightmare': 'algorithmic-executioner',
  'the-grandmaster': 'pointer-apocalypse recursive-nightmare tree-annihilator graph-cataclysm',
};

export interface Boss {
  id: string;
  name: string;
  topic: string;
  region: number;
  difficulty: number;
  hp: number;
  reward: number;
  tier: 'regular' | 'elite' | 'legendary';
  /** Bosses that must be defeated before this one opens. */
  requires: string[];
}

const id = (name: string) => name.toLowerCase().replace(/ /g, '-');

export const REGIONS = DATA.map(([name]) => name);
export const BOSSES: Boss[] = DATA.flatMap(([, list], region) => {
  const rows = list.split(',').map((r) => r.split(':'));
  const tier = region < 15 ? 'regular' : region === 15 ? 'elite' : 'legendary';
  return rows.map(([name, topic, d], i): Boss => ({
    id: id(name), name, topic, region, tier,
    difficulty: Number(d),
    hp: { regular: 1000, elite: 2000, legendary: 5000 }[tier],
    reward: { regular: 200 * Number(d), elite: 1000, legendary: 2500 }[tier],
    requires: GATES[id(name)]?.split(' ') ?? (tier === 'regular' && i ? [id(rows[0][0])] : []),
  }));
});
