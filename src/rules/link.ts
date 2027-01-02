import SimpleMarkdown from '../simple-markdown';
import { extend } from '../utils/extend';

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

export const link = extend(
  {
    match: (source, state, prevCapture) => {
      if (!source.startsWith('[') || !source.includes('](') || exceedsLinkLimits(source)) return null;
      return SimpleMarkdown.defaultRules.link.match(source, state, prevCapture);
    },
  },
  SimpleMarkdown.defaultRules.link
);
