# LeetQuest

A Chrome extension (Manifest V3) that turns LeetCode into an RPG: XP, levels, ranks, a hero,
streaks, achievements, 51 bosses and daily quests.
No account and no server: your progress stays in your browser.

Not affiliated with or endorsed by LeetCode.

## Install
1. Open the **Releases** section of this page and download `leetquest-v0.8.1-install.zip`.
2. Unzip it into a folder you will keep.
3. Open `chrome://extensions` and switch on **Developer mode**.
4. **Load unpacked** and choose that folder.
5. Reload open LeetCode tabs.

Built from source instead? Run `npm install && npm run build`, then load the `dist` folder.

[Privacy policy](PRIVACY.md)

## Update (keeps your progress)
Do **not** remove the extension; that deletes your XP. Copy the new files over the same folder,
click reload on the extension card, then reload LeetCode tabs.

## Bring in the problems you already solved
Sign in to LeetCode, open any LeetCode page and press **Import history** on the LeetQuest panel (or
**Import from LeetCode** in the Game Center). You see what it is worth before anything changes.

Imported problems give XP, levels, boss damage, and titles. They do **not** count for
streaks, daily quests or time-of-day titles, because their real dates are unknown.

## Rules
- Easy 50, Medium 100, Hard 200 XP, once per problem. Achievements, bosses and quests add bonus XP.
- A boss loses health when you solve problems on its list (see Game Center > Arena).
- Three daily quests, new at local midnight.
- 12 ranks, from Beginner to Code Deity (level 100). 34 titles; wear any one you have unlocked.

## Develop
Needs Node 20+.

    npm install
    npm run build      # type-check and build into dist/
    npm test           # unit tests
    npm run test:e2e   # real Chromium; needs: pip install playwright && playwright install chromium
