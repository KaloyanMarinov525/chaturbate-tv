import {
  HTML_ENTITY_PATTERN,
  HTML_TAG_PATTERN,
  MAX_UNICODE_CODE_POINT,
  NAMED_HTML_ENTITIES,
  WHITESPACE_RUN_PATTERN,
} from './text.constants';

const codePointToString = (codePoint: number, fallback: string): string => {
  if (!Number.isInteger(codePoint) || codePoint <= 0 || codePoint > MAX_UNICODE_CODE_POINT) {
    return fallback;
  }

  return String.fromCodePoint(codePoint);
};

/** Decodes the HTML entities the feed uses in room subjects (`&amp;`, `&#39;`, `&#x1F525;`...). */
export const decodeHtmlEntities = (input: string): string => {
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
};

export const stripHtmlTags = (input: string): string => {
  return input.replace(HTML_TAG_PATTERN, ' ');
};

export const collapseWhitespace = (input: string): string => {
  return input.replace(WHITESPACE_RUN_PATTERN, ' ').trim();
};

/** Turns raw feed HTML-ish text into a single clean display line. */
export const toDisplayText = (input: string): string => {
  return collapseWhitespace(decodeHtmlEntities(stripHtmlTags(input)));
};
