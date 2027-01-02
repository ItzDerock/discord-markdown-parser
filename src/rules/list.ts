import SimpleMarkdown, { type ParserRule } from '../simple-markdown';
import { extend } from '../utils/extend';

// Discord only nests lists up to this level.
const MAX_LIST_LEVEL = 11;
const MAX_LIST_START = 1e9;

const BULLET = '(?:[*-]|\\d+\\.)';

// A list ends at the first line that is not indented and does not start with a bullet.
const ListRegex = new RegExp(`^(( *)(${BULLET}) [\\s\\S]+?(?:\\n(?! )(?!\\2${BULLET} )|$))`);
const ListItemPrefixRegex = new RegExp(`^( *)${BULLET} +`);

// The previous capture has to end with a line break, which may be followed by spaces.
const StartOfLineRegex = /^$|\n *$/;

/**
 * Splits a list into its items. Bullets that are indented by at most one more space
 * than the first one are on the same level, all others belong to a nested list.
 */
function splitItems(list: string): string[] {
  const [prefix, { length: indent }] = ListItemPrefixRegex.exec(list)!;
  const bullet = ` {${indent},${indent + 1}}${BULLET} `;
  const itemRegex = new RegExp(`^${bullet}+[^\\n]*(?:\\n(?!${bullet})[^\\n]*)*(?:\\n|$)`, 'gm');
  const indentRegex = new RegExp(`^ {1,${prefix.length}}`, 'gm');

  return list
    .match(itemRegex)!
    .map((item) => item.replace(ListItemPrefixRegex, '').replace(indentRegex, '').replace(/ *\n$/, ''));
}

export const list: ParserRule = extend(
  {
    match: (source, state, prevCapture) => {
      if (state.inLink || (state.listLevel ?? 0) >= MAX_LIST_LEVEL || !StartOfLineRegex.test(prevCapture)) return null;

      // on Discord, the indentation of the first item belongs to the line break before it
      const indent = prevCapture === '\n' ? /^ */.exec(source)![0] : '';
      const capture = ListRegex.exec(source.slice(indent.length));
      if (capture) capture[0] = indent + capture[0];
      return capture;
    },

    parse: (capture, parse, state) => {
      const [, content, , bullet] = capture;
      const ordered = bullet.length > 1;

      const items = splitItems(content).map((item) => {
        const nodes = parse(item, { ...state, prevCapture: null, listLevel: (state.listLevel ?? 0) + 1 });
        // only keep line breaks between text, not around it or before a nested list
        return nodes.filter((node, i) => node.type !== 'br' || (i > 0 && nodes[i + 1] && nodes[i + 1].type !== 'list'));
      });

      return {
        ordered,
        start: ordered ? Math.min(MAX_LIST_START, Math.max(1, Number(bullet))) : undefined,
        items,
      };
    },
  },
  SimpleMarkdown.defaultRules.list
);
