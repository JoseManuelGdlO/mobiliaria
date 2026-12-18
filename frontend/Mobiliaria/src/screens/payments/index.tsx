import Loading from '@components/loading'
import AppCard from '@components/AppCard'
import EmptyState from '@components/EmptyState'
import { useTheme } from '@hooks/useTheme'
import { IPayments, PaymentsQueryParams } from '@interfaces/payments'
import { Banknote, CirclePlus, FileText, MessageCircle } from 'lucide-react-native'
import React, { useMemo, useCallback, useEffect, useRef, useState } from 'react'
import { View, Text, FlatList, StyleSheet, RefreshControl, Linking, Alert, TouchableOpacity } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import * as paymentService from '../../services/payments'
import { useNavigation } from '@react-navigation/native'
import { NavigationScreens } from '@interfaces/navigation'
import { StackNavigationProp } from '@react-navigation/stack'
import SearchInput from '@components/SearchInput'
import FilterChips from '@components/FilterChips'
import KpiCard from '@components/KpiCard'
import StatusBadge from '@components/StatusBadge'
import { usePaginatedList } from '@hooks/usePaginatedList'
import { useLayoutMetrics } from '@theme/layout'

const Payments = (): JSX.Element => {
  const { fonts, colors, mode } = useTheme()
  const detailColor = mode === 'light' ? colors.Morado600 : colors.Morado100
  const registerColor = mode === 'light' ? colors.primario500 : colors.primario300
  const remindColor = mode === 'light' ? colors.success500 : colors.exito400
  const loadedColor = mode === 'light' ? colors.Morado600 : colors.Morado100
  const pendingColor = mode === 'light' ? colors.error400 : colors.red
  const balanceColor = mode === 'light' ? colors.primario500 : colors.primario300
  const insets = useSafeAreaInsets()
  const { contentHorizontalPadding } = useLayoutMetrics()
  const navigation = useNavigation<StackNavigationProp<NavigationScreens>>()
  const paymentKey = useCallback((item: IPayments) => item.id_evento, [])
  const fetchPayments = useCallback(async (params: PaymentsQueryParams & { page: number, pageSize: number }) => {
    const response = await paymentService.getPayments(params)
    return {
      items: response.items,
      hasMore: response.hasMore,
      total: response.total,
    }
  }, [])

  const { items, query, total, loading, refreshing, loadingMore, setQuery, onRefresh, onEndReached } = usePaginatedList<IPayments, PaymentsQueryParams>({
    initialQuery: { search: '', status: '' },
    fetchPage: fetchPayments,
    getKey: paymentKey,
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

  const keyExtractor = (item: IPayments, index: number): string =>
    item.id_evento != null ? String(item.id_evento) : `p-${index}`

  const kpis = useMemo(() => {
    const pending = items.filter((item) => Number(item.pagado_evento) !== 1)
    const paid = items.filter((item) => Number(item.pagado_evento) === 1)
    const pendingAmount = pending.reduce((acc, item) => acc + Number(item.saldo ?? 0), 0)
    return {
      pendingCount: pending.length,
      paidCount: paid.length,
      pendingAmount,
    }
  }, [items])

  const getStatus = (item: IPayments): 'paid' | 'pending' | 'partial' => {
    if (Number(item.pagado_evento) === 1) return 'paid'
    if (Number(item.anticipo ?? 0) > 0 && Number(item.saldo ?? 0) > 0) return 'partial'
    return 'pending'
  }

  const sendReminder = async (item: IPayments) => {
    const phone = (item.telefono_titular_evento ?? '').replace(/\D/g, '')
    if (phone.length === 0) {
      Alert.alert('Sin teléfono', 'Este cliente no tiene teléfono para enviar recordatorio.')
      return
    }

    const message = encodeURIComponent(`Hola ${item.nombre_titular_evento}, te recordamos tu saldo pendiente de $${Number(item.saldo ?? 0).toFixed(2)} del evento "${item.nombre_evento}".`)
    await Linking.openURL(`https://wa.me/52${phone}?text=${message}`)
  }

  const renderItem = ({ item }: { item: IPayments }): JSX.Element => {
    return (
      <View style={[styles.itemPad, { paddingHorizontal: contentHorizontalPadding }]}>
        <AppCard>
          <View style={styles.row}>
            <View style={[styles.avatar, { backgroundColor: `${detailColor}18` }]}>
              <Banknote size={22} color={detailColor} strokeWidth={2} />
            </View>
            <View style={styles.textBlock}>
              <Text style={[styles.title, { color: colors.Griss50, fontFamily: fonts.Inter.SemiBold }]} numberOfLines={1}>
                {item.nombre_evento}
              </Text>
              <Text style={[styles.meta, { color: colors.gris300, fontFamily: fonts.Inter.Regular }]} numberOfLines={1}>
                {item.nombre_titular_evento} · {item.tipo_evento}
              </Text>
            </View>
            <StatusBadge status={getStatus(item)} />
          </View>
          <View style={[styles.amounts, { borderTopColor: `${colors.Griss50}18` }]}>
            <Text style={[styles.small, { color: colors.gris300, fontFamily: fonts.Inter.Regular }]}>Saldo pendiente</Text>
            <Text style={[styles.saldo, { color: detailColor, fontFamily: fonts.Inter.SemiBold }]}>
              ${Number(item.saldo ?? 0).toFixed(2)}
            </Text>
            <Text style={[styles.small, { color: colors.gris300, fontFamily: fonts.Inter.Regular }]}>
              Pagado ${Number(item.anticipo ?? 0).toFixed(2)} · Total ${Number(item.costo_total ?? 0).toFixed(2)}
            </Text>
            <Text style={[styles.date, { color: colors.Griss50, fontFamily: fonts.Inter.Medium }]}>
              {item.fecha_envio_evento?.split('T')[0] ?? 'Sin fecha'}
            </Text>
          </View>
          <View style={styles.actionsRow}>
            <TouchableOpacity
              onPress={() => navigation.navigate('EventDetail', { id: item.id_evento })}
              style={[styles.action, styles.actionQuarter, { backgroundColor: `${detailColor}18` }]}
            >
              <FileText size={18} color={detailColor} strokeWidth={2.25} />
              <Text style={[styles.actionLabel, { color: detailColor, fontFamily: fonts.Inter.SemiBold }]} numberOfLines={1}>Detalle</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => { sendReminder(item).catch(() => Alert.alert('Error', 'No se pudo abrir WhatsApp.')) }}
              style={[styles.action, styles.actionHalf, { backgroundColor: `${remindColor}18` }]}
            >
              <MessageCircle size={18} color={remindColor} strokeWidth={2.25} />
              <Text style={[styles.actionLabel, styles.actionLabelInline, { color: remindColor, fontFamily: fonts.Inter.SemiBold }]} numberOfLines={1}>Recordar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => Alert.alert('Registro de pago', 'Abre el detalle del evento para registrar abonos.')}
              style={[styles.action, styles.actionQuarter, { backgroundColor: `${registerColor}18` }]}
            >
              <CirclePlus size={18} color={registerColor} strokeWidth={2.25} />
              <Text style={[styles.actionLabel, { color: registerColor, fontFamily: fonts.Inter.SemiBold }]} numberOfLines={1}>Registrar</Text>
            </TouchableOpacity>
          </View>
        </AppCard>
      </View>
    )
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.DarkViolet300 }]}>
      <FlatList
        ListHeaderComponent={
          <View style={[styles.headerWrap, { paddingHorizontal: contentHorizontalPadding }]}>
            <SearchInput
              value={searchText}
              placeholder='Buscar por evento, cliente o teléfono'
              onChangeText={setSearchText}
            />
            <FilterChips
              selected={query.status ?? ''}
              onSelect={(id) => setQuery((prev: PaymentsQueryParams) => ({ ...prev, status: id as PaymentsQueryParams['status'] }))}
              options={[
                { id: '', label: 'Todos' },
                { id: 'pending', label: 'Pendientes' },
                { id: 'paid', label: 'Pagados' },
              ]}
            />
            <View style={styles.kpiStack}>
              <KpiCard style={styles.kpiFull} accent={loadedColor} label='Registros cargados' value={String(items.length)} hint={`Total: ${total}`} />
              <KpiCard style={styles.kpiFull} accent={pendingColor} label='Pendientes' value={String(kpis.pendingCount)} hint={`Pagados: ${kpis.paidCount}`} />
              <KpiCard style={styles.kpiFull} accent={balanceColor} label='Saldo visible' value={`$${kpis.pendingAmount.toFixed(2)}`} />
            </View>
          </View>
        }
        data={items}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { onRefresh().catch(console.log) }} tintColor={colors.Morado100} />}
        onEndReachedThreshold={0.4}
        onEndReached={() => { onEndReached().catch(console.log) }}
        ListFooterComponent={loadingMore ? <Text style={[styles.loadMore, { color: colors.gris300 }]}>Cargando más...</Text> : null}
        ListEmptyComponent={
          !loading ? (
            <EmptyState title="No hay pagos registrados en este momento." subtitle="Vuelve más tarde o sincroniza datos." />
          ) : null
        }
      />
      <Loading loading={loading && items.length === 0} />
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  listContent: {},
  headerWrap: { paddingTop: 12, paddingBottom: 4 },
  kpiStack: { marginTop: 4, marginBottom: 16, gap: 8 },
  kpiFull: { width: '100%', marginBottom: 0 },
  itemPad: { paddingHorizontal: 16, marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  textBlock: { flex: 1, paddingLeft: 12, paddingRight: 8 },
  title: { fontSize: 16 },
  meta: { fontSize: 13, marginTop: 2 },
  amounts: { marginTop: 14, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth },
  saldo: { fontSize: 22, marginTop: 2 },
  small: { fontSize: 12, marginTop: 4 },
  date: { fontSize: 13, marginTop: 6 },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
  action: { alignItems: 'center', justifyContent: 'center', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 4 },
  actionQuarter: { flex: 1 },
  actionHalf: { flex: 2, flexDirection: 'row', gap: 6 },
  actionLabel: { fontSize: 11, marginTop: 4 },
  actionLabelInline: { marginTop: 0 },
  loadMore: { textAlign: 'center', marginVertical: 14, fontSize: 12 },
})

export default Payments
