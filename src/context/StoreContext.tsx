import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  DEFAULT_TELEGRAM_HANDLE,
  handleFirestoreError,
  OperationType,
  OWNER_ADMIN_EMAIL,
} from '../lib/firebase';
import { getCopy } from '../lib/i18n';
import type { BagItem, Category, Lang, Product, StoreSettings } from '../types/store';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'error';
}

interface StoreContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  dir: 'ltr' | 'rtl';
  t: ReturnType<typeof getCopy>;
  pathname: string;
  navigate: (to: string) => void;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  categories: Category[];
  publishedProducts: Product[];
  adminProducts: Product[];
  catalogLoading: boolean;
  settings: StoreSettings | null;
  settingsExists: boolean;
  telegramHandle: string;
  bag: BagItem[];
  bagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  addToBag: (productId: string) => void;
  removeFromBag: (productId: string) => void;
  updateBagQty: (productId: string, qty: number) => void;
  clearBag: () => void;
  bagCount: number;
  toasts: ToastMessage[];
  notify: (text: string, tone?: 'info' | 'error') => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const LANG_KEY = 'noctera_lang';
const BAG_KEY = 'noctera_reading_bag';

function readInitialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'ar' || saved === 'en') return saved;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

function readInitialBag(): BagItem[] {
  try {
    const raw = localStorage.getItem(BAG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.productId === 'string' && Number.isFinite(item.quantity))
      .map((item) => ({
        productId: item.productId,
        quantity: Math.max(1, Math.min(20, Math.round(item.quantity))),
      }));
  } catch {
    return [];
  }
}

function normalizePath(path: string): string {
  const clean = path.split('?')[0].split('#')[0] || '/';
  if (clean.length > 1 && clean.endsWith('/')) return clean.slice(0, -1);
  return clean;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readInitialLang);
  const [pathname, setPathname] = useState<string>(() => normalizePath(window.location.pathname));
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [publishedProducts, setPublishedProducts] = useState<Product[]>([]);
  const [adminProducts, setAdminProducts] = useState<Product[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [settingsExists, setSettingsExists] = useState(false);

  const [bag, setBag] = useState<BagItem[]>(readInitialBag);
  const [bagOpen, setBagOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dir: 'ltr' | 'rtl' = lang === 'ar' ? 'rtl' : 'ltr';
  const t = useMemo(() => getCopy(lang), [lang]);

  const notify = useCallback((text: string, tone: 'info' | 'error' = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'en' ? 'ar' : 'en');
  }, [lang, setLang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const navigate = useCallback((to: string) => {
    const target = normalizePath(to);
    const full = to.startsWith('/') ? to : `/${to}`;
    if (window.location.pathname + window.location.search !== full) {
      window.history.pushState({}, '', full);
    }
    setPathname(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setPathname(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Auth listener + explicit admin verification
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      if (currentUser.emailVerified && currentUser.email === OWNER_ADMIN_EMAIL) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      if (currentUser.emailVerified) {
        try {
          const snap = await getDoc(doc(db, 'admins', currentUser.uid));
          setIsAdmin(snap.exists());
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Public live categories listener
  useEffect(() => {
    const q = query(collection(db, 'categories'), orderBy('sortOrder', 'asc'), limit(100));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Category, 'id'>),
        }));
        setCategories(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'categories');
      }
    );
    return unsubscribe;
  }, []);

  // Public live published products listener (must filter isPublished == true for Firestore rule enforcement)
  useEffect(() => {
    const q = query(
      collection(db, 'products'),
      where('isPublished', '==', true),
      limit(120)
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Product, 'id'>),
          }))
          .sort((a, b) => {
            const ta = a.createdAt?.toMillis?.() ?? 0;
            const tb = b.createdAt?.toMillis?.() ?? 0;
            return tb - ta;
          });
        setPublishedProducts(list);
        setCatalogLoading(false);
      },
      (error) => {
        setCatalogLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
    );
    return unsubscribe;
  }, []);

  // Admin-only full catalog listener (includes drafts/hidden items)
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setAdminProducts([]);
      return;
    }
    const q = query(collection(db, 'products'), limit(200));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Product, 'id'>),
          }))
          .sort((a, b) => {
            const ta = a.createdAt?.toMillis?.() ?? 0;
            const tb = b.createdAt?.toMillis?.() ?? 0;
            return tb - ta;
          });
        setAdminProducts(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
    );
    return unsubscribe;
  }, [authReady, isAdmin]);

  // Public singleton store settings listener
  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, 'settings', 'store'),
      (snap) => {
        if (snap.exists()) {
          setSettings(snap.data() as StoreSettings);
          setSettingsExists(true);
        } else {
          setSettings(null);
          setSettingsExists(false);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'settings/store');
      }
    );
    return unsubscribe;
  }, []);

  // Persist reading bag in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(BAG_KEY, JSON.stringify(bag));
    } catch {
      // ignore storage errors
    }
  }, [bag]);

  const addToBag = useCallback(
    (productId: string) => {
      setBag((prev) => {
        const existing = prev.find((item) => item.productId === productId);
        if (existing) {
          return prev.map((item) =>
            item.productId === productId
              ? { ...item, quantity: Math.min(20, item.quantity + 1) }
              : item
          );
        }
        return [...prev, { productId, quantity: 1 }];
      });
      notify(t.product.addedToBag);
    },
    [notify, t.product.addedToBag]
  );

  const removeFromBag = useCallback((productId: string) => {
    setBag((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const updateBagQty = useCallback((productId: string, qty: number) => {
    if (qty <= 0) {
      setBag((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    setBag((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.max(1, Math.min(20, Math.round(qty))) }
          : item
      )
    );
  }, []);

  const clearBag = useCallback(() => {
    setBag([]);
  }, []);

  const bagCount = useMemo(
    () => bag.reduce((sum, item) => sum + item.quantity, 0),
    [bag]
  );

  const telegramHandle = settings?.telegramHandle || DEFAULT_TELEGRAM_HANDLE;

  const value = useMemo<StoreContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang,
      dir,
      t,
      pathname,
      navigate,
      authReady,
      user,
      isAdmin,
      categories,
      publishedProducts,
      adminProducts,
      catalogLoading,
      settings,
      settingsExists,
      telegramHandle,
      bag,
      bagOpen,
      setBagOpen,
      addToBag,
      removeFromBag,
      updateBagQty,
      clearBag,
      bagCount,
      toasts,
      notify,
    }),
    [
      lang,
      setLang,
      toggleLang,
      dir,
      t,
      pathname,
      navigate,
      authReady,
      user,
      isAdmin,
      categories,
      publishedProducts,
      adminProducts,
      catalogLoading,
      settings,
      settingsExists,
      telegramHandle,
      bag,
      bagOpen,
      addToBag,
      removeFromBag,
      updateBagQty,
      clearBag,
      bagCount,
      toasts,
      notify,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
