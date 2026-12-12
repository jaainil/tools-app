export function formatJson(input: string, compact: boolean) {
  JSON.parse(input);
  // Format tokens instead of re-serializing values, which would round large numbers.
  const tokens = input.match(/"(?:\\[\s\S]|[^"\\])*"|[{}[\],:]|[^\s"{}[\],:]+/g) ?? [];
  if (compact) return tokens.join('');
  let depth = 0;
  const newline = () => '\n' + '  '.repeat(depth);
  return tokens.map((token, index) => {
    const previous = tokens[index - 1];
    const next = tokens[index + 1];
    switch (token) {
      case '{':
      case '[':
        depth++;
        return token + (next === '}' || next === ']' ? '' : newline());
      case '}':
      case ']':
        depth--;
        return (previous === '{' || previous === '[' ? '' : newline()) + token;
      case ',':
        return ',' + newline();
      case ':':
        return ': ';
      default:
        return token;
    }
  }).join('');
}

export function timestampDetails(input: string, unit: 'Seconds' | 'Milliseconds') {
  if (!/^-?\d+(?:\.\d+)?$/.test(input.trim())) throw new Error('Enter a numeric Unix timestamp.');
  const value = Number(input) * (unit === 'Seconds' ? 1000 : 1);
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) throw new Error('This timestamp is outside the supported date range.');
  return `UTC: ${date.toISOString()}\nUnix seconds: ${date.getTime() / 1000}\nUnix milliseconds: ${date.getTime()}`;
}
