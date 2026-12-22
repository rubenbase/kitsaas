import { Show, createSignal } from 'solid-js'

import { ArrowRightIcon, CloseIcon } from '#/components/icons'
import { Badge, type BadgeVariant } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { showDevOnly } from '#/env'

/**
 * The announcement at the top of the home page. Change `id` with each new
 * announcement so people who dismissed the previous one see it; set it to
 * `null` to hide the slot.
 */
export type Announcement = {
  id: string
  badge: string
  badgeVariant?: BadgeVariant
  text: string
  /** Optional call to action; without it the announcement is plain text. */
  cta?: { label: string; href: string }
  /** Show only in development and preview builds, e.g. while the copy is a draft. */
  devOnly?: boolean
}

export const announcement: Announcement | null = {
  id: 'black-friday-2026',
  badge: 'Black Friday',
  badgeVariant: 'accent',
  text: 'Kitsaas Pro is on sale through Cyber Monday, Nov 30.',
  cta: { label: 'See the deal', href: '/pages' },
  // Draft copy and link: replace both, then remove this to show it on kitsaas.com.
  devOnly: true,
}

const DISMISS_KEY = 'kitsaas:dismissed-announcement'

function readDismissed() {
  try {
    return localStorage.getItem(DISMISS_KEY)
  } catch {
    return null
  }
}

function AnnouncementSlot(props: { announcement: Announcement }) {
  const [dismissed, setDismissed] = createSignal(readDismissed() === props.announcement.id)

  const dismiss = () => {
    setDismissed(true)
    try {
      localStorage.setItem(DISMISS_KEY, props.announcement.id)
    } catch {
      // Storage can be unavailable (private mode); the dismissal then lasts
      // for this visit only.
    }
  }

  return (
    <Show when={!dismissed()}>
      <div
        role="region"
        aria-label="Announcement"
        class="flex min-w-0 items-center gap-2 text-[12px] text-muted"
      >
        <Badge variant={props.announcement.badgeVariant ?? 'accent'} class="shrink-0">
          {props.announcement.badge}
        </Badge>
        <span class="min-w-0 truncate max-sm:hidden">{props.announcement.text}</span>
        <Show when={props.announcement.cta}>
          {(cta) => (
            <Button href={cta().href} variant="ghost" size="small" class="shrink-0">
              {cta().label}
              <ArrowRightIcon class="size-3.5" />
            </Button>
          )}
        </Show>
        <Button
          variant="ghost-muted"
          size="small"
          aria-label="Dismiss announcement"
          icon={<CloseIcon />}
          onClick={dismiss}
        />
      </div>
    </Show>
  )
}

const liveAnnouncement = announcement && (showDevOnly || !announcement.devOnly) ? announcement : null

export function LiveAnnouncement() {
  return <Show when={liveAnnouncement}>{(live) => <AnnouncementSlot announcement={live()} />}</Show>
}
