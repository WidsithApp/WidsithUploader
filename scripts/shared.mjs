// The files the uploader shares with the site, and how each is brought level. The site's copies
// are the originals, read from the checkout of the site's source that WIDSITH_SITE names. The
// reader for the game's saved files is copied as it is. The flame, where a character is and its
// ruleset are copied with their opening comments replaced by ones of this folder's own, since the
// site's comments speak of the site; the drawing, its motion, the words and the rules are what must
// stay the same, and the test compares the files with their opening comments set aside. The last
// two are kept in folders of the same names as the site's, since one imports the other by its
// place.

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SHARED = [
	{
		theirs: 'src/lib/journey/lua.ts',
		ours: '../src/shared/lua.ts',
		comment: null
	},
	{
		theirs: 'src/lib/site/Logo.svelte',
		ours: '../src/ui/Logo.svelte',
		comment: [
			"The Widsith mark from the site's header: one outline drawn four times, scaled in from the",
			'base, dark to light (three times under 24 px, where the fourth turns to mush). From 32 px it',
			'stands on a small map, a dashed road winding in to its base between contour lines, fading out',
			'before any edge shows; `map={false}` draws the flame alone. Animation stops under reduced',
			'motion. Copied from the site by `npm run shared`; a test fails if they drift.'
		]
	},
	{
		theirs: 'src/lib/journey/ruleset.ts',
		ours: '../src/shared/journey/ruleset.ts',
		comment: [
			"A character's ruleset: which rules its world is played by. WoW Forever has no realms a player",
			'picks. What a player chooses is a ruleset (Normal, PvP, Roleplay, Roleplay PvP or Hardcore),',
			'and to them it is the whole of where their character lives.',
			'',
			'It can be read from three places, in this order: the game\'s own rules, which the addon writes',
			"on each session's RULES line; the same rules in the recording's character table; and the last",
			'word of the realm\'s name ("CAMWOW US1 Realm 3 PvE"), which is how the game said it until it',
			'left that name empty, and all an older recording has. A game with realms a player knows by',
			'name (Retail, Classic) has no ruleset here. Copied from the site by `npm run shared`; a test',
			'fails if they drift.'
		]
	},
	{
		theirs: 'src/lib/present/realm.ts',
		ours: '../src/shared/present/realm.ts',
		comment: [
			'Where a character is, as a player reads it. In a game with realms a player picks (Retail,',
			'Classic) it is the realm\'s own name, "Steamwheedle Cartel". On WoW Forever, where a player',
			"picks a ruleset instead, it is the ruleset in Blizzard's own word, in full: Normal, PvP,",
			'Roleplay, Roleplay PvP or Hardcore (journey/ruleset.ts has the five).',
			'',
			"Everything that says where a character is asks this file with the character's facts, its",
			"realm's name and its ruleset. The recorded realm name stays what the app matches files by,",
			"since the game names the file's folder with it. Copied from the site by `npm run shared`; a",
			'test fails if they drift.'
		]
	}
];

export function pathOf(relative) {
	return fileURLToPath(new URL(relative, import.meta.url));
}

/** The checkout of the site's source that WIDSITH_SITE names, or null when it names none. */
export function siteRoot() {
	const site = process.env.WIDSITH_SITE;
	return site && existsSync(site) ? site : null;
}

/** A shared file's path in the site's checkout. */
export function theirsOf(file) {
	return join(siteRoot(), file.theirs);
}

/**
 * The opening comment: in a Svelte file the `//` lines right after `<script lang="ts">`, indented
 * by a tab; in a TypeScript file the `//` lines the file starts with.
 */
const SVELTE_OPENING = /^(<script lang="ts">\n)((?:\t\/\/.*\n)+)/;
const TS_OPENING = /^()((?:\/\/.*\n)+)/;

/** A shared file's text as this folder keeps it: line endings level, the opening comment ours. */
export function ours(text, comment) {
	const level = text.replaceAll('\r\n', '\n');
	if (!comment) return level;
	const svelte = level.startsWith('<script');
	const [opening, indent] = svelte ? [SVELTE_OPENING, '\t'] : [TS_OPENING, ''];
	return level.replace(
		opening,
		(_, open) =>
			`${open}${comment.map((line) => (line ? `${indent}// ${line}` : `${indent}//`)).join('\n')}\n`
	);
}
