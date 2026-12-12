import type { GlyphName } from './theme';

export const categories = ['All', 'Network', 'Developer', 'Media'] as const;
export type Category = (typeof categories)[number];

type Tool = {
  id: string;
  title: string;
  description: string;
  hint: string;
  category: Exclude<Category, 'All'>;
  icon: GlyphName;
};

export const tools = [
  {
    id: 'subnet',
    title: 'Subnet Calculator',
    description: 'Calculate network ranges from IPv4 CIDR.',
    hint: 'Enter an IPv4 address with a prefix to find the network, mask, and usable hosts.',
    category: 'Network',
    icon: 'subnet',
  },
  {
    id: 'dns',
    title: 'DNS Lookup',
    description: 'Query public DNS records.',
    hint: 'Look up public records using Cloudflare DNS. The domain and record type are sent to Cloudflare.',
    category: 'Network',
    icon: 'dns',
  },
  {
    id: 'whois',
    title: 'WHOIS Lookup',
    description: 'Find public domain registration details.',
    hint: 'Find registrar, dates, and nameservers via RDAP. Your domain query is sent to the RDAP directory and registry.',
    category: 'Network',
    icon: 'whois',
  },
  {
    id: 'json',
    title: 'JSON Formatter',
    description: 'Format, minify, and validate JSON.',
    hint: 'Paste JSON to validate it, add indentation, or remove whitespace.',
    category: 'Developer',
    icon: 'json',
  },
  {
    id: 'timestamp',
    title: 'Timestamp Converter',
    description: 'Turn Unix time into a UTC date.',
    hint: 'Convert an epoch timestamp in seconds or milliseconds and see the UTC date.',
    category: 'Developer',
    icon: 'timestamp',
  },
  {
    id: 'url',
    title: 'URL Encoder',
    description: 'Encode or decode URL components.',
    hint: 'Escape text for a URL parameter, or turn percent escapes back into readable text.',
    category: 'Developer',
    icon: 'url',
  },
  {
    id: 'video',
    title: 'Video Inspector',
    description: 'Check a local video’s duration and details.',
    hint: 'Choose a video from your device to preview it and check its metadata.',
    category: 'Media',
    icon: 'video',
  },
] as const satisfies readonly Tool[];

export type ToolEntry = (typeof tools)[number];
export type ToolId = ToolEntry['id'];
