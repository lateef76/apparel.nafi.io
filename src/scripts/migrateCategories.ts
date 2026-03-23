import { collection, getDocs, updateDoc, doc } from "firebase/firestore";
import { db } from "../lib/firebase";

export async function migrateCategories() {
  console.log("Starting category migration...");
  try {
    const productsRef = collection(db, "products");
    const snapshot = await getDocs(productsRef);

    let updatedCount = 0;
    const updates: any[] = [];
    
    snapshot.forEach((docSnapshot) => {
      const data = docSnapshot.data();
      const oldCategory = data.category || "other";
      let newCategory = "other";

      if (oldCategory.toLowerCase() === "clothing" || oldCategory.toLowerCase() === "shirt") {
        newCategory = "shirt";
      } else if (oldCategory.toLowerCase() === "shoes") {
        newCategory = "shoes";
      } else if (oldCategory.toLowerCase() === "bags") {
        newCategory = "bags";
      } else {
        newCategory = "other";
      }
      
      if (oldCategory !== newCategory) {
        console.log(`Updating product ${docSnapshot.id} ('${data.name}') from '${oldCategory}' to '${newCategory}'`);
        updates.push(updateDoc(doc(db, "products", docSnapshot.id), { category: newCategory }));
        updatedCount++;
      }
    });

    if (updates.length > 0) {
      await Promise.all(updates);
      console.log(`Migration complete! Updated ${updatedCount} products.`);
    } else {
      console.log("No products needed updating. Migration complete.");
    }
  } catch (err) {
    console.error("Migration failed:", err);
  }
}
