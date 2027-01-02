import SimpleMarkdown, { type ParserRule } from '../simple-markdown';
import { extend } from '../utils/extend';
import { BlockQuoteRegex } from '../utils/regex';

export const blockQuote: ParserRule = extend(
  {
    match: function (source, state, prevSource) {
      return !/^$|\n *$/.test(prevSource) || state.inQuote || state.inLink ? null : BlockQuoteRegex.exec(source);
    },

    parse: function (capture, parse, state) {
      const all = capture[0];
      const isBlock = Boolean(/^ *>>> ?/.exec(all));
      const removeSyntaxRegex = isBlock ? /^ *>>> ?/ : /^ *> ?/gm;
      // Discord shows an empty line for quotes without content
      const content = all.replace(removeSyntaxRegex, '') || ' ';

      return {
        content: parse(content, Object.assign({}, state, { inQuote: true, prevCapture: null })),
        type: 'blockQuote',
      };
    },
  },
  SimpleMarkdown.defaultRules.blockQuote
);
