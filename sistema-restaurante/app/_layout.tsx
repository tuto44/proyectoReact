import { Stack, useSegments, useRouter } from "expo-router";
import { useEffect, useContext } from "react";
import { AuthProvider, AuthContext } from "../contexts/AuthContext";
import { ActivityIndicator, View } from "react-native";

function ProtectedLayout() {
  const { user, loading } = useContext(AuthContext);
  const segments = useSegments(); // para detectar la ruta actual
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      const inAuthGroup = segments[0] === "login"; // Rutas públicas

      if (!user && !inAuthGroup) {
        router.replace("/login"); // Si no hay sesión → redirigir al login
      } else if (user && inAuthGroup) {
        router.replace("/home"); // Si hay sesión → evitar regresar al login
      }
    }
  }, [user, loading, segments]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return <Stack />;
}

export default function Layout() {
  return (
    <AuthProvider>
      <ProtectedLayout />
    </AuthProvider>
  );
}
