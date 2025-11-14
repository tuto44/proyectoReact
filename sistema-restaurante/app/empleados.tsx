import { View, Text, TextInput, StyleSheet, TouchableOpacity, FlatList, Alert } from "react-native";
import { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase";

type Empleado = {
  id: number;
  nombre: string;
  rol: string;
  correo: string;
};

const colores = {
  primario: '#FEF3E2',
  secundario: '#FAB12F',
  terciario: '#FA812F',
};

export default function EmpleadosScreen() {
  const [nombre, setNombre] = useState("");
  const [rol, setRol] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [cargando, setCargando] = useState(false);

  const obtenerEmpleados = async () => {
    const { data, error } = await supabase
      .from("empleados")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      console.log("Error al obtener empleados:", error.message);
    } else {
      setEmpleados(data);
    }
  };

  useEffect(() => {
    obtenerEmpleados();
  }, []);

  const guardarEmpleado = async () => {
    if (!nombre || !rol || !correo || !password) {
      Alert.alert("Error", "Por favor llena todos los campos.");
      return;
    }

    try {
      setCargando(true);

      // Crear usuario en Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: correo,
        password: password,
      });

      if (authError) {
        Alert.alert("Error", authError.message);
        return;
      }

      const userId = authData.user?.id;

      // Insertar en tabla empleados
      const { error: dbError } = await supabase.from("empleados").insert([
        { nombre, rol, correo, user_id: userId },
      ]);

      if (dbError) {
        Alert.alert("Error al guardar en la BD", dbError.message);
        return;
      }

      Alert.alert("Éxito", "Empleado registrado correctamente ✅");
      setNombre("");
      setRol("");
      setCorreo("");
      setPassword("");
      obtenerEmpleados();
    } catch (error: any) {
      Alert.alert("Error inesperado", error.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        ListHeaderComponent={
          <>
            <Text style={styles.title}>Registro de Empleado</Text>

            <TextInput
              style={styles.input}
              placeholder="Nombre"
              placeholderTextColor={colores.secundario}
              value={nombre}
              onChangeText={setNombre}
            />
            <TextInput
              style={styles.input}
              placeholder="Rol (mesero, cocinero...)"
              placeholderTextColor={colores.secundario}
              value={rol}
              onChangeText={setRol}
            />
            <TextInput
              style={styles.input}
              placeholder="Correo"
              placeholderTextColor={colores.secundario}
              value={correo}
              onChangeText={setCorreo}
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              placeholder="Contraseña"
              placeholderTextColor={colores.secundario}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <TouchableOpacity
              style={[styles.button, cargando && { opacity: 0.7 }]}
              onPress={guardarEmpleado}
              disabled={cargando}
            >
              <Text style={styles.buttonText}>
                {cargando ? "Guardando..." : "Guardar Empleado"}
              </Text>
            </TouchableOpacity>

            <Text style={[styles.title, { fontSize: 22, marginTop: 40 }]}>
              Empleados Registrados
            </Text>
          </>
        }
        data={empleados}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.nombre}</Text>
            <Text>Rol: {item.rol}</Text>
            <Text>Correo: {item.correo}</Text>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 40 }}
      />
    </View>
  );
}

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
    marginBottom: 40,
    color: colores.terciario,
  },
  input: {
    borderWidth: 1,
    borderColor: colores.secundario,
    padding: 15,
    marginBottom: 20,
    borderRadius: 8,
    color: "#000",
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
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#FAB12F",
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 5,
  },
});
