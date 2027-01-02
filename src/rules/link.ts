import SimpleMarkdown, { type Parser, type ParserRule, type SingleASTNode, type State } from '../simple-markdown';
import { extend } from '../utils/extend';
import { isAllowedTarget, removeHiddenCharacters } from '../utils/url';

// The only nodes Discord allows inside of a masked link. Mentions and other links are not allowed.
const ALLOWED_CONTENT: string[] = [
  'text',
  'br',
  'em',
  'strong',
  'underline',
  'strikethrough',
  'spoiler',
  'inlineCode',
  'timestamp',
];

// Only webhooks and embeds can use emojis in the label. They are always allowed in the title.
const ALLOWED_CONTENT_WITH_EMOJIS = [...ALLOWED_CONTENT, 'emoji', 'twemoji'];

// The limits Discord applies before it tries to match a masked link.
const MAX_OPEN_BRACKETS = 10;
const MAX_NESTED_LENGTH = 100;
const MAX_PUNCTUATION = 200;

/**
 * Checks if the source exceeds the limits of Discord for nested brackets and link punctuation.
 * Like on Discord, the whole remaining source counts, not only the link itself.
 */
function exceedsLinkLimits(source: string): boolean {
  let openBrackets = 0;
  let nestedLength = 0;
  let punctuation = 0;

  for (const char of source) {
    // characters since the brackets became nested
    nestedLength = openBrackets >= 2 ? nestedLength + char.length : 0;
    if (nestedLength > MAX_NESTED_LENGTH) return true;

    if (char === ')') {
      punctuation = 0;
      continue;
    }

    if (char === '[') openBrackets++;
    else if (char === ']') openBrackets = Math.max(0, openBrackets - 1);
    else if (char !== '(') continue;

    if (openBrackets > MAX_OPEN_BRACKETS || ++punctuation > MAX_PUNCTUATION) return true;
  }

  return false;
}

const hasOnlyContent = (nodes: SingleASTNode[], allowed: string[]): boolean =>
  nodes.every(
    (node) => allowed.includes(node.type) && (!Array.isArray(node.content) || hasOnlyContent(node.content, allowed))
  );

/** Returns the text a label shows, without its formatting. */
const toPlainText = (nodes: SingleASTNode[]): string =>
  nodes
    .map((node) => {
      if (node.type === 'br') return '\n';
      if (node.type === 'timestamp') return '<timestamp>';
      return Array.isArray(node.content) ? toPlainText(node.content) : (node.content ?? node.name);
    })
    .join('');

/** Parses the label of a link. Returns null if Discord would not allow it. */
function parseLabel(label: string, allowed: string[], parse: Parser, state: State): SingleASTNode[] | null {
  const content = parse(label, { ...state, inLink: true });
  if (!hasOnlyContent(content, allowed)) return null;

  const plainText = toPlainText(content);
  if (plainText.trim() === '') return null;

  // formatting must not be used to hide a link in the label, such as `ht**tps://example.com**`
  if (plainText === label) return content;
  const plainContent = parse(plainText, { ...state, inLink: true });
  return hasOnlyContent(plainContent, ALLOWED_CONTENT_WITH_EMOJIS) ? content : null;
}

const createLinkRule = (allowedLabel: string[]): ParserRule =>
  extend(
    {
      match: (source, state, prevCapture) => {
        if (!source.startsWith('[') || !source.includes('](') || exceedsLinkLimits(source)) return null;
        return SimpleMarkdown.defaultRules.link.match(source, state, prevCapture);
      },

      parse: (capture, parse, state) => {
        const [source, label, rawTarget, title] = capture;

        // links can not be nested, so the outer link is going to be rejected because of this node
        if (state.inLink) return { content: [], target: '' };

        const target = SimpleMarkdown.unescapeUrl(rawTarget);
        const content = isAllowedTarget(target)
          ? parseLabel(removeHiddenCharacters(label), allowedLabel, parse, state)
          : null;
        const isTitleAllowed =
          !title || hasOnlyContent(parse(title, { ...state, inLink: true }), ALLOWED_CONTENT_WITH_EMOJIS);

        if (!content || !isTitleAllowed) return { type: 'text', content: source };
        return { content, target, title };
      },
    },
    SimpleMarkdown.defaultRules.link
  );

export const link = createLinkRule(ALLOWED_CONTENT);

/** Masked links in webhook messages and embeds, which can have emojis in their label. */
export const extendedLink = createLinkRule(ALLOWED_CONTENT_WITH_EMOJIS);
