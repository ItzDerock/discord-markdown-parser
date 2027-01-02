import SimpleMarkdown, { type ParserRule } from '../simple-markdown';
import { SubtextRegex } from '../utils/regex';

export const subtext: ParserRule = {
  order: SimpleMarkdown.defaultRules.heading.order - 0.5,
  match: (source, state, prevCapture) =>
    !state.inLink && !state.inSubtext && /^$|\n$/.test(prevCapture) ? SubtextRegex.exec(source) : null,
  parse: function (capture, parse, state) {
    return {
      content: parse(capture[1].trim(), { ...state, inSubtext: true }),
    };
  },
};
