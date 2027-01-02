import SimpleMarkdown from '../simple-markdown';
import { extend } from '../utils/extend';

export const escape = extend(
  {
    // Discord does not support escaping inside of masked links
    match: (source, state, prevCapture) =>
      state.inLink ? null : SimpleMarkdown.defaultRules.escape.match(source, state, prevCapture),
  },
  SimpleMarkdown.defaultRules.escape
);
