import SimpleMarkdown, { type ParserRule } from '../../simple-markdown';
import { SoundboardRegex } from '../../utils/regex';

export const soundboard: ParserRule = {
  order: SimpleMarkdown.defaultRules.strong.order,
  match: (source) => SoundboardRegex.exec(source),
  parse: function (capture) {
    return {
      guildId: capture[1],
      id: capture[2],
    };
  },
};
