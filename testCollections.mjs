import { ChromaClient } from "chromadb";

const client = new ChromaClient({ path: "http://localhost:8000" });

(async () => {
  try {
    const collections = await client.listCollections();
    console.log("🔍 Colecciones existentes:", collections);
  } catch (err) {
    console.error("❌ Error:", err);
  }
})();
