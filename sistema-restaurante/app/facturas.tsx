import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

export default function FacturasScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Factura</Text>

      <View style={styles.facturaDetails}>
        <Text style={styles.text}>Cliente: Juan Pérez</Text>
        <Text style={styles.text}>Platillo: Pizza Margarita</Text>
        <Text style={styles.text}>Cantidad: 2</Text>
        <Text style={[styles.text, styles.totalText]}>Total: $40</Text>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() => alert("Factura generada")}
      >
        <Text style={styles.buttonText}>Imprimir Factura</Text>
      </TouchableOpacity>
    </View>
  );
}
const colores = {
  primario: '#FEF3E2',
  secundario: '#FAB12F',
  terciario: '#FA812F',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: colores.primario,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 40,
    color: colores.terciario,
  },
  facturaDetails: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colores.secundario,
  },
  text: {
    fontSize: 16,
    marginBottom: 10,
    color: '#000',
  },
  totalText: {
    fontWeight: 'bold',
    marginTop: 10,
    fontSize: 18,
    color: colores.terciario,
  },
  button: {
    backgroundColor: colores.terciario,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: colores.primario,
    fontWeight: 'bold',
    fontSize: 16,
  },
});