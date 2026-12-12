export function subnetDetails(input: string) {
  const cidr = /^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/.exec(input.trim());
  if (!cidr) throw new Error('Enter an IPv4 address and prefix, such as 192.168.1.10/24.');
  const octets = cidr[1].split('.').map(Number);
  const prefix = Number(cidr[2]);
  if (octets.some((octet) => octet > 255) || prefix > 32) {
    throw new Error('IPv4 octets must be 0–255 and the prefix must be 0–32.');
  }
  const address = octets.reduce((value, octet) => value * 256 + octet, 0);
  const blockSize = 2 ** (32 - prefix);
  const start = Math.floor(address / blockSize) * blockSize;
  const end = start + blockSize - 1;
  const reserved = prefix < 31 ? 1 : 0;
  const range = reserved ? `${ipv4(start + 1)} – ${ipv4(end - 1)}` :
    prefix === 31 ? `${ipv4(start)} – ${ipv4(end)}` : ipv4(start);
  return [
    `Network: ${ipv4(start)}/${prefix}`,
    `Subnet mask: ${ipv4(2 ** 32 - blockSize)}`,
    `Broadcast: ${reserved ? ipv4(end) : 'Not applicable'}`,
    `Host range: ${range}`,
    `Usable addresses: ${(blockSize - 2 * reserved).toLocaleString()}`,
  ].join('\n');
}

function ipv4(value: number) {
  return [value >>> 24, (value >>> 16) & 255, (value >>> 8) & 255, value & 255].join('.');
}

export const recordTypes = ['A', 'AAAA', 'MX', 'TXT', 'CNAME', 'NS', 'SOA', 'CAA'] as const;
export type RecordType = (typeof recordTypes)[number];
const dnsLabels: Record<number, RecordType> = {
  1: 'A', 2: 'NS', 5: 'CNAME', 6: 'SOA', 15: 'MX', 16: 'TXT', 28: 'AAAA', 257: 'CAA',
};

function domainName(input: string, registration = false) {
  const domain = input.trim().toLowerCase().replace(/\.$/, '');
  const label = /^[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?$/;
  if (domain.length > 253 || !domain.includes('.') ||
      !domain.split('.').every((part) => label.test(part)) || (registration && domain.includes('_'))) {
    throw new Error('Enter a domain name such as example.com, without a URL or path.');
  }
  return domain;
}

export async function dnsLookup(input: string, type: RecordType) {
  const domain = domainName(input);
  const response = await fetch(
    `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=${type}`,
    { headers: { Accept: 'application/dns-json' }, signal: AbortSignal.timeout(12000) },
  );
  if (!response.ok) throw new Error('The DNS resolver is unavailable. Try again.');
  const data: {
    Status: number;
    Answer?: { name: string; type: number; TTL: number; data: string }[];
  } = await response.json();
  if (data.Status === 3) return 'This domain does not exist in public DNS.';
  if (data.Status !== 0) throw new Error(`The DNS resolver returned error ${data.Status}.`);
  return data.Answer?.map(
    (answer) => `${answer.name}  ${dnsLabels[answer.type] ?? answer.type}  ${answer.data}\nTTL: ${answer.TTL} s`,
  ).join('\n\n') || `No ${type} records found.`;
}

export async function registrationLookup(input: string) {
  const domain = domainName(input, true);
  const response = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
    headers: { Accept: 'application/rdap+json' },
    signal: AbortSignal.timeout(12000),
  });
  if (response.status === 404) return 'No public registration was found for this domain.';
  if (!response.ok) throw new Error('The registration directory is unavailable. Try again.');
  const data: {
    ldhName?: string;
    status?: string[];
    events?: { eventAction: string; eventDate: string }[];
    nameservers?: { ldhName?: string }[];
    entities?: { roles?: string[]; handle?: string; vcardArray?: [string, unknown[][]] }[];
  } = await response.json();
  const registrar = data.entities?.find((entry) => entry.roles?.includes('registrar'));
  const registrarName = registrar?.vcardArray?.[1].find(([field]) => field === 'fn')?.[3];
  const events = data.events ?? [];
  const nameservers = data.nameservers?.flatMap(({ ldhName }) => ldhName ? [ldhName] : []);
  return [
    `Domain: ${data.ldhName ?? domain}`,
    `Registrar: ${typeof registrarName === 'string' ? registrarName : registrar?.handle ?? 'Not published'}`,
    `Registered: ${events.find(({ eventAction }) => eventAction === 'registration')?.eventDate ?? 'Not published'}`,
    `Expires: ${events.find(({ eventAction }) => eventAction === 'expiration')?.eventDate ?? 'Not published'}`,
    `Status: ${data.status?.join(', ') || 'Not published'}`,
    `Nameservers: ${nameservers?.join(', ') || 'Not published'}`,
  ].join('\n');
}
