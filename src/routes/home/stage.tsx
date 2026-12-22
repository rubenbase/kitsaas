import type { JSX } from '@solidjs/web'
import { For, createSignal } from 'solid-js'

import { Avatar, AvatarFallback } from '#/components/ui/avatar'
import { Calendar } from '#/components/ui/calendar'
import { FieldLabel, Field } from '#/components/ui/field'
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from '#/components/ui/number-input'
import { OTPInput, OTPInputGroup, OTPInputSlot } from '#/components/ui/otp-input'
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from '#/components/ui/segmented-control'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from '#/components/ui/slider'
import { Switch, SwitchThumb } from '#/components/ui/switch'
import { AreaInteractiveChart } from '#/routes/charts/chart-visuals'

type PanelId = 'traffic' | 'plan' | 'team' | 'calendar' | 'alerts' | 'verify'

const roles = [
  { value: 'owner', label: 'Owner' },
  { value: 'admin', label: 'Admin' },
  { value: 'member', label: 'Member' },
]

const members = [
  { name: 'Amara Osei', role: 'owner' },
  { name: 'Jonas Lindqvist', role: 'admin' },
  { name: 'Mei Tanaka', role: 'member' },
]

const alerts = [
  { label: 'Failed payments', on: true },
  { label: 'New sign-ups', on: true },
  { label: 'Weekly report', on: false },
]

const seatPrice = { monthly: 12, yearly: 10 }

function PlanPanel() {
  const [seats, setSeats] = createSignal<number | null>(8)
  const [period, setPeriod] = createSignal<'monthly' | 'yearly'>('monthly')
  const total = () => (seats() ?? 0) * seatPrice[period()]

  return (
    <div class="flex flex-col gap-4">
      <SegmentedControl
        aria-label="Billing period"
        value={period()}
        onValueChange={(next) => {
          if (next === 'monthly' || next === 'yearly') setPeriod(next)
        }}
      >
        <SegmentedControlIndicator />
        <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
        <SegmentedControlItem value="yearly">Yearly</SegmentedControlItem>
      </SegmentedControl>
      <Field>
        <NumberInput value={seats()} onValueChange={setSeats} min={1} max={50}>
          <FieldLabel>Seats</FieldLabel>
          <NumberInputGroup>
            <NumberInputDecrement aria-label="Remove a seat" />
            <NumberInputControl />
            <NumberInputIncrement aria-label="Add a seat" />
          </NumberInputGroup>
        </NumberInput>
      </Field>
      <p class="flex items-baseline gap-1.5" aria-live="polite">
        <span class="text-[24px] leading-8 tabular-nums text-foreground [font-weight:530]">
          ${total()}
        </span>
        <span class="text-muted">
          per month{period() === 'yearly' ? ', billed yearly' : ''}
        </span>
      </p>
    </div>
  )
}

function TeamPanel() {
  return (
    <ul class="flex flex-col gap-3">
      <For each={members}>
        {(member) => (
          <li class="flex items-center gap-2.5">
            <Avatar size="large">
              <AvatarFallback>{member.name[0]}</AvatarFallback>
            </Avatar>
            <span class="min-w-0 flex-1 truncate text-foreground">{member.name}</span>
            <Select items={roles} defaultValue={member.role}>
              <SelectTrigger aria-label={`Role for ${member.name}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <For each={roles}>
                  {(role) => <SelectItem value={role.value}>{role.label}</SelectItem>}
                </For>
              </SelectContent>
            </Select>
          </li>
        )}
      </For>
    </ul>
  )
}

function AlertsPanel() {
  return (
    <div class="flex flex-col gap-3.5">
      <For each={alerts}>
        {(alert) => (
          <label class="flex select-none items-center justify-between gap-4 text-secondary">
            <span>{alert.label}</span>
            <Switch defaultChecked={alert.on}>
              <SwitchThumb />
            </Switch>
          </label>
        )}
      </For>
      <Field class="mt-1">
        <Slider
          defaultValue={400}
          min={0}
          max={1000}
          step={50}
          format={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
        >
          <div data-slot="slider-header">
            <FieldLabel>Spend limit</FieldLabel>
            <SliderValue />
          </div>
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb />
            </SliderTrack>
          </SliderControl>
        </Slider>
      </Field>
    </div>
  )
}

function VerifyPanel() {
  const [code, setCode] = createSignal('')

  return (
    <div class="flex flex-col gap-3">
      <OTPInput aria-label="Verification code" maxLength={6} onValueChange={setCode}>
        <OTPInputGroup>
          <For each={[0, 1, 2, 3, 4, 5]}>{(index) => <OTPInputSlot index={index} />}</For>
        </OTPInputGroup>
      </OTPInput>
      <p class="text-muted" aria-live="polite">
        {code().length === 6 ? 'Code entered.' : 'Type any 6 digits.'}
      </p>
    </div>
  )
}

const panels: { id: PanelId; title: string; layout?: 'flush' | 'bare'; body: () => JSX.Element }[] = [
  { id: 'traffic', title: 'Traffic', layout: 'flush', body: () => <AreaInteractiveChart /> },
  { id: 'team', title: 'Team', body: () => <TeamPanel /> },
  { id: 'calendar', title: 'Next release', layout: 'bare', body: () => <Calendar defaultValue="2026-10-16" /> },
  { id: 'alerts', title: 'Alerts', body: () => <AlertsPanel /> },
  { id: 'verify', title: 'Verify your email', body: () => <VerifyPanel /> },
  { id: 'plan', title: 'Plan', body: () => <PlanPanel /> },
]

export function HomeStage() {
  const [stack, setStack] = createSignal<PanelId[]>(panels.map((panel) => panel.id))

  const raise = (id: PanelId) =>
    setStack((order) =>
      order[order.length - 1] === id ? order : [...order.filter((other) => other !== id), id],
    )

  return (
    <div class="home-stage">
      <For each={panels}>
        {(panel) => (
          <section
            class="home-panel"
            data-layout={panel.layout}
            data-panel={panel.id}
            aria-label={panel.title}
            style={{ 'z-index': `${stack().indexOf(panel.id) + 1}` }}
            onPointerDown={() => raise(panel.id)}
            onFocusIn={() => raise(panel.id)}
          >
            {panel.layout !== 'bare' && <h2 class="home-panel-title">{panel.title}</h2>}
            <div class={panel.layout ? undefined : 'home-panel-body'}>{panel.body()}</div>
          </section>
        )}
      </For>
    </div>
  )
}
