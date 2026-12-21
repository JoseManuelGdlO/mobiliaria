import Loading from '@components/loading'
import AppCard from '@components/AppCard'
import EmptyState from '@components/EmptyState'
import { useTheme } from '@hooks/useTheme'
import { ClientsQueryParams, IClients } from '@interfaces/clients'
import { History, MessageCircle, Phone, Trash2, User } from 'lucide-react-native'
import React, { useMemo, useCallback, useEffect, useRef, useState } from 'react'
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Alert, Linking, RefreshControl } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import * as clientsService from '../../services/clients'
import SearchInput from '@components/SearchInput'
import KpiCard from '@components/KpiCard'
import { usePaginatedList } from '@hooks/usePaginatedList'
import { useLayoutMetrics } from '@theme/layout'

const Clients = (): JSX.Element => {
  const { fonts, colors, mode } = useTheme()
  const callColor = mode === 'light' ? colors.primario500 : colors.primario300
  const whatsappColor = mode === 'light' ? colors.success500 : colors.exito400
  const historyColor = mode === 'light' ? colors.Morado600 : colors.Morado100
  const deleteColor = mode === 'light' ? colors.error400 : '#FF9AA0'
  const loadedColor = mode === 'light' ? colors.Morado600 : colors.Morado100
  const phoneKpiColor = mode === 'light' ? colors.primario500 : colors.primario300
  const mailKpiColor = mode === 'light' ? colors.success500 : colors.exito400
  const insets = useSafeAreaInsets()
  const { contentHorizontalPadding } = useLayoutMetrics()
  const clientKey = useCallback((item: IClients) => item.id_cliente, [])
  const fetchClients = useCallback(async (params: ClientsQueryParams & { page: number, pageSize: number }) => {
    const response = await clientsService.getClients(params)
    return {
      items: response.items,
      hasMore: response.hasMore,
      total: response.total,
    }
  }, [])

  const { items, total, loading, refreshing, loadingMore, setQuery, onRefresh, onEndReached } = usePaginatedList<IClients, ClientsQueryParams>({
    initialQuery: { search: '' },
    fetchPage: fetchClients,
    getKey: clientKey,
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

  const keyExtractor = (item: IClients): string => String(item.id_cliente)

  const kpis = useMemo(() => ({
    loaded: items.length,
    withPhone: items.filter((item) => (item.telefono_cliente ?? '').trim().length > 0).length,
    withMail: items.filter((item) => (item.correo_cliente ?? '').trim().length > 0).length,
  }), [items])

  const onDelete = (item: IClients): void => {
    Alert.alert('Eliminar cliente', `¿Eliminar a ${item.nombre_cliente}?`, [
      { text: 'Conservar cliente', style: 'cancel' },
      {
        text: 'Sí, eliminar',
        style: 'destructive',
        onPress: () => {
          /* hook API cuando exista */
        },
      },
    ])
  }

  const callClient = async (phone?: string) => {
    const clean = (phone ?? '').replace(/\D/g, '')
    if (clean.length === 0) {
      Alert.alert('Sin teléfono', 'Este cliente no tiene teléfono registrado.')
      return
    }
    await Linking.openURL(`tel:${clean}`)
  }

  const sendWhatsApp = async (item: IClients) => {
    const clean = (item.telefono_cliente ?? '').replace(/\D/g, '')
    if (clean.length === 0) {
      Alert.alert('Sin teléfono', 'Este cliente no tiene teléfono registrado.')
      return
    }
    const text = encodeURIComponent(`Hola ${item.nombre_cliente}, te contactamos desde Mobiliaria para dar seguimiento a tu evento.`)
    await Linking.openURL(`https://wa.me/52${clean}?text=${text}`)
  }

  const renderItem = ({ item }: { item: IClients }): JSX.Element => {
    const phone = (item.telefono_cliente ?? '').trim()
    const mail = (item.correo_cliente ?? '').trim()
    return (
      <View style={[styles.itemPad, { paddingHorizontal: contentHorizontalPadding }]}>
        <AppCard>
          <View style={styles.row}>
            <View style={[styles.avatar, { backgroundColor: `${colors.Morado600}18` }]}>
              <User size={22} color={mode === 'light' ? colors.Morado600 : colors.Morado100} strokeWidth={2} />
            </View>
            <View style={styles.textBlock}>
              <Text style={[styles.title, { color: colors.Griss50, fontFamily: fonts.Inter.SemiBold }]} numberOfLines={1}>
                {item.nombre_cliente}
              </Text>
              <Text style={[styles.meta, { color: colors.gris300, fontFamily: fonts.Inter.Regular }]} numberOfLines={1}>
                {phone.length > 0 ? phone : 'Sin teléfono'}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => onDelete(item)}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              style={[styles.deleteBtn, { backgroundColor: `${deleteColor}16` }]}
            >
              <Trash2 size={16} color={deleteColor} strokeWidth={2.25} />
            </TouchableOpacity>
          </View>
          <View style={[styles.mailBlock, { borderTopColor: `${colors.Griss50}18` }]}>
            <Text style={[styles.small, { color: colors.gris300, fontFamily: fonts.Inter.Regular }]}>Correo</Text>
            <Text style={[styles.mail, { color: colors.Griss50, fontFamily: fonts.Inter.Medium }]} numberOfLines={2}>
              {mail.length > 0 ? mail : 'Sin correo'}
            </Text>
          </View>
          <View style={styles.actionsRow}>
            <TouchableOpacity
              onPress={() => { callClient(item.telefono_cliente).catch(() => Alert.alert('Error', 'No se pudo abrir el marcador.')) }}
              style={[styles.action, styles.actionQuarter, { backgroundColor: `${callColor}18` }]}
            >
              <Phone size={18} color={callColor} strokeWidth={2.25} />
              <Text style={[styles.actionLabel, { color: callColor, fontFamily: fonts.Inter.SemiBold }]} numberOfLines={1}>Llamar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => { sendWhatsApp(item).catch(() => Alert.alert('Error', 'No se pudo abrir WhatsApp.')) }}
              style={[styles.action, styles.actionHalf, { backgroundColor: `${whatsappColor}18` }]}
            >
              <MessageCircle size={18} color={whatsappColor} strokeWidth={2.25} />
              <Text style={[styles.actionLabel, styles.actionLabelInline, { color: whatsappColor, fontFamily: fonts.Inter.SemiBold }]} numberOfLines={1}>WhatsApp</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => Alert.alert('Historial', 'Próximamente: historial de eventos del cliente.')}
              style={[styles.action, styles.actionQuarter, { backgroundColor: `${historyColor}18` }]}
            >
              <History size={18} color={historyColor} strokeWidth={2.25} />
              <Text style={[styles.actionLabel, { color: historyColor, fontFamily: fonts.Inter.SemiBold }]} numberOfLines={1}>Historial</Text>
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
              placeholder='Buscar por nombre, teléfono o correo'
              onChangeText={setSearchText}
            />
            <View style={styles.kpiRow}>
              <KpiCard style={styles.kpi} accent={loadedColor} label='Cargados' value={String(kpis.loaded)} hint={`Total: ${total}`} />
              <KpiCard style={styles.kpi} accent={phoneKpiColor} label='Con teléfono' value={String(kpis.withPhone)} />
              <KpiCard style={styles.kpi} accent={mailKpiColor} label='Con correo' value={String(kpis.withMail)} />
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
          !loading ? <EmptyState title="No hay clientes cargados." subtitle="Agrega clientes desde tu flujo habitual." /> : null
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
  kpiRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  kpi: { flex: 1, width: '30%', marginBottom: 0 },
  itemPad: { paddingHorizontal: 16, marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  textBlock: { flex: 1, paddingLeft: 12, paddingRight: 8 },
  deleteBtn: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 16 },
  meta: { fontSize: 13, marginTop: 2 },
  mailBlock: { marginTop: 14, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth },
  small: { fontSize: 11 },
  mail: { fontSize: 14, marginTop: 3 },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
  action: { alignItems: 'center', justifyContent: 'center', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 4 },
  actionQuarter: { flex: 1 },
  actionHalf: { flex: 2, flexDirection: 'row', gap: 6 },
  actionLabel: { fontSize: 11, marginTop: 4 },
  actionLabelInline: { marginTop: 0 },
  loadMore: { textAlign: 'center', marginVertical: 14, fontSize: 12 },
})

export default Clients
