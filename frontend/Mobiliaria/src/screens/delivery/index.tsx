import { useTheme } from "@hooks/useTheme"
import { convertirEspLetra, mesEspanol } from "@utils/dateFormat"
import React, { useEffect } from "react"
import { FlatList, Platform, Text, TextInput, TouchableOpacity, View, PermissionsAndroid } from 'react-native'
import { ChevronDown, ChevronUp } from 'lucide-react-native'
import * as workersService from '@services/workers'
import Loading from "@components/loading"
import { IEventDelivery, IInvDelivery } from "@interfaces/event-delivery"
import PrimaryButton from "@components/PrimaryButton"
import AppCard from "@components/AppCard"
import messaging from '@react-native-firebase/messaging';
import useReduxUser from "@hooks/useReduxUser";
import Toast from "react-native-toast-message";
import * as authService from '../../services/auth';
import { Linking } from "react-native";
import { sendLocationWS } from "@utils/locationForegraund"


export interface IDays {
    date: string
    letter: string
    dayNumber: string
    month: string
    year: string
    requestdate: string
    selected: boolean
}

const Delivery = (): JSX.Element => {
    const [days, setDays] = React.useState<IDays[]>([])
    const [events, setEvents] = React.useState<IEventDelivery[]>([])
    const [loading, setLoading] = React.useState<boolean>(true)
    const [openId, setOpenId] = React.useState<number | null>(null)

    const { fonts, colors, layout, mode } = useTheme()
    const dayCardWidth = layout.isTablet ? 118 : (layout.width - 28) / 5
    const { user, token } = useReduxUser()

    const requestUserPermissions = async () => {

        try {
            if(Platform.OS === 'android') {
                await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
            }
            const authStatus = await messaging().requestPermission();
            const enabled =
            authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
            authStatus === messaging.AuthorizationStatus.PROVISIONAL;
    
            if (enabled) {
                console.log('Authorization status:', authStatus);
                getToken();
            }
        } catch (error) {
            console.log(error);
        }

    }

    const getToken = async () => {
        try {
            const token = await messaging().getToken();
            
            await messaging().subscribeToTopic(`company${user.id_empresa}`)
            const response = await authService.tokenUser(user.id_usuario, token)
            
        } catch (error) {
            console.log(error);
        }
    }

    const subscribeNotifications = async () => {
        messaging().onMessage(async remoteMessage => {
            const not = remoteMessage
            const title = `${not?.data?.nombre} agregó un nuevo evento`
            Toast.show({
                type: 'success',
                text1: title,
                text2: not.notification?.body,
                visibilityTime: 3000,
                autoHide: true
            })
        });

        messaging().setBackgroundMessageHandler(async remoteMessage => {
            console.log('Message handled in the background!', remoteMessage);
        });
    }   

    const getDates = () => {
        const days: IDays[] = []
        const date = new Date()
        let today = date.toString()
        let day1: IDays = { selected: false, date: '', letter: '', dayNumber: '', month: '', year: '', requestdate: '' }

        day1.date = today
        day1.letter = today.substr(0, 3)
        day1.letter = convertirEspLetra(day1.letter)
        day1.dayNumber = today.substr(8, 2)
        day1.month = today.substr(4, 3);
        day1.month = mesEspanol(day1.month)
        day1.year = today.substr(11, 4)
        day1.selected = true

        day1.requestdate = `${day1.year}-${day1.month}-${day1.dayNumber}`
        days.push(day1)
        getRequestDay(day1.requestdate)



        let day2: IDays = { selected: false, date: '', letter: '', dayNumber: '', month: '', year: '', requestdate: '' }

        today = new Date(date.setDate(date.getDate() + 1)).toString();


        day2.date = today
        day2.letter = today.substr(0, 3)
        day2.letter = convertirEspLetra(day2.letter)
        day2.dayNumber = today.substr(8, 2)
        day2.month = today.substr(4, 3);
        day2.month = mesEspanol(day2.month)
        day2.year = today.substr(11, 4)
        day2.selected = false

        day2.requestdate = `${day2.year}-${day2.month}-${day2.dayNumber}`

        days.push(day2)


        let day3: IDays = { selected: false, date: '', letter: '', dayNumber: '', month: '', year: '', requestdate: '' }
        today = new Date(date.setDate(date.getDate() + 1)).toString();

        day3.date = today
        day3.letter = today.substr(0, 3)
        day3.letter = convertirEspLetra(day3.letter)
        day3.dayNumber = today.substr(8, 2)
        day3.month = today.substr(4, 3);
        day3.month = mesEspanol(day3.month)
        day3.year = today.substr(11, 4)
        day3.selected = false

        day3.requestdate = `${day3.year}-${day3.month}-${day3.dayNumber}`

        days.push(day3)


        let day4: IDays = { selected: false, date: '', letter: '', dayNumber: '', month: '', year: '', requestdate: '' }
        today = new Date(date.setDate(date.getDate() + 1)).toString();

        day4.date = today
        day4.letter = today.substr(0, 3)
        day4.letter = convertirEspLetra(day4.letter)
        day4.dayNumber = today.substr(8, 2)
        day4.month = today.substr(4, 3);
        day4.month = mesEspanol(day4.month)
        day4.year = today.substr(11, 4)
        day4.selected = false

        day4.requestdate = `${day4.year}-${day4.month}-${day4.dayNumber}`

        days.push(day4)

        let day5: IDays = { selected: false, date: '', letter: '', dayNumber: '', month: '', year: '', requestdate: '' }
        today = new Date(date.setDate(date.getDate() + 1)).toString();

        day5.date = today
        day5.letter = today.substr(0, 3)
        day5.letter = convertirEspLetra(day5.letter)
        day5.dayNumber = today.substr(8, 2)
        day5.month = today.substr(4, 3);
        day5.month = mesEspanol(day5.month)
        day5.year = today.substr(11, 4)
        day5.selected = false

        day5.requestdate = `${day5.year}-${day5.month}-${day5.dayNumber}`

        days.push(day5)
        setDays(days)


    }

    const getRequestDay = async (requestdate: string) => {
        try {
            const response = await workersService.getEventsDelivery(requestdate)
            setEvents(response)

        } catch (error) {
            console.error(error);

        } finally {
            setLoading(false)
        }
    }

    const clickButtons = (day: IDays) => {
        const daysLocal: IDays[] = days
        for (const dayLocal of daysLocal) {
            if (day.dayNumber === dayLocal.dayNumber) {
                dayLocal.selected = true
            } else {
                dayLocal.selected = false
            }
        }

        setDays([...daysLocal])
        setOpenId(null)
        setLoading(true)
        getRequestDay(day.requestdate)
    }

    const keyExtractor = (item: IDays, index: number): string => item.dayNumber.toString() + index.toString()
    const keyEventExtractor = (item: any, index: number): string => item.id_evento.toString() + index.toString()

    const monthLabel = (month: string): string => {
        const names = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
        return names[Number(month) - 1] ?? ''
    }

    const renderItem = ({
        item,
    }: {
        item: IDays
        index: number
    }): JSX.Element => {
        return (
            <TouchableOpacity
                onPress={() => clickButtons(item)}
                activeOpacity={0.85}
                style={{ width: dayCardWidth, marginHorizontal: 2, paddingTop: 8 }}
            >
                <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 10, right: 10, zIndex: 2, flexDirection: 'row', justifyContent: 'space-between' }}>
                    {[0, 1, 2, 3].map((ring) => (
                        <View key={ring} style={{ width: 6, height: 16, borderRadius: 3, backgroundColor: '#1C1C1E' }} />
                    ))}
                </View>
                <View
                    style={{
                        borderRadius: 12,
                        overflow: 'hidden',
                        backgroundColor: '#FFFFFF',
                        borderWidth: item.selected ? 2 : 1,
                        borderColor: item.selected ? '#1A1A1A' : '#E4E4E7',
                        shadowColor: '#1A1A1A',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: item.selected ? 0.16 : 0.06,
                        shadowRadius: item.selected ? 5 : 3,
                        elevation: item.selected ? 3 : 1,
                    }}
                >
                    <View style={{ height: 26, backgroundColor: '#C23B3B', alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: '#FFFFFF', fontFamily: fonts.Inter.SemiBold, fontSize: 12 }}>
                            {monthLabel(item.month)}
                        </Text>
                    </View>
                    <View style={{ alignItems: 'center', paddingTop: 8, paddingBottom: 10 }}>
                        <Text style={{ color: '#1A1A1A', fontFamily: fonts.Inter.Medium, fontSize: 12 }}>{item.letter}</Text>
                        <Text style={{ color: '#1A1A1A', fontFamily: fonts.Inter.SemiBold, fontSize: 22, marginTop: 2 }}>
                            {item.dayNumber.trim()}
                        </Text>
                    </View>
                </View>
            </TouchableOpacity>
        )
    }

    const renderEventsItem = ({
        item,
    }: {
        item: IEventDelivery
        index: number
    }): JSX.Element => {
        const open = openId === item.id_evento
        const pickup = item.tipo_evento === 'recoleccion'
        const place = (item.direccion_evento ?? '').trim()
        const hour = pickup ? item.hora_recoleccion_evento : item.hora_envio_evento
        const accent = mode === 'light' ? colors.Morado600 : colors.Morado100
        const hourColor = mode === 'light' ? colors.Morado600 : colors.Morado100
        return (
            <View style={{ paddingHorizontal: 12, paddingBottom: 12 }}>
                <AppCard padding={16}>
                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => setOpenId(open ? null : item.id_evento)}
                    >
                        <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                            <View style={{ flex: 1, paddingRight: 8 }}>
                                <Text numberOfLines={1} style={{ color: colors.Griss50, fontFamily: fonts.Inter.SemiBold, fontSize: 18 }}>
                                    {item.nombre_titular_evento}
                                </Text>
                                <Text style={{ color: colors.gris300, fontFamily: fonts.Inter.Medium, fontSize: 12, marginTop: 10 }}>
                                    {pickup ? 'Recolección' : 'Envío'}
                                </Text>
                                <Text numberOfLines={open ? 3 : 1} style={{ color: colors.Griss50, fontFamily: fonts.Inter.Medium, fontSize: 15, marginTop: 2 }}>
                                    {place.length > 0 ? place : 'Sin dirección'}
                                </Text>
                                <Text style={{ color: hourColor, fontFamily: fonts.Inter.SemiBold, fontSize: 14, marginTop: 8 }}>
                                    {pickup ? 'Hora de recolección' : 'Hora de envío'} {hour}
                                </Text>
                            </View>
                            {open
                                ? <ChevronUp size={20} color={colors.gris300} strokeWidth={2.25} />
                                : <ChevronDown size={20} color={colors.gris300} strokeWidth={2.25} />}
                        </View>
                    </TouchableOpacity>
                    {open && (
                        <View>
                            <Text style={{ color: colors.gris300, fontFamily: fonts.Inter.Regular, fontSize: 13, marginTop: 14 }}>
                                {item.nombre_evento}
                            </Text>
                            <Text style={{ color: colors.gris300, fontFamily: fonts.Inter.Regular, fontSize: 13, marginTop: 4 }}>
                                {item.telefono_titular_evento}
                            </Text>
                            {(item.url ?? '').length > 0 && (
                                <TouchableOpacity onPress={() => { Linking.openURL(item.url).catch(console.log) }}>
                                    <Text numberOfLines={1} style={{ fontFamily: fonts.Inter.Medium, fontSize: 14, color: accent, marginTop: 8 }}>
                                        {item.url}
                                    </Text>
                                </TouchableOpacity>
                            )}
                            <FlatList
                                data={item.inventario}
                                style={{ flexGrow: 0, width: '100%', paddingTop: 12 }}
                                scrollEnabled={false}
                                renderItem={({
                                    item: piece,
                                }: {
                                    item: IInvDelivery
                                    index: number
                                }) => {
                                    return (
                                        <View style={{ flexDirection: 'row', width: '100%', justifyContent: 'space-between', paddingVertical: 6 }}>
                                            <Text numberOfLines={1} style={{ fontFamily: fonts.Inter.Regular, fontSize: 14, flex: 1, color: colors.Griss50 }}>{piece.nombre_mob}</Text>
                                            <Text style={{ fontFamily: fonts.Inter.SemiBold, fontSize: 14, color: colors.Griss50, marginLeft: 12 }}>{piece.ocupados}</Text>
                                        </View>
                                    )
                                }}
                                keyExtractor={(piece, pieceIndex) => pieceIndex.toString() + piece.id_mob.toString()}
                            />
                            <Text style={{ color: colors.Griss50, fontFamily: fonts.Inter.SemiBold, fontSize: 15, marginTop: 8 }}>Observaciones</Text>
                            <View style={{ borderWidth: 1, borderColor: `${colors.Griss50}22`, width: '100%', minHeight: 44, borderRadius: 12, marginTop: 8, paddingHorizontal: 12 }}>
                                <TextInput
                                    placeholder="Escribe una observación"
                                    placeholderTextColor={colors.gris300}
                                    style={{ fontFamily: fonts.Inter.Regular, fontSize: 15, width: '100%', minHeight: 44, color: colors.Griss50 }}
                                />
                            </View>
                            <PrimaryButton
                                containerStyle={{ width: '100%', paddingVertical: 12, marginTop: 12 }}
                                backgroundButton={pickup ? colors.red : colors.Morado600}
                                textStyle={{ fontFamily: fonts.Inter.SemiBold, fontSize: 15, color: '#FFFFFF' }}
                                onPress={() => console.log('hola')}
                                title={pickup ? 'Inventario recogido' : 'Inventario entregado'}
                            />
                        </View>
                    )}
                </AppCard>
            </View>
        )
    }

    useEffect(() => {
        requestUserPermissions()
        subscribeNotifications()
       
        getDates()
        let cleanup: undefined | (() => Promise<void>)
        sendLocationWS(user, { token }).then((stopFn) => {
            cleanup = stopFn
        })

        return () => {
            if (cleanup) {
                cleanup()
            }
        }

    }, [])

    return (
        <View style={{ backgroundColor: colors.DarkViolet300, flex: 1 }}>
            <View style={{ width: '100%', alignContent: 'center', justifyContent: 'center' }}>
                <FlatList
                    ListHeaderComponent={() => {
                        return (
                            <View style={{ backgroundColor: colors.DarkViolet300 }} key={0}>
                                <FlatList
                                    data={days}
                                    horizontal
                                    style={{ flexGrow: 0, width: '100%' }}
                                    contentContainerStyle={{ paddingHorizontal: layout.contentHorizontalPadding - 10, paddingTop: 16, paddingBottom: 10, flexGrow: 0 }}
                                    renderItem={renderItem}
                                    keyExtractor={keyExtractor}
                                    showsHorizontalScrollIndicator={false}
                                />
                                <View key={2} style={{ paddingTop: 8, paddingBottom: 10 }}>
                                    <Text style={{ fontFamily: fonts.Inter.SemiBold, fontSize: 18, paddingHorizontal: 16, color: colors.Griss50 }}>
                                        {Number(days.find((day) => day.selected)?.dayNumber) === new Date().getDate()
                                            ? 'Pendientes de hoy'
                                            : `Pendientes del ${Number(days.find((day) => day.selected)?.dayNumber) || ''}`}
                                    </Text>
                                </View>
                            </View>
                        )
                    }
                    }
                    stickyHeaderIndices={[0]}
                    data={events}
                    style={{ flexGrow: 0, width: '100%' }}
                    contentContainerStyle={{ paddingBottom: 20 }}
                    keyboardShouldPersistTaps="always"
                    keyboardDismissMode="none"
                    renderItem={renderEventsItem}
                    scrollEnabled
                    keyExtractor={keyEventExtractor}
                />
            </View>
            <Loading loading={loading && events.length === 0}></Loading>
        </View>
    )
}
export default Delivery