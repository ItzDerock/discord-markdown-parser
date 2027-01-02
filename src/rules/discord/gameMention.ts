import SimpleMarkdown, { type ParserRule } from '../../simple-markdown';
import { GameMentionRegex } from '../../utils/regex';

export const gameMention: ParserRule = {
  order: SimpleMarkdown.defaultRules.strong.order,
  match: (source) => GameMentionRegex.exec(source),
  parse: function (capture) {
    return {
      id: capture[1],
    };
  },
};
