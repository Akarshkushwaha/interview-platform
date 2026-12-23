"use client";

import { format } from "date-fns";
import { Field } from "@/components/shell/States";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export interface When {
  date: string;
  time: string;
  minutes: number;
}

export const LENGTHS = [30, 45, 60, 90, 120];

export function whenFrom(time: number, minutes: number): When {
  return { date: format(time, "yyyy-MM-dd"), time: format(time, "HH:mm"), minutes };
}

/** The next half hour that is at least 30 minutes away. */
export function defaultWhen(): When {
  const half = 30 * 60_000;
  return whenFrom(Math.ceil((Date.now() + half) / half) * half, 60);
}

export const toTime = ({ date, time }: When) => new Date(`${date}T${time}`).getTime();

const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;

/** Native date and time inputs: any minute, today included, and the phone's own picker. */
export function WhenFields({ value, onChange }: { value: When; onChange: (value: When) => void }) {
  const lengths = LENGTHS.includes(value.minutes) ? LENGTHS : [...LENGTHS, value.minutes].sort((a, b) => a - b);
  return (
    <div className="space-y-1.5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Date" htmlFor="date">
          <Input
            id="date"
            type="date"
            required
            min={format(Date.now(), "yyyy-MM-dd")}
            value={value.date}
            onChange={(e) => onChange({ ...value, date: e.target.value })}
          />
        </Field>
        <Field label="Start" htmlFor="time">
          <Input
            id="time"
            type="time"
            required
            value={value.time}
            onChange={(e) => onChange({ ...value, time: e.target.value })}
          />
        </Field>
        <Field label="Length" htmlFor="length">
          <Select value={String(value.minutes)} onValueChange={(m) => onChange({ ...value, minutes: Number(m) })}>
            <SelectTrigger id="length">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {lengths.map((m) => (
                <SelectItem key={m} value={String(m)}>
                  {m} minutes
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <p className="text-sm text-muted-foreground">Times are in your time zone, {zone.replaceAll("_", " ")}.</p>
    </div>
  );
}
