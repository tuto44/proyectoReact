export const buscarRecetas = async (nombre: string) => {
  try {
    const res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${nombre}`);
    const data = await res.json();
    return data.meals || [];
  } catch (error) {
    console.error("Error al buscar recetas:", error);
    return [];
  }
};
