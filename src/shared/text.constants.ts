export const NAMED_HTML_ENTITIES: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

export const HTML_ENTITY_PATTERN = /&(#x[0-9a-f]+|#\d+|[a-z]+);/gi;

export const HTML_TAG_PATTERN = /<[^>]*>/g;

export const WHITESPACE_RUN_PATTERN = /\s+/g;

export const MAX_UNICODE_CODE_POINT = 0x10ffff;
