import { useEffect, useId, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useCities, usePrayerMonth, useProvinces } from '@/api/queries'
import type { PrayerDay, PrayerMonth } from '@/api/schemas'
import { Button } from '@/components/Button'
import { StatusMessage } from '@/components/StatusMessage'
import { copy } from '@/lib/copy'
import { localDateKey, nextPrayer, PRAYER_KEYS } from '@/lib/prayerTime'
import { selectLocation, usePrayerLocation } from '@/stores/prayerLocation'

const selectClass =
  'h-11 w-full rounded-sm border border-rule bg-paper px-3 font-sans text-[15px] text-ink disabled:opacity-50'

/** Jam perangkat, diperbarui tiap menit agar penanda "berikutnya" ikut bergeser. */
function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(t)
  }, [])
  return now
}

export function PrayerTimesPage() {
  const now = useNow()
  const location = usePrayerLocation(useShallow(selectLocation))
  const month = usePrayerMonth(location, now.getFullYear(), now.getMonth() + 1)

  return (
    <div className="mx-auto max-w-[720px] pt-10 md:pt-16">
      <title>{`${copy.prayer.heading} · ${copy.appName}`}</title>
      <h1 className="mb-6 border-b border-ink pb-3 font-serif text-[32px] font-medium tracking-[-0.01em]">
        {copy.prayer.heading}
      </h1>

      <LocationPicker />

      {!location && (
        <p className="py-12 font-serif text-[17px] text-ink-2">{copy.prayer.chooseLocation}</p>
      )}
      {location && month.isPending && <PrayerSkeleton />}
      {location && month.isError && (
        <StatusMessage
          role="alert"
          action={<Button onClick={() => month.refetch()}>{copy.errors.retry}</Button>}
        >
          {copy.prayer.error}
        </StatusMessage>
      )}
      {month.data && (
        <>
          <Today month={month.data} now={now} />
          <MonthTable month={month.data} todayKey={localDateKey(now)} />
          <p className="mt-6 font-sans text-[13px] text-ink-3">{copy.prayer.source}</p>
        </>
      )}
    </div>
  )
}

function LocationPicker() {
  const { provinsi, kabkota, setProvince, setCity } = usePrayerLocation()
  const provinces = useProvinces()
  const cities = useCities(provinsi)
  const provinceId = useId()
  const cityId = useId()

  if (provinces.isError)
    return (
      <StatusMessage
        role="alert"
        action={<Button onClick={() => provinces.refetch()}>{copy.errors.retry}</Button>}
      >
        {copy.prayer.regionError}
      </StatusMessage>
    )

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor={provinceId} className="mb-2 block label-caps text-ink-3">
          {copy.prayer.province}
        </label>
        <select
          id={provinceId}
          value={provinsi ?? ''}
          disabled={!provinces.data}
          onChange={(e) => setProvince(e.target.value || null)}
          className={selectClass}
        >
          <option value="">{copy.prayer.choose}</option>
          {provinces.data?.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={cityId} className="mb-2 block label-caps text-ink-3">
          {copy.prayer.city}
        </label>
        <select
          id={cityId}
          value={kabkota ?? ''}
          disabled={!cities.data}
          onChange={(e) => setCity(e.target.value || null)}
          className={selectClass}
        >
          <option value="">{copy.prayer.choose}</option>
          {cities.data?.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {cities.isError && (
          <p role="alert" className="mt-2 font-sans text-[13px] text-rubric">
            {copy.prayer.regionError}{' '}
            <button type="button" onClick={() => cities.refetch()} className="underline">
              {copy.errors.retry}
            </button>
          </p>
        )}
      </div>
    </div>
  )
}

const formatDay = (d: PrayerDay, m: PrayerMonth) =>
  `${d.hari}, ${d.tanggal} ${m.bulan_nama} ${m.tahun}`

function Today({ month, now }: { month: PrayerMonth; now: Date }) {
  const day = month.jadwal.find((d) => d.tanggal_lengkap === localDateKey(now))
  if (!day) return null
  const upcoming = nextPrayer(day, now)

  return (
    <section aria-labelledby="hari-ini" className="mt-10">
      <h2 id="hari-ini" className="font-serif text-[24px] leading-tight text-ink">
        {copy.prayer.today}
        <span className="mt-1 block font-sans text-[14px] text-ink-2">
          {formatDay(day, month)} · {month.kabkota}
        </span>
      </h2>
      <dl className="mt-4">
        {PRAYER_KEYS.map((k) => {
          const isNext = k === upcoming
          return (
            <div
              key={k}
              aria-current={isNext ? 'time' : undefined}
              className={`-mx-3 flex items-baseline justify-between border-b border-rule px-3 py-3 ${
                isNext ? 'bg-highlight' : ''
              }`}
            >
              <dt className={`font-serif text-[19px] ${isNext ? 'text-rubric' : 'text-ink'}`}>
                {copy.prayer.names[k]}
                {isNext && <span className="ml-3 label-caps text-rubric">{copy.prayer.next}</span>}
              </dt>
              <dd
                className={`font-sans text-[19px] tabular-nums ${isNext ? 'text-rubric' : 'text-ink'}`}
              >
                {day[k]}
              </dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}

function MonthTable({ month, todayKey }: { month: PrayerMonth; todayKey: string }) {
  return (
    <section aria-labelledby="sebulan" className="mt-12">
      <h2 id="sebulan" className="mb-3 label-caps text-ink-3">
        {copy.prayer.month(month.bulan_nama, month.tahun)}
      </h2>
      {/* Tabel lebar digulir ke samping di layar sempit, bukan dipotong. */}
      <div className="-mx-5 overflow-x-auto px-5" tabIndex={0} aria-labelledby="sebulan">
        <table className="w-full min-w-[600px] border-collapse font-sans text-[14px] tabular-nums">
          <thead>
            <tr className="border-b border-ink text-left text-ink-3">
              <th scope="col" className="py-2 pr-3 font-medium">
                {copy.prayer.date}
              </th>
              {PRAYER_KEYS.map((k) => (
                <th key={k} scope="col" className="px-2 py-2 text-right font-medium">
                  {copy.prayer.names[k]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {month.jadwal.map((d) => {
              const today = d.tanggal_lengkap === todayKey
              return (
                <tr
                  key={d.tanggal_lengkap}
                  aria-current={today ? 'date' : undefined}
                  className={`border-b border-rule ${today ? 'bg-highlight text-ink' : 'text-ink-2'}`}
                >
                  <th
                    scope="row"
                    className={`py-2 pr-3 text-left font-normal ${today ? 'text-rubric' : ''}`}
                  >
                    {d.tanggal} <span className="text-ink-3">{d.hari.slice(0, 3)}</span>
                  </th>
                  {PRAYER_KEYS.map((k) => (
                    <td key={k} className="px-2 py-2 text-right">
                      {d[k]}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function PrayerSkeleton() {
  return (
    <div aria-hidden="true" className="mt-10 animate-pulse">
      <span className="block h-6 w-32 rounded-sm bg-paper-2" />
      <span className="mt-2 block h-4 w-56 rounded-sm bg-paper-2" />
      <div className="mt-4">
        {PRAYER_KEYS.map((k) => (
          <div key={k} className="flex h-[53px] items-center justify-between border-b border-rule">
            <span className="h-4 w-20 rounded-sm bg-paper-2" />
            <span className="h-4 w-12 rounded-sm bg-paper-2" />
          </div>
        ))}
      </div>
    </div>
  )
}
