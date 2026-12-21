import AppCard from '@components/AppCard'
import EmptyState from '@components/EmptyState'
import FilterChips from '@components/FilterChips'
import KpiCard from '@components/KpiCard'
import Loading from '@components/loading'
import SearchInput from '@components/SearchInput'
import { usePaginatedList } from '@hooks/usePaginatedList'
import { useTheme } from '@hooks/useTheme'
import { ExpenseCategory, ExpensePayload, ExpensesQueryParams, ExpenseType, IExpense } from '@interfaces/expenses'
import * as expenseService from '@services/expenses'
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react-native'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Alert, FlatList, RefreshControl, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const emptyForm: ExpensePayload = {
  categoria: 'nomina',
  tipo: 'ocasional',
  monto: 0,
  fecha: new Date().toISOString().split('T')[0],
  descripcion: '',
  periodicidad: null,
  status: 'activo',
}

const monthOptions = [
  { id: '1', label: 'Ene' }, { id: '2', label: 'Feb' }, { id: '3', label: 'Mar' }, { id: '4', label: 'Abr' },
  { id: '5', label: 'May' }, { id: '6', label: 'Jun' }, { id: '7', label: 'Jul' }, { id: '8', label: 'Ago' },
  { id: '9', label: 'Sep' }, { id: '10', label: 'Oct' }, { id: '11', label: 'Nov' }, { id: '12', label: 'Dic' },
]

const money = (value: number): string => `$${Number(value || 0).toFixed(2)}`

const Expenses = (): JSX.Element => {
  const { colors, fonts, mode } = useTheme()
  const insets = useSafeAreaInsets()
  const incomeColor = mode === 'light' ? colors.success500 : colors.exito400
  const expenseColor = mode === 'light' ? colors.error400 : '#FF9AA0'
  const accent = mode === 'light' ? colors.Morado600 : colors.Morado100
  const [form, setForm] = useState<ExpensePayload>(emptyForm)
  const [amountText, setAmountText] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const now = new Date()
  const [months, setMonths] = useState(1)
  const [period, setPeriod] = useState<'current_month' | 'previous_month' | 'rolling_months'>('current_month')
  const [selectedYear, setSelectedYear] = useState(String(now.getFullYear()))
  const [baseMonth, setBaseMonth] = useState(String(now.getMonth() + 1))
  const previousDate = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const [compareMonth, setCompareMonth] = useState(String(previousDate.getMonth() + 1))
  const [compareYear, setCompareYear] = useState(String(now.getFullYear() - 1))
  const [summary, setSummary] = useState({ income_total: 0, expenses_total: 0, balance: 0 })
  const [comparison, setComparison] = useState<{ income_total: number, expenses_total: number, balance: number } | null>(null)
  const [delta, setDelta] = useState<{ income_total: number, expenses_total: number, balance: number } | null>(null)

  const fetchExpenses = useCallback(async (params: ExpensesQueryParams & { page: number, pageSize: number }) => {
    const response = await expenseService.getExpenses(params)
    return {
      items: response.items,
      hasMore: response.hasMore,
      total: response.total,
    }
  }, [])

  const expenseKey = useCallback((item: IExpense) => item.id_gasto, [])

  const {
    items,
    query,
    total,
    loading,
    refreshing,
    loadingMore,
    setQuery,
    onRefresh,
    onEndReached,
    reload,
  } = usePaginatedList<IExpense, ExpensesQueryParams>({
    initialQuery: { search: '', category: '', type: '', status: 'activo' },
    fetchPage: fetchExpenses,
    getKey: expenseKey,
  })

  const [searchText, setSearchText] = useState('')
  const setQueryRef = useRef(setQuery)
  setQueryRef.current = setQuery

  useEffect(() => {
    const timer = setTimeout(() => {
      setQueryRef.current((prev) => (
        (prev.search ?? '') === searchText ? prev : { ...prev, search: searchText }
      ))
    }, 300)
    return () => clearTimeout(timer)
  }, [searchText])

  const refreshSummary = useCallback(async () => {
    try {
      const data = await expenseService.getFinancialSummary({
        period,
        months,
        year: Number(selectedYear),
        month: Number(baseMonth),
        compareMonth: Number(compareMonth),
        compareYear: Number(compareYear),
      })
      setSummary({
        income_total: Number(data.income_total || 0),
        expenses_total: Number(data.expenses_total || 0),
        balance: Number(data.balance || 0),
      })
      setComparison(data.compare ? {
        income_total: Number(data.compare.income_total || 0),
        expenses_total: Number(data.compare.expenses_total || 0),
        balance: Number(data.compare.balance || 0),
      } : null)
      setDelta(data.delta ? {
        income_total: Number(data.delta.income_total || 0),
        expenses_total: Number(data.delta.expenses_total || 0),
        balance: Number(data.delta.balance || 0),
      } : null)
    } catch (error) {
      console.log(error)
    }
  }, [months, period, selectedYear, baseMonth, compareMonth, compareYear])

  useEffect(() => {
    refreshSummary().catch(console.log)
  }, [refreshSummary])

  const categoryLabel = (value: ExpenseCategory): string => {
    if (value === 'nomina') return 'Nómina'
    if (value === 'gasolina') return 'Gasolina'
    return 'Varios'
  }

  const handleSubmit = async () => {
    const amount = Number(amountText)
    if (!Number.isFinite(amount) || amount <= 0) {
      Alert.alert('Monto inválido', 'Ingresa un monto mayor a 0.')
      return
    }
    if (!form.fecha || !/^\d{4}-\d{2}-\d{2}$/.test(form.fecha)) {
      Alert.alert('Fecha inválida', 'Usa formato YYYY-MM-DD.')
      return
    }
    if (form.tipo === 'recurrente' && !form.periodicidad) {
      Alert.alert('Periodicidad requerida', 'Define una periodicidad para gastos recurrentes.')
      return
    }

    try {
      setSubmitting(true)
      await expenseService.addExpense({ ...form, monto: amount })
      Alert.alert('Guardado', 'El gasto se registró correctamente.')
      setForm({ ...emptyForm, fecha: new Date().toISOString().split('T')[0] })
      setAmountText('')
      await Promise.all([reload(), refreshSummary()])
    } catch (error) {
      console.log(error)
      Alert.alert('Error', 'No se pudo guardar el gasto.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancelExpense = async (item: IExpense) => {
    Alert.alert('Cancelar gasto', `¿Cancelar ${categoryLabel(item.categoria)} por ${money(item.monto)}?`, [
      { text: 'Conservar gasto', style: 'cancel' },
      {
        text: 'Sí, cancelar',
        style: 'destructive',
        onPress: () => {
          expenseService.removeExpense(item.id_gasto)
            .then(() => Promise.all([reload(), refreshSummary()]))
            .catch((error) => {
              console.log(error)
              Alert.alert('Error', 'No se pudo cancelar el gasto.')
            })
        },
      },
    ])
  }

  const kpis = useMemo(() => {
    const recurrentes = items.filter((item) => item.tipo === 'recurrente').length
    const ocasionales = items.filter((item) => item.tipo === 'ocasional').length
    return { recurrentes, ocasionales }
  }, [items])

  const balanceColor = summary.balance >= 0 ? incomeColor : expenseColor
  const fieldStyle = {
    borderWidth: 1,
    borderColor: `${colors.Griss50}22`,
    backgroundColor: colors.background_parts.feedCard,
    color: colors.Griss50,
    fontFamily: fonts.Inter.Regular,
    fontSize: 16,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginTop: 10,
  }

  const compared = (other: number, diff: number): string | undefined => (
    comparison && delta ? `Frente a ${money(other)}. Diferencia ${money(diff)}` : undefined
  )

  const selectCurrentMonth = () => {
    const current = new Date()
    const prev = new Date(current.getFullYear(), current.getMonth() - 1, 1)
    setPeriod('current_month')
    setMonths(1)
    setSelectedYear(String(current.getFullYear()))
    setBaseMonth(String(current.getMonth() + 1))
    setCompareMonth(String(prev.getMonth() + 1))
    setCompareYear(String(prev.getFullYear()))
  }

  const selectPreviousMonth = () => {
    const current = new Date()
    const prev = new Date(current.getFullYear(), current.getMonth() - 1, 1)
    const prev2 = new Date(current.getFullYear(), current.getMonth() - 2, 1)
    setPeriod('previous_month')
    setMonths(1)
    setSelectedYear(String(prev.getFullYear()))
    setBaseMonth(String(prev.getMonth() + 1))
    setCompareMonth(String(prev2.getMonth() + 1))
    setCompareYear(String(prev2.getFullYear()))
  }

  const periodButton = (id: typeof period, label: string, onPress: () => void): JSX.Element => {
    const selected = period === id
    return (
      <TouchableOpacity
        key={id}
        onPress={onPress}
        style={[styles.periodButton, { backgroundColor: selected ? colors.Morado600 : 'transparent', borderColor: selected ? colors.Morado600 : `${colors.Griss50}22` }]}
      >
        <Text style={{ color: selected ? '#FFFFFF' : colors.gris300, fontFamily: fonts.Inter.SemiBold, fontSize: 13 }} numberOfLines={1}>
          {label}
        </Text>
      </TouchableOpacity>
    )
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.DarkViolet300 }]}>
      <FlatList
        data={items}
        keyExtractor={(item, index) => String(item.id_gasto ?? `g-${index}`)}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="always"
        keyboardDismissMode="none"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { onRefresh().catch(console.log) }} tintColor={colors.Morado100} />}
        onEndReachedThreshold={0.3}
        onEndReached={() => { onEndReached().catch(console.log) }}
        ListHeaderComponent={
          <View style={styles.headerPad}>
            <View style={styles.periodRow}>
              {periodButton('current_month', 'Mes actual', selectCurrentMonth)}
              {periodButton('previous_month', 'Mes anterior', selectPreviousMonth)}
              {periodButton('rolling_months', 'Comparar', () => { setPeriod('rolling_months'); setMonths(1) })}
            </View>

            {period === 'rolling_months' ? (
              <View style={styles.sectionGap}>
                <TextInput
                  placeholder="Año base"
                  placeholderTextColor={colors.gris300}
                  keyboardType="number-pad"
                  value={selectedYear}
                  onChangeText={setSelectedYear}
                  style={fieldStyle}
                />
                <Text style={[styles.help, { color: colors.gris300, fontFamily: fonts.Inter.Medium }]}>Mes base</Text>
                <FilterChips selected={baseMonth} onSelect={setBaseMonth} options={monthOptions} />
                <TextInput
                  placeholder="Año a comparar"
                  placeholderTextColor={colors.gris300}
                  keyboardType="number-pad"
                  value={compareYear}
                  onChangeText={setCompareYear}
                  style={fieldStyle}
                />
                <Text style={[styles.help, { color: colors.gris300, fontFamily: fonts.Inter.Medium }]}>Mes a comparar</Text>
                <FilterChips selected={compareMonth} onSelect={setCompareMonth} options={monthOptions} />
              </View>
            ) : null}

            <View style={styles.kpiStack}>
              <KpiCard style={styles.kpiFull} accent={incomeColor} label="Ingresos" value={money(summary.income_total)} hint={compared(comparison?.income_total ?? 0, delta?.income_total ?? 0)} />
              <KpiCard style={styles.kpiFull} accent={expenseColor} label="Gastos" value={money(summary.expenses_total)} hint={compared(comparison?.expenses_total ?? 0, delta?.expenses_total ?? 0)} />
              <KpiCard style={styles.kpiFull} accent={balanceColor} label="Balance" value={money(summary.balance)} hint={compared(comparison?.balance ?? 0, delta?.balance ?? 0)} />
            </View>

            <TouchableOpacity
              onPress={() => setFormOpen((open) => !open)}
              style={styles.formToggle}
            >
              <Text style={{ color: colors.Griss50, fontFamily: fonts.Inter.SemiBold, fontSize: 16 }}>Registrar gasto</Text>
              {formOpen
                ? <ChevronUp size={18} color={colors.gris300} strokeWidth={2.25} />
                : <ChevronDown size={18} color={colors.gris300} strokeWidth={2.25} />}
            </TouchableOpacity>

            {formOpen ? (
              <AppCard style={styles.formCard}>
                <FilterChips
                  selected={form.categoria}
                  onSelect={(id) => setForm((prev) => ({ ...prev, categoria: id as ExpenseCategory }))}
                  options={[
                    { id: 'nomina', label: 'Nómina' },
                    { id: 'gasolina', label: 'Gasolina' },
                    { id: 'varios', label: 'Varios' },
                  ]}
                />
                <View style={{ marginTop: 8 }}>
                  <FilterChips
                    selected={form.tipo}
                    onSelect={(id) => setForm((prev) => ({ ...prev, tipo: id as ExpenseType, periodicidad: id === 'recurrente' ? (prev.periodicidad || 'mensual') : null }))}
                    options={[
                      { id: 'ocasional', label: 'Ocasional' },
                      { id: 'recurrente', label: 'Recurrente' },
                    ]}
                  />
                </View>
                <TextInput
                  placeholder="Monto"
                  placeholderTextColor={colors.gris300}
                  keyboardType="decimal-pad"
                  value={amountText}
                  onChangeText={setAmountText}
                  style={fieldStyle}
                />
                <TextInput
                  placeholder="Fecha YYYY-MM-DD"
                  placeholderTextColor={colors.gris300}
                  value={form.fecha}
                  onChangeText={(value) => setForm((prev) => ({ ...prev, fecha: value }))}
                  style={fieldStyle}
                />
                <TextInput
                  placeholder="Descripción"
                  placeholderTextColor={colors.gris300}
                  value={form.descripcion}
                  onChangeText={(value) => setForm((prev) => ({ ...prev, descripcion: value }))}
                  style={fieldStyle}
                />
                {form.tipo === 'recurrente' ? (
                  <TextInput
                    placeholder="Periodicidad, por ejemplo mensual"
                    placeholderTextColor={colors.gris300}
                    value={form.periodicidad || ''}
                    onChangeText={(value) => setForm((prev) => ({ ...prev, periodicidad: value }))}
                    style={fieldStyle}
                  />
                ) : null}
                <TouchableOpacity
                  disabled={submitting}
                  onPress={() => { handleSubmit().catch(console.log) }}
                  style={[styles.saveButton, { backgroundColor: colors.Morado600, opacity: submitting ? 0.6 : 1 }]}
                >
                  <Text style={{ color: '#FFFFFF', fontFamily: fonts.Inter.SemiBold, fontSize: 16 }}>
                    {submitting ? 'Guardando…' : 'Guardar gasto'}
                  </Text>
                </TouchableOpacity>
              </AppCard>
            ) : null}

            <View style={styles.sectionGap}>
              <SearchInput
                value={searchText}
                placeholder="Buscar por descripción o categoría"
                onChangeText={setSearchText}
              />
              <FilterChips
                selected={query.category ?? ''}
                onSelect={(id) => setQuery((prev: ExpensesQueryParams) => ({ ...prev, category: id as ExpensesQueryParams['category'] }))}
                options={[
                  { id: '', label: 'Todas' },
                  { id: 'nomina', label: 'Nómina' },
                  { id: 'gasolina', label: 'Gasolina' },
                  { id: 'varios', label: 'Varios' },
                ]}
              />
              <FilterChips
                selected={query.type ?? ''}
                onSelect={(id) => setQuery((prev: ExpensesQueryParams) => ({ ...prev, type: id as ExpensesQueryParams['type'] }))}
                options={[
                  { id: '', label: 'Todos' },
                  { id: 'recurrente', label: 'Recurrentes' },
                  { id: 'ocasional', label: 'Ocasionales' },
                ]}
              />
              <View style={styles.kpiRow}>
                <KpiCard style={styles.kpiCompact} accent={accent} label="Cargados" value={String(items.length)} hint={`Total: ${total}`} />
                <KpiCard style={styles.kpiCompact} accent={expenseColor} label="Recurrentes" value={String(kpis.recurrentes)} />
                <KpiCard style={styles.kpiCompact} accent={incomeColor} label="Ocasionales" value={String(kpis.ocasionales)} />
              </View>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.itemPad}>
            <AppCard>
              <View style={styles.cardRow}>
                <View style={styles.cardText}>
                  <Text style={{ color: colors.Griss50, fontFamily: fonts.Inter.SemiBold, fontSize: 16 }} numberOfLines={1}>
                    {categoryLabel(item.categoria)}
                  </Text>
                  <Text style={{ color: colors.gris300, fontFamily: fonts.Inter.Regular, fontSize: 13, marginTop: 2 }}>
                    {item.tipo === 'recurrente' ? 'Recurrente' : 'Ocasional'}
                    {item.tipo === 'recurrente' ? `, ${item.periodicidad || 'mensual'}` : ''}
                  </Text>
                </View>
                {item.status === 'activo' ? (
                  <TouchableOpacity
                    onPress={() => { handleCancelExpense(item).catch(console.log) }}
                    hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                    style={[styles.deleteBtn, { backgroundColor: `${expenseColor}16` }]}
                  >
                    <Trash2 size={16} color={expenseColor} strokeWidth={2.25} />
                  </TouchableOpacity>
                ) : (
                  <Text style={{ color: colors.gris300, fontFamily: fonts.Inter.Medium, fontSize: 12 }}>Cancelado</Text>
                )}
              </View>
              <Text style={{ color: expenseColor, fontFamily: fonts.Inter.SemiBold, fontSize: 22, marginTop: 12 }}>
                {money(item.monto)}
              </Text>
              <Text style={{ color: colors.Griss50, fontFamily: fonts.Inter.Regular, fontSize: 14, marginTop: 6 }}>
                {item.descripcion || 'Sin descripción'}
              </Text>
              <Text style={{ color: colors.gris300, fontFamily: fonts.Inter.Regular, fontSize: 13, marginTop: 4 }}>
                {item.fecha}
              </Text>
            </AppCard>
          </View>
        )}
        ListFooterComponent={loadingMore ? <Text style={[styles.loadMore, { color: colors.gris300 }]}>Cargando más...</Text> : null}
        ListEmptyComponent={!loading ? <EmptyState title="Sin gastos registrados." subtitle="Registra un gasto para ver el seguimiento." /> : null}
      />
      <Loading loading={loading && items.length === 0} />
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  listContent: {},
  headerPad: { paddingHorizontal: 16, paddingTop: 14 },
  periodRow: { flexDirection: 'row', gap: 8 },
  periodButton: { flex: 1, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 6 },
  sectionGap: { marginTop: 12 },
  help: { fontSize: 13, marginTop: 12 },
  kpiStack: { marginTop: 16, marginBottom: 8, gap: 8 },
  kpiFull: { width: '100%', marginBottom: 0 },
  formToggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, paddingVertical: 8 },
  formCard: { marginTop: 4 },
  saveButton: { marginTop: 14, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  kpiRow: { flexDirection: 'row', gap: 8, marginTop: 12, marginBottom: 4 },
  kpiCompact: { flex: 1, width: '30%', marginBottom: 0 },
  itemPad: { paddingHorizontal: 16, marginTop: 12 },
  cardRow: { flexDirection: 'row', alignItems: 'center' },
  cardText: { flex: 1, paddingRight: 8 },
  deleteBtn: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  loadMore: { textAlign: 'center', marginVertical: 14, fontSize: 12 },
})

export default Expenses
