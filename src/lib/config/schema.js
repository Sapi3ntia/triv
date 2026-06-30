// Category descriptor schema — the contract every category fills in.
//
// A "category" (rivers, mountains, flags, capitals…) is described by one of these.
// The engine, map, sidebar, detail panel and quiz modes are all generic over it,
// so adding a category = adding a descriptor + a data pack, not editing UI.
//
// Types are JSDoc-only (no runtime cost); editors still catch shape mistakes.

/**
 * @typedef {'line'|'point'|'polygon'|'none'} GeometryType
 *   Shape of the entity on the map. 'none' = not mappable (e.g. flags).
 *
 * @typedef {'number'|'text'|'enum'|'image'} AttrType
 *
 * @typedef {(
 *   'name'        // the display name (exactly one)
 *   |'rank'       // numeric, orderable → enables Rank quiz, drives the length-style bar
 *   |'group'      // enum used to colour/group → enables Odd-one-out later
 *   |'color'      // value feeds the map colour expression
 *   |'match'      // a (≈unique) attribute to pair the name against → enables Match
 *   |'image'      // media field → enables Identify quiz later
 *   |'blurb'      // long descriptive text, rendered as a paragraph
 *   |'difficulty' // numeric popularity proxy for tiering questions
 * )} AttrRole
 *
 * @typedef {Object} Attribute
 * @property {string}     key      property name in the data
 * @property {string}     label    human label for UI
 * @property {AttrType}   type
 * @property {string}     [unit]   e.g. 'km', 'm'
 * @property {AttrRole[]} [roles]  capability tags the engine keys off
 *
 * @typedef {Object} Descriptor
 * @property {string}        id           url-safe id, also the data file stem
 * @property {string}        label
 * @property {string}        [icon]       emoji/icon for the home picker
 * @property {string}        [blurb]      one-line description for the home picker
 * @property {GeometryType}  geometry
 * @property {string}        data         url to the GeoJSON/JSON content pack
 * @property {string}        name         key of the display-name attribute
 * @property {string}        [noun]       singular noun for prompts ("country")
 * @property {string}        [identifyPrompt]  override prompt for the Identify quiz
 * @property {{by:string, palette:string}} [color]  how to colour features
 * @property {Attribute[]}   attributes
 * @property {string[]}      [modesOverride]  force a mode set instead of deriving
 */

/** @param {Descriptor} d @param {AttrRole} role */
export function attrWithRole(d, role) {
	return d.attributes.find((a) => a.roles?.includes(role));
}

/**
 * Split the entity pool into a difficulty tier using the `difficulty` attribute
 * (a numeric prominence proxy — bigger/longer/more-populous ≈ better known).
 * Easy = most prominent third, Hard = least. 'all' = everything.
 * @param {any[]} entities
 * @param {Descriptor} d
 * @param {'all'|'easy'|'medium'|'hard'} tier
 */
export function tierPool(entities, d, tier) {
	if (tier === 'all') return entities;
	const a = attrWithRole(d, 'difficulty');
	if (!a) return entities;
	const sorted = [...entities].sort((x, y) => y[a.key] - x[a.key]); // most prominent first
	const third = Math.ceil(sorted.length / 3);
	if (tier === 'easy') return sorted.slice(0, third);
	if (tier === 'medium') return sorted.slice(third, third * 2);
	if (tier === 'hard') return sorted.slice(third * 2);
	return entities;
}

/**
 * Which interaction modes a category supports, derived from its data capabilities.
 * 'explore' is always available; quiz modes light up from attribute roles + geometry.
 * The quiz registry intersects this with the modes it actually implements.
 * @param {Descriptor} d
 * @returns {string[]}
 */
export function deriveModes(d) {
	if (d.modesOverride) return d.modesOverride;
	const modes = ['explore'];
	if (d.geometry !== 'none') modes.push('locate');
	if (attrWithRole(d, 'rank')) modes.push('rank');
	if (attrWithRole(d, 'image')) modes.push('identify');
	if (attrWithRole(d, 'match')) modes.push('match');
	return modes;
}
