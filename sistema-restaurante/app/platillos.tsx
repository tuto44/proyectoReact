import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Platform,
  FlatList,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";
import { supabase } from "@/utils/supabase";
import { useEffect, useState } from "react";
import { Buffer } from "buffer";
import { buscarRecetas } from "@/utils/apiMealDB";

global.Buffer = Buffer;

const colores = {
  primario: "#FEF3E2",
  secundario: "#FAB12F",
  terciario: "#FA812F",
};

interface Platillo {
  id: number;
  nombre: string;
  precio: number;
  tipo: string;
  imagen_url: string;
}


const subirImagen = async (uri: string | null) => {
  try {
    // Si no hay imagen, no hacer nada
    if (!uri) return null;

    // 🚫 Si ya es una URL (ya está subida a Supabase), no se lee ni se sube
    if (uri.startsWith("http") || uri.startsWith("https")) {
      console.log("Imagen ya subida, no se vuelve a cargar.");
      return uri;
    }

    const fileName = `${Date.now()}.jpg`;
    let base64: string;

    if (Platform.OS === "web") {
      const response = await fetch(uri);
      const blob = await response.blob();
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
      });
      reader.readAsDataURL(blob);
      base64 = (await base64Promise).split(",")[1];
    } else {
      const fileInfo = await FileSystem.getInfoAsync(uri);
      if (!fileInfo.exists) {
        throw new Error(`El archivo no existe o no es accesible: ${uri}`);
      }

      base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: "base64",
      });
    }

    const { error: uploadError } = await supabase.storage
      .from("imagenesPlatillos")
      .upload(fileName, Buffer.from(base64, "base64"), {
        contentType: "image/jpeg",
        upsert: false,
      });

    if (uploadError) throw uploadError;

    //Obtener URL pública
    const { data } = supabase.storage
      .from("imagenesPlatillos")
      .getPublicUrl(fileName);

    return data.publicUrl;
  } catch (error) {
    console.error("Error al subir imagen:", error);
    Alert.alert("Error al subir imagen", String(error));
    return null;
  }
};



export default function PlatillosScreen() {
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");
  const [tipo, setTipo] = useState("");
  const [imagen, setImagen] = useState<string | null>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [platillos, setPlatillos] = useState<Platillo[]>([]);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [recetas, setRecetas] = useState<any[]>([]);
  const [buscando, setBuscando] = useState(false);

  useEffect(() => {
    cargarPlatillos();
  }, []);

  const cargarPlatillos = async () => {
    const { data, error } = await supabase
      .from("platillos")
      .select("*")
      .order("id", { ascending: false });

    if (error) console.log(error);
    else setPlatillos(data as Platillo[]);
  };

  // BUSCAR RECETAS CON LA API 
  const buscarRecetasAPI = async () => {
    if (!nombre.trim()) return;
    setBuscando(true);
    const resultados = await buscarRecetas(nombre);
    setRecetas(resultados);
    setBuscando(false);
  };

  const seleccionarReceta = (receta: any) => {
    setNombre(receta.strMeal);
    setTipo(receta.strCategory || "");
    setImagen(receta.strMealThumb);
    setRecetas([]);
  };

  const seleccionarImagen = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permiso requerido", "Necesitas permitir acceso a la galería");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
    });

    if (!result.canceled) {
      setImagen(result.assets[0].uri);
    }
  };


  // GUARDAR O ACTUALIZAR PLATILLO */
  const guardarPlatillo = async () => {
  if (!nombre || !precio || !tipo || !imagen) {
    Alert.alert("Campos incompletos", "Por favor llena todos los campos y selecciona una imagen.");
    return; 
  }

  try {
    setSubiendo(true);
    let imagenUrl = imagen ? await subirImagen(imagen) : null;

    if (editandoId) {
      const { error } = await supabase
        .from("platillos")
        .update({ nombre, precio, tipo, imagen_url: imagenUrl })
        .eq("id", editandoId);

      if (error) throw error;
      Alert.alert("✅ Platillo actualizado correctamente");
    } else {
      const { error } = await supabase
        .from("platillos")
        .insert([{ nombre, precio, tipo, imagen_url: imagenUrl }]);

      if (error) throw error;
      Alert.alert("✅ Platillo registrado correctamente");
    }

    setNombre("");
    setPrecio("");
    setTipo("");
    setImagen(null);
    setEditandoId(null);
    cargarPlatillos();
  } catch (err: any) {
    Alert.alert("Error al guardar: " + err.message);
  } finally {
    setSubiendo(false);
  }
};


  const editarPlatillo = (p: Platillo) => {
    setEditandoId(p.id);
    setNombre(p.nombre);
    setPrecio(p.precio.toString());
    setTipo(p.tipo);
    setImagen(p.imagen_url);
  };

  const eliminarPlatillo = async (id: number, imagenUrl: string) => {
    const confirmar = window.confirm
      ? window.confirm("¿Seguro que deseas eliminar este platillo?")
      : true;
    if (!confirmar) return;

    try {
      if (imagenUrl) {
        const fileName = imagenUrl.split("/").pop();
        await supabase.storage.from("imagenesPlatillos").remove([fileName!]);
      }

      const { error } = await supabase.from("platillos").delete().eq("id", id);
      if (error) throw error;

      Alert.alert("🗑️ Platillo eliminado");
      cargarPlatillos();
    } catch (err: any) {
      Alert.alert("Error al eliminar: " + err.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>
        {editandoId ? "Editar Platillo" : "Registrar Platillo"}
      </Text>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <TextInput
          style={[styles.input, { flex: 1 }]}
          placeholder="Nombre o receta..."
          value={nombre}
          onChangeText={setNombre}
        />
        <TouchableOpacity style={styles.buscarBtn} onPress={buscarRecetasAPI}>
          <Text style={styles.btnText}>Buscar</Text>
        </TouchableOpacity>
      </View>

      {buscando && <Text>Buscando recetas...</Text>}

      {recetas.length > 0 && (
        <FlatList
          data={recetas}
          keyExtractor={(item) => item.idMeal}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.recetaCard}
              onPress={() => seleccionarReceta(item)}
            >
              <Image source={{ uri: item.strMealThumb }} style={styles.recetaImg} />
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{item.strMeal}</Text>
                <Text>{item.strCategory}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      <TextInput
        style={styles.input}
        placeholder="Precio"
        value={precio}
        onChangeText={setPrecio}
        keyboardType="numeric"
      />
      <TextInput
        style={styles.input}
        placeholder="Tipo (entrada, postre...)"
        value={tipo}
        onChangeText={setTipo}
      />

      {imagen && <Image source={{ uri: imagen }} style={styles.preview} />}

      <TouchableOpacity style={styles.button} onPress={seleccionarImagen}>
        <Text style={styles.buttonText}>Seleccionar Imagen</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: colores.terciario }]}
        onPress={guardarPlatillo}
        disabled={subiendo}
      >
        <Text style={styles.buttonText}>
          {subiendo
            ? "Guardando..."
            : editandoId
            ? "Actualizar Platillo"
            : "Guardar Platillo"}
        </Text>
      </TouchableOpacity>

      <Text style={[styles.title, { marginTop: 40 }]}>Lista de Platillos</Text>

      {platillos.map((p) => (
        <View key={p.id} style={styles.card}>
          {p.imagen_url ? (
            <Image source={{ uri: p.imagen_url }} style={styles.imagenCard} />
          ) : (
            <View
              style={[
                styles.imagenCard,
                { justifyContent: "center", alignItems: "center" },
              ]}
            >
              <Text>Sin imagen</Text>
            </View>
          )}

          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{p.nombre}</Text>
            <Text>💲 {p.precio}</Text>
            <Text>🍽️ {p.tipo}</Text>

            <View style={styles.cardActions}>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => editarPlatillo(p)}
              >
                <Text style={styles.btnText}>Editar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => eliminarPlatillo(p.id, p.imagen_url)}
              >
                <Text style={styles.btnText}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

/* ✅ ESTILOS */
const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#FEF3E2", flexGrow: 1 },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    color: "#FA812F",
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#FAB12F",
    padding: 12,
    marginBottom: 15,
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  button: {
    backgroundColor: "#FAB12F",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 5,
  },
  buscarBtn: {
    backgroundColor: "#FA812F",
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 8,
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  preview: {
    width: "100%",
    height: 200,
    marginVertical: 10,
    borderRadius: 10,
  },
  recetaCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 10,
    marginVertical: 5,
    padding: 10,
    borderColor: "#FAB12F",
    borderWidth: 1,
  },
  recetaImg: { width: 80, height: 80, borderRadius: 10, marginRight: 10 },
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 10,
    marginBottom: 15,
    elevation: 3,
  },
  imagenCard: { width: 100, height: 100, borderRadius: 8, marginRight: 10 },
  cardTitle: { fontWeight: "bold", fontSize: 16, color: "#333" },
  cardActions: { flexDirection: "row", marginTop: 10, gap: 10 },
  editBtn: {
    backgroundColor: "#4CAF50",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  deleteBtn: {
    backgroundColor: "#E53935",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  btnText: { color: "#fff", fontWeight: "bold" },
});
