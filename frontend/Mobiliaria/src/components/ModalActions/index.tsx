import React from 'react'
import { Text, TouchableOpacity, View, ViewStyle } from 'react-native'
import { useTheme } from '@hooks/useTheme'

const LABEL_ON_SOLID = '#FFFFFF'
const INK_ON_LIGHT = '#1A1D27'

type ModalButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'dangerOutline'

interface ModalButtonProps {
  label: string
  onPress: () => void
  variant?: ModalButtonVariant
  disabled?: boolean
  icon?: React.ReactNode
  style?: ViewStyle
}

export const ModalButton = ({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  icon,
  style,
}: ModalButtonProps): JSX.Element => {
  const { fonts, colors, mode } = useTheme()
  const ink = mode === 'light' ? INK_ON_LIGHT : '#F4F4F5'
  const onInk = mode === 'light' ? LABEL_ON_SOLID : INK_ON_LIGHT

  const palette = {
    primary: {
      backgroundColor: disabled ? colors.gray500 : ink,
      borderColor: 'transparent',
      borderWidth: 0,
      color: LABEL_ON_SOLID,
    },
    secondary: {
      backgroundColor: 'transparent',
      borderColor: ink,
      borderWidth: 1.5,
      color: ink,
    },
    ghost: {
      backgroundColor: 'transparent',
      borderColor: colors.gris300,
      borderWidth: 1.5,
      color: colors.gris300,
    },
    danger: {
      backgroundColor: disabled ? colors.gray500 : colors.red,
      borderColor: 'transparent',
      borderWidth: 0,
      color: LABEL_ON_SOLID,
    },
    dangerOutline: {
      backgroundColor: 'transparent',
      borderColor: mode === 'light' ? colors.red : '#FF9AA0',
      borderWidth: 1.5,
      color: mode === 'light' ? colors.red : '#FF9AA0',
    },
  }[variant]

  const labelColor = disabled
    ? INK_ON_LIGHT
    : variant === 'primary' && mode === 'dark'
      ? onInk
      : palette.color

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        {
          minHeight: 48,
          paddingVertical: 12,
          paddingHorizontal: 12,
          borderRadius: 14,
          borderWidth: palette.borderWidth,
          borderColor: palette.borderColor,
          backgroundColor: palette.backgroundColor,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
        },
        style,
      ]}
    >
      {icon}
      <Text
        numberOfLines={2}
        style={{
          fontFamily: fonts.Inter.SemiBold,
          fontSize: 14,
          color: labelColor,
          textAlign: 'center',
          marginLeft: icon ? 8 : 0,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  )
}

interface ModalActionsProps {
  cancelLabel: string
  confirmLabel: string
  onCancel: () => void
  onConfirm: () => void
  confirmDisabled?: boolean
  tone?: 'default' | 'danger'
}

const ModalActions = ({
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
  confirmDisabled = false,
  tone = 'default',
}: ModalActionsProps): JSX.Element => {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <ModalButton
        label={cancelLabel}
        onPress={onCancel}
        variant="ghost"
        style={{ flex: 1 }}
      />
      <ModalButton
        label={confirmLabel}
        onPress={onConfirm}
        variant={tone === 'danger' ? 'danger' : 'primary'}
        disabled={confirmDisabled}
        style={{ flex: 1.15 }}
      />
    </View>
  )
}

export default ModalActions
