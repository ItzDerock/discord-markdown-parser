import SimpleMarkdown from '../simple-markdown';
import { extend } from '../utils/extend';
import { createUrlNode } from '../utils/url';

export const autolink = extend(
  {
    parse: (capture) => createUrlNode(capture[1]),
  },
  SimpleMarkdown.defaultRules.autolink
);
