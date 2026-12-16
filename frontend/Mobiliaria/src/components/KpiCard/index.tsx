import AppCard from '@components/AppCard'
import { useTheme } from '@hooks/useTheme'
import React from 'react'
import { StyleSheet, Text, View, ViewStyle } from 'react-native'
import { useLayoutMetrics } from '@theme/layout'

interface KpiCardProps {
  label: string
  value: string
  hint?: string
  accent?: string
  style?: ViewStyle
}

const KpiCard = ({ label, value, hint, accent, style }: KpiCardProps): JSX.Element => {
  const { colors, fonts } = useTheme()
  const { isTablet } = useLayoutMetrics()
  const valueColor = accent ?? colors.Morado100
  return (
    <AppCard
      style={[
        styles.card,
        isTablet && styles.cardTablet,
        accent != null && { backgroundColor: `${accent}18`, borderColor: `${accent}55` },
        style,
      ]}
    >
      {accent != null ? <View style={[styles.accentBar, { backgroundColor: accent }]} /> : null}
      <Text style={{ color: colors.gris300, fontFamily: fonts.Inter.Regular, fontSize: 11 }}>{label}</Text>
      <Text style={{ color: valueColor, fontFamily: fonts.Inter.SemiBold, fontSize: 20, marginTop: 4 }}>{value}</Text>
      {hint != null && hint.length > 0 ? (
        <View style={{ marginTop: 4 }}>
          <Text style={{ color: colors.gris300, fontFamily: fonts.Inter.Regular, fontSize: 11 }}>{hint}</Text>
        </View>
      ) : null}
    </AppCard>
  )
}

const styles = StyleSheet.create({
  accentBar: {
    height: 4,
    width: 28,
    borderRadius: 2,
    marginBottom: 8,
  },
  card: {
    width: '48%',
    marginBottom: 10,
  },
  cardTablet: {
    width: '31.5%',
  },
})

export default KpiCard
