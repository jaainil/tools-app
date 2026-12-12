# Design

<!-- impeccable:design-schema 1 -->

## World

The terminal ticket. A deep green workbench field, cream type, and a single apricot ticket color reserved for the one thing worth acting on. It borrows the confidence of a terminal session and the practicality of a paper job ticket, without imitating either as decoration.

## Mode

Operate. The interface is a working directory and six focused tools, not a marketing surface. Familiar native anatomy wins over novelty; the identity lives in color, type scale, and the featured ticket.

## Palette

Tokens live in `src/toolbox/theme.tsx`.

| Role | Light | Dark |
| --- | --- | --- |
| Page | `#F6F7F2` | `#151C19` |
| Surface | `#FFFFFF` | `#202925` |
| Ink | `#192923` | `#F0F5EF` |
| Secondary text | `#54655D` | `#ADBCB4` |
| Hairline | `#D9DFD7` | `#37453D` |
| Selected fill | `#DFEDE3` | `#2B473A` |
| Accent | `#1A5B42` | `#A2DCB9` |
| Featured field | `#183B31` | `#234A3E` |
| Ticket | `#F6C9A6` | `#F6C9A6` |
| Error | `#9B382C` | `#FFB3A5` |

The accent appears on primary actions, current selection, and active icons only. The ticket color appears only on the featured tool and the app icon cursor. No third accent.

## Type

- System UI face on both platforms. Display weights 750–800 with tight tracking for page titles and tool names; body 14–16 with 1.4–1.5 line height.
- Monospace for entered data, results, and technical values only.
- No external display face. Native system type is the point.

## Geometry

- Radius: 22 featured panel, 18 empty state and preview, 12 inputs/buttons/chips, 8 small labels.
- Page gutter: 22. Section gap: 20. Group gap: 8–12.
- Lists use full-bleed hairline rows, not repeated cards. Cards are reserved for the featured tool, empty states, and video preview.
- Touch targets are at least 48 points, including bookmark, clear, and copy actions.

## Components

- **Directory heading:** 40/800 title, one calm subtitle, a 49-point rounded icon mark on the right.
- **Search:** surface field with a hairline border, leading search glyph, inline clear control.
- **Category chips:** outlined surface, selected chip fills with the accent.
- **Featured ticket:** deep green panel, monospace CIDR ticket, one apricot circular arrow. One per page. Hidden while filtering or searching.
- **Tool row:** icon tile, title and description, trailing chevron, hairline rule. Android ripple and iOS press tint.
- **Actions:** one solid accent primary; secondary uses the selected green fill. Labels name the action and its busy state.
- **Result:** selectable monospace block on a surface panel with a Copy action. Copy success is announced politely.
- **Inputs:** surface field, hairline border, monospace content, visible label above, multiline for JSON and URL.
- **Video:** 16:9 near-black preview with native controls; metadata as a hairline definition list.

## Navigation

- Native tabs: Tools and Saved. Platform icons, accent tint for the active tab, automatic bottom safe area.
- Tools push onto a native stack with the platform back affordance. The bookmark action lives in the header.
- Titles use the tool's category (Network, Developer, Media), while the in-page heading carries the tool name.

## States

Every form handles empty input, busy/loading, error, and success inline. Network errors name the problem and recovery without hiding the input. Saved list handles loading, failure with retry, and empty with a route back. Video handles permission failure, playback failure, and missing metadata.

## Motion

Platform motion only: push transitions, ripple on Android, press opacity on iOS, and tab transitions. No entrance choreography in the work surface.

## Accessibility

System text scaling, explicit roles and labels, selected and disabled states, alert roles on errors, live regions for copy and empty states, and 4.5:1 contrast for secondary text.
