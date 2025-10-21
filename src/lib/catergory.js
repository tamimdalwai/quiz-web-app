import api from "./api";

export async function getCategories() {
  const { data } = await api.get("/api/categories");
  console.log("category")
  console.log(data)
  return data; 
}

