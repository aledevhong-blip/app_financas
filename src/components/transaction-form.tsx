'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import {
  INCOME_CATEGORIES,
  EXPENSE_CATEGORIES,
  type Transaction,
  type TransactionFormData,
  type Category,
  type TransactionType,
} from '@/lib/types'

interface TransactionFormProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  transaction?: Transaction | null
}

const today = new Date().toISOString().split('T')[0]

export default function TransactionForm({ open, onClose, onSuccess, transaction }: TransactionFormProps) {
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState<TransactionFormData>({
    description: '',
    amount: 0,
    date: today,
    type: 'despesa',
    category: 'Outros',
  })

  const supabase = createClient()

  useEffect(() => {
    if (transaction) {
      setForm({
        description: transaction.description,
        amount: transaction.amount,
        date: transaction.date,
        type: transaction.type,
        category: transaction.category,
      })
    } else {
      setForm({ description: '', amount: 0, date: today, type: 'despesa', category: 'Outros' })
    }
  }, [transaction, open])

  const categories = form.type === 'receita' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  function handleTypeChange(type: TransactionType) {
    const defaultCat = type === 'receita' ? 'Salário' : 'Outros'
    setForm(f => ({ ...f, type, category: defaultCat as Category }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.description.trim()) { toast.error('Informe uma descrição'); return }
    if (!form.amount || form.amount <= 0) { toast.error('Informe um valor válido'); return }

    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { toast.error('Sessão expirada'); return }

      const payload = { ...form, user_id: user.id }

      if (transaction) {
        const { error } = await supabase.from('transactions').update(payload).eq('id', transaction.id)
        if (error) throw error
        toast.success('Transação atualizada!')
      } else {
        const { error } = await supabase.from('transactions').insert(payload)
        if (error) throw error
        toast.success('Transação adicionada!')
      }
      onSuccess()
      onClose()
    } catch (err) {
      toast.error('Erro ao salvar transação')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{transaction ? 'Editar Transação' : 'Nova Transação'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Tipo</Label>
            <div className="flex rounded-lg border border-gray-200 overflow-hidden">
              <button
                type="button"
                onClick={() => handleTypeChange('despesa')}
                className={`flex-1 py-2 text-sm font-medium transition-colors ${form.type === 'despesa' ? 'bg-red-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
              >
                Despesa
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('receita')}
                className={`flex-1 py-2 text-sm font-medium transition-colors ${form.type === 'receita' ? 'bg-green-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
              >
                Receita
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Input
              id="description"
              placeholder="Ex: Supermercado, Salário..."
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="amount">Valor (R$)</Label>
              <Input
                id="amount"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="0,00"
                value={form.amount || ''}
                onChange={e => setForm(f => ({ ...f, amount: parseFloat(e.target.value) || 0 }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">Data</Label>
              <Input
                id="date"
                type="date"
                value={form.date}
                onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Categoria</Label>
            <Select
              value={form.category}
              onValueChange={val => setForm(f => ({ ...f, category: val as Category }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {transaction ? 'Salvar' : 'Adicionar'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
