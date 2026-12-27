import type { JSX } from '@solidjs/web'
import { Errored, For, Loading, createSignal, lazy } from 'solid-js'

import { CheckIcon } from '#/components/icons'
import { Avatar, AvatarFallback } from '#/components/ui/avatar'
import { Button } from '#/components/ui/button'
import { Calendar } from '#/components/ui/calendar'
import { Checkbox, CheckboxIndicator } from '#/components/ui/checkbox'
import { Field, FieldLabel } from '#/components/ui/field'
import { Input, InputGroup } from '#/components/ui/input'
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from '#/components/ui/number-input'
import { OTPInput, OTPInputGroup, OTPInputSlot } from '#/components/ui/otp-input'
import {
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from '#/components/ui/pagination'
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from '#/components/ui/progress'
import { Rating, RatingItem } from '#/components/ui/rating'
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

const addOns = [
  { id: 'support', label: 'Priority support', price: 40 },
  { id: 'audit', label: 'Audit log', price: 25 },
]

function PlanCell() {
  const [seats, setSeats] = createSignal<number | null>(8)
  const [period, setPeriod] = createSignal<'monthly' | 'yearly'>('monthly')
  const [chosen, setChosen] = createSignal<string[]>([])
  const total = () =>
    (seats() ?? 0) * seatPrice[period()] +
    addOns.reduce((sum, addOn) => sum + (chosen().includes(addOn.id) ? addOn.price : 0), 0)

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
      <div class="flex flex-col gap-2.5">
        <For each={addOns}>
          {(addOn) => (
            <label class="flex select-none items-center gap-2 text-secondary">
              <Checkbox
                checked={chosen().includes(addOn.id)}
                onCheckedChange={(checked) =>
                  setChosen((ids) =>
                    checked ? [...ids, addOn.id] : ids.filter((id) => id !== addOn.id),
                  )
                }
              >
                <CheckboxIndicator>
                  <CheckIcon />
                </CheckboxIndicator>
              </Checkbox>
              <span class="flex-1">{addOn.label}</span>
              <span class="tabular-nums text-muted">${addOn.price}</span>
            </label>
          )}
        </For>
      </div>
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

function TeamCell() {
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

function AlertsCell() {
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
    </div>
  )
}

function VerifyCell() {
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

function SpendCell() {
  return (
    <Field>
      <Slider
        defaultValue={400}
        min={0}
        max={1000}
        step={50}
        format={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
      >
        <div data-slot="slider-header">
          <FieldLabel>Monthly limit</FieldLabel>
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
  )
}

function InviteCell() {
  const [email, setEmail] = createSignal('')
  const [invited, setInvited] = createSignal('')

  return (
    <form
      class="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        if (!email()) return
        setInvited(email())
        setEmail('')
      }}
    >
      <div class="flex gap-2">
        <InputGroup class="min-w-0 flex-1">
          <Input
            type="email"
            aria-label="Email to invite"
            placeholder="name@company.com"
            value={email()}
            onValueChange={setEmail}
          />
        </InputGroup>
        <Button type="submit" variant="neutral">
          Invite
        </Button>
      </div>
      <p class="truncate text-muted" aria-live="polite">
        {invited() ? `${invited()} is on the list.` : 'A demo: no email is sent.'}
      </p>
    </form>
  )
}

function StorageCell() {
  const [used, setUsed] = createSignal(72)

  return (
    <div class="flex flex-col gap-3">
      <Progress value={used()}>
        <div data-slot="progress-header">
          <ProgressLabel>Files</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
      <div class="flex gap-2">
        <Button size="small" onClick={() => setUsed((value) => Math.min(100, value + 7))}>
          Upload
        </Button>
        <Button size="small" variant="ghost-muted" onClick={() => setUsed(0)}>
          Clear
        </Button>
      </div>
    </div>
  )
}

function InvoicesCell() {
  const [page, setPage] = createSignal(2)

  return (
    <div class="flex flex-col gap-3">
      <Pagination aria-label="Invoice pages" pageCount={5} page={page()} onPageChange={setPage}>
        <PaginationList>
          {({ items }) => (
            <>
              <PaginationItem>
                <PaginationPrevious />
              </PaginationItem>
              <For each={items}>
                {(item) => (
                  <PaginationItem>
                    {typeof item === 'number' ? <PaginationLink page={item} /> : <PaginationEllipsis />}
                  </PaginationItem>
                )}
              </For>
              <PaginationItem>
                <PaginationNext />
              </PaginationItem>
            </>
          )}
        </PaginationList>
      </Pagination>
      <p class="tabular-nums text-muted" aria-live="polite">
        Invoices {(page() - 1) * 10 + 1} to {page() * 10} of 50
      </p>
    </div>
  )
}

function RatingCell() {
  const [score, setScore] = createSignal<number | null>(4)

  return (
    <div class="flex flex-col gap-3">
      <Rating aria-label="Support rating" value={score()} onValueChange={setScore}>
        <RatingItem />
      </Rating>
      <p class="tabular-nums text-muted" aria-live="polite">
        {score() ?? 0} out of 5
      </p>
    </div>
  )
}

const TrafficChart = lazy(async () => ({
  default: (await import('#/routes/charts/chart-visuals')).AreaInteractiveChart,
}))

function TrafficCell() {
  return (
    <Errored fallback={<p class="grid min-h-[365px] place-items-center text-muted">This chart did not load.</p>}>
      <Loading fallback={<div class="min-h-[365px]" />}>
        <TrafficChart />
      </Loading>
    </Errored>
  )
}

const cells: { area: string; title: string; body: () => JSX.Element }[] = [
  { area: 'traffic', title: 'Traffic', body: () => <TrafficCell /> },
  { area: 'team', title: 'Team', body: () => <TeamCell /> },
  { area: 'plan', title: 'Plan', body: () => <PlanCell /> },
  { area: 'calendar', title: 'Next release', body: () => <Calendar defaultValue="2026-10-16" /> },
  { area: 'alerts', title: 'Alerts', body: () => <AlertsCell /> },
  { area: 'verify', title: 'Verify your email', body: () => <VerifyCell /> },
  { area: 'spend', title: 'Spending', body: () => <SpendCell /> },
  { area: 'invite', title: 'Invite a teammate', body: () => <InviteCell /> },
  { area: 'storage', title: 'Storage', body: () => <StorageCell /> },
  { area: 'invoices', title: 'Invoices', body: () => <InvoicesCell /> },
  { area: 'rating', title: 'Rate our support', body: () => <RatingCell /> },
]

export function HomeCells() {
  return (
    <For each={cells}>
      {(cell) => (
        <section class="home-cell" data-area={cell.area} aria-label={cell.title}>
          <h2 class="home-cell-title">{cell.title}</h2>
          {cell.body()}
        </section>
      )}
    </For>
  )
}
