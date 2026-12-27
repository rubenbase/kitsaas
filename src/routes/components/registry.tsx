import type { JSX } from '@solidjs/web'
import { lazy } from 'solid-js'

export type ComponentEntry = {
  slug: string
  name: string
  description: string
  packageName: string
  note?: string
  /** Overrides the anatomy tree that the docs page guesses from part names. */
  anatomy?: string
  Demo: (() => JSX.Element) & { preload: () => Promise<unknown> }
}

export const componentCatalog: ComponentEntry[] = [
  {
    slug: 'accordion',
    name: 'Accordion',
    description:
      'Opens one section at a time unless multiple is set; every trigger stays in the tab order, disabled ones included.',
    packageName: '@ui-sdk/solid/accordion',
    Demo: lazy(async () => ({ default: (await import('./demos/accordion')).AccordionDemo })),
  },
  {
    slug: 'alert',
    name: 'Alert',
    description:
      'An inline callout for a status or warning that stays on the page, in neutral, info, success, warning and danger, with optional title, icon and action.',
    packageName: '@ui-sdk/solid',
    Demo: lazy(async () => ({ default: (await import('./demos/alert')).AlertDemo })),
  },
  {
    slug: 'alert-dialog',
    name: 'Alert Dialog',
    description:
      'Asks for explicit confirmation before a critical or destructive action, supporting async confirm handlers and imperative confirm flows.',
    packageName: '@ui-sdk/solid/alert-dialog',
    Demo: lazy(async () => ({ default: (await import('./demos/alert-dialog')).AlertDialogDemo })),
  },
  {
    slug: 'aspect-ratio',
    name: 'Aspect Ratio',
    description:
      'Keeps its content at a fixed width-to-height ratio with native CSS aspect-ratio; images and video inside fill and cover the box.',
    packageName: '@ui-sdk/solid',
    Demo: lazy(async () => ({ default: (await import('./demos/aspect-ratio')).AspectRatioDemo })),
  },
  {
    slug: 'autocomplete',
    name: 'Autocomplete',
    description:
      'Suggests matching options while you type without restricting free-form input, with inline completion, highlighting, and live status updates.',
    packageName: '@ui-sdk/solid/autocomplete',
    Demo: lazy(async () => ({ default: (await import('./demos/autocomplete')).AutocompleteDemo })),
  },
  {
    slug: 'avatar',
    name: 'Avatar',
    description:
      'Shows initials until the image loads and keeps them if it fails, reporting the loading status on every part.',
    packageName: '@ui-sdk/solid/avatar',
    Demo: lazy(async () => ({ default: (await import('./demos/avatar')).AvatarDemo })),
  },
  {
    slug: 'badge',
    name: 'Badge',
    description:
      'A small inline label for metadata and status chips, ported from opencode: compact or standard, in neutral, accent, subtle and danger, plus info, success and warning.',
    packageName: '@ui-sdk/solid',
    Demo: lazy(async () => ({ default: (await import('./demos/badge')).BadgeDemo })),
  },
  {
    slug: 'button',
    name: 'Button',
    description:
      'Stays pending while an async action runs, handles disabled state, and renders as a link when given an href.',
    packageName: '@ui-sdk/solid/button',
    Demo: lazy(async () => ({ default: (await import('./demos/button')).ButtonDemo })),
  },
  {
    slug: 'button-group',
    name: 'Button Group',
    description:
      'Joins related buttons, inputs, and menus into one segmented control, with separators and nested groups.',
    packageName: '@ui-sdk/solid/separator',
    Demo: lazy(async () => ({ default: (await import('./demos/button-group')).ButtonGroupDemo })),
  },
  {
    slug: 'calendar',
    name: 'Calendar',
    description:
      'Picks a single date, multiple dates, or a continuous date range from a keyboard-navigable month grid.',
    packageName: '@ui-sdk/solid/calendar',
    Demo: lazy(async () => ({ default: (await import('./demos/calendar')).CalendarDemo })),
  },
  {
    slug: 'card',
    name: 'Card',
    description:
      "opencode console's dashboard card with shadcn parts: header with title, description and action, content, footer, plus the console's inset tile and label/value facts. A link in the title makes the whole card clickable.",
    packageName: '@ui-sdk/solid',
    anatomy: [
      'Card',
      '├── CardHeader',
      '│   ├── CardTitle',
      '│   ├── CardDescription',
      '│   └── CardAction',
      '├── CardContent',
      '│   └── CardInset',
      '└── CardFooter',
      '    └── CardFacts',
      '        └── CardFact',
    ].join('\n'),
    Demo: lazy(async () => ({ default: (await import('./demos/card')).CardDemo })),
  },
  {
    slug: 'carousel',
    name: 'Carousel',
    description:
      'Pages through slides using native scroll snap, arrow controls, progress tracking, and pagination indicators.',
    packageName: '@ui-sdk/solid/carousel',
    Demo: lazy(async () => ({ default: (await import('./demos/carousel')).CarouselDemo })),
  },
  {
    slug: 'checkbox',
    name: 'Checkbox',
    description:
      'Reports checked, unchecked and mixed through ARIA, and keeps a hidden native input in sync, so it submits and resets with its form.',
    packageName: '@ui-sdk/solid/checkbox',
    Demo: lazy(async () => ({ default: (await import('./demos/checkbox')).CheckboxDemo })),
  },
  {
    slug: 'collapsible',
    name: 'Collapsible',
    description:
      'Shows and hides one panel; the trigger stays focusable and keeps its contents only while it is open.',
    packageName: '@ui-sdk/solid/collapsible',
    Demo: lazy(async () => ({ default: (await import('./demos/collapsible')).CollapsibleDemo })),
  },
  {
    slug: 'color-picker',
    name: 'Color Picker',
    description:
      'Selects colors across a 2D area, hue and alpha sliders, CSS/channel inputs, swatches, and an optional eyedropper.',
    packageName: '@ui-sdk/solid/color-picker',
    Demo: lazy(async () => ({ default: (await import('./demos/color-picker')).ColorPickerDemo })),
  },
  {
    slug: 'combobox',
    name: 'Combobox',
    description:
      'Searches a list of options to choose one or several values, with selection chips, groups, select-all, and creatable entries.',
    packageName: '@ui-sdk/solid/combobox',
    Demo: lazy(async () => ({ default: (await import('./demos/combobox')).ComboboxDemo })),
  },
  {
    slug: 'command',
    name: 'Command',
    description:
      'Fuzzy-searches actions and grouped commands with keyboard shortcut hints and nested sub-views, inline or inside a dialog.',
    packageName: '@ui-sdk/solid/command',
    Demo: lazy(async () => ({ default: (await import('./demos/command')).CommandDemo })),
  },
  {
    slug: 'date-input',
    name: 'Date Input',
    description:
      'Edits dates and date-times one locale-ordered segment at a time with arrow-key stepping and native form submission.',
    packageName: '@ui-sdk/solid/date-input',
    Demo: lazy(async () => ({ default: (await import('./demos/date-input')).DateInputDemo })),
  },
  {
    slug: 'date-picker',
    name: 'Date Picker',
    description:
      'Combines a segmented date field with a floating calendar popover for single dates, ranges, and quick presets.',
    packageName: '@ui-sdk/solid/date-picker',
    Demo: lazy(async () => ({ default: (await import('./demos/date-picker')).DatePickerDemo })),
  },
  {
    slug: 'dialog',
    name: 'Dialog',
    description:
      'Opens a task in the top layer, traps focus, closes on Escape, a press outside or a close part, and returns focus to its trigger.',
    packageName: '@ui-sdk/solid/dialog',
    Demo: lazy(async () => ({ default: (await import('./demos/dialog')).DialogDemo })),
  },
  {
    slug: 'drawer',
    name: 'Drawer',
    description:
      'Slides a draggable sheet in from any screen edge with snap points, a resize handle, and nested stacking.',
    packageName: '@ui-sdk/solid/drawer',
    Demo: lazy(async () => ({ default: (await import('./demos/drawer')).DrawerDemo })),
  },
  {
    slug: 'empty',
    name: 'Empty',
    description:
      'A centred empty state for a list or panel: icon, title, description and actions.',
    packageName: '@ui-sdk/solid',
    anatomy: [
      'Empty',
      '├── EmptyHeader',
      '│   ├── EmptyMedia',
      '│   ├── EmptyTitle',
      '│   └── EmptyDescription',
      '└── EmptyContent',
    ].join('\n'),
    Demo: lazy(async () => ({ default: (await import('./demos/empty')).EmptyDemo })),
  },
  {
    slug: 'field',
    name: 'Field',
    description:
      'Ties a control to its label and description, and marks every part invalid once a submit finds a problem.',
    packageName: '@ui-sdk/solid/field',
    Demo: lazy(async () => ({ default: (await import('./demos/field')).FieldDemo })),
  },
  {
    slug: 'file-input',
    name: 'File Input',
    description:
      'Accepts dropped, pasted, or browsed files with validation, file list management, and form submission.',
    packageName: '@ui-sdk/solid/file-input',
    Demo: lazy(async () => ({ default: (await import('./demos/file-input')).FileInputDemo })),
  },
  {
    slug: 'hover-card',
    name: 'Hover Card',
    description:
      'Previews a link on hover or keyboard focus, stays open while the pointer crosses the gap, and still follows the link on press.',
    packageName: '@ui-sdk/solid/hover-card',
    Demo: lazy(async () => ({ default: (await import('./demos/hover-card')).HoverCardDemo })),
  },
  {
    slug: 'image-cropper',
    name: 'Image Cropper',
    description:
      'Crops images by resizing a selection box or panning and zooming behind a fixed frame, with aspect-ratio, rotate, and flip controls.',
    packageName: '@ui-sdk/solid/image-cropper',
    Demo: lazy(async () => ({ default: (await import('./demos/image-cropper')).ImageCropperDemo })),
  },
  {
    slug: 'input',
    name: 'Input',
    description:
      'Reports typing, clearing and a form reset with their reasons, and clears from a group part that returns focus to the field.',
    packageName: '@ui-sdk/solid/input',
    Demo: lazy(async () => ({ default: (await import('./demos/input')).InputDemo })),
  },
  {
    slug: 'item',
    name: 'Item',
    description:
      "A row with media, a title, a description and actions, like the console's settings and billing lists. ItemGroup can rove focus across link rows with the arrow keys.",
    packageName: '@ui-sdk/solid',
    anatomy: [
      'ItemGroup',
      '├── Item',
      '│   ├── ItemHeader',
      '│   ├── ItemMedia',
      '│   ├── ItemContent',
      '│   │   ├── ItemTitle',
      '│   │   └── ItemDescription',
      '│   ├── ItemActions',
      '│   └── ItemFooter',
      '└── ItemSeparator',
    ].join('\n'),
    Demo: lazy(async () => ({ default: (await import('./demos/item')).ItemDemo })),
  },
  {
    slug: 'kbd',
    name: 'Kbd',
    description:
      'A key cap for keyboard shortcuts, ported from opencode: neutral, ghost or outline, grouped into combinations, with ⌘ on Mac and Ctrl elsewhere from a single shortcut string.',
    packageName: '@ui-sdk/solid/shortcuts',
    anatomy: ['KbdGroup', '└── Kbd'].join('\n'),
    Demo: lazy(async () => ({ default: (await import('./demos/kbd')).KbdDemo })),
  },
  {
    slug: 'label',
    name: 'Label',
    description:
      'Names native inputs and custom controls alike, forwarding clicks to activate or focus the associated control.',
    packageName: '@ui-sdk/solid/label',
    Demo: lazy(async () => ({ default: (await import('./demos/label')).LabelDemo })),
  },
  {
    slug: 'listbox',
    name: 'Listbox',
    description:
      'Presents an always-visible option list with roving focus, typeahead, groups, and single or multi-range selection.',
    packageName: '@ui-sdk/solid/listbox',
    Demo: lazy(async () => ({ default: (await import('./demos/listbox')).ListboxDemo })),
  },
  {
    slug: 'menu',
    name: 'Menu',
    description:
      'Opens a list of actions with the arrow keys, typeahead and Escape, keeping checked items in place and a submenu open under the pointer.',
    packageName: '@ui-sdk/solid/menu',
    Demo: lazy(async () => ({ default: (await import('./demos/menu')).MenuDemo })),
  },
  {
    slug: 'menubar',
    name: 'Menubar',
    description:
      'Connects top-level application menus under a single tab stop so arrow keys and hover glide seamlessly between them.',
    packageName: '@ui-sdk/solid/menubar',
    Demo: lazy(async () => ({ default: (await import('./demos/menubar')).MenubarDemo })),
  },
  {
    slug: 'meter',
    name: 'Meter',
    description:
      'Displays a bounded measurement such as storage or quota, classifying optimum, suboptimum, and critical ranges semantically.',
    packageName: '@ui-sdk/solid/meter',
    Demo: lazy(async () => ({ default: (await import('./demos/meter')).MeterDemo })),
  },
  {
    slug: 'navigation-menu',
    name: 'Navigation Menu',
    description:
      'Groups site navigation links into floating disclosure panels with keyboard support and a sliding active indicator.',
    packageName: '@ui-sdk/solid/navigation-menu',
    Demo: lazy(async () => ({ default: (await import('./demos/navigation-menu')).NavigationMenuDemo })),
  },
  {
    slug: 'number-input',
    name: 'Number Input',
    description:
      'Formats locale-aware numbers, currencies, and units with stepper buttons, keyboard stepping, and scrubbable labels.',
    packageName: '@ui-sdk/solid/number-input',
    Demo: lazy(async () => ({ default: (await import('./demos/number-input')).NumberInputDemo })),
  },
  {
    slug: 'otp-input',
    name: 'OTP Input',
    description:
      'Collects one-time verification codes across individual slots with paste handling, autofill, and native form validation.',
    packageName: '@ui-sdk/solid/otp-input',
    Demo: lazy(async () => ({ default: (await import('./demos/otp-input')).OtpInputDemo })),
  },
  {
    slug: 'pagination',
    name: 'Pagination',
    description:
      'Navigates multi-page datasets with ellipsis collapsing, first/previous/next/last controls, and router-friendly links.',
    packageName: '@ui-sdk/solid/pagination',
    Demo: lazy(async () => ({ default: (await import('./demos/pagination')).PaginationDemo })),
  },
  {
    slug: 'password-input',
    name: 'Password Input',
    description:
      'Enters secrets with an integrated visibility toggle button and full Field validation support.',
    packageName: '@ui-sdk/solid/password-input',
    Demo: lazy(async () => ({ default: (await import('./demos/password-input')).PasswordInputDemo })),
  },
  {
    slug: 'popover',
    name: 'Popover',
    description:
      'Opens a small task beside its trigger, moves focus in, flips and shifts to stay in view, and returns focus on close.',
    packageName: '@ui-sdk/solid/popover',
    Demo: lazy(async () => ({ default: (await import('./demos/popover')).PopoverDemo })),
  },
  {
    slug: 'preferences',
    name: 'Preferences',
    description:
      'Applies storage-backed user preferences onto data attributes so CSS can adapt before hydration without flash.',
    packageName: '@ui-sdk/solid/preferences',
    Demo: lazy(async () => ({ default: (await import('./demos/preferences')).PreferencesDemo })),
  },
  {
    slug: 'progress',
    name: 'Progress',
    description:
      'Reports how far a task has come through the progressbar role, and sweeps while the value is unknown.',
    packageName: '@ui-sdk/solid/progress',
    Demo: lazy(async () => ({ default: (await import('./demos/progress')).ProgressDemo })),
  },
  {
    slug: 'radio',
    name: 'Radio',
    description:
      'Keeps one value across the group, checks as the arrow keys move, and submits the checked option with its form.',
    packageName: '@ui-sdk/solid/radio',
    Demo: lazy(async () => ({ default: (await import('./demos/radio')).RadioDemo })),
  },
  {
    slug: 'rating',
    name: 'Rating',
    description:
      'Picks whole or half-star ratings with hover preview, arrow-key navigation, and read-only average displays.',
    packageName: '@ui-sdk/solid/rating',
    Demo: lazy(async () => ({ default: (await import('./demos/rating')).RatingDemo })),
  },
  {
    slug: 'resizable',
    name: 'Resizable',
    description:
      'Splits layouts into draggable, keyboard-resizable, and collapsible panels horizontally, vertically, or nested.',
    packageName: '@ui-sdk/solid/resizable',
    Demo: lazy(async () => ({ default: (await import('./demos/resizable')).ResizableDemo })),
  },
  {
    slug: 'scroll-area',
    name: 'Scroll Area',
    description:
      'Pairs native scrolling with styled thin scrollbars, edge overflow fades, and stick-to-end streaming behavior.',
    packageName: '@ui-sdk/solid/scroll-area',
    Demo: lazy(async () => ({ default: (await import('./demos/scroll-area')).ScrollAreaDemo })),
  },
  {
    slug: 'segmented-control',
    name: 'Segmented Control',
    description:
      'Keeps one option checked with a single tab stop, moves the selection with the arrow keys, and slides its indicator to the checked item.',
    packageName: '@ui-sdk/solid/segmented-control',
    note: 'Upstream’s stylesheet lays out a single horizontal row, so there is no vertical variant: orientation="vertical" still needs its own layout rules. With nothing checked the measured indicator has no box, so no highlight shows.',
    Demo: lazy(async () => ({ default: (await import('./demos/segmented-control')).SegmentedControlDemo })),
  },
  {
    slug: 'select',
    name: 'Select',
    description:
      'Opens a listbox under the trigger, moves the highlight with the arrow keys and typeahead, and keeps the chosen value — or values, with multiple — in the form.',
    packageName: '@ui-sdk/solid/select',
    note: 'Upstream’s Select is single-select; the Multiple group is Kitsaas wiring ui-sdk’s multiple — the value becomes an array, the list stays open while you toggle, and the trigger summarizes after two labels. Its custom scroll thumb belongs to opencode’s own scroll container; here the list stops at 12rem and scrolls natively.',
    Demo: lazy(async () => ({ default: (await import('./demos/select')).SelectDemo })),
  },
  {
    slug: 'separator',
    name: 'Separator',
    description:
      'Divides content with a horizontal or vertical hairline, announced to screen readers unless it is decorative.',
    packageName: '@ui-sdk/solid/separator',
    Demo: lazy(async () => ({ default: (await import('./demos/separator')).SeparatorDemo })),
  },
  {
    slug: 'sidebar',
    name: 'Sidebar',
    description:
      'Composable application sidebar built on @ui-sdk/core with collapsible offcanvas and icon modes, floating and inset variants, groups, submenus, rail toggle, and mobile drawer support.',
    packageName: '@ui-sdk/core (custom)',
    Demo: lazy(async () => ({ default: (await import('./demos/sidebar')).SidebarDemo })),
  },
  {
    slug: 'skeleton',
    name: 'Skeleton',
    description:
      "opencode console's loading placeholder: a faint bar with a slow shimmer, faded in after 120ms. Decorative by default; reduced motion drops the sweep.",
    packageName: '@ui-sdk/solid',
    Demo: lazy(async () => ({ default: (await import('./demos/skeleton')).SkeletonDemo })),
  },
  {
    slug: 'slider',
    name: 'Slider',
    description:
      'Adjusts single values or multi-thumb ranges with pointer dragging, stepped marks, and keyboard controls.',
    packageName: '@ui-sdk/solid/slider',
    Demo: lazy(async () => ({ default: (await import('./demos/slider')).SliderDemo })),
  },
  {
    slug: 'spinner',
    name: 'Spinner',
    description:
      "opencode's Loader ring, the one the console shows while loading: 16px, a third of the ring turning every 900ms, with role=status and a Loading label.",
    packageName: '@ui-sdk/solid',
    Demo: lazy(async () => ({ default: (await import('./demos/spinner')).SpinnerDemo })),
  },
  {
    slug: 'switch',
    name: 'Switch',
    description:
      'Turns a setting on and off in place, keeps a hidden native input in sync, and submits and resets with its form.',
    packageName: '@ui-sdk/solid/switch',
    Demo: lazy(async () => ({ default: (await import('./demos/switch')).SwitchDemo })),
  },
  {
    slug: 'table',
    name: 'Table',
    description:
      "opencode console's data tables on native table elements with shadcn parts: the members table (header pill, row hover) or the framed data table. Numeric columns, footer totals, caption, selected rows and aria-sort headers.",
    packageName: '@ui-sdk/solid',
    anatomy: [
      'Table',
      '├── TableCaption',
      '├── TableHeader',
      '│   └── TableRow',
      '│       └── TableHead',
      '├── TableBody',
      '│   └── TableRow',
      '│       └── TableCell',
      '└── TableFooter',
      '    └── TableRow',
      '        └── TableCell',
    ].join('\n'),
    Demo: lazy(async () => ({ default: (await import('./demos/table')).TableDemo })),
  },
  {
    slug: 'tabs',
    name: 'Tabs',
    description:
      'Switches panels with one tab selected at a time, moving focus and selection with the arrow keys and tying each tab to its panel.',
    packageName: '@ui-sdk/solid/tabs',
    note: 'The page tab bar in the app shell hand-rolls this same underline look for routes, so it overlaps with the underline variant here.',
    Demo: lazy(async () => ({ default: (await import('./demos/tabs')).TabsDemo })),
  },
  {
    slug: 'textarea',
    name: 'Textarea',
    description:
      "Reports typing, a form reset and a controller's changes with their reasons, and grows with its text when autoResize is set.",
    packageName: '@ui-sdk/solid/textarea',
    Demo: lazy(async () => ({ default: (await import('./demos/textarea')).TextareaDemo })),
  },
  {
    slug: 'time-input',
    name: 'Time Input',
    description:
      'Edits 12-hour or 24-hour times segment by segment with optional seconds and min/max validation.',
    packageName: '@ui-sdk/solid/time-input',
    Demo: lazy(async () => ({ default: (await import('./demos/time-input')).TimeInputDemo })),
  },
  {
    slug: 'timeline',
    name: 'Timeline',
    description:
      'Presents chronological events, changelogs, or workflow milestones with connectors, status markers, and arrow-key navigation.',
    packageName: '@ui-sdk/solid/timeline',
    Demo: lazy(async () => ({ default: (await import('./demos/timeline')).TimelineDemo })),
  },
  {
    slug: 'toast',
    name: 'Toast',
    description:
      'Stacks notifications in a live region, pauses its timer while hovered or focused, and closes on Escape, a swipe or its own duration.',
    packageName: '@ui-sdk/solid/toast',
    Demo: lazy(async () => ({ default: (await import('./demos/toast')).ToastDemo })),
  },
  {
    slug: 'toggle',
    name: 'Toggle',
    description:
      'Keeps a button pressed or coordinates single and multi-select toggle groups with arrow-key navigation.',
    packageName: '@ui-sdk/solid/toggle',
    Demo: lazy(async () => ({ default: (await import('./demos/toggle')).ToggleDemo })),
  },
  {
    slug: 'token-input',
    name: 'Token Input',
    description:
      'Mixes free text with removable inline tokens for tags, recipients, or references with keyboard selection and deletion.',
    packageName: '@ui-sdk/solid/token-input',
    Demo: lazy(async () => ({ default: (await import('./demos/token-input')).TokenInputDemo })),
  },
  {
    slug: 'toolbar',
    name: 'Toolbar',
    description:
      'Groups buttons, toggles, inputs, menus, and separators under a single roving tab stop.',
    packageName: '@ui-sdk/solid/toolbar',
    Demo: lazy(async () => ({ default: (await import('./demos/toolbar')).ToolbarDemo })),
  },
  {
    slug: 'tooltip',
    name: 'Tooltip',
    description:
      'Names or describes its trigger on hover and keyboard focus, flips to another side when there is no room, and closes on Escape without moving focus.',
    packageName: '@ui-sdk/solid/tooltip',
    Demo: lazy(async () => ({ default: (await import('./demos/tooltip')).TooltipDemo })),
  },
  {
    slug: 'tree',
    name: 'Tree',
    description:
      'Navigates nested file hierarchies and expandable branches with arrow keys, typeahead, and single or tri-state selection.',
    packageName: '@ui-sdk/solid/tree',
    Demo: lazy(async () => ({ default: (await import('./demos/tree')).TreeDemo })),
  },
  {
    slug: 'trigger-menu',
    name: 'Trigger Menu',
    description:
      'Opens caret-anchored suggestions when typing trigger characters like @, /, or # inside an input or textarea.',
    packageName: '@ui-sdk/solid/trigger-menu',
    Demo: lazy(async () => ({ default: (await import('./demos/trigger-menu')).TriggerMenuDemo })),
  },
  {
    slug: 'typography',
    name: 'Typography',
    description:
      "opencode console's prose with shadcn's Typography parts: headings, paragraph, lead, large, small, muted, blockquote, list and inline code, plus a container that spaces them or rendered markdown, in default or compact size.",
    packageName: '@ui-sdk/solid',
    anatomy: [
      'Typography',
      '├── TypographyH1 … TypographyH4',
      '├── TypographyLead',
      '├── TypographyP',
      '│   └── TypographyInlineCode',
      '├── TypographyBlockquote',
      '├── TypographyList',
      '├── TypographyLarge',
      '├── TypographySmall',
      '└── TypographyMuted',
    ].join('\n'),
    Demo: lazy(async () => ({ default: (await import('./demos/typography')).TypographyDemo })),
  },
  {
    slug: 'waterfall',
    name: 'Waterfall',
    description:
      'Visualizes request traces and nested spans along a shared millisecond time axis with expandable rows and milestones.',
    packageName: '@ui-sdk/solid/waterfall',
    Demo: lazy(async () => ({ default: (await import('./demos/waterfall')).WaterfallDemo })),
  },
]

export const componentBySlug = new Map(
  componentCatalog.map((entry, index) => [entry.slug, { entry, index }]),
)
