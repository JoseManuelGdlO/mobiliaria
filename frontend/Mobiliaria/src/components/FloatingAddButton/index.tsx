import React from 'react'
import { Platform, Pressable, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Plus } from 'lucide-react-native'
import { useTheme } from '@hooks/useTheme'
import { useLayoutMetrics } from '@theme/layout'
import { FLOATING_TAB_BAR_HEIGHT } from '@navigation/FooterMenu/FloatingTabBar'

const FloatingAddButton = ({
  onPress,
  accessibilityLabel,
}: {
  onPress: () => void
  accessibilityLabel: string
}): JSX.Element => {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const { isTablet } = useLayoutMetrics()
  const pillHeight = isTablet ? 80 : FLOATING_TAB_BAR_HEIGHT
  const bottom = Math.max(insets.bottom, 12) + 4 + pillHeight + 14

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.button,
        {
          bottom,
          backgroundColor: colors.Morado600,
        },
      ]}
    >
      <Plus size={30} color="#FFFFFF" strokeWidth={2.25} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: 18,
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#580CC7',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
      },
      android: { elevation: 8 },
    }),
  },
})

export default FloatingAddButton
