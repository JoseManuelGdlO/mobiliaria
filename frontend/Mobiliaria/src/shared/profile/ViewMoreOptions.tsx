import React from 'react'
import { Banknote, ChartLine, Palette, Truck, Users } from 'lucide-react-native'
import { useTheme } from '@hooks/useTheme'
import useReduxUser from '@hooks/useReduxUser'
import { canAccess } from '@utils/permissions'

export interface Option {
    name: string
    icon?: JSX.Element
    navigate?: string
    customAction?: () => void
    params?: object
    modalRef?: any
}

const ICON_SIZE = 26

/**
 * Opciones del menú de ajustes.
 */
export const useViewMoreMenuOptions = (): Option[] => {
    const { colors } = useTheme()
    const { user } = useReduxUser()
    const c = colors.Morado100

    const options: Option[] = [
        {
            name: 'Estadísticas',
            icon: <ChartLine size={ICON_SIZE} color={c} strokeWidth={2} />,
            navigate: 'Estadisticas',
        },
        {
            name: 'CRM Clientes y pagos',
            icon: <Users size={ICON_SIZE} color={c} strokeWidth={2} />,
            navigate: 'CRM',
        },
        {
            name: 'Diseña tu evento',
            icon: <Palette size={ICON_SIZE} color={c} strokeWidth={2} />,
            navigate: 'DisenaEvento',
        },
        {
            name: 'Gastos y Finanzas',
            icon: <Banknote size={ICON_SIZE} color={c} strokeWidth={2} />,
            navigate: 'GastosFinanzas',
        },
        {
            name: 'Planeación de rutas',
            icon: <Truck size={ICON_SIZE} color={c} strokeWidth={2} />,
            navigate: 'PlaneacionRutas',
        },
    ]

    return options.filter((option) => {
        if (option.navigate === 'Estadisticas') return canAccess(user?.rol_usuario, 'statistics')
        if (option.navigate === 'GastosFinanzas') return canAccess(user?.rol_usuario, 'finance')
        if (option.navigate === 'PlaneacionRutas') return canAccess(user?.rol_usuario, 'workers')
        return true
    })
}
