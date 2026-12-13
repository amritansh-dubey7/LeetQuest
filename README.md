<div align="center">

<img src="public/icons/128.png" width="96" alt="LeetQuest logo">

# ⚔️ LeetQuest

### Stop grinding. Start conquering.

**A Chrome extension that turns LeetCode into an RPG.**<br>
Every accepted solution earns XP, levels up your hero and hits a boss.

[![Download](https://img.shields.io/badge/⬇️_Download-Latest_Release-8b5cf6?style=for-the-badge)](https://github.com/amritansh-dubey7/LeetQuest/releases/latest)

![Manifest V3](https://img.shields.io/badge/Chrome-Manifest_V3-38bdf8)
![TypeScript](https://img.shields.io/badge/TypeScript-React-3178c6)
![No account](https://img.shields.io/badge/account-not_needed-34d399)

</div>

---

## 😴 The problem

Solve. Submit. Green tick. Repeat.

Somewhere around problem number whatever, "Accepted" stops feeling like a win.

## 🔥 The fix

What if that green tick **dealt damage**?

With LeetQuest it isn't "one more problem". It's **"one more hit and the Array Overlord falls."**

<div align="center">
<img src="docs/popup.png" width="300" alt="LeetQuest popup with level, streak, boss and daily quests">
&nbsp;&nbsp;
<img src="docs/hud.png" width="340" alt="Floating LeetQuest panel on a LeetCode page">
</div>

<sub>Screenshots show demo data.</sub>

---

## 🎮 What you get

| | Feature | What it does |
|---|---|---|
| ⚡ | **XP and levels** | Every new problem you solve pays out |
| 🧙 | **Your hero** | Knight, Mage or Rogue, gaining new gear with each rank |
| 🐉 | **51 bosses** | Topic bosses across 17 regions, with health bars |
| 📜 | **Daily quests** | Three fresh ones every midnight |
| 🔥 | **Streaks** | Don't break the chain |
| 🏆 | **34 titles** | Unlock them and wear your favourite |
| ⏪ | **History import** | Already solved hundreds? Claim them all |
| 🪟 | **Floating panel** | Your progress, right on the LeetCode page |

---

## ✨ XP

| Difficulty | XP |
|---|---|
| 🟢 Easy | **50** |
| 🟡 Medium | **100** |
| 🔴 Hard | **200** |

Each problem pays **once**. Re-submitting the same solution gets you nothing, so no farming.
Bosses, quests and titles add bonus XP on top.

## 👑 The climb: 12 ranks

| Level | Rank | Level | Rank |
|---|---|---|---|
| 1 | Beginner | 30 | Legendary Coder |
| 3 | Apprentice | 40 | Mythic |
| 6 | Warrior | 55 | Titan Slayer |
| 10 | Elite Warrior | 70 | Immortal |
| 15 | Master | 85 | Demigod |
| 22 | Grandmaster | **100** | **🌌 Code Deity** |

---

## 🐉 The Boss Arena

Each boss guards a topic. Solve the problems on its list to drain its health.

<div align="center">
<img src="docs/arena.png" width="700" alt="The Boss Arena">
</div>

| Region | Who waits there |
|---|---|
| 🌾 The Forgotten Plains | Array Overlord, String Reaper, Hashing Phantom |
| 🌊 The Sunken Kingdom | Linked List Hydra, Pointer Wraith |
| 🌳 The Tree Kingdom | Binary Tree Behemoth, BST Monarch |
| 🕸️ The Graph Dominion | Graph Conqueror, Topological Lich, DSU Overlord |
| 🧠 The Dynamic Realm | Dynamic Programming Dragon, Knapsack Nightmare |
| 🗿 ...and many more | Stacks, greedy, bitmasks, tries, segment trees |

**Elite bosses** open only after you defeat the right regular ones.
Beyond them waits the **Throne of Legends**, and **The Grandmaster**. 👁️

---

## 🏆 Titles

| Type | Examples |
|---|---|
| Total solved | First Blood → Centurion → Warlord → Living Legend |
| Difficulty | Warm-Up King, Medium Rare, Nightmare Walker |
| Streaks | Spark → Iron Will → Century Flame → Eternal |
| Topics | String Weaver, Tree Whisperer, Graph Cartographer |
| Bosses | Giant Slayer, Region Conqueror, Godslayer |
| Habits | 🦉 Night Owl, 🐦 Early Bird, Weekend Raider |

<div align="center">
<img src="docs/titles.png" width="700" alt="Achievements screen">
</div>

---

## 🚀 Install in 1 minute

1. Download **`leetquest-v0.8.1-install.zip`** from the [latest release](https://github.com/amritansh-dubey7/LeetQuest/releases/latest).
2. Unzip it into a folder you'll **keep**.
3. Open `chrome://extensions` and turn on **Developer mode** (top right).
4. Click **Load unpacked** and select that folder.
5. Reload LeetCode. Your hero is waiting. ⚔️

## ⏪ Veteran? Claim your past

Sign in to LeetCode and press **Import history** on the panel. You see what you'll get before
anything is saved, then enjoy your **Veteran's Return**.

Imported problems count for XP, levels, bosses and titles. They don't count for streaks, daily
quests or time-of-day titles, because their real dates are unknown. An import can't be undone.

## 🔄 Updating

> ⚠️ **Don't remove the extension.** That deletes all your progress.

Replace the files in the same folder, click reload on the extension card, then reload LeetCode.

---

## 🔒 Your data stays yours

No account. No server. No ads. No tracking. Progress is saved in your own browser.
[Read the privacy policy](PRIVACY.md).

## 🧪 Early days

- There is no backup or sync yet.
- LeetCode can change its site at any time, which may break detection or import.

Found a bug or want a new boss? [Open an issue](https://github.com/amritansh-dubey7/LeetQuest/issues).

## 🛠️ Build it yourself

Built with React, TypeScript, Tailwind CSS, Framer Motion and Vite. Needs Node 20+.

```bash
npm install
npm run build      # type-check and build into dist/
npm test           # unit tests
npm run test:e2e   # browser tests; needs Python Playwright
```

---

<div align="center">

### If LeetQuest made you solve one more problem, leave a ⭐

<sub>Not affiliated with or endorsed by LeetCode.</sub>

</div>
