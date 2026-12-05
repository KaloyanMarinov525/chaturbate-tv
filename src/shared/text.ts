const NAMED_HTML_ENTITIES: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

const HTML_ENTITY_PATTERN = /&(#x[0-9a-f]+|#\d+|[a-z]+);/gi;
const HTML_TAG_PATTERN = /<[^>]*>/g;
const WHITESPACE_RUN_PATTERN = /\s+/g;
const MAX_UNICODE_CODE_POINT = 0x10ffff;

function codePointToString(codePoint: number, fallback: string): string {
  if (!Number.isInteger(codePoint) || codePoint <= 0 || codePoint > MAX_UNICODE_CODE_POINT) {
    return fallback;
  }

  return String.fromCodePoint(codePoint);
}

/** Decodes the HTML entities the feed uses in room subjects (`&amp;`, `&#39;`, `&#x1F525;`...). */
export function decodeHtmlEntities(input: string): string {
  return input.replace(HTML_ENTITY_PATTERN, (match, entity: string) => {
    const lowerCaseEntity = entity.toLowerCase();

    if (lowerCaseEntity.startsWith('#x')) {
      return codePointToString(Number.parseInt(lowerCaseEntity.slice(2), 16), match);
    }

    if (lowerCaseEntity.startsWith('#')) {
      return codePointToString(Number.parseInt(lowerCaseEntity.slice(1), 10), match);
    }

    return NAMED_HTML_ENTITIES[lowerCaseEntity] ?? match;
  });
}

export function stripHtmlTags(input: string): string {
  return input.replace(HTML_TAG_PATTERN, ' ');
}

export function collapseWhitespace(input: string): string {
  return input.replace(WHITESPACE_RUN_PATTERN, ' ').trim();
}

/** Turns raw feed HTML-ish text into a single clean display line. */
export function toDisplayText(input: string): string {
  return collapseWhitespace(decodeHtmlEntities(stripHtmlTags(input)));
}
