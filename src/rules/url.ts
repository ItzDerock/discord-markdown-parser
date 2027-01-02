import SimpleMarkdown from '../simple-markdown';
import { extend } from '../utils/extend';
import { UrlRegex } from '../utils/regex';
import { createUrlNode } from '../utils/url';

/**
 * Removes a closing parenthesis from the end of the URL if it has no opening one,
 * so that `(https://example.com)` works as well as `https://example.com/a_(b)`.
 */
function trimParenthesis(url: string): string {
  const closing = /\)*$/.exec(url)![0].length;
  const opening = url.split('(').length - 1;
  return closing > opening ? url.slice(0, -1) : url;
}

export const url = extend(
  {
    match: (source, state) => {
      const capture = state.inline ? UrlRegex.exec(source) : null;
      if (capture) capture[0] = capture[1] = trimParenthesis(capture[1]);
      return capture;
    },

    parse: (capture) => createUrlNode(capture[1]),
  },
  SimpleMarkdown.defaultRules.url
);
