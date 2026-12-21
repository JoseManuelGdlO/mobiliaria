import React from 'react'
import { Text, View } from 'react-native'
import { CircleAlert, CircleHelp } from 'lucide-react-native'
import AppModal from '@components/AppModal'
import ModalActions from '@components/ModalActions'
import { useTheme } from '@hooks/useTheme'

export type ConfirmDialogTone = 'default' | 'danger'

export interface ConfirmDialogProps {
  open: boolean
  /** Título corto (ej. «Eliminar evento»). */
  headline?: string
  /** Texto explicativo; si no se envía, se usa un mensaje genérico. */
  title?: string
  notsure: () => void
  sure: () => void
  confirmLabel?: string
  cancelLabel?: string
  /** danger = acción destructiva (botón de confirmar en rojo). */
  tone?: ConfirmDialogTone
  /** Dentro de un modal ya abierto. Un segundo Modal en iOS no se muestra y traba el scroll. */
  embedded?: boolean
}

/**
 * Confirmación con AppModal y tipografía del tema (alineado con el resto de la app).
 */
const ConfirmDialog = ({
  open,
  notsure,
  sure,
  title,
  headline = 'Confirmar',
  confirmLabel = 'Sí, continuar',
  cancelLabel = 'No, volver',
  tone = 'default',
  embedded = false,
}: ConfirmDialogProps): JSX.Element => {
  const { fonts, colors } = useTheme()

  const message =
    title ??
    '¿Estás seguro de que deseas continuar? Esta acción puede afectar los datos mostrados.'

  const isDanger = tone === 'danger'
  const iconBg = isDanger ? `${colors.red}28` : `${colors.Morado600}33`
  const StatusIcon = isDanger ? CircleAlert : CircleHelp
  const iconColor = isDanger ? colors.red : colors.Morado100

  const card = (
      <View style={{ paddingHorizontal: 22, paddingTop: 22, paddingBottom: 20 }}>
        <View style={{ alignItems: 'center', marginBottom: 16 }}>
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              backgroundColor: iconBg,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: isDanger ? `${colors.red}44` : `${colors.Morado100}44`,
            }}
          >
            <StatusIcon size={30} color={iconColor} strokeWidth={2} />
          </View>
        </View>
        <Text
          style={{
            fontFamily: fonts.Inter.SemiBold,
            fontSize: 20,
            color: colors.Griss50,
            textAlign: 'center',
            letterSpacing: 0.2,
          }}
        >
          {headline}
        </Text>
        <Text
          style={{
            fontFamily: fonts.Inter.Regular,
            fontSize: 15,
            color: colors.gris300,
            lineHeight: 22,
            textAlign: 'center',
            marginTop: 10,
          }}
        >
          {message}
        </Text>
        <View style={{ marginTop: 22 }}>
          <ModalActions
            cancelLabel={cancelLabel}
            confirmLabel={confirmLabel}
            onCancel={notsure}
            onConfirm={sure}
            tone={tone}
          />
        </View>
      </View>
  )

  if (embedded) {
    return (
      <View
        style={{
          borderRadius: 20,
          overflow: 'hidden',
          backgroundColor: colors.background_parts.card,
          borderWidth: 1,
          borderColor: `${colors.Griss50}22`,
        }}
      >
        {card}
      </View>
    )
  }

  return (
    <AppModal visible={open} onRequestClose={notsure} animationType="fade" dismissOnBackdropPress>
      {card}
    </AppModal>
  )
}

export default ConfirmDialog
