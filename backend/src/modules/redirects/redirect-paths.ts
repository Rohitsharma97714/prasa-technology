import { resourceConflict, validationError } from '../content/content.utils';

const RESERVED_PREFIXES = new Set(['admin', 'api', 'auth', '_next']);
const MAX_PATH_LENGTH = 500;
const MAX_REDIRECT_CHAIN = 5;

function containsControlCharacters(value: string): boolean {
  return Array.from(value).some((character) => {
    const code = character.codePointAt(0)!;
    return code <= 0x1f || code === 0x7f;
  });
}

export interface RedirectGraphEntry {
  sourcePath: string;
  destinationPath: string;
  isActive: boolean;
}

export function normalizeRedirectPath(input: string): string {
  if (
    typeof input !== 'string' ||
    input.length === 0 ||
    input.length > MAX_PATH_LENGTH ||
    input.trim() !== input ||
    !input.startsWith('/') ||
    input.startsWith('//') ||
    /[\\?#]/.test(input) ||
    containsControlCharacters(input)
  ) {
    validationError('Redirect paths must be internal absolute paths');
  }

  const rawSegments = input.split('/');
  const normalizedSegments: string[] = [];

  for (const rawSegment of rawSegments) {
    if (rawSegment === '') continue;

    let decoded = rawSegment;
    try {
      for (let depth = 0; depth <= input.length; depth += 1) {
        const next = decodeURIComponent(decoded);
        if (next === decoded) break;
        decoded = next;
      }
    } catch {
      validationError('Redirect paths must contain valid URL encoding');
    }

    if (
      decoded === '.' ||
      decoded === '..' ||
      decoded.includes('/') ||
      decoded.includes('\\') ||
      /[?#]/.test(decoded) ||
      containsControlCharacters(decoded)
    ) {
      validationError('Redirect paths cannot contain traversal segments');
    }

    try {
      normalizedSegments.push(encodeURIComponent(decoded.normalize('NFC')));
    } catch {
      validationError('Redirect paths must contain valid Unicode');
    }
  }

  const path = `/${normalizedSegments.join('/')}`;
  if (path.length > MAX_PATH_LENGTH) {
    validationError('Redirect paths cannot exceed 500 characters');
  }

  const firstSegment = normalizedSegments[0]?.toLowerCase();
  if (firstSegment && RESERVED_PREFIXES.has(firstSegment)) {
    validationError('Redirect paths cannot target reserved application paths');
  }

  return path;
}

export function validateRedirectGraph(
  entries: RedirectGraphEntry[],
): void {
  const allSources = new Set<string>();
  const activeDestinations = new Map<string, string>();

  for (const entry of entries) {
    if (allSources.has(entry.sourcePath)) {
      resourceConflict('A redirect with this source path already exists');
    }
    allSources.add(entry.sourcePath);
    if (entry.isActive) {
      activeDestinations.set(entry.sourcePath, entry.destinationPath);
    }
  }

  for (const [source, destination] of activeDestinations) {
    if (source === destination) {
      validationError('A redirect cannot point to itself');
    }

    const visited = new Set([source]);
    let current = destination;
    let chainLength = 1;

    while (activeDestinations.has(current)) {
      if (visited.has(current)) {
        resourceConflict('Redirects cannot create a cycle');
      }
      if (chainLength >= MAX_REDIRECT_CHAIN) {
        resourceConflict('Redirect chains cannot exceed 5 redirects');
      }
      visited.add(current);
      current = activeDestinations.get(current)!;
      chainLength += 1;
    }
  }
}
