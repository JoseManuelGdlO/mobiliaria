import { memo, useEffect } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  Pressable,
  View,
} from "react-native";
import AppModal from "@components/AppModal";
import { IInventary } from "@interfaces/inventary";
import * as inventaryService from "../../services/inventary";
import Loading from "@components/loading";
import React from "react";
import { useTheme } from "@hooks/useTheme";
import { MoreVertical, Save, Search, Trash2, X } from "lucide-react-native";
import AppCard from "@components/AppCard";
import EmptyState from "@components/EmptyState";
import Toast from "react-native-toast-message";
import ConfirmDialog from "@components/ConfirmDialog";
import ModalCloseButton from "@components/ModalCloseButton";
import FloatingAddButton from "@components/FloatingAddButton";
import FormField from "@components/FormField";
const ITEMS_PEER_PAGE = 10;

const Inventary = (): JSX.Element => {
  const [inventary, setInventary] = React.useState<IInventary[]>([]);
  const [totalInventary, setTotalInventary] = React.useState<IInventary[]>([]);
  const [refreshing, setRefreshing] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState<number>(1);
  const [visible, setVisible] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [inventaryNew, setInventaryNew] = React.useState<IInventary>({
    nombre_mob: "",
    cantidad_mob: 0,
    costo_mob: 0,
  });
  const [nombre, setNombre] = React.useState<string>("");
  const [cantidad, setCantidad] = React.useState<string>("");
  const [costo, setCosto] = React.useState<string>("");
  const [anchoCm, setAnchoCm] = React.useState<string>("");
  const [altoCm, setAltoCm] = React.useState<string>("");
  const [fondoCm, setFondoCm] = React.useState<string>("");
  const [pesoKg, setPesoKg] = React.useState<string>("");
  const [usoEspacio, setUsoEspacio] = React.useState<string>("");
  const [estilo, setEstilo] = React.useState<string>("");
  const [color, setColor] = React.useState<string>("");
  const [material, setMaterial] = React.useState<string>("");

  const { fonts, colors, layout } = useTheme();

  const addData = () => {
    if (search.length > 2) {
      return;
    }
    let inv: IInventary[] = [];
    if (page === 1) {
      inv = totalInventary.slice(0, page * ITEMS_PEER_PAGE);
    } else {
      inv = totalInventary.slice(
        page * ITEMS_PEER_PAGE,
        page * ITEMS_PEER_PAGE + ITEMS_PEER_PAGE,
      );
    }

    inv = [...inventary, ...inv];
    setInventary(inv);
    setPage(page + 1);
  };

  const getInventary = async () => {
    try {
      const response = (await inventaryService.getInventary()) as IInventary[];

      await setTotalInventary(response);
      const inv = response.slice(0, page * ITEMS_PEER_PAGE);
      setInventary(inv);
    } catch (error) {
      console.log(error);
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    getInventary();
  }, []);

  const keyExtractor = (item: any, index: number): string =>
    item.id_mob.toString() + index;

  const renderItem = ({
    item,
    index,
  }: {
    item: IInventary;
    index: number;
  }): JSX.Element => {
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => {
          setInventaryNew(item);
          setNombre(item.nombre_mob);
          setCantidad(item.cantidad_mob.toString());
          setCosto(item.costo_mob.toString());
          setAnchoCm(item.ancho_cm ? String(item.ancho_cm) : "");
          setAltoCm(item.alto_cm ? String(item.alto_cm) : "");
          setFondoCm(item.fondo_cm ? String(item.fondo_cm) : "");
          setPesoKg(item.peso_kg ? String(item.peso_kg) : "");
          setUsoEspacio(item.uso_espacio ?? "");
          setEstilo(item.estilo ?? "");
          setColor(item.color ?? "");
          setMaterial(item.material ?? "");
          setVisible(true);
        }}
      >
        <View
          style={{
            paddingHorizontal: layout.contentHorizontalPadding,
            marginBottom: 14,
          }}
        >
          <AppCard padding={18}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                minHeight: 72,
              }}
            >
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text
                  numberOfLines={2}
                  style={{
                    color: colors.Morado100,
                    fontFamily: fonts.Inter.SemiBold,
                    fontSize: 18,
                    lineHeight: 24,
                  }}
                >
                  {item.nombre_mob}
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.Inter.Regular,
                    fontSize: 14,
                    color: colors.gris300,
                    marginTop: 8,
                  }}
                >
                  {item.cantidad_mob} pieza{item.cantidad_mob > 1 ? "s" : ""}
                </Text>
              </View>
              <View style={{ alignItems: "flex-end", marginRight: 4 }}>
                <Text
                  style={{
                    fontFamily: fonts.Inter.SemiBold,
                    fontSize: 22,
                    lineHeight: 26,
                    color: colors.Griss50,
                  }}
                >
                  ${item.costo_mob}
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.Inter.Medium,
                    fontSize: 12,
                    color: colors.gris300,
                    marginTop: 2,
                  }}
                >
                  c/u
                </Text>
              </View>
              <MoreVertical size={22} color={colors.gris300} strokeWidth={2} />
            </View>
          </AppCard>
        </View>
      </TouchableOpacity>
    );
  };

  const renderFooter = () => {
    return (
      <>
        {/* <View style={{ paddingHorizontal: 10 }}>
                    <PrimaryButton
                        containerStyle={{ width: '100%', paddingVertical: 5, marginBottom: 5 }}
                        textStyle={{ fontSize: 12, fontFamily: fonts.Roboto.Regular, color: '#fff' }}
                        backgroundButton="#9E2EBE"
                        onPress={() => {
                            setVisible(true)
                        }}
                        title='Agregar inventario'
                    />
                </View> */}
        {search.length < 3 && inventary.length > 10 && (
          <View style={{ height: 30 }}>
            <ActivityIndicator></ActivityIndicator>
          </View>
        )}
      </>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.DarkViolet300 }}>
      <FlatList
        ListHeaderComponent={
          <View>
            <View
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                padding: layout.contentHorizontalPadding,
                backgroundColor: colors.background_parts.card,
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderBottomColor: `${colors.Griss50}18`,
                marginBottom: 10,
              }}
            >
              <Search size={20} color={colors.gris300} strokeWidth={2} />
              <TextInput
                style={{
                  flex: 1,
                  height: 40,
                  paddingVertical: 0,
                  paddingHorizontal: 10,
                  borderBottomWidth: 1,
                  borderBottomColor: `${colors.Griss50}33`,
                  color: colors.Griss50,
                }}
                placeholder="Búsqueda"
                placeholderTextColor={colors.gris400}
                onChangeText={(value: string) => {
                  setSearch(value);
                  if (value === "") {
                    setPage(1);
                    setInventary(
                      totalInventary.slice(0, page * ITEMS_PEER_PAGE),
                    );
                  } else if (value.length > 2) {
                    setPage(1);
                    const total = totalInventary.filter((item: IInventary) =>
                      item.nombre_mob
                        .toLocaleLowerCase()
                        .includes(value.toLocaleLowerCase()),
                    );
                    setInventary(total);
                  }
                }}
                value={search}
              />
              <TouchableOpacity
                onPress={() => {
                  setSearch("");
                  setInventary(totalInventary);
                  setPage(1);
                  setInventary(totalInventary.slice(0, page * ITEMS_PEER_PAGE));
                }}
                style={{ paddingLeft: 8 }}
              >
                <X size={20} color={colors.gris300} strokeWidth={2} />
              </TouchableOpacity>
            </View>
          </View>
        }
        stickyHeaderIndices={[0]}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        data={inventary}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={{ paddingBottom: 180 }}
        ListFooterComponent={renderFooter}
        onEndReachedThreshold={0.3}
        onEndReached={addData}
        ListEmptyComponent={
          !loading && search.length < 3 ? (
            <EmptyState
              title="Sin artículos en inventario."
              subtitle="Usa el botón + para agregar uno."
            />
          ) : null
        }
      />
      <Loading loading={loading} />
      <AppModal
        visible={visible}
        onRequestClose={() => {
          setConfirmDelete(false);
          setVisible(false);
        }}
        keyboardAvoiding
        maxHeight={layout.modalMaxHeight}
      >
        <View style={{ maxHeight: layout.modalMaxHeight }}>
          <View
            style={{
              paddingHorizontal: 18,
              paddingTop: 16,
              paddingBottom: 4,
              flexDirection: "row",
              alignItems: "flex-start",
            }}
          >
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text
                style={{
                  fontFamily: fonts.Inter.SemiBold,
                  fontSize: 22,
                  color: colors.Griss50,
                  letterSpacing: 0.2,
                }}
              >
                Inventario
              </Text>
              <View
                style={{
                  alignSelf: "flex-start",
                  marginTop: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 999,
                  backgroundColor: `${colors.Morado600}33`,
                  borderWidth: 1,
                  borderColor: `${colors.Morado100}44`,
                }}
              >
                <Text
                  style={{
                    fontFamily: fonts.Inter.SemiBold,
                    fontSize: 13,
                    color: colors.Morado100,
                  }}
                >
                  {inventaryNew.nombre_mob === ""
                    ? "Agregar artículo"
                    : "Modificar artículo"}
                </Text>
              </View>
            </View>
            <ModalCloseButton
              onPress={() => {
                setConfirmDelete(false);
                setVisible(false);
              }}
            />
          </View>
          <ScrollView
            style={{
              paddingHorizontal: 18,
              maxHeight:
                layout.modalMaxHeight - (inventaryNew.id_mob ? 250 : 190),
            }}
            contentContainerStyle={{ paddingBottom: 20 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="none"
            bounces={false}
          >
            <>
              <FormField
                label="Nombre"
                value={nombre}
                onChangeText={setNombre}
                placeholder="Nombre del artículo"
                autoCapitalize="none"
              />
              <View
                className="flex-row gap-3"
                style={{ flexDirection: "row", gap: 12 }}
              >
                <FormField
                  label="Cantidad"
                  value={cantidad}
                  onChangeText={setCantidad}
                  placeholder="0"
                  keyboardType="number-pad"
                  autoCapitalize="none"
                />
                <FormField
                  label="Precio"
                  value={costo}
                  onChangeText={setCosto}
                  placeholder="0.00"
                  keyboardType="numeric"
                  autoCapitalize="none"
                />
              </View>
              <View
                className="flex-row gap-3"
                style={{ flexDirection: "row", gap: 12 }}
              >
                <FormField
                  label="Ancho (cm) opcional"
                  value={anchoCm}
                  onChangeText={setAnchoCm}
                  placeholder="Ej. 120"
                  keyboardType="numeric"
                />
                <FormField
                  label="Alto (cm) opcional"
                  value={altoCm}
                  onChangeText={setAltoCm}
                  placeholder="Ej. 75"
                  keyboardType="numeric"
                />
              </View>
              <View
                className="flex-row gap-3"
                style={{ flexDirection: "row", gap: 12 }}
              >
                <FormField
                  label="Fondo (cm) opcional"
                  value={fondoCm}
                  onChangeText={setFondoCm}
                  placeholder="Ej. 60"
                  keyboardType="numeric"
                />
                <FormField
                  label="Peso (kg) opcional"
                  value={pesoKg}
                  onChangeText={setPesoKg}
                  placeholder="Ej. 20"
                  keyboardType="numeric"
                />
              </View>
              <FormField
                label="Uso de espacio opcional (indoor, outdoor, both)"
                value={usoEspacio}
                onChangeText={setUsoEspacio}
                placeholder="indoor"
                autoCapitalize="none"
              />
              <View
                className="flex-row gap-3"
                style={{ flexDirection: "row", gap: 12 }}
              >
                <FormField
                  label="Estilo opcional"
                  value={estilo}
                  onChangeText={setEstilo}
                  placeholder="boho"
                />
                <FormField
                  label="Color opcional"
                  value={color}
                  onChangeText={setColor}
                  placeholder="beige"
                />
              </View>
              <FormField
                label="Material opcional"
                value={material}
                onChangeText={setMaterial}
                placeholder="madera"
              />
            </>
          </ScrollView>
          <View
            className={
              inventaryNew.id_mob
                ? "flex-row items-center gap-3 px-4 pt-4 pb-4"
                : "px-4 pt-4 pb-4"
            }
            style={{
              paddingTop: 16,
              paddingHorizontal: 16,
              paddingBottom: 16,
              borderTopWidth: StyleSheet.hairlineWidth,
              borderTopColor: `${colors.Griss50}22`,
              flexDirection: inventaryNew.id_mob ? "row" : "column",
              alignItems: "center",
              gap: 12,
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                inventaryNew.id_mob ? "Guardar" : "Guardar artículo"
              }
              style={
                inventaryNew.id_mob
                  ? {
                      flex: 1,
                      height: 52,
                      borderRadius: 26,
                      backgroundColor: colors.Morado600,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                    }
                  : {
                      alignSelf: "stretch",
                      height: 52,
                      borderRadius: 26,
                      backgroundColor: colors.Morado600,
                      alignItems: "center",
                      justifyContent: "center",
                    }
              }
              onPress={() => {
                if (inventaryNew.nombre_mob === "") {
                  if (
                    nombre.length === 0 ||
                    cantidad.length === 0 ||
                    costo.length === 0
                  ) {
                    Toast.show({
                      type: "error",
                      text1: "Error",
                      text2: "Todos los campos son obligatorios",
                      visibilityTime: 3000,
                      autoHide: true,
                      onHide: () => {},
                    });
                    return;
                  }

                  const body = {
                    name: nombre,
                    quantity: parseInt(cantidad),
                    price: costo,
                    widthCm: anchoCm,
                    heightCm: altoCm,
                    depthCm: fondoCm,
                    weightKg: pesoKg,
                    spaceUsage: usoEspacio,
                    style: estilo,
                    color,
                    material,
                  };

                  try {
                    inventaryService.addInventary(body);
                    const last =
                      totalInventary[totalInventary.length - 1].id_mob;
                    const inv: IInventary = {
                      id_mob: last ? last + 1 : 9999,
                      nombre_mob: body.name,
                      cantidad_mob: body.quantity,
                      costo_mob: parseInt(body.price),
                      ancho_cm: anchoCm ? Number(anchoCm) : null,
                      alto_cm: altoCm ? Number(altoCm) : null,
                      fondo_cm: fondoCm ? Number(fondoCm) : null,
                      peso_kg: pesoKg ? Number(pesoKg) : null,
                      uso_espacio: usoEspacio ? (usoEspacio as any) : null,
                      estilo: estilo || null,
                      color: color || null,
                      material: material || null,
                    };
                    setTotalInventary([...totalInventary, inv]);
                    setInventary([...inventary, inv]);
                    setVisible(false);
                    Toast.show({
                      type: "success",
                      text1: "Exito",
                      text2: "Se agrego correctamente",
                      visibilityTime: 3000,
                      autoHide: true,
                      onHide: () => {},
                    });
                  } catch (error) {
                    console.log(error);
                  }
                } else {
                  if (
                    (nombre.length === 0 &&
                      inventaryNew.nombre_mob === nombre) ||
                    (cantidad.length === 0 &&
                      inventaryNew.cantidad_mob === parseInt(cantidad)) ||
                    (costo.length === 0 &&
                      inventaryNew.costo_mob === parseInt(costo))
                  ) {
                    Toast.show({
                      type: "error",
                      text1: "Error",
                      text2: "No se puede modificar el mismo elemento",
                      visibilityTime: 3000,
                      autoHide: true,
                      onHide: () => {},
                    });
                    return;
                  }
                  const body = {
                    id: inventaryNew.id_mob,
                    name: nombre,
                    quantity: parseInt(cantidad),
                    price: costo,
                    widthCm: anchoCm,
                    heightCm: altoCm,
                    depthCm: fondoCm,
                    weightKg: pesoKg,
                    spaceUsage: usoEspacio,
                    style: estilo,
                    color,
                    material,
                  };

                  try {
                    inventaryService.updateInventary(body);
                    inventaryNew.nombre_mob = body.name;
                    inventaryNew.cantidad_mob = body.quantity;
                    inventaryNew.costo_mob = parseInt(body.price);
                    inventaryNew.ancho_cm = anchoCm ? Number(anchoCm) : null;
                    inventaryNew.alto_cm = altoCm ? Number(altoCm) : null;
                    inventaryNew.fondo_cm = fondoCm ? Number(fondoCm) : null;
                    inventaryNew.peso_kg = pesoKg ? Number(pesoKg) : null;
                    inventaryNew.uso_espacio = usoEspacio
                      ? (usoEspacio as any)
                      : null;
                    inventaryNew.estilo = estilo || null;
                    inventaryNew.color = color || null;
                    inventaryNew.material = material || null;

                    inventary.find((item: IInventary, index: number) => {
                      if (item.id_mob === inventaryNew.id_mob) {
                        inventary[index] = inventaryNew;
                      }
                    });

                    totalInventary.find((item: IInventary, index: number) => {
                      if (item.id_mob === inventaryNew.id_mob) {
                        totalInventary[index] = inventaryNew;
                      }
                    });

                    setInventaryNew({
                      nombre_mob: "",
                      cantidad_mob: 0,
                      costo_mob: 0,
                    });

                    setVisible(false);
                    Toast.show({
                      type: "success",
                      text1: "Exito",
                      text2: "Se agrego correctamente",
                      visibilityTime: 3000,
                      autoHide: true,
                      onHide: () => {},
                    });
                  } catch (error) {
                    console.log(error);
                  }
                }
                setNombre("");
                setCantidad("");
                setCosto("");
                setAnchoCm("");
                setAltoCm("");
                setFondoCm("");
                setPesoKg("");
                setUsoEspacio("");
                setEstilo("");
                setColor("");
                setMaterial("");
              }}
            >
              {inventaryNew.id_mob ? (
                <Save size={18} color="#FFFFFF" strokeWidth={2.25} />
              ) : null}
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 16,
                  fontFamily: fonts.Inter.SemiBold,
                }}
              >
                {inventaryNew.id_mob ? "Guardar" : "Guardar artículo"}
              </Text>
            </Pressable>
            {Boolean(inventaryNew.id_mob) && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Eliminar artículo"
                onPress={() => setConfirmDelete(true)}
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 26,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: `${colors.electricRed300}12`,
                  borderWidth: 1,
                  borderColor: `${colors.Griss50}28`,
                }}
              >
                <Trash2 size={20} color={colors.red} strokeWidth={2.25} />
              </Pressable>
            )}
          </View>
          {confirmDelete ? (
            <View
              style={{
                ...StyleSheet.absoluteFillObject,
                zIndex: 5,
                justifyContent: "center",
                backgroundColor: `${colors.black}A6`,
                paddingHorizontal: 8,
              }}
            >
              <ConfirmDialog
                embedded
                open
                headline="Eliminar artículo"
                title="Esta acción dará de baja el artículo. ¿Continuar?"
                confirmLabel="Eliminar"
                tone="danger"
                notsure={() => setConfirmDelete(false)}
                sure={async () => {
                  setConfirmDelete(false);
                  try {
                    const inventoryId = inventaryNew.id_mob ? inventaryNew.id_mob : 0;
                    await inventaryService.remove(inventoryId);
                    const inv = totalInventary.filter(
                      (item: IInventary) => item.id_mob !== inventaryNew.id_mob,
                    );
                    setTotalInventary(inv);
                    setInventary(inv.slice(0, page * ITEMS_PEER_PAGE));
                    setSearch("");
                    setVisible(false);
                    Toast.show({
                      type: "success",
                      text1: "Exito",
                      text2: "Se elimino correctamente",
                      visibilityTime: 3000,
                      autoHide: true,
                    });
                  } catch (error) {
                    console.log(error);
                    Toast.show({
                      type: "error",
                      text1: "Error",
                      text2: "No se pudo eliminar el inventario",
                      visibilityTime: 3000,
                      autoHide: true,
                    });
                  } finally {
                    setInventaryNew({ nombre_mob: "", cantidad_mob: 0, costo_mob: 0 });
                    setVisible(false);
                  }
                }}
              />
            </View>
          ) : null}
        </View>
      </AppModal>
      <FloatingAddButton
        accessibilityLabel="Agregar artículo"
        onPress={() => {
          setInventaryNew({ nombre_mob: "", cantidad_mob: 0, costo_mob: 0 });
          setNombre("");
          setCantidad("");
          setCosto("");
          setAnchoCm("");
          setAltoCm("");
          setFondoCm("");
          setPesoKg("");
          setUsoEspacio("");
          setEstilo("");
          setColor("");
          setMaterial("");
          setVisible(true);
        }}
      />
    </View>
  );
};
export default Inventary;
