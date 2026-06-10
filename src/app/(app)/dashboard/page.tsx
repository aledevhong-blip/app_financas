'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import SummaryCards from '@/components/summary-cards'
import CategoryChart from '@/components/category-chart'
import TransactionList from '@/components/transaction-list'
import TransactionForm from '@/components/transaction-form'
import Filters, { type FilterState } from '@/components/filters'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Download, Loader2 } from 'lucide-react'
import { exportToCSV, formatDate } from '@/lib/utils'
import { type Transaction, type Category } from '@/lib/types'

const now = new Date()
const defaultFilters: FilterState = {
  month: String(now.getMonth() + 1),
  year: String(now.getFullYear()),
  category: 'all',
  search: '',
  type: 'all',
}

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [filters, setFilters] = useState<FilterState>(defaultFilters)

  const supabase = createClient()

  const fetchTransactions = useCallback(async () => {
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const monthPadded = filters.month.padStart(2, '0')
      const startDate = `${filters.year}-${monthPadded}-01`
      const lastDay = new Date(parseInt(filters.year), parseInt(filters.month), 0).getDate()
      const endDate = `${filters.year}-${monthPadded}-${lastDay}`

      let query = supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: false })

      if (filters.type !== 'all') query = query.eq('type', filters.type)
      if (filters.category !== 'all') query = query.eq('category', filters.category)

      const { data, error } = await query
      if (error) throw error
      setTransactions(data || [])
    } finally {
      setLoading(false)
    }
  }, [filters, supabase])

  useEffect(() => {
    fetchTransactions()
  }, [fetchTransactions])

  const filteredTransactions = filters.search
    ? transactions.filter(t =>
        t.description.toLowerCase().includes(filters.search.toLowerCase())
      )
    : transactions

  const totalReceitas = filteredTransactions
    .filter(t => t.type === 'receita')
    .reduce((sum, t) => sum + t.amount, 0)

  const totalDespesas = filteredTransactions
    .filter(t => t.type === 'despesa')
    .reduce((sum, t) => sum + t.amount, 0)

  const saldo = totalReceitas - totalDespesas

  const expensesByCategory = Object.entries(
    filteredTransactions
      .filter(t => t.type === 'despesa')
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount
        return acc
      }, {} as Record<Category, number>)
  ).map(([category, total]) => ({ category: category as Category, total }))
    .sort((a, b) => b.total - a.total)

  const incomesByCategory = Object.entries(
    filteredTransactions
      .filter(t => t.type === 'receita')
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount
        return acc
      }, {} as Record<Category, number>)
  ).map(([category, total]) => ({ category: category as Category, total }))
    .sort((a, b) => b.total - a.total)

  function handleEdit(t: Transaction) {
    setEditingTransaction(t)
    setFormOpen(true)
  }

  function handleCloseForm() {
    setFormOpen(false)
    setEditingTransaction(null)
  }

  function handleExportCSV() {
    const rows = filteredTransactions.map(t => ({
      Data: formatDate(t.date),
      Descrição: t.description,
      Tipo: t.type === 'receita' ? 'Receita' : 'Despesa',
      Categoria: t.category,
      Valor: t.amount,
    }))
    const month = filters.month.padStart(2, '0')
    exportToCSV(rows, `financas-${filters.year}-${month}`)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Visão geral das suas finanças</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExportCSV} disabled={!filteredTransactions.length}>
            <Download className="w-4 h-4 mr-1.5" />
            Exportar CSV
          </Button>
          <Button size="sm" onClick={() => { setEditingTransaction(null); setFormOpen(true) }}>
            <Plus className="w-4 h-4 mr-1.5" />
            Nova Transação
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <SummaryCards
        totalReceitas={totalReceitas}
        totalDespesas={totalDespesas}
        saldo={saldo}
      />

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <CategoryChart data={expensesByCategory} title="Despesas por Categoria" />
        <CategoryChart data={incomesByCategory} title="Receitas por Categoria" />
      </div>

      {/* Transactions */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="text-base font-semibold text-gray-700">
              Transações
              {filteredTransactions.length > 0 && (
                <span className="ml-2 text-sm font-normal text-gray-400">
                  ({filteredTransactions.length})
                </span>
              )}
            </CardTitle>
            <Filters filters={filters} onChange={setFilters} />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          ) : (
            <TransactionList
              transactions={filteredTransactions}
              onEdit={handleEdit}
              onRefresh={fetchTransactions}
            />
          )}
        </CardContent>
      </Card>

      <TransactionForm
        open={formOpen}
        onClose={handleCloseForm}
        onSuccess={fetchTransactions}
        transaction={editingTransaction}
      />
    </div>
  )
}
