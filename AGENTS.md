# Agent instructions

## Subagents

Always use subagents.

- Use grok 4.7 medium for reading.
- Use grok 4.7 high for editing.
- Use a grok 4.7 extra high subagent only for making decisions.

When launching a subagent, use `grok-4.7-medium` for reading, `grok-4.7-high` for editing, and `grok-4.7-xhigh` only for decisions.

Agents must never use fast.

## Project

This repository is the GitHub Pages project site for the portfolio.

- Published URL: `https://lopezsoftwaredeveloper.github.io/cover-letter/`
- Publish only from `master`. Everything on `master` is what gets published.
- When publishing to master, delete the other branches both locally and on the remote, so only master remains.
- Do not rename the repository to `lopezsoftwaredeveloper.github.io`. This is a project site, not a user site.
- The site is static: `index.html`, `css/styles.css`, `js/reveal.js`, and `.nojekyll`.
- Keep the visible copy in Spanish unless the user corrects it.
- Keep the white background, the three colours `#17324D`, `#2F6F73`, and `#D6E4E5`, and the two derived line tones `#93B5B7` and `#B5CDCE`.
- After a website change, verify desktop at 1440x900 and mobile at 390x844.
