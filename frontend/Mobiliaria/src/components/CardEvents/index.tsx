/* eslint-disable @typescript-eslint/naming-convention */
import { View, Text } from 'react-native'
import React from 'react'
import _styles from './styles'
import { useTheme } from '@hooks/useTheme'
import { TouchableRipple } from 'react-native-paper'
import { Bookmark, BookOpen, Truck, Users } from 'lucide-react-native'
import { NavigationScreens } from '@interfaces/navigation'
import { useNavigation } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'

interface Props {
  data: any
}

const CardEvents = ({
  data,
}: Props): JSX.Element => {
  const navigation = useNavigation<StackNavigationProp<NavigationScreens>>()
  const { colors, mode } = useTheme()
  const styles = _styles()
  const iconMuted = colors.gris300
  const paid = data.pagado_evento === 1
  const timeStr = `${data.hora_envio_evento.split(':')[0]}:${data.hora_envio_evento.split(':')[1]}`

  return (
    <TouchableRipple
      borderless={false}
      rippleColor={`${colors.Morado100}33`}
      onPress={() => {
        navigation.navigate('EventDetail', { id: data.id_evento })
      }}
      style={styles.rippleContainer}
    >
      <View style={styles.container}>
        <View style={styles.topRow}>
          <View style={styles.iconWrap}>
            <Users size={22} color={colors.Morado100} strokeWidth={2} />
          </View>
          <View style={styles.titleBlock}>
            <Text style={styles.title} numberOfLines={2}>
              {data.nombre_titular_evento}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </View>

        <View style={styles.metaRow}>
          <BookOpen size={16} color={iconMuted} strokeWidth={2} />
          <Text style={styles.address} numberOfLines={3}>
            {data.direccion_evento}
          </Text>
        </View>

        {Boolean(data.repartidor_nombre) && (
          <View style={[styles.metaRow, { marginTop: 6 }]}>
            <Truck size={16} color={iconMuted} strokeWidth={2} />
            <Text style={styles.address} numberOfLines={1}>
              {String(data.repartidor_nombre)}
            </Text>
          </View>
        )}

        <View style={styles.footerRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Bookmark size={16} color={iconMuted} strokeWidth={2} />
            <Text style={styles.timeText}>{timeStr}</Text>
          </View>
          <View
            style={[
              styles.badge,
              {
                backgroundColor: paid ? `${colors.exito500}2E` : `${colors.red}2E`,
              },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                { color: paid ? colors.exito400 : mode === 'light' ? colors.red : '#FF9AA0' },
              ]}
            >
              {paid ? 'Pagado' : 'Pendiente'}
            </Text>
          </View>
        </View>
      </View>
    </TouchableRipple>
  )
}

export default CardEvents
