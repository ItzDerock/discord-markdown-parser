import { extend } from '../utils/extend';
import SimpleMarkdown from '../simple-markdown';
import { LooseEmRegex } from '../utils/regex';

export const em = extend(
  {
    parse: function (capture, parse, state) {
      const parsed = SimpleMarkdown.defaultRules.em.parse(
        capture,
        parse,
        Object.assign({}, state, { inEmphasis: true })
      );

      return state.inEmphasis ? parsed.content : parsed;
    },
  },
  SimpleMarkdown.defaultRules.em
);

/** Italics with up to two spaces before the closing asterisk. */
export const looseEm = extend(
  {
    match: SimpleMarkdown.inlineRegex(LooseEmRegex),
    parse: (capture, parse, state) => {
      const content = parse(capture[1], { ...state, inEmphasis: true });
      return state.inEmphasis ? content : { type: 'em', content };
    },
  },
  SimpleMarkdown.defaultRules.em
);
