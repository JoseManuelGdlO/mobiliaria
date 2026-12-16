import { useTheme } from '@hooks/useTheme'
import React from 'react'
import { StyleSheet, Text, View } from 'react-native'

interface StatusBadgeProps {
  status: 'paid' | 'pending' | 'partial'
}

const statusLabel = {
  paid: 'Liquidado',
  pending: 'Pendiente',
  partial: 'Parcial',
}

const StatusBadge = ({ status }: StatusBadgeProps): JSX.Element => {
  const { colors, fonts, mode } = useTheme()
  const paidText = mode === 'light' ? colors.success500 : colors.exito400
  const pendingText = mode === 'light' ? colors.error400 : colors.red
  const partialText = mode === 'light' ? colors.Morado600 : colors.Morado100

  const styleByStatus = {
    paid: { bg: `${paidText}18`, border: `${paidText}55`, text: paidText },
    pending: { bg: `${pendingText}16`, border: `${pendingText}55`, text: pendingText },
    partial: { bg: `${partialText}18`, border: `${partialText}55`, text: partialText },
  }[status]

  return (
    <View style={[styles.badge, { backgroundColor: styleByStatus.bg, borderColor: styleByStatus.border }]}>
      <Text style={{ color: styleByStatus.text, fontFamily: fonts.Inter.SemiBold, fontSize: 11 }}>
        {statusLabel[status]}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    alignSelf: 'flex-start',
  },
})

export default StatusBadge
