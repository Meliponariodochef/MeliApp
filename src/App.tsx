import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { MeliponariesView } from './components/MeliponariesView';
import { HivesView } from './components/HivesView';
import { ProductionView } from './components/ProductionView';
import { InspectionsFeedingView } from './components/InspectionsFeedingView';
import { DivisionsTrapsView } from './components/DivisionsTrapsView';
import { FloraCatalogView } from './components/FloraCatalogView';
import { SpeciesGuideView } from './components/SpeciesGuideView';
import { RemindersView } from './components/RemindersView';
import { MarketplaceView } from './components/MarketplaceView';
import { AiAdvisorModal } from './components/AiAdvisorModal';
import { QrCodeModal } from './components/QrCodeModal';
import { ExportBackupModal } from './components/ExportBackupModal';
import { AuthModal } from './components/AuthModal';
import { UserProfileModal } from './components/UserProfileModal';
import { AccessGateView } from './components/AccessGateView';
import { OfflineSyncBanner } from './components/OfflineSyncBanner';
import { queueSyncItem } from './utils/offlineSync';
import { evaluateMarketplaceItem, isValidIsoDate } from './utils/marketplaceSanitizer';
import { validateHiveSpeciesRegistration } from './utils/biologicalAudit';

import { 
  Meliponary, 
  Hive, 
  HarvestRecord, 
  InspectionRecord, 
  FeedingRecord, 
  DivisionRecord, 
  BaitTrapRecord, 
  ReminderRecord, 
  FloraItem, 
  MarketplaceItem 
} from './types';

import { 
  INITIAL_MELIPONARIES, 
  INITIAL_HIVES, 
  INITIAL_HARVESTS, 
  INITIAL_INSPECTIONS, 
  INITIAL_FEEDINGS, 
  INITIAL_DIVISIONS, 
  INITIAL_BAIT_TRAPS, 
  INITIAL_FLORA, 
  INITIAL_SPECIES,
  INITIAL_REMINDERS,
  INITIAL_MARKETPLACE_ITEMS
} from './data/mockData';
import { MERGED_RAIZER_DUPLICATE_MARKETPLACE_IDS } from './data/raizerMarketplaceData';

import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import {
  fetchUserCollectionOnce,
  isFirestoreQuotaError,
  saveUserItem,
  deleteUserItem,
  subscribeMarketplaceItems,
  saveMarketplaceItem,
  deleteMarketplaceItem,
  clearMarketplaceCatalog,
  restoreMarketplaceDefaults
} from './services/firestoreService';

const MARKETPLACE_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 horas para usuários comuns/visitantes
const MARKETPLACE_CACHE_SYNCED_AT_KEY = 'meliapp_marketplace_synced_at';
const MARKETPLACE_CACHE_VERSION_KEY = 'meliapp_marketplace_cache_version';
const MARKETPLACE_CACHE_VERSION = 'v2026-12-19-shopee-temu';

function MeliponaryApp() {
  const { currentUser, userProfile, userRole, isAdmin, isDemo, loading, setCloudSyncStatus } = useAuth();
  const [permissionNotice, setPermissionNotice] = useState<string | null>(null);

  const requireAdminAction = (actionLabel: string): boolean => {
    if (!isAdmin || userRole !== 'admin') {
      const msg = `Ação bloqueada: apenas o administrador pode ${actionLabel}.`;
      console.warn(`[RBAC] ${msg}`);
      setPermissionNotice(msg);
      setTimeout(() => setPermissionNotice(null), 4500);
      return false;
    }
    return true;
  };

  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedMeliponaryId, setSelectedMeliponaryId] = useState<string | undefined>(undefined);
  const [selectedHiveIdForReminder, setSelectedHiveIdForReminder] = useState<string | undefined>(undefined);
  const [preselectedSpeciesForNewHive, setPreselectedSpeciesForNewHive] = useState<{
    speciesId: string;
    confirmed: boolean;
  } | null>(null);

  // Modals state
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [selectedHiveForQr, setSelectedHiveForQr] = useState<Hive | null>(null);
  const [aiContext, setAiContext] = useState<any>(null);

  // Helper to isolate localStorage per authenticated user UID or guest
  const getStorageKey = (key: string) => {
    return currentUser ? `meliapp_${currentUser.uid}_${key}` : `meliapp_guest_${key}`;
  };

  // State
  const [meliponaries, setMeliponaries] = useState<Meliponary[]>([]);
  const [hives, setHives] = useState<Hive[]>([]);
  const [harvests, setHarvests] = useState<HarvestRecord[]>([]);
  const [inspections, setInspections] = useState<InspectionRecord[]>([]);
  const [feedings, setFeedings] = useState<FeedingRecord[]>([]);
  const [divisions, setDivisions] = useState<DivisionRecord[]>([]);
  const [traps, setTraps] = useState<BaitTrapRecord[]>([]);
  const [reminders, setReminders] = useState<ReminderRecord[]>([]);
  const [marketplaceSearchQuery, setMarketplaceSearchQuery] = useState<string>('');
  const [marketplaceCategory, setMarketplaceCategory] = useState<string>('all');
  const [marketplaceTargetItemId, setMarketplaceTargetItemId] = useState<string | null>(null);

  const [floraList, setFloraList] = useState<FloraItem[]>(() => {
    const FLORA_VERSION_KEY = 'meliapp_flora_version_v9';
    const hasCurrentVersion = localStorage.getItem(FLORA_VERSION_KEY);
    if (!hasCurrentVersion) {
      localStorage.setItem(FLORA_VERSION_KEY, 'true');
      localStorage.setItem('meliapp_flora', JSON.stringify(INITIAL_FLORA));
      return INITIAL_FLORA;
    }
    const saved = localStorage.getItem('meliapp_flora');
    if (saved) {
      try {
        const parsed: FloraItem[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 50) {
          return parsed;
        }
      } catch (err) {
        console.warn('Error parsing stored flora list:', err);
      }
    }
    localStorage.setItem('meliapp_flora', JSON.stringify(INITIAL_FLORA));
    return INITIAL_FLORA;
  });

  const mergeCatalogItemWithBase = (
    incoming: MarketplaceItem,
    baseMap: Map<string, MarketplaceItem>
  ): MarketplaceItem => {
    const base = baseMap.get(incoming.id);
    // Se for item padrão (Raízer ou Partner) vindo de cache antigo SEM data de consulta real,
    // aplica os dados higienizados da base para remover preços sintéticos / selos falsos antigos.
    if (
      base &&
      (incoming.id.startsWith('mkt-raizer-') || incoming.id.startsWith('mkt-partner-')) &&
      !isValidIsoDate(incoming.priceCheckedAt) &&
      incoming.status !== 'oculto'
    ) {
      return evaluateMarketplaceItem({
        ...incoming,
        title: base.title,
        description: base.description,
        priceBrl: base.priceBrl,
        priceCheckedAt: base.priceCheckedAt,
        originalPriceBrl: base.originalPriceBrl,
        originalPriceCheckedAt: base.originalPriceCheckedAt,
        unit: base.unit,
        condition: base.condition,
        sellerName: base.sellerName,
        sellerCityState: base.sellerCityState,
        shippingOrigin: base.shippingOrigin,
        deliveryOptions: base.deliveryOptions,
        discountCoupon: base.discountCoupon,
        affiliateUrl: base.affiliateUrl,
        imageUrl: base.imageUrl,
        isApisAdapted: base.isApisAdapted,
        apisAdaptationNote: base.apisAdaptationNote,
        isAffiliate: base.isAffiliate,
        isDirectSellerCommission: base.isDirectSellerCommission,
        scientificName: base.scientificName,
        floweringCatalogText: base.floweringCatalogText,
        floralResourceCatalogText: base.floralResourceCatalogText,
        habit: base.habit,
        ecologicalRiskFlag: base.ecologicalRiskFlag,
        ecologicalRiskNote: base.ecologicalRiskNote,
        raizerStockStatus: base.raizerStockStatus,
        raizerLastCheckedAt: base.raizerLastCheckedAt,
        mergedFromIds: base.mergedFromIds,
        mergedOriginalTitles: base.mergedOriginalTitles,
        adminCommissionNote: incoming.adminCommissionNote ?? base.adminCommissionNote,
        status: base.status,
      }).item;
    }
    return evaluateMarketplaceItem(incoming).item;
  };

  const [marketplaceItems, setMarketplaceItems] = useState<MarketplaceItem[]>(() => {
    const saved = localStorage.getItem('meliapp_marketplace');
    const initialMap = new Map(INITIAL_MARKETPLACE_ITEMS.map((i) => [i.id, i]));
    let deletedIds = new Set<string>();
    try {
      const rawDeleted = localStorage.getItem('meliapp_marketplace_deleted');
      if (rawDeleted) {
        const parsedDel = JSON.parse(rawDeleted);
        if (Array.isArray(parsedDel)) deletedIds = new Set(parsedDel);
      }
    } catch {}

    const itemMap = new Map<string, MarketplaceItem>();
    INITIAL_MARKETPLACE_ITEMS.forEach((i) => {
      if (!deletedIds.has(i.id) && !MERGED_RAIZER_DUPLICATE_MARKETPLACE_IDS.has(i.id)) {
        itemMap.set(i.id, evaluateMarketplaceItem(i).item);
      }
    });

    if (saved) {
      try {
        const parsed: MarketplaceItem[] = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          parsed.forEach((i) => {
            if (!deletedIds.has(i.id) && !MERGED_RAIZER_DUPLICATE_MARKETPLACE_IDS.has(i.id)) {
              itemMap.set(i.id, mergeCatalogItemWithBase(i, initialMap));
            }
          });
        }
      } catch {
        // fallback
      }
    }
    return Array.from(itemMap.values());
  });
  const [marketplaceSyncStatus, setMarketplaceSyncStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [marketplaceSyncError, setMarketplaceSyncError] = useState<string | null>(null);
  const [marketplaceSyncAttempt, setMarketplaceSyncAttempt] = useState<number>(0);

  // Hydrate local cache based on current authenticated user or guest
  useEffect(() => {
    const key = currentUser ? currentUser.uid : 'guest';
    const savedMel = localStorage.getItem(`meliapp_${key}_meliponaries`);
    const savedHiv = localStorage.getItem(`meliapp_${key}_hives`);
    const savedHar = localStorage.getItem(`meliapp_${key}_harvests`);
    const savedInsp = localStorage.getItem(`meliapp_${key}_inspections`);
    const savedFeed = localStorage.getItem(`meliapp_${key}_feedings`);
    const savedDiv = localStorage.getItem(`meliapp_${key}_divisions`);
    const savedTrap = localStorage.getItem(`meliapp_${key}_traps`);
    const savedRem = localStorage.getItem(`meliapp_${key}_reminders`);

    setMeliponaries(savedMel ? JSON.parse(savedMel) : []);
    setHives(savedHiv ? JSON.parse(savedHiv) : []);
    setHarvests(savedHar ? JSON.parse(savedHar) : []);
    setInspections(savedInsp ? JSON.parse(savedInsp) : []);
    setFeedings(savedFeed ? JSON.parse(savedFeed) : []);
    setDivisions(savedDiv ? JSON.parse(savedDiv) : []);
    setTraps(savedTrap ? JSON.parse(savedTrap) : []);
    setReminders(savedRem ? JSON.parse(savedRem) : []);
  }, [currentUser]);

  // Scoped local storage caching
  useEffect(() => {
    localStorage.setItem(getStorageKey('meliponaries'), JSON.stringify(meliponaries));
  }, [meliponaries, currentUser]);

  useEffect(() => {
    localStorage.setItem(getStorageKey('hives'), JSON.stringify(hives));
  }, [hives, currentUser]);

  useEffect(() => {
    localStorage.setItem(getStorageKey('harvests'), JSON.stringify(harvests));
  }, [harvests, currentUser]);

  useEffect(() => {
    localStorage.setItem(getStorageKey('inspections'), JSON.stringify(inspections));
  }, [inspections, currentUser]);

  useEffect(() => {
    localStorage.setItem(getStorageKey('feedings'), JSON.stringify(feedings));
  }, [feedings, currentUser]);

  useEffect(() => {
    localStorage.setItem(getStorageKey('divisions'), JSON.stringify(divisions));
  }, [divisions, currentUser]);

  useEffect(() => {
    localStorage.setItem(getStorageKey('traps'), JSON.stringify(traps));
  }, [traps, currentUser]);

  useEffect(() => {
    localStorage.setItem(getStorageKey('reminders'), JSON.stringify(reminders));
  }, [reminders, currentUser]);

  useEffect(() => {
    localStorage.setItem('meliapp_flora', JSON.stringify(floraList));
  }, [floraList]);

  useEffect(() => {
    localStorage.setItem('meliapp_marketplace', JSON.stringify(marketplaceItems));
  }, [marketplaceItems]);

  // One-time-per-session Firestore load for Authenticated User Collections (zero continuous onSnapshot listeners)
  // Flora permanece 100% na base curada local para usuários comuns; apenas admin lê customizações de flora na nuvem.
  const userCloudSyncDoneRef = React.useRef<string | null>(null);
  useEffect(() => {
    if (!currentUser) {
      userCloudSyncDoneRef.current = null;
      return;
    }
    if (isDemo) {
      setCloudSyncStatus('synced');
      return;
    }

    const userSyncKey = `${currentUser.uid}:${isAdmin ? 'admin' : 'user'}`;
    if (userCloudSyncDoneRef.current === userSyncKey) {
      return;
    }

    let cancelled = false;
    setCloudSyncStatus('syncing');

    const loadUserCollections = async () => {
      try {
        const [
          meliponariesRes,
          hivesRes,
          harvestsRes,
          inspectionsRes,
          feedingsRes,
          divisionsRes,
          trapsRes,
          remindersRes,
          floraRes,
        ] = await Promise.all([
          fetchUserCollectionOnce<Meliponary>(currentUser.uid, 'meliponaries'),
          fetchUserCollectionOnce<Hive>(currentUser.uid, 'hives'),
          fetchUserCollectionOnce<HarvestRecord>(currentUser.uid, 'harvests'),
          fetchUserCollectionOnce<InspectionRecord>(currentUser.uid, 'inspections'),
          fetchUserCollectionOnce<FeedingRecord>(currentUser.uid, 'feedings'),
          fetchUserCollectionOnce<DivisionRecord>(currentUser.uid, 'divisions'),
          fetchUserCollectionOnce<BaitTrapRecord>(currentUser.uid, 'traps'),
          fetchUserCollectionOnce<ReminderRecord>(currentUser.uid, 'reminders'),
          isAdmin ? fetchUserCollectionOnce<FloraItem>(currentUser.uid, 'flora') : Promise.resolve(null),
        ]);

        if (cancelled) return;

        if (meliponariesRes !== null) setMeliponaries(meliponariesRes);
        if (hivesRes !== null) setHives(hivesRes);
        if (harvestsRes !== null) setHarvests(harvestsRes);
        if (inspectionsRes !== null) setInspections(inspectionsRes);
        if (feedingsRes !== null) setFeedings(feedingsRes);
        if (divisionsRes !== null) setDivisions(divisionsRes);
        if (trapsRes !== null) setTraps(trapsRes);
        if (remindersRes !== null) setReminders(remindersRes);
        if (isAdmin && floraRes && floraRes.length > 0) {
          setFloraList(floraRes);
        }

        userCloudSyncDoneRef.current = userSyncKey;
        setCloudSyncStatus('synced');
      } catch (err) {
        if (cancelled) return;
        userCloudSyncDoneRef.current = userSyncKey;
        setCloudSyncStatus('offline');
        if (isFirestoreQuotaError(err)) {
          setPermissionNotice(
            'Limite diário gratuito do banco de dados atingido temporariamente. Exibindo seus dados salvos localmente neste dispositivo.'
          );
        }
      }
    };

    loadUserCollections();

    return () => {
      cancelled = true;
    };
  }, [currentUser?.uid, isDemo, isAdmin]);

  // One-time bounded Firestore read for Global Marketplace with 6h local TTL cache for non-admin sessions
  const marketplaceSyncDoneForSessionRef = React.useRef<string | null>(null);
  useEffect(() => {
    if (loading) return;

    const sessionIdentity = currentUser?.uid || (isDemo ? 'demo' : 'guest');
    const sessionSyncKey = `${sessionIdentity}:${isAdmin ? 'admin' : 'user'}:${marketplaceSyncAttempt}`;
    if (marketplaceSyncDoneForSessionRef.current === sessionSyncKey) {
      return;
    }

    // Reaproveita cache local dentro do TTL (6h) para usuários comuns/demo em carregamentos automáticos (0 leituras no Firestore)
    const isManualRetry = marketplaceSyncAttempt > 0;
    if (!isAdmin && !isManualRetry) {
      try {
        const cachedVersion = localStorage.getItem(MARKETPLACE_CACHE_VERSION_KEY);
        const cachedSyncedAt = Number(localStorage.getItem(MARKETPLACE_CACHE_SYNCED_AT_KEY) || '0');
        const rawCached = localStorage.getItem('meliapp_marketplace');
        const isFresh =
          cachedVersion === MARKETPLACE_CACHE_VERSION &&
          cachedSyncedAt > 0 &&
          Date.now() - cachedSyncedAt < MARKETPLACE_CACHE_TTL_MS &&
          Boolean(rawCached);

        if (isFresh && rawCached) {
          const parsedCached = JSON.parse(rawCached);
          if (Array.isArray(parsedCached) && parsedCached.length > 0) {
            marketplaceSyncDoneForSessionRef.current = sessionSyncKey;
            setMarketplaceSyncStatus('success');
            setMarketplaceSyncError(null);
            return;
          }
        }
      } catch {
        // segue para sincronização única normal
      }
    }

    setMarketplaceSyncStatus('loading');
    setMarketplaceSyncError(null);

    const unsubMarketplace = subscribeMarketplaceItems(
      (firestoreItems, remoteDeletedIds) => {
        let localSaved: MarketplaceItem[] = [];
        try {
          const raw = localStorage.getItem('meliapp_marketplace');
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) localSaved = parsed;
          }
        } catch {}

        let deletedIds = new Set<string>(remoteDeletedIds || []);
        try {
          const rawDeleted = localStorage.getItem('meliapp_marketplace_deleted');
          if (rawDeleted) {
            const parsedDel = JSON.parse(rawDeleted);
            if (Array.isArray(parsedDel)) {
              parsedDel.forEach((id) => {
                if (typeof id === 'string') deletedIds.add(id);
              });
            }
          }
          if (deletedIds.size > 0) {
            localStorage.setItem('meliapp_marketplace_deleted', JSON.stringify(Array.from(deletedIds)));
          }
        } catch {}

        const initialMap = new Map(INITIAL_MARKETPLACE_ITEMS.map((i) => [i.id, i]));

        const itemMap = new Map<string, MarketplaceItem>();
        INITIAL_MARKETPLACE_ITEMS.forEach((item) => {
          if (!deletedIds.has(item.id) && !MERGED_RAIZER_DUPLICATE_MARKETPLACE_IDS.has(item.id)) {
            itemMap.set(item.id, evaluateMarketplaceItem(item).item);
          }
        });

        localSaved.forEach((item) => {
          if (!deletedIds.has(item.id) && !MERGED_RAIZER_DUPLICATE_MARKETPLACE_IDS.has(item.id)) {
            itemMap.set(item.id, mergeCatalogItemWithBase(item, initialMap));
          }
        });

        // Firestore é a fonte autoritativa para os produtos cadastrados manualmente pelo admin (Shopee/Temu)
        if (firestoreItems && firestoreItems.length > 0) {
          firestoreItems.forEach((item) => {
            if (!deletedIds.has(item.id) && !MERGED_RAIZER_DUPLICATE_MARKETPLACE_IDS.has(item.id)) {
              itemMap.set(item.id, mergeCatalogItemWithBase(item, initialMap));
            }
          });
        }

        const mergedList = Array.from(itemMap.values());
        marketplaceSyncDoneForSessionRef.current = sessionSyncKey;
        setMarketplaceItems(mergedList);
        try {
          localStorage.setItem('meliapp_marketplace', JSON.stringify(mergedList));
          localStorage.setItem(MARKETPLACE_CACHE_SYNCED_AT_KEY, String(Date.now()));
          localStorage.setItem(MARKETPLACE_CACHE_VERSION_KEY, MARKETPLACE_CACHE_VERSION);
        } catch {}
        setMarketplaceSyncStatus('success');
        setMarketplaceSyncError(null);
      },
      (err) => {
        marketplaceSyncDoneForSessionRef.current = sessionSyncKey;
        setMarketplaceSyncStatus('error');
        setMarketplaceSyncError(
          isFirestoreQuotaError(err)
            ? 'Limite diário gratuito do banco atingido temporariamente; exibindo catálogo local.'
            : err?.message || 'Não foi possível sincronizar o catálogo online agora.'
        );
      }
    );

    return () => unsubMarketplace();
  }, [loading, currentUser?.uid, isDemo, isAdmin, marketplaceSyncAttempt]);

  const handleRetryMarketplaceSync = () => {
    try {
      localStorage.removeItem(MARKETPLACE_CACHE_SYNCED_AT_KEY);
    } catch {}
    marketplaceSyncDoneForSessionRef.current = null;
    setMarketplaceSyncAttempt((prev) => prev + 1);
  };

  // Handlers for Marketplace (Admin Only)
  const handleAddMarketplaceItem = async (newItem: Omit<MarketplaceItem, 'id' | 'createdAt'>) => {
    if (!requireAdminAction('cadastrar produtos na Loja')) return;
    const nowIso = new Date().toISOString().split('T')[0];
    const created: MarketplaceItem = evaluateMarketplaceItem({
      ...newItem,
      id: `mkt-${Date.now()}`,
      createdAt: nowIso,
      updatedAt: nowIso,
    }).item;
    
    // 1. Immediately update state
    setMarketplaceItems((prev) => [created, ...prev.filter(i => i.id !== created.id)]);
    
    // 2. Immediately update localStorage
    try {
      const currentSaved = localStorage.getItem('meliapp_marketplace');
      const list: MarketplaceItem[] = currentSaved ? JSON.parse(currentSaved) : [];
      const updatedList = [created, ...list.filter(i => i.id !== created.id)];
      localStorage.setItem('meliapp_marketplace', JSON.stringify(updatedList));
    } catch (e) {
      console.warn('Error saving marketplace item to localStorage:', e);
    }

    // 3. Save to Firestore
    try {
      await saveMarketplaceItem(created, userRole);
    } catch (err) {
      console.warn('Error saving marketplace item to Firestore:', err);
    }
  };

  const handleUpdateMarketplaceItem = async (updatedItem: MarketplaceItem) => {
    if (!requireAdminAction('editar produtos da Loja')) return;
    const sanitized = evaluateMarketplaceItem({
      ...updatedItem,
      updatedAt: new Date().toISOString().split('T')[0],
    }).item;
    // 1. Immediately update state
    setMarketplaceItems((prev) => prev.map((i) => (i.id === sanitized.id ? sanitized : i)));
    
    // 2. Immediately update localStorage (upsert)
    try {
      const currentSaved = localStorage.getItem('meliapp_marketplace');
      const list: MarketplaceItem[] = currentSaved ? JSON.parse(currentSaved) : [];
      const exists = list.some((i) => i.id === sanitized.id);
      const updatedList = exists
        ? list.map((i) => (i.id === sanitized.id ? sanitized : i))
        : [sanitized, ...list];
      localStorage.setItem('meliapp_marketplace', JSON.stringify(updatedList));
    } catch (e) {
      console.warn('Error updating marketplace item in localStorage:', e);
    }

    // 3. Save to Firestore
    try {
      await saveMarketplaceItem(sanitized, userRole);
    } catch (err) {
      console.warn('Error updating marketplace item in Firestore:', err);
    }
  };

  const handleDeleteMarketplaceItem = async (id: string) => {
    if (!requireAdminAction('excluir produtos da Loja')) return;
    // 1. Immediately update state
    setMarketplaceItems((prev) => prev.filter((i) => i.id !== id));
    
    // 2. Immediately update localStorage & deleted tracker
    try {
      const rawDeleted = localStorage.getItem('meliapp_marketplace_deleted');
      const delList: string[] = rawDeleted ? JSON.parse(rawDeleted) : [];
      if (!delList.includes(id)) {
        delList.push(id);
        localStorage.setItem('meliapp_marketplace_deleted', JSON.stringify(delList));
      }

      const currentSaved = localStorage.getItem('meliapp_marketplace');
      const list: MarketplaceItem[] = currentSaved ? JSON.parse(currentSaved) : [];
      const updatedList = list.filter((i) => i.id !== id);
      localStorage.setItem('meliapp_marketplace', JSON.stringify(updatedList));
    } catch (e) {
      console.warn('Error deleting marketplace item in localStorage:', e);
    }

    // 3. Delete from Firestore
    try {
      await deleteMarketplaceItem(id, userRole);
    } catch (err) {
      console.warn('Error deleting marketplace item in Firestore:', err);
    }
  };

  const handleClearMarketplaceItems = async () => {
    if (!requireAdminAction('limpar o catálogo da Loja')) return;
    const allIds = Array.from(
      new Set([
        ...INITIAL_MARKETPLACE_ITEMS.map((i) => i.id),
        ...marketplaceItems.map((i) => i.id),
      ])
    );
    setMarketplaceItems([]);
    try {
      localStorage.setItem('meliapp_marketplace', JSON.stringify([]));
      localStorage.setItem('meliapp_marketplace_deleted', JSON.stringify(allIds));
    } catch (e) {
      console.warn('Error clearing marketplace in localStorage:', e);
    }
    try {
      await clearMarketplaceCatalog(allIds, userRole);
    } catch (err) {
      console.warn('Error clearing marketplace catalog in Firestore:', err);
    }
  };

  const handleRestoreDefaultCatalog = async () => {
    if (!requireAdminAction('sincronizar o catálogo da Loja')) return;
    // 1. Limpa lista de excluídos
    localStorage.removeItem('meliapp_marketplace_deleted');
    // 2. Preserva produtos cadastrados manualmente pelo admin e recarrega referências Raízer/base
    const manualAdminItems = marketplaceItems.filter(
      (i) => !i.id.startsWith('mkt-raizer-') && !i.id.startsWith('mkt-partner-')
    );
    const mergedCatalog = [
      ...manualAdminItems,
      ...INITIAL_MARKETPLACE_ITEMS.map((i) => evaluateMarketplaceItem(i).item),
    ];
    setMarketplaceItems(mergedCatalog);
    // 3. Atualiza localStorage
    localStorage.setItem('meliapp_marketplace', JSON.stringify(mergedCatalog));
    // 4. Persiste no Firestore
    try {
      await restoreMarketplaceDefaults(userRole);
    } catch (err) {
      console.warn('Error restoring default catalog in Firestore:', err);
    }
  };

  // Handlers for Flora (Admin Only)
  const handleAddFlora = async (newPlant: Omit<FloraItem, 'id'>) => {
    if (!requireAdminAction('adicionar plantas na Flora')) return;
    const created: FloraItem = {
      ...newPlant,
      id: `flor-${Date.now()}`,
    };
    setFloraList([created, ...floraList]);
    if (currentUser) {
      await saveUserItem(currentUser.uid, 'flora', created, userRole);
    }
  };

  const handleUpdateFlora = async (updated: FloraItem) => {
    if (!requireAdminAction('editar plantas da Flora')) return;
    setFloraList(floraList.map((f) => (f.id === updated.id ? updated : f)));
    if (currentUser) {
      await saveUserItem(currentUser.uid, 'flora', updated, userRole);
    }
  };

  const handleDeleteFlora = async (id: string) => {
    if (!requireAdminAction('excluir plantas da Flora')) return;
    setFloraList(floraList.filter((f) => f.id !== id));
    if (currentUser) {
      await deleteUserItem(currentUser.uid, 'flora', id, userRole);
    }
  };

  const handleSyncRaizerFlora = async () => {
    if (!requireAdminAction('sincronizar o catálogo da Flora')) return;
    setFloraList(INITIAL_FLORA);
    localStorage.setItem('meliapp_flora', JSON.stringify(INITIAL_FLORA));
    if (currentUser) {
      for (const item of INITIAL_FLORA) {
        await saveUserItem(currentUser.uid, 'flora', item, userRole);
      }
    }
  };

  // Handlers for Reminders
  const handleAddReminder = async (newRem: Omit<ReminderRecord, 'id' | 'createdAt'>) => {
    const created: ReminderRecord = {
      ...newRem,
      id: `rem-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setReminders([created, ...reminders]);
    if (currentUser) {
      await saveUserItem(currentUser.uid, 'reminders', created);
    }
  };

  const handleUpdateReminder = async (updated: ReminderRecord) => {
    setReminders(reminders.map((r) => (r.id === updated.id ? updated : r)));
    if (currentUser) {
      await saveUserItem(currentUser.uid, 'reminders', updated);
    }
  };

  const handleDeleteReminder = async (id: string) => {
    setReminders(reminders.filter((r) => r.id !== id));
    if (currentUser) {
      await deleteUserItem(currentUser.uid, 'reminders', id);
    }
  };

  const handleToggleCompleteReminder = async (id: string) => {
    const target = reminders.find((r) => r.id === id);
    if (!target) return;
    const isDone = target.status === 'Concluído';
    const updated: ReminderRecord = {
      ...target,
      status: isDone ? 'Pendente' : 'Concluído',
      completedAt: isDone ? undefined : new Date().toISOString().split('T')[0],
    };
    setReminders(reminders.map((r) => (r.id === id ? updated : r)));
    if (currentUser) {
      await saveUserItem(currentUser.uid, 'reminders', updated);
    }
  };

  // Handlers for Meliponaries
  const handleAddMeliponary = async (newMel: Omit<Meliponary, 'id' | 'createdAt'>) => {
    const created: Meliponary = {
      ...newMel,
      id: `mel-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setMeliponaries([created, ...meliponaries]);
    queueSyncItem('meliponary', 'CREATE', created);
    if (currentUser) {
      await saveUserItem(currentUser.uid, 'meliponaries', created);
    }
  };

  const handleUpdateMeliponary = async (updated: Meliponary) => {
    setMeliponaries(meliponaries.map((m) => (m.id === updated.id ? updated : m)));
    queueSyncItem('meliponary', 'UPDATE', updated);
    if (currentUser) {
      await saveUserItem(currentUser.uid, 'meliponaries', updated);
    }
  };

  const handleDeleteMeliponary = async (id: string) => {
    setMeliponaries(meliponaries.filter((m) => m.id !== id));
    queueSyncItem('meliponary', 'DELETE', { id });
    if (currentUser) {
      await deleteUserItem(currentUser.uid, 'meliponaries', id);
    }
  };

  // Handlers for Hives (with save-time biological safety validation)
  const handleAddHive = async (newHive: Omit<Hive, 'id' | 'qrCodeId'>) => {
    const validation = validateHiveSpeciesRegistration(newHive.speciesId, INITIAL_SPECIES);
    if (!validation.allowed) {
      const msg =
        validation.reason ||
        'Cadastro bloqueado: espécie não permitida para criação comum de colmeia.';
      console.warn(`[BiologicalGuard] ${msg}`);
      setPermissionNotice(msg);
      setTimeout(() => setPermissionNotice(null), 6000);
      return;
    }

    const created: Hive = {
      ...newHive,
      id: `hive-${Date.now()}`,
      qrCodeId: `QR-${newHive.code}-${new Date().getFullYear()}`,
    };
    setHives([created, ...hives]);
    queueSyncItem('hive', 'CREATE', created);
    if (currentUser) {
      await saveUserItem(currentUser.uid, 'hives', created);
    }
  };

  const handleUpdateHive = async (updated: Hive) => {
    const existing = hives.find((h) => h.id === updated.id);
    const validation = validateHiveSpeciesRegistration(updated.speciesId, INITIAL_SPECIES, {
      existingSpeciesId: existing?.speciesId,
    });
    if (!validation.allowed) {
      const msg =
        validation.reason ||
        'Alteração bloqueada: espécie não permitida para criação comum de colmeia.';
      console.warn(`[BiologicalGuard] ${msg}`);
      setPermissionNotice(msg);
      setTimeout(() => setPermissionNotice(null), 6000);
      return;
    }

    setHives(hives.map((h) => (h.id === updated.id ? updated : h)));
    queueSyncItem('hive', 'UPDATE', updated);
    if (currentUser) {
      await saveUserItem(currentUser.uid, 'hives', updated);
    }
  };

  const handleDeleteHive = async (id: string) => {
    setHives(hives.filter((h) => h.id !== id));
    queueSyncItem('hive', 'DELETE', { id });
    if (currentUser) {
      await deleteUserItem(currentUser.uid, 'hives', id);
    }
  };

  // Handlers for Harvests
  const handleAddHarvest = async (newHarvest: Omit<HarvestRecord, 'id'>) => {
    const created: HarvestRecord = {
      ...newHarvest,
      id: `harv-${Date.now()}`,
    };
    setHarvests([created, ...harvests]);
    queueSyncItem('harvest', 'CREATE', created);
    if (currentUser) {
      await saveUserItem(currentUser.uid, 'harvests', created);
    }
  };

  const handleDeleteHarvest = async (id: string) => {
    setHarvests(harvests.filter((h) => h.id !== id));
    queueSyncItem('harvest', 'DELETE', { id });
    if (currentUser) {
      await deleteUserItem(currentUser.uid, 'harvests', id);
    }
  };

  // Handlers for Inspections & Feedings
  const handleAddInspection = async (newInsp: Omit<InspectionRecord, 'id'>) => {
    const created: InspectionRecord = {
      ...newInsp,
      id: `insp-${Date.now()}`,
    };
    setInspections([created, ...inspections]);
    queueSyncItem('inspection', 'CREATE', created);
    if (currentUser) {
      await saveUserItem(currentUser.uid, 'inspections', created);
    }
  };

  const handleDeleteInspection = async (id: string) => {
    setInspections(inspections.filter((i) => i.id !== id));
    queueSyncItem('inspection', 'DELETE', { id });
    if (currentUser) {
      await deleteUserItem(currentUser.uid, 'inspections', id);
    }
  };

  const handleAddFeeding = async (newFeed: Omit<FeedingRecord, 'id'>) => {
    const created: FeedingRecord = {
      ...newFeed,
      id: `feed-${Date.now()}`,
    };
    setFeedings([created, ...feedings]);
    queueSyncItem('feeding', 'CREATE', created);
    if (currentUser) {
      await saveUserItem(currentUser.uid, 'feedings', created);
    }
  };

  const handleDeleteFeeding = async (id: string) => {
    setFeedings(feedings.filter((f) => f.id !== id));
    queueSyncItem('feeding', 'DELETE', { id });
    if (currentUser) {
      await deleteUserItem(currentUser.uid, 'feedings', id);
    }
  };

  // Handlers for Divisions & Traps
  const handleAddDivision = async (newDiv: Omit<DivisionRecord, 'id'>) => {
    const created: DivisionRecord = {
      ...newDiv,
      id: `div-${Date.now()}`,
    };
    setDivisions([created, ...divisions]);
    queueSyncItem('division', 'CREATE', created);
    if (currentUser) {
      await saveUserItem(currentUser.uid, 'divisions', created);
    }
  };

  const handleDeleteDivision = async (id: string) => {
    setDivisions(divisions.filter((d) => d.id !== id));
    queueSyncItem('division', 'DELETE', { id });
    if (currentUser) {
      await deleteUserItem(currentUser.uid, 'divisions', id);
    }
  };

  const handleAddTrap = async (newTrap: Omit<BaitTrapRecord, 'id'>) => {
    const created: BaitTrapRecord = {
      ...newTrap,
      id: `trap-${Date.now()}`,
    };
    setTraps([created, ...traps]);
    queueSyncItem('trap', 'CREATE', created);
    if (currentUser) {
      await saveUserItem(currentUser.uid, 'traps', created);
    }
  };

  const handleDeleteTrap = async (id: string) => {
    setTraps(traps.filter((t) => t.id !== id));
    queueSyncItem('trap', 'DELETE', { id });
    if (currentUser) {
      await deleteUserItem(currentUser.uid, 'traps', id);
    }
  };

  // Import / Restore Backup (Admin Only)
  const handleImportData = (data: any) => {
    if (!requireAdminAction('restaurar backup de dados')) return;
    if (data.meliponaries) setMeliponaries(data.meliponaries);
    if (data.hives) setHives(data.hives);
    if (data.harvests) setHarvests(data.harvests);
    if (data.inspections) setInspections(data.inspections);
    if (data.feedings) setFeedings(data.feedings);
    if (data.divisions) setDivisions(data.divisions);
    if (data.traps) setTraps(data.traps);
  };

  const handleNavigateToMarketplaceForPlant = (plant?: { plantName: string; id?: string }) => {
    if (plant) {
      setMarketplaceCategory('plantas_sementes');
      setMarketplaceSearchQuery(plant.plantName);
      if (plant.id) {
        setMarketplaceTargetItemId(`mkt-raizer-${plant.id}`);
      } else {
        setMarketplaceTargetItemId(null);
      }
    } else {
      setMarketplaceCategory('all');
      setMarketplaceSearchQuery('');
      setMarketplaceTargetItemId(null);
    }
    setActiveTab('marketplace');
  };

  const urgentAlertsCount = hives.filter(h => h.strength <= 2 || h.queenStatus.includes('Sem Rainha')).length;
  const pendingRemindersCount = reminders.filter(r => r.status === 'Pendente' || r.status === 'Atrasado').length;

  // Access Gating: While verifying authentication state on boot
  if (loading) {
    return (
      <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col items-center justify-center p-4">
        <div className="relative w-24 h-24 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-emerald-500 p-0.5 shadow-2xl animate-pulse">
          <div className="w-full h-full bg-[#f3e6c8] rounded-[14px] flex items-center justify-center overflow-hidden">
            <img
              src="/assets/aistudio/APP_Image_i3n770i3n770i3n7_2f8f8df2.jpeg"
              alt="App Meliponário do Chef"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        <div className="mt-4 flex items-center space-x-2 text-xs font-semibold text-emerald-300 font-sans tracking-wide">
          <span className="w-3.5 h-3.5 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
          <span>Iniciando ambiente seguro MeliApp...</span>
        </div>
      </div>
    );
  }

  // Access Gating: Block app usage until user signs in
  if (!currentUser) {
    return <AccessGateView />;
  }

  return (
    <div className="min-h-screen bg-[#f8f6f0] dark:bg-[#121417] text-stone-900 dark:text-stone-100 font-sans flex flex-col selection:bg-emerald-700 selection:text-white transition-colors duration-200">
      
      {/* Offline PWA Status Banner */}
      <OfflineSyncBanner />

      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenQrScanner={() => {
          setSelectedHiveForQr(hives[0] || null);
          setIsQrModalOpen(true);
        }}
        onOpenAiAdvisor={() => {
          setAiContext(null);
          setIsAiModalOpen(true);
        }}
        onOpenExport={() => setIsExportModalOpen(true)}
        urgentAlertsCount={urgentAlertsCount}
        pendingRemindersCount={pendingRemindersCount}
      />

      {/* Explicit Demonstration Mode Indicator */}
      {isDemo && (
        <div
          role="status"
          className="bg-amber-100 dark:bg-amber-950/90 border-b border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-100 px-3 py-1.5 text-xs"
        >
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-semibold">
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-950 text-amber-100 dark:bg-amber-400 dark:text-stone-950 text-[10px] font-black uppercase tracking-wider">
                Modo Demonstração
              </span>
              <span>
                {isAdmin
                  ? 'Sessão de demonstração como Administrador (Chef André) — alterações locais para revisão.'
                  : 'Sessão de demonstração como Meliponicultor — dados salvos apenas neste navegador.'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Non-blocking RBAC Denial Feedback */}
      {permissionNotice && (
        <div
          role="alert"
          className="bg-rose-100 dark:bg-rose-950 border-b border-rose-300 dark:border-rose-800 text-rose-950 dark:text-rose-100 px-4 py-2 text-xs font-bold text-center"
        >
          {permissionNotice}
        </div>
      )}

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        
        {activeTab === 'dashboard' && (
          <DashboardView
            hives={hives}
            meliponaries={meliponaries}
            harvests={harvests}
            inspections={inspections}
            speciesList={INITIAL_SPECIES}
            reminders={reminders}
            setActiveTab={setActiveTab}
            onNewHarvest={() => setActiveTab('production')}
            onNewHive={() => setActiveTab('hives')}
            onNewInspection={() => setActiveTab('inspections')}
            onOpenAiAdvisor={() => {
              setAiContext(null);
              setIsAiModalOpen(true);
            }}
            onToggleReminderComplete={handleToggleCompleteReminder}
          />
        )}

        {activeTab === 'reminders' && (
          <RemindersView
            reminders={reminders}
            hives={hives}
            meliponaries={meliponaries}
            onAddReminder={handleAddReminder}
            onUpdateReminder={handleUpdateReminder}
            onDeleteReminder={handleDeleteReminder}
            onToggleComplete={handleToggleCompleteReminder}
            preselectedHiveId={selectedHiveIdForReminder}
          />
        )}

        {activeTab === 'meliponaries' && (
          <MeliponariesView
            meliponaries={meliponaries}
            hives={hives}
            onAddMeliponary={handleAddMeliponary}
            onUpdateMeliponary={handleUpdateMeliponary}
            onDeleteMeliponary={handleDeleteMeliponary}
            onSelectMeliponaryForHives={(melId) => {
              setSelectedMeliponaryId(melId);
              setActiveTab('hives');
            }}
          />
        )}

        {activeTab === 'hives' && (
          <HivesView
            hives={hives}
            meliponaries={meliponaries}
            speciesList={INITIAL_SPECIES}
            selectedMeliponaryId={selectedMeliponaryId}
            preselectedSpeciesId={preselectedSpeciesForNewHive?.speciesId || null}
            preselectedSpeciesConfirmed={Boolean(preselectedSpeciesForNewHive?.confirmed)}
            onConsumePreselectedSpecies={() => setPreselectedSpeciesForNewHive(null)}
            onAddHive={handleAddHive}
            onUpdateHive={handleUpdateHive}
            onDeleteHive={handleDeleteHive}
            onSelectHiveForQrTag={(hive) => {
              setSelectedHiveForQr(hive);
              setIsQrModalOpen(true);
            }}
            onScheduleReminderForHive={(hiveOrId) => {
              const id = typeof hiveOrId === 'string' ? hiveOrId : hiveOrId?.id;
              setSelectedHiveIdForReminder(id);
              setActiveTab('reminders');
            }}
          />
        )}

        {activeTab === 'species' && (
          <SpeciesGuideView
            speciesList={INITIAL_SPECIES}
            hives={hives}
            onSelectSpeciesForNewHive={(speciesId) => {
              const validation = validateHiveSpeciesRegistration(speciesId, INITIAL_SPECIES);
              if (!validation.allowed) {
                const msg =
                  validation.reason ||
                  'Cadastro bloqueado: espécie não permitida para criação comum.';
                setPermissionNotice(msg);
                setTimeout(() => setPermissionNotice(null), 6000);
                return;
              }
              setPreselectedSpeciesForNewHive({ speciesId, confirmed: true });
              setActiveTab('hives');
            }}
            onOpenAiAdvisor={(queryText) => {
              setAiContext({ speciesQuery: queryText });
              setIsAiModalOpen(true);
            }}
          />
        )}

        {activeTab === 'production' && (
          <ProductionView
            harvests={harvests}
            hives={hives}
            meliponaries={meliponaries}
            onAddHarvest={handleAddHarvest}
            onDeleteHarvest={handleDeleteHarvest}
          />
        )}

        {activeTab === 'inspections' && (
          <InspectionsFeedingView
            inspections={inspections}
            feedings={feedings}
            hives={hives}
            onAddInspection={handleAddInspection}
            onAddFeeding={handleAddFeeding}
            onDeleteInspection={handleDeleteInspection}
            onDeleteFeeding={handleDeleteFeeding}
            onOpenAiAdvisorWithContext={(context) => {
              setAiContext(context);
              setIsAiModalOpen(true);
            }}
          />
        )}

        {activeTab === 'divisions' && (
          <DivisionsTrapsView
            divisions={divisions}
            traps={traps}
            hives={hives}
            speciesList={INITIAL_SPECIES}
            onAddDivision={handleAddDivision}
            onAddTrap={handleAddTrap}
            onDeleteDivision={handleDeleteDivision}
            onDeleteTrap={handleDeleteTrap}
          />
        )}

        {activeTab === 'flora' && (
          <FloraCatalogView
            floraList={floraList}
            speciesList={INITIAL_SPECIES}
            onAddFlora={isAdmin ? handleAddFlora : undefined}
            onUpdateFlora={isAdmin ? handleUpdateFlora : undefined}
            onDeleteFlora={isAdmin ? handleDeleteFlora : undefined}
            onSyncRaizer={isAdmin ? handleSyncRaizerFlora : undefined}
            onNavigateToMarketplace={handleNavigateToMarketplaceForPlant}
          />
        )}

        {activeTab === 'marketplace' && (
          <MarketplaceView
            items={marketplaceItems}
            syncStatus={marketplaceSyncStatus}
            syncError={marketplaceSyncError}
            onRetrySync={!isDemo ? handleRetryMarketplaceSync : undefined}
            onAddItem={isAdmin ? handleAddMarketplaceItem : undefined}
            onUpdateItem={isAdmin ? handleUpdateMarketplaceItem : undefined}
            onDeleteItem={isAdmin ? handleDeleteMarketplaceItem : undefined}
            onClearItems={isAdmin ? handleClearMarketplaceItems : undefined}
            onRestoreDefaultCatalog={isAdmin ? handleRestoreDefaultCatalog : undefined}
            initialSearchQuery={marketplaceSearchQuery}
            initialCategory={marketplaceCategory}
            targetItemId={marketplaceTargetItemId}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="bg-emerald-950 text-emerald-200 py-6 text-center text-xs border-t border-emerald-900">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-bold font-serif text-amber-300 flex items-center space-x-2">
            <img
              src="/assets/aistudio/APP_Image_i3n770i3n770i3n7_2f8f8df2.jpeg"
              alt="App Meliponário do Chef"
              className="w-7 h-7 rounded-lg object-cover border border-amber-400/50 shadow-xs shrink-0"
            />
            <span>MeliApp</span>
            <span className="text-emerald-400 font-sans font-normal">• Gestão Sustentável de Meliponários e Abelhas Sem Ferrão</span>
          </span>
          <p className="text-emerald-300/80">
            Focado em Meliponicultura Nativa, Preservação Florestal, Controle de Mel e Manejos de ASF.
          </p>
        </div>
      </footer>

      {/* Modals */}
      <AiAdvisorModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        initialContext={aiContext}
      />

      <QrCodeModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        hive={selectedHiveForQr}
        hives={hives}
        speciesList={INITIAL_SPECIES}
        onSelectHiveFromScan={(hiveId) => {
          setActiveTab('hives');
        }}
        onNavigateToInspection={(hiveId) => {
          setActiveTab('inspections');
        }}
        onNavigateToFeeding={(hiveId) => {
          setActiveTab('inspections');
        }}
        onNavigateToReminder={(hiveId) => {
          setSelectedHiveIdForReminder(hiveId);
          setActiveTab('reminders');
        }}
        onOpenAddHiveWithCode={(code) => {
          setActiveTab('hives');
        }}
      />

      <ExportBackupModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        hives={hives}
        meliponaries={meliponaries}
        harvests={harvests}
        inspections={inspections}
        feedings={feedings}
        onImportData={isAdmin ? handleImportData : undefined}
      />

      {/* Auth & Profile Modals */}
      <AuthModal />
      <UserProfileModal
        hives={hives}
        meliponaries={meliponaries}
        harvests={harvests}
        inspections={inspections}
        feedings={feedings}
        divisions={divisions}
        traps={traps}
        reminders={reminders}
        floraList={floraList}
        marketplaceItems={marketplaceItems}
        onImportData={isAdmin ? handleImportData : undefined}
      />

    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MeliponaryApp />
      </AuthProvider>
    </ThemeProvider>
  );
}
