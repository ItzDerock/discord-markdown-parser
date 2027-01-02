import SimpleMarkdown from '../simple-markdown';
import { extend } from '../utils/extend';
import { HeadingRegex } from '../utils/regex';

export const heading = extend(
  {
    match: (source, state, prevCapture) => {
      if (state.inLink || state.listLevel || !/^$|\n$/.test(prevCapture)) return null;
      // on Discord, headings can only be indented if there is no other text before them
      if (prevCapture === '\n' && source.startsWith(' ')) return null;
      return HeadingRegex.exec(source);
    },
  },
  SimpleMarkdown.defaultRules.heading
);
