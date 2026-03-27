// src/hooks/useSettings.ts
import { useState, useEffect } from "react";
import { 
  getStoreSettings, 
  getHomeSettings, 
  StoreSettings, 
  HomeSettings 
} from "../services/settingsService";

export function useSettings() {
  const [storeSettings, setStoreSettings] = useState<StoreSettings | null>(null);
  const [homeSettings, setHomeSettings] = useState<HomeSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAllSettings() {
      try {
        const [store, home] = await Promise.all([
          getStoreSettings(),
          getHomeSettings()
        ]);
        setStoreSettings(store);
        setHomeSettings(home);
      } catch (error) {
        console.error("Error loading settings:", error);
      } finally {
        setLoading(false);
      }
    }

    loadAllSettings();
  }, []);

  return { storeSettings, homeSettings, loading };
}
