// Where a character is, as a player reads it. In a game with realms a player picks (Retail,
// Classic) it is the realm's own name, "Steamwheedle Cartel". On WoW Forever, where a player
// picks a ruleset instead, it is the ruleset in Blizzard's own word, in full: Normal, PvP,
// Roleplay, Roleplay PvP or Hardcore (journey/ruleset.ts has the five).
//
// Everything that says where a character is asks this file with the character's facts, its
// realm's name and its ruleset. The recorded realm name stays what the app matches files by,
// since the game names the file's folder with it. Copied from the site by `npm run shared`; a
// test fails if they drift.

// The import is by its place beside this folder, so the uploader's copies of the two files, kept
// in folders of the same names, are the same text.
import { RULESETS, rulesetOfRealmName, type RulesetId } from '../journey/ruleset.ts';

/** What says where a character is. A `Who`, a journey's facts and a stored row all carry both. */
export interface Where {
	/** The realm's name as the recording gives it; empty or null where the game names none. */
	realm: string | null | undefined;
	/** The ruleset, where the game has one in a realm's place; null or missing where none is known. */
	ruleset?: RulesetId | null;
}

/**
 * The ruleset to say: the fact where it is there, else what the realm's old name ended in. The
 * second is for what was kept before the fact was (a browser's own copy of a character, a link's
 * older data), so nothing that read "PvE" yesterday reads as a shard's name today.
 */
export function rulesetShown(where: Where | null | undefined): RulesetId | null {
	if (!where) return null;
	return where.ruleset ?? rulesetOfRealmName(where.realm);
}

/**
 * Where a character is, in a word or a name: its ruleset as Blizzard writes it ("Normal"), else its
 * realm's name ("Steamwheedle Cartel"); null for neither.
 */
export function realmLabel(where: Where | null | undefined): string | null {
	const ruleset = rulesetShown(where);
	if (ruleset) return RULESETS[ruleset].label;
	return where?.realm || null;
}

/**
 * The same in a sentence: "on Steamwheedle Cartel", "on Normal", "on Roleplay PvP". Empty for
 * neither, so a sentence can leave it out.
 */
export function onRealm(where: Where | null | undefined): string {
	const label = realmLabel(where);
	return label ? `on ${label}` : '';
}

/**
 * Whether two characters are in the same place: the same ruleset where either has one, else the
 * same realm by name. Two characters with nothing known of either are not.
 */
export function sameRealm(a: Where | null | undefined, b: Where | null | undefined): boolean {
	const mine = rulesetShown(a);
	const theirs = rulesetShown(b);
	if (mine || theirs) return mine === theirs;
	const left = a?.realm?.trim().toLowerCase();
	const right = b?.realm?.trim().toLowerCase();
	return !!left && left === right;
}
