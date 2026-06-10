'use client'

import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { CATEGORIES } from '@/lib/types'
import { Search, X } from 'lucide-react'

const MONTHS = [
  { value: '1', label: 'Janeiro' },
  { value: '2', label: 'Fevereiro' },
  { value: '3', label: 'Março' },
  { value: '4', label: 'Abril' },
  { value: '5', label: 'Maio' },
  { value: '6', label: 'Junho' },
  { value: '7', label: 'Julho' },
  { value: '8', label: 'Agosto' },
  { value: '9', label: 'Setembro' },
  { value: '10', label: 'Outubro' },
  { value: '11', label: 'Novembro' },
  { value: '12', label: 'Dezembro' },
]

const currentYear = new Date().getFullYear()
const YEARS = Array.from({ length: 5 }, (_, i) => String(currentYear - i))

export interface FilterState {
  month: string
  year: string
  category: string
  search: string
  type: string
}

interface FiltersProps {
  filters: FilterState
  onChange: (f: FilterState) => void
}

export default function Filters({ filters, onChange }: FiltersProps) {
  function set(key: keyof FilterState, value: string) {
    onChange({ ...filters, [key]: value })
  }

  function reset() {
    onChange({
      month: String(new Date().getMonth() + 1),
      year: String(currentYear),
      category: 'all',
      search: '',
      type: 'all',
    })
  }

  const hasActiveFilters = filters.category !== 'all' || filters.search || filters.type !== 'all'

  return (
    <div className="flex flex-wrap gap-2 items-center">
      <Select value={filters.month} onValueChange={v => v && set('month', v)}>
        <SelectTrigger className="w-32 h-9 text-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {MONTHS.map(m => (
            <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filters.year} onValueChange={v => v && set('year', v)}>
        <SelectTrigger className="w-24 h-9 text-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {YEARS.map(y => (
            <SelectItem key={y} value={y}>{y}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filters.type} onValueChange={v => v && set('type', v)}>
        <SelectTrigger className="w-32 h-9 text-sm">
          <SelectValue placeholder="Tipo" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos tipos</SelectItem>
          <SelectItem value="receita">Receitas</SelectItem>
          <SelectItem value="despesa">Despesas</SelectItem>
        </SelectContent>
      </Select>

      <Select value={filters.category} onValueChange={v => v && set('category', v)}>
        <SelectTrigger className="w-36 h-9 text-sm">
          <SelectValue placeholder="Categoria" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas categorias</SelectItem>
          {CATEGORIES.map(c => (
            <SelectItem key={c} value={c}>{c}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
        <Input
          placeholder="Buscar..."
          value={filters.search}
          onChange={e => set('search', e.target.value)}
          className="pl-8 h-9 w-40 text-sm"
        />
      </div>

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={reset} className="h-9 px-2 text-gray-500">
          <X className="w-3.5 h-3.5 mr-1" />
          Limpar
        </Button>
      )}
    </div>
  )
}
