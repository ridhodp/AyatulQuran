import { SearchField } from '@/components/SearchField'
import { copy } from '@/lib/copy'

type Props = {
  value: string
  onChange: (value: string) => void
  resultCount: number
  total: number
}

export function SurahSearch({ value, onChange, resultCount, total }: Props) {
  return (
    <SearchField
      value={value}
      onChange={onChange}
      label={copy.search.label}
      placeholder={copy.search.placeholder}
      status={value ? copy.search.resultCount(resultCount, total) : ''}
    />
  )
}
