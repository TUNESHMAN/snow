export function buildCommsPreferences(
  communcationPreferences: string[] | undefined,
): string {
  return communcationPreferences && communcationPreferences.length > 0
    ? communcationPreferences.join(', ')
    : 'concise paragraphs';
}

export function sanitizeJsonDataAsString(data: Record<string, any>): string {
  return JSON.stringify(data).replace(
    /[\x00-\x1F\x7F]|\\u[0-1][0-9a-fA-F]{3}/g,
    '',
  );
}

export function sanitizeJsonData(data: string): string {
  return data.replace(
    /[\x00-\x1F\x7F]|\\u[0-1][0-9a-fA-F]{3}/g,
    '',
  );
}