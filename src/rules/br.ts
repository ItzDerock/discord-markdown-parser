import SimpleMarkdown from '../simple-markdown';
import { extend } from '../utils/extend';

export const br = extend(
  {
    match: SimpleMarkdown.anyScopeRegex(/^(?: {2,})?\n/),
  },
  SimpleMarkdown.defaultRules.br
);
