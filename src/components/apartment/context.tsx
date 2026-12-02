import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { apartmentStore, initializeApi } from "@/services/api";
import { demoProfiles } from "@/services/apartment-demo";
import type { AuthUserDto, ViewRole } from "@/types/apartment";
function useApartmentState() {
  const data = useSyncExternalStore(
    apartmentStore.subscribe,
    apartmentStore.getSnapshot,
    apartmentStore.getServerSnapshot,
  );
  const [role, setRole] = useState<ViewRole>("Admin");
  const [user, setUser] = useState<AuthUserDto | null>(null);
  const [profiles, setProfiles] = useState(demoProfiles);
  const [modal, setModal] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [notice, setNotice] = useState("");
  const [epoch, setEpoch] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    initializeApi().catch(() => setNotice("Hesap bağlantısı kurulamadı."));
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 4500);
    return () => clearTimeout(timer);
  }, [notice]);
  const execute = async (action: () => Promise<unknown>, success = "Kaydedildi") => {
    if (busy) return false;
    setBusy(true);
    try {
      await action();
      setNotice(`${success}${apartmentStore.getMode() !== "Online" ? " · Demo" : ""}`);
      return true;
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "İşlem tamamlanamadı.");
      return false;
    } finally {
      setBusy(false);
    }
  };
  return {
    data,
    role: user?.role ?? role,
    setRole,
    user,
    setUser,
    profile: user?.profile ?? profiles[role],
    setProfiles,
    modal,
    setModal,
    selectedId,
    setSelectedId,
    notice,
    setNotice,
    epoch,
    setEpoch,
    reduced,
    setReduced,
    busy,
    execute,
    isDemo: !user,
    mode: apartmentStore.getMode(),
  };
}
type ApartmentContext = ReturnType<typeof useApartmentState>;
const Context = createContext<ApartmentContext | null>(null);
export function ApartmentProvider({ children }: { children: ReactNode }) {
  const state = useApartmentState();
  return <Context.Provider value={state}>{children}</Context.Provider>;
}
export function useApartment() {
  const value = useContext(Context);
  if (!value) throw new Error("ApartmentProvider is required");
  return value;
}
