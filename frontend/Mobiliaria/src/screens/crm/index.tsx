import AppCard from '@components/AppCard'
import KpiCard from '@components/KpiCard'
import { useTheme } from '@hooks/useTheme'
import { IPayments } from '@interfaces/payments'
import Clients from '@screens/clients/clients'
import Payments from '@screens/payments'
import * as paymentService from '@services/payments'
import { Banknote, Users } from 'lucide-react-native'
import React, { useEffect, useMemo, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import useReduxUser from '@hooks/useReduxUser'
import { canAccess } from '@utils/permissions'
import { useLayoutMetrics } from '@theme/layout'

type CrmTab = 'seguimiento' | 'clientes' | 'pagos'

const CRM = (): JSX.Element => {
  const { colors, fonts, mode } = useTheme()
  const pendingColor = mode === 'light' ? colors.error400 : colors.red
  const paidColor = mode === 'light' ? colors.success500 : colors.exito400
  const balanceColor = mode === 'light' ? colors.Morado600 : colors.Morado100
  const contactColor = mode === 'light' ? colors.primario500 : colors.primario300
  const insets = useSafeAreaInsets()
  const { contentHorizontalPadding } = useLayoutMetrics()
  const page = colors.DarkViolet300
  const strip = mode === 'light' ? '#E3E7F0' : '#12141C'
  const { user } = useReduxUser()
  const canSeeFinance = canAccess(user?.rol_usuario, 'finance')
  const [activeTab, setActiveTab] = useState<CrmTab>('seguimiento')
  const [snapshot, setSnapshot] = useState<IPayments[]>([])

  useEffect(() => {
    if (!canSeeFinance) {
      setSnapshot([])
      return
    }

    paymentService.getPayments({ page: 1, pageSize: 20 }).then((response) => {
      setSnapshot(response.items)
    }).catch(console.log)
  }, [canSeeFinance])

  const kpis = useMemo(() => {
    const pending = snapshot.filter((item) => Number(item.pagado_evento) !== 1)
    const dueThisPage = pending.reduce((acc, item) => acc + Number(item.saldo ?? 0), 0)
    const paid = snapshot.filter((item) => Number(item.pagado_evento) === 1).length
    return { pending: pending.length, paid, dueThisPage }
  }, [snapshot])

  const renderBody = (): JSX.Element => {
    if (activeTab === 'clientes') return <Clients />
    if (activeTab === 'pagos' && canSeeFinance) return <Payments />

    return (
      <ScrollView
        style={styles.body}
        contentContainerStyle={[styles.overviewWrap, { paddingHorizontal: contentHorizontalPadding, paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.title, { color: colors.Griss50, fontFamily: fonts.Inter.SemiBold }]}>
          Seguimiento diario CRM
        </Text>
        <Text style={[styles.subtitle, { color: colors.gris300, fontFamily: fonts.Inter.Regular }]}>
          Prioriza cobranza y contacto de clientes desde un solo módulo.
        </Text>
        <View style={styles.kpiStack}>
          <KpiCard style={styles.kpiFull} accent={pendingColor} label='Pendientes' value={String(kpis.pending)} />
          <KpiCard style={styles.kpiFull} accent={paidColor} label='Pagados' value={String(kpis.paid)} />
          <KpiCard style={styles.kpiFull} accent={balanceColor} label='Saldo visible' value={`$${kpis.dueThisPage.toFixed(2)}`} hint='Basado en la carga inicial' />
        </View>
        <AppCard style={styles.actionsCard}>
          <Text style={{ color: colors.Griss50, fontFamily: fonts.Inter.SemiBold, fontSize: 15 }}>Acciones rápidas</Text>
          <View style={styles.quickActions}>
            {canSeeFinance && (
              <TouchableOpacity
                onPress={() => setActiveTab('pagos')}
                style={[styles.quickButton, { backgroundColor: `${pendingColor}16` }]}
              >
                <Banknote size={18} color={pendingColor} strokeWidth={2.25} />
                <Text style={[styles.quickLabel, { color: pendingColor, fontFamily: fonts.Inter.SemiBold }]}>Ver pagos pendientes</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              onPress={() => setActiveTab('clientes')}
              style={[styles.quickButton, { backgroundColor: `${contactColor}18` }]}
            >
              <Users size={18} color={contactColor} strokeWidth={2.25} />
              <Text style={[styles.quickLabel, { color: contactColor, fontFamily: fonts.Inter.SemiBold }]}>Contactar clientes</Text>
            </TouchableOpacity>
          </View>
        </AppCard>
      </ScrollView>
    )
  }

  const tabs: { id: CrmTab, label: string }[] = [
    { id: 'seguimiento', label: 'Seguimiento' },
    { id: 'clientes', label: 'Clientes' },
    { id: 'pagos', label: 'Pagos' },
  ].filter((tab) => (tab.id === 'pagos' ? canSeeFinance : true))

  return (
    <View style={[styles.root, { backgroundColor: page }]}>
      <View style={[styles.strip, { backgroundColor: strip }]}>
        {tabs.map((tab) => {
          const active = activeTab === tab.id
          return (
            <Pressable
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[styles.tab, active ? { backgroundColor: page } : { backgroundColor: 'transparent' }]}
            >
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: active ? fonts.Inter.SemiBold : fonts.Inter.Medium,
                  fontSize: 14,
                  color: active ? colors.Griss50 : colors.gris300,
                }}
              >
                {tab.label}
              </Text>
            </Pressable>
          )
        })}
      </View>
      <View style={styles.body}>{renderBody()}</View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  strip: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 10, paddingTop: 10, gap: 6 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 11, paddingHorizontal: 8, borderTopLeftRadius: 14, borderTopRightRadius: 14 },
  body: { flex: 1 },
  overviewWrap: { paddingTop: 12 },
  title: { fontSize: 18 },
  subtitle: { fontSize: 13, marginTop: 5 },
  kpiStack: { marginTop: 14, marginBottom: 16, gap: 8 },
  kpiFull: { width: '100%', marginBottom: 0 },
  actionsCard: { marginTop: 0 },
  quickActions: { marginTop: 12, gap: 8 },
  quickButton: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 12 },
  quickLabel: { fontSize: 14 },
})

export default CRM
