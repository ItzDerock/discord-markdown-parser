import SimpleMarkdown from '../simple-markdown';
import { extend } from '../utils/extend';
import { CodeBlockRegex } from '../utils/regex';

export const codeBlock = extend(
  {
    match: SimpleMarkdown.inlineRegex(CodeBlockRegex),

    parse: function (capture, _parse, state) {
      return {
        lang: capture[1] ?? '',
        content: capture[2],
        inQuote: state.inQuote || false,
      };
    },
  },
  SimpleMarkdown.defaultRules.codeBlock
);
