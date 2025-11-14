import { View, Text, Image, TextInput, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useState, useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);
  const router = useRouter();
  const { login } = useContext(AuthContext);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Campos incompletos", "Por favor ingresa correo y contraseña.");
      return;
    }

    try {
      setCargando(true);
      await login(email, password);

      Alert.alert("✅ Bienvenido", "Inicio de sesión exitoso.");
      router.replace("/home");
    } catch (err: any) {
      Alert.alert("Error", err.message || "No se pudo iniciar sesión");
    } finally {
      setCargando(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.contenedorImagen}>
        <Image style={styles.image} source={require("../assets/images/logo.png")} />
      </View>

      <Text style={styles.title}>Iniciar Sesión</Text>

      <TextInput
        style={styles.input}
        placeholder="Correo"
        placeholderTextColor={colores.secundario}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        placeholderTextColor={colores.secundario}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity
        style={[styles.button, cargando && { opacity: 0.6 }]}
        onPress={handleLogin}
        disabled={cargando}
      >
        <Text style={styles.buttonText}>
          {cargando ? "Ingresando..." : "Entrar"}
        </Text>
      </TouchableOpacity>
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
  input: {
    borderWidth: 1,
    borderColor: colores.secundario,
    padding: 15,
    marginBottom: 20,
    borderRadius: 8,
    color: "#000000ff",
    backgroundColor: "#fff",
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
  image: {
    borderRadius: 100,
    width: 150,
    height: 150,
  },
  contenedorImagen: {
    justifyContent: "center",
    alignItems: "center",
  },
});
