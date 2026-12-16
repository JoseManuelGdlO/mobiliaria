import React from 'react'
import { Pressable, StyleSheet } from 'react-native'
import { X } from 'lucide-react-native'
import { useTheme } from '@hooks/useTheme'

const ModalCloseButton = ({ onPress }: { onPress: () => void }): JSX.Element => {
  const { colors } = useTheme()

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Cerrar"
      hitSlop={8}
      style={[styles.button, { backgroundColor: `${colors.Griss50}14` }]}
    >
      <X size={20} color={colors.Griss50} strokeWidth={2.25} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

export default ModalCloseButton
