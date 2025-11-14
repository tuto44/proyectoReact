import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";
import ProtectedRoute from "../components/ProtectedRoute";


export default function HomeScreen() {
  const { logout } = useContext(AuthContext);
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Menú Principal</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/platillos")}
      >
        <Text style={styles.buttonText}>Gestión de Platillos</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/empleados")}
      >
        <Text style={styles.buttonText}>Gestión de Empleados</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/pedidos")}
      >
        <Text style={styles.buttonText}>Gestión de Pedidos</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/facturas")}
      >
        <Text style={styles.buttonText}>Factura</Text>
      </TouchableOpacity>

      <TouchableOpacity 
         style={styles.button}
         onPress={async () => {
         await logout();
         router.replace("/login");
        }}
        >
        <Text style={styles.buttonText}>Cerrar sesión</Text>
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
  button: {
    backgroundColor: colores.terciario,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15, 
  },
  buttonText: {
    color: colores.primario,
    fontWeight: 'bold',
    fontSize: 16,
  },
});