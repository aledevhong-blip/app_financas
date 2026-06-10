'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatDate } from '@/lib/utils'
import { CATEGORY_COLORS, type Transaction } from '@/lib/types'
import { Pencil, Trash2, AlertCircle } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { toast } from 'sonner'

interface TransactionListProps {
  transactions: Transaction[]
  onEdit: (t: Transaction) => void
  onRefresh: () => void
}

export default function TransactionList({ transactions, onEdit, onRefresh }: TransactionListProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const supabase = createClient()

  async function handleDelete() {
    if (!deleteId) return
    setDeleting(true)
    try {
      const { error } = await supabase.from('transactions').delete().eq('id', deleteId)
      if (error) throw error
      toast.success('Transação excluída')
      onRefresh()
    } catch {
      toast.error('Erro ao excluir transação')
    } finally {
      setDeleting(false)
      setDeleteId(null)
    }
  }

  if (!transactions.length) {
    return (
      <div className="text-center py-12 text-gray-400">
        <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm">Nenhuma transação encontrada</p>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-2">
        {transactions.map(t => (
          <div
            key={t.id}
            className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-100 hover:border-gray-200 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: CATEGORY_COLORS[t.category] }}
              />
              <div className="min-w-0">
                <p className="font-medium text-gray-900 truncate text-sm">{t.description}</p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-gray-400">{formatDate(t.date)}</span>
                  <Badge variant="outline" className="text-xs py-0 px-1.5">{t.category}</Badge>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 ml-2 flex-shrink-0">
              <span className={`font-semibold text-sm ${t.type === 'receita' ? 'text-green-600' : 'text-red-600'}`}>
                {t.type === 'receita' ? '+' : '-'}{formatCurrency(t.amount)}
              </span>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => onEdit(t)}
                >
                  <Pencil className="w-3.5 h-3.5 text-gray-400" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setDeleteId(t.id)}
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-400" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Excluir transação?</DialogTitle>
            <DialogDescription>
              Essa ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
