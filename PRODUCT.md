# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

Native iOS and Android app built with Expo. The interface follows each platform's own navigation, controls, and gestures.

## Users

IT administrators, support engineers, network technicians, and developers doing a quick check on a phone or tablet: a subnet while racking a switch, a DNS record while debugging a cutover, a timestamp inside an incident, or a video file someone just sent.

## Product Purpose

Toolbox puts the small, frequent IT checks in one place so they don't require a laptop, a browser tab, or a command line. Success means a tool answers in seconds, clearly enough to copy the result into a ticket or chat.

## Positioning

A focused local toolkit rather than a generic converter site. Input runs on-device wherever possible, network lookups name the public service they use, and results are formatted for copying into operational work.

## Operating Context

Used one-handed, often mid-task, sometimes without a connection. Users know the formats and terminology: CIDR notation, A/AAAA/MX/TXT records, Unix seconds and milliseconds, percent encoding, video container names.

## Capabilities and Constraints

- Subnet calculator: IPv4 CIDR to network, mask, broadcast, host range, and usable count.
- DNS lookup: A, AAAA, MX, TXT, CNAME, NS, SOA, and CAA via Cloudflare DNS over HTTPS. Requires a connection; the query domain is sent to Cloudflare.
- WHOIS lookup: registrar, registration and expiry dates, status, and nameservers via RDAP. Requires a connection; the query is sent to the RDAP directory and registry.
- JSON formatter: validate, pretty-print, and minify without rounding numbers.
- Timestamp converter: Unix seconds or milliseconds to UTC.
- URL encoder: percent-encode and decode.
- Video inspector: local preview plus type, size, duration, dimensions, and frame rate. The file never leaves the device.
- Saving tools is stored only on the device.
- No account, sync, analytics, or server-side storage in this version.

## Brand Commitments

Name: Toolbox. Voice: plain, specific, and calm; name the action and the failure. No alarmist or cutesy error copy. The app icon is a cream terminal prompt with an apricot block cursor on deep green.

## Evidence on Hand

All content and tools in the app are shipped and functional. There are no testimonials, customer logos, usage metrics, or pricing claims, and none should be invented.

## Product Principles

1. Answer fast: one screen per tool, input first, result next.
2. Stay honest about the network: say when a lookup leaves the device and to whom.
3. Copyable results: format technical output for tickets, chats, and configs.
4. Respect platform expectations over decoration.
5. Keep the local tools usable offline.

## Accessibility & Inclusion

Native touch targets of at least 48 points, explicit accessibility roles and labels, visible text alongside icon-only controls where space allows, and results that can be selected when the clipboard is unavailable.
