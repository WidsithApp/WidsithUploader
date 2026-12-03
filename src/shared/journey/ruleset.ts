// A character's ruleset: which rules its world is played by. WoW Forever has no realms a player
// picks. What a player chooses is a ruleset (Normal, PvP, Roleplay, Roleplay PvP or Hardcore),
// and to them it is the whole of where their character lives.
//
// It can be read from three places, in this order: the game's own rules, which the addon writes
// on each session's RULES line; the same rules in the recording's character table; and the last
// word of the realm's name ("CAMWOW US1 Realm 3 PvE"), which is how the game said it until it
// left that name empty, and all an older recording has. A game with realms a player knows by
// name (Retail, Classic) has no ruleset here. Copied from the site by `npm run shared`; a test
// fails if they drift.

export type RulesetId = 'normal' | 'pvp' | 'rp' | 'rp-pvp' | 'hardcore';

export interface RulesetSpec {
	id: RulesetId;
	/** As Blizzard writes it, in the game and on its own pages; the site says it in full. */
	label: string;
	/**
	 * Its part of an address (`/character/pve/saren-dai`). These are the words the site wrote when
	 * it read the realm's name, kept so that every address made so far still stands.
	 */
	slug: string;
}

export const RULESETS: Record<RulesetId, RulesetSpec> = {
	normal: { id: 'normal', label: 'Normal', slug: 'pve' },
	pvp: { id: 'pvp', label: 'PvP', slug: 'pvp' },
	rp: { id: 'rp', label: 'Roleplay', slug: 'rp' },
	'rp-pvp': { id: 'rp-pvp', label: 'Roleplay PvP', slug: 'rp-pvp' },
	hardcore: { id: 'hardcore', label: 'Hardcore', slug: 'hardcore' }
};

export const RULESET_IDS = Object.keys(RULESETS) as RulesetId[];

export function isRulesetId(value: unknown): value is RulesetId {
	return typeof value === 'string' && Object.hasOwn(RULESETS, value);
}

/** The game's rules as a session states them; null for one the line doesn't carry. */
export interface GameRules {
	hardcore: boolean | null;
	pvp: boolean | null;
	rp: boolean | null;
}

/**
 * The ruleset the game's own rules say. Hardcore is said by its rule alone, which every recording
 * carries; the others need the PvP or the Roleplay rule to have been read, since a line from before
 * the recorder wrote them says nothing of either, and "neither is on" is Normal only when the game
 * was asked. Null when the rules don't say.
 */
export function rulesetOfRules(rules: GameRules): RulesetId | null {
	if (rules.hardcore === true) return 'hardcore';
	if (rules.pvp === null && rules.rp === null) return null;
	if (rules.pvp === true && rules.rp === true) return 'rp-pvp';
	if (rules.rp === true) return 'rp';
	if (rules.pvp === true) return 'pvp';
	return 'normal';
}

/** The last word of a realm's old name, lower-cased, and the ruleset it meant. */
const REALM_WORDS = new Map<string, RulesetId>([
	['pve', 'normal'],
	['pvp', 'pvp'],
	['rp', 'rp'],
	['rp-pvp', 'rp-pvp'],
	['rppvp', 'rp-pvp'],
	['hardcore', 'hardcore']
]);

/**
 * The ruleset a realm's name ends in ("CAMWOW US1 Realm 3 PvE", "Classic Beta PvE"), as the game
 * named a WoW Forever realm until build 71037. A name of one word is a realm's own name and says
 * nothing. Null for any other name, and for none.
 */
export function rulesetOfRealmName(realm: string | null | undefined): RulesetId | null {
	if (!realm) return null;
	const words = realm.trim().split(/\s+/);
	if (words.length < 2) return null;
	return REALM_WORDS.get(words[words.length - 1].toLowerCase()) ?? null;
}

/** The ruleset an address's part names (`pve`), or null for a part that is none. */
export function rulesetOfSlug(slug: string): RulesetId | null {
	const wanted = slug.toLowerCase();
	return RULESET_IDS.find((id) => RULESETS[id].slug === wanted) ?? null;
}

/**
 * The ruleset a recording's lines say: the newest RULES line that does. A character moved to
 * another ruleset takes the newest, as its mode does (boards/modes.ts). Null when no line says,
 * which is every recording made before the recorder wrote the rules.
 */
export function rulesetOfEvents(events: readonly { type: string }[]): RulesetId | null {
	for (let i = events.length - 1; i >= 0; i--) {
		const event = events[i];
		if (event.type !== 'RULES') continue;
		const said = rulesetOfRules(event as { type: string } & GameRules);
		if (said !== null) return said;
	}
	return null;
}

/**
 * A recording's ruleset, from everything it says, in the order at the top of this file: its lines,
 * then its character table (`details`), then its realm's old name. The lines come first because the
 * character table is the newest file's alone and is replaced whole at every upload, where a
 * session's own line stays what it was.
 */
export function rulesetSaid(said: {
	events: readonly { type: string }[];
	details: RulesetId | null;
	realm: string | null;
}): RulesetId | null {
	return rulesetOfEvents(said.events) ?? said.details ?? rulesetOfRealmName(said.realm);
}
