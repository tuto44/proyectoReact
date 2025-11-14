import { View, Text, TextInput, StyleSheet, TouchableOpacity, FlatList, Image } from "react-native";
import { useState } from "react";

export default function PedidosScreen() {
  const [mesa, setMesa] = useState("");
  const [pedido, setPedido] = useState<any[]>([]);

  
  const platillos = [
    { id: "1", nombre: "Pizza", precio: 25000, imagen: "https://papajohns.vtexassets.com/arquivos/ids/157518/FUNDIDA-CON-PEPPERONI.jpg.jpg?v=638810093351270000" },
    { id: "2", nombre: "Hamburguesa", precio: 18000, imagen: "https://www.carniceriademadrid.es/wp-content/uploads/2022/09/smash-burger-que-es.jpg" },
    { id: "3", nombre: "Tacos", precio: 12000, imagen: "https://familiakitchen.com/wp-content/uploads/2021/01/iStock-960337396-3beef-barbacoa-tacos-e1695391119564.jpg" },
  ];

  const agregarPlatillo = (platillo: any) => {
    const existe = pedido.find((p) => p.id === platillo.id);
    if (existe) {
      setPedido(
        pedido.map((p) =>
          p.id === platillo.id ? { ...p, cantidad: p.cantidad + 1 } : p
        )
      );
    } else {
      setPedido([...pedido, { ...platillo, cantidad: 1 }]);
    }
  };

  const quitarPlatillo = (id: string) => {
    setPedido(pedido.filter((p) => p.id !== id));
  };

  const cambiarCantidad = (id: string, accion: "sumar" | "restar") => {
    setPedido(
      pedido.map((p) =>
        p.id === id
          ? {
              ...p,
              cantidad: accion === "sumar" ? p.cantidad + 1 : Math.max(1, p.cantidad - 1),
            }
          : p
      )
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Registro de Pedido</Text>

      <TextInput
        style={styles.input}
        placeholder="Número de mesa"
        placeholderTextColor={colores.secundario}
        value={mesa}
        onChangeText={setMesa}
        keyboardType="numeric"
      />

      {mesa !== "" && (
        <>
          <Text style={styles.subtitle}>Selecciona platillos</Text>
          <FlatList
            data={platillos}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.platillo}
                onPress={() => agregarPlatillo(item)}
              >
                <Image source={{ uri: item.imagen }} style={styles.imagen} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.nombre}>{item.nombre}</Text>
                  <Text style={styles.precio}>${item.precio}</Text>
                </View>
              </TouchableOpacity>
            )}
          />
        </>
      )}

      {pedido.length > 0 && (
        <>
          <Text style={styles.subtitle}>Platillos seleccionados</Text>
          <FlatList
            data={pedido}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.pedidoItem}>
                <Text style={styles.nombre}>{item.nombre}</Text>
                <Text>Cant: {item.cantidad}</Text>
                <View style={styles.acciones}>
                  <TouchableOpacity
                    style={styles.botonAccion}
                    onPress={() => cambiarCantidad(item.id, "restar")}
                  >
                    <Text>-</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.botonAccion}
                    onPress={() => cambiarCantidad(item.id, "sumar")}
                  >
                    <Text>+</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.botonAccion, { backgroundColor: "red" }]}
                    onPress={() => quitarPlatillo(item.id)}
                  >
                    <Text style={{ color: "white" }}>X</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />

          <TouchableOpacity
            style={styles.button}
            onPress={() => alert("Pedido registrado")}
          >
            <Text style={styles.buttonText}>Registrar Pedido</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const colores = {
  primario: "#FEF3E2",
  secundario: "#FAB12F",
  terciario: "#FA812F",
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: colores.primario,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: colores.terciario,
  },
  subtitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginVertical: 10,
    color: colores.secundario,
  },
  input: {
    borderWidth: 1,
    borderColor: colores.secundario,
    padding: 15,
    marginBottom: 20,
    borderRadius: 8,
    color: "#000000",
    backgroundColor: "#fff",
  },
  platillo: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderWidth: 1,
    borderColor: colores.secundario,
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: "#fff",
  },
  imagen: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 10,
  },
  nombre: {
    fontSize: 16,
    fontWeight: "bold",
  },
  precio: {
    color: colores.terciario,
  },
  pedidoItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 10,
    borderBottomWidth: 1,
    borderColor: "#ccc",
    alignItems: "center",
  },
  acciones: {
    flexDirection: "row",
    gap: 5,
  },
  botonAccion: {
    padding: 5,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#ccc",
    marginHorizontal: 2,
  },
  button: {
    backgroundColor: colores.terciario,
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
  },
  buttonText: {
    color: colores.primario,
    fontWeight: "bold",
    fontSize: 16,
  },
});
