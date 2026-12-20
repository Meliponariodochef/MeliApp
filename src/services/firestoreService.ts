import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  limit,
  writeBatch,
  arrayUnion,
  arrayRemove,
  Unsubscribe
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import {
  UserProfile,
  UserRole,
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
} from '../types';
import {
  INITIAL_MELIPONARIES,
  INITIAL_HIVES,
  INITIAL_HARVESTS,
  INITIAL_INSPECTIONS,
  INITIAL_FEEDINGS,
  INITIAL_DIVISIONS,
  INITIAL_BAIT_TRAPS,
  INITIAL_REMINDERS,
  INITIAL_MARKETPLACE_ITEMS
} from '../data/mockData';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

// Helper to recursively remove undefined properties because Firestore rejects undefined values
export function cleanForFirestore<T>(data: T): any {
  if (data === undefined) return null;
  if (data === null || typeof data !== 'object') return data;
  if (Array.isArray(data)) {
    return data.map(cleanForFirestore);
  }
  const clean: Record<string, any> = {};
  for (const [key, value] of Object.entries(data as Record<string, any>)) {
    if (value !== undefined) {
      clean[key] = cleanForFirestore(value);
    }
  }
  return clean;
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function isFirestoreQuotaError(error: unknown): boolean {
  const raw = error instanceof Error ? error.message : String(error || '');
  const lower = raw.toLowerCase();
  return (
    lower.includes('resource-exhausted') ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota exceeded')
  );
}

// Constants & Explicit Roles
export const ADMIN_EMAILS = ['andreneutz@gmail.com'];
export const ROLE_ADMIN: UserRole = 'admin';
export const ROLE_MELIPONICULTOR: UserRole = 'meliponicultor';

// Subcollections restricted to admin writes
const ADMIN_ONLY_USER_COLLECTIONS = new Set(['flora']);

// Helper to determine if an email belongs to the app administrator (Chef André)
export function isUserAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

/**
 * Verifies whether the current caller has explicit admin permission.
 * - Rejects non-admin roles immediately.
 * - When a Firebase Auth user is present, also requires the authenticated email to match ADMIN_EMAILS.
 */
export function hasAdminPermission(callerRole?: UserRole | null): boolean {
  if (callerRole !== ROLE_ADMIN) return false;
  if (auth.currentUser) {
    return isUserAdminEmail(auth.currentUser.email);
  }
  return true;
}

export function assertAdminPermission(action: string, callerRole?: UserRole | null): void {
  if (!hasAdminPermission(callerRole)) {
    const msg = `Permissão negada (${action}): ação restrita ao administrador.`;
    console.warn(`[RBAC] ${msg}`);
    throw new Error(msg);
  }
}

/**
 * Requires an authenticated Firebase Admin session before mutating shared Firestore collections.
 */
function hasVerifiedFirebaseAdmin(): boolean {
  return Boolean(auth.currentUser && isUserAdminEmail(auth.currentUser.email));
}

/**
 * ----------------------------------------------------
 * USER PROFILE SERVICES
 * ----------------------------------------------------
 */
export async function syncUserProfile(
  uid: string,
  email: string,
  displayName?: string | null,
  photoURL?: string | null
): Promise<UserProfile> {
  const userRef = doc(db, 'users', uid);
  const cleanEmail = email.trim().toLowerCase();
  const isAdmin = isUserAdminEmail(cleanEmail);

  try {
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      const newProfile: UserProfile = {
        uid,
        email: cleanEmail,
        displayName: displayName || cleanEmail.split('@')[0] || 'Meliponicultor',
        role: isAdmin ? 'admin' : 'meliponicultor',
        meliponaryName: displayName ? `Meliponário de ${displayName.split(' ')[0]}` : 'Meu Meliponário',
        cityState: '',
        phoneWhatsapp: '',
        photoURL: photoURL || '',
        bio: 'Criador e protetor de Abelhas Nativas Sem Ferrão (ASF).',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      try {
        await setDoc(userRef, newProfile);
      } catch (writeErr) {
        console.warn('[Firestore] Profile initial write warning (cached locally):', writeErr);
      }
      
      return newProfile;
    } else {
      const existing = userSnap.data() as UserProfile;
      // Auto-update admin role if email matches admin list
      if (isAdmin && existing.role !== 'admin') {
        try {
          await updateDoc(userRef, { role: 'admin', updatedAt: new Date().toISOString() });
        } catch (updateErr) {
          console.warn('[Firestore] Admin role update warning:', updateErr);
        }
        existing.role = 'admin';
      }
      return existing;
    }
  } catch (err) {
    console.warn('[Firestore] Error getting user document, creating local in-memory fallback:', err);
    return {
      uid,
      email: cleanEmail,
      displayName: displayName || cleanEmail.split('@')[0] || 'Meliponicultor',
      role: isAdmin ? 'admin' : 'meliponicultor',
      meliponaryName: displayName ? `Meliponário de ${displayName.split(' ')[0]}` : 'Meu Meliponário',
      cityState: '',
      phoneWhatsapp: '',
      photoURL: photoURL || '',
      bio: 'Criador e protetor de Abelhas Nativas Sem Ferrão (ASF).',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }
}

export async function updateUserProfile(uid: string, data: Partial<UserProfile>): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) {
    return;
  }
  // Never allow self-service profile updates to modify protected identity or role fields
  const { role: _ignoredRole, uid: _ignoredUid, email: _ignoredEmail, ...safeData } = data;
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, {
    ...cleanForFirestore(safeData),
    updatedAt: new Date().toISOString(),
  });
}

/**
 * Seeds starter data for a new user
 */
async function seedNewUserData(userId: string): Promise<void> {
  try {
    const batch = writeBatch(db);

    // Initial Meliponaries
    for (const mel of INITIAL_MELIPONARIES) {
      const ref = doc(db, `users/${userId}/meliponaries`, mel.id);
      batch.set(ref, mel);
    }

    // Initial Hives
    for (const hive of INITIAL_HIVES) {
      const ref = doc(db, `users/${userId}/hives`, hive.id);
      batch.set(ref, hive);
    }

    // Initial Harvests
    for (const harv of INITIAL_HARVESTS) {
      const ref = doc(db, `users/${userId}/harvests`, harv.id);
      batch.set(ref, harv);
    }

    // Initial Inspections
    for (const insp of INITIAL_INSPECTIONS) {
      const ref = doc(db, `users/${userId}/inspections`, insp.id);
      batch.set(ref, insp);
    }

    // Initial Feedings
    for (const feed of INITIAL_FEEDINGS) {
      const ref = doc(db, `users/${userId}/feedings`, feed.id);
      batch.set(ref, feed);
    }

    // Initial Divisions
    for (const div of INITIAL_DIVISIONS) {
      const ref = doc(db, `users/${userId}/divisions`, div.id);
      batch.set(ref, div);
    }

    // Initial Traps
    for (const trap of INITIAL_BAIT_TRAPS) {
      const ref = doc(db, `users/${userId}/traps`, trap.id);
      batch.set(ref, trap);
    }

    // Initial Reminders
    for (const rem of INITIAL_REMINDERS) {
      const ref = doc(db, `users/${userId}/reminders`, rem.id);
      batch.set(ref, rem);
    }

    // Flora Meliponófila permanece na base curada local do app (não duplicada por usuário no Firestore)
    await batch.commit();
  } catch (err) {
    console.warn('[seedNewUserData] Could not seed starter data:', err);
  }
}

/**
 * ----------------------------------------------------
 * GENERIC USER SUBCOLLECTION HELPERS (Quota-Safe One-Time Reads)
 * ----------------------------------------------------
 */
export async function fetchUserCollectionOnce<T extends { id: string }>(
  userId: string,
  collectionName: string,
  maxDocs: number = 300
): Promise<T[] | null> {
  // Only query Firestore if the user is authenticated in Firebase Auth
  if (!auth.currentUser || auth.currentUser.uid !== userId) {
    return null;
  }

  const path = `users/${userId}/${collectionName}`;
  try {
    const colQuery = query(collection(db, path), limit(maxDocs));
    const snapshot = await getDocs(colQuery);
    const items: T[] = [];
    snapshot.forEach((docSnap) => {
      items.push({ ...(docSnap.data() as T), id: docSnap.id });
    });
    return items;
  } catch (err) {
    console.warn(`[fetchUserCollectionOnce] Notice for ${collectionName}:`, err);
    if (isFirestoreQuotaError(err)) {
      throw err;
    }
    return null;
  }
}

export async function saveUserItem<T extends { id: string }>(
  userId: string,
  collectionName: string,
  item: T,
  callerRole?: UserRole | null
): Promise<void> {
  if (ADMIN_ONLY_USER_COLLECTIONS.has(collectionName)) {
    assertAdminPermission(`salvar em ${collectionName}`, callerRole);
    if (!hasVerifiedFirebaseAdmin()) {
      return;
    }
  }
  if (!auth.currentUser || auth.currentUser.uid !== userId) {
    return;
  }
  const path = `users/${userId}/${collectionName}`;
  const docRef = doc(db, path, item.id);
  try {
    const cleanItem = cleanForFirestore(item);
    await setDoc(docRef, cleanItem, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${path}/${item.id}`);
  }
}

export async function deleteUserItem(
  userId: string,
  collectionName: string,
  itemId: string,
  callerRole?: UserRole | null
): Promise<void> {
  if (ADMIN_ONLY_USER_COLLECTIONS.has(collectionName)) {
    assertAdminPermission(`excluir em ${collectionName}`, callerRole);
    if (!hasVerifiedFirebaseAdmin()) {
      return;
    }
  }
  if (!auth.currentUser || auth.currentUser.uid !== userId) {
    return;
  }
  const path = `users/${userId}/${collectionName}`;
  const docRef = doc(db, path, itemId);
  try {
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${path}/${itemId}`);
  }
}

/**
 * ----------------------------------------------------
 * MARKETPLACE SERVICES (Admin Managed, Public Read)
 * ----------------------------------------------------
 */
const MARKETPLACE_DELETED_DOC_ID = 'meta-deleted-ids';

export function subscribeMarketplaceItems(
  onUpdate: (items: MarketplaceItem[], remoteDeletedIds: string[]) => void,
  onError?: (error: Error) => void,
  timeoutMs: number = 10000
): Unsubscribe {
  let cancelled = false;
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  const path = 'marketplace_items';
  const colQuery = query(collection(db, path), limit(300));
  const metaRef = doc(db, path, MARKETPLACE_DELETED_DOC_ID);

  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(`Tempo limite excedido ao sincronizar o catálogo online (${Math.round(timeoutMs / 1000)}s).`));
    }, timeoutMs);
  });

  // One-time bounded read with explicit timeout so the sync indicator can never hang indefinitely
  Promise.race([
    Promise.all([getDocs(colQuery), getDoc(metaRef).catch(() => null)]),
    timeoutPromise,
  ])
    .then(([snapshot, metaSnap]) => {
      if (timeoutId) clearTimeout(timeoutId);
      if (cancelled) return;
      const items: MarketplaceItem[] = [];
      let remoteDeletedIds: string[] = [];

      if (metaSnap && metaSnap.exists()) {
        const metaData = metaSnap.data();
        if (Array.isArray(metaData?.deletedIds)) {
          remoteDeletedIds = metaData.deletedIds.filter((v: unknown): v is string => typeof v === 'string');
        }
      }

      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (docSnap.id === MARKETPLACE_DELETED_DOC_ID || data?.isMeta === true) {
          if (remoteDeletedIds.length === 0 && Array.isArray(data?.deletedIds)) {
            remoteDeletedIds = data.deletedIds.filter((v: unknown): v is string => typeof v === 'string');
          }
          return;
        }
        items.push({ ...(data as MarketplaceItem), id: docSnap.id });
      });

      onUpdate(items, remoteDeletedIds);
    })
    .catch((err) => {
      if (timeoutId) clearTimeout(timeoutId);
      if (cancelled) return;
      const syncError = err instanceof Error ? err : new Error(String(err));
      console.error('[MarketplaceSync] Falha ao sincronizar catálogo online:', syncError.message, syncError);
      if (onError) onError(syncError);
    });

  return () => {
    cancelled = true;
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };
}

export async function saveMarketplaceItem(
  item: MarketplaceItem,
  callerRole?: UserRole | null
): Promise<void> {
  assertAdminPermission('salvar produto da Loja', callerRole);
  if (!hasVerifiedFirebaseAdmin()) {
    return;
  }
  const path = `marketplace_items/${item.id}`;
  const docRef = doc(db, 'marketplace_items', item.id);
  try {
    const cleanItem = cleanForFirestore(item);
    await setDoc(docRef, cleanItem, { merge: true });
    // Ensure re-saved item is not marked as deleted
    const metaRef = doc(db, 'marketplace_items', MARKETPLACE_DELETED_DOC_ID);
    await setDoc(
      metaRef,
      { isMeta: true, deletedIds: arrayRemove(item.id), updatedAt: new Date().toISOString() },
      { merge: true }
    ).catch(() => {});
  } catch (error) {
    console.error('Error saving marketplace item to Firestore:', error);
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch {
      // Don't crash frontend flow
    }
  }
}

export async function deleteMarketplaceItem(
  itemId: string,
  callerRole?: UserRole | null
): Promise<void> {
  assertAdminPermission('excluir produto da Loja', callerRole);
  if (!hasVerifiedFirebaseAdmin()) {
    return;
  }
  const path = `marketplace_items/${itemId}`;
  const docRef = doc(db, 'marketplace_items', itemId);
  const metaRef = doc(db, 'marketplace_items', MARKETPLACE_DELETED_DOC_ID);
  try {
    await Promise.all([
      deleteDoc(docRef),
      setDoc(
        metaRef,
        {
          isMeta: true,
          deletedIds: arrayUnion(itemId),
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      ),
    ]);
  } catch (error) {
    console.error('Error deleting marketplace item from Firestore:', error);
    try {
      handleFirestoreError(error, OperationType.DELETE, path);
    } catch {
      // Don't crash frontend flow
    }
  }
}

export async function clearMarketplaceCatalog(
  allIds: string[],
  callerRole?: UserRole | null
): Promise<void> {
  assertAdminPermission('limpar catálogo da Loja', callerRole);
  if (!hasVerifiedFirebaseAdmin()) {
    return;
  }
  const metaRef = doc(db, 'marketplace_items', MARKETPLACE_DELETED_DOC_ID);
  try {
    const uniqueIds = Array.from(new Set(allIds));
    await setDoc(
      metaRef,
      {
        isMeta: true,
        deletedIds: uniqueIds,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (error) {
    console.error('Error clearing marketplace catalog in Firestore:', error);
  }
}

export async function seedGlobalMarketplace(callerRole?: UserRole | null): Promise<void> {
  assertAdminPermission('inicializar catálogo global da Loja', callerRole);
  if (!hasVerifiedFirebaseAdmin()) {
    return;
  }
  try {
    if (INITIAL_MARKETPLACE_ITEMS.length === 0) return;
    const colRef = collection(db, 'marketplace_items');
    const snap = await getDocs(colRef);
    if (snap.empty) {
      const batch = writeBatch(db);
      for (const item of INITIAL_MARKETPLACE_ITEMS) {
        const docRef = doc(db, 'marketplace_items', item.id);
        batch.set(docRef, cleanForFirestore(item));
      }
      await batch.commit();
      console.log('[seedGlobalMarketplace] Seeded default marketplace catalog.');
    }
  } catch (err) {
    console.warn('[seedGlobalMarketplace] Notice:', err);
  }
}

export async function restoreMarketplaceDefaults(callerRole?: UserRole | null): Promise<void> {
  assertAdminPermission('sincronizar/restaurar catálogo da Loja', callerRole);
  if (!hasVerifiedFirebaseAdmin()) {
    return;
  }
  try {
    if (INITIAL_MARKETPLACE_ITEMS.length === 0) return;
    const metaRef = doc(db, 'marketplace_items', MARKETPLACE_DELETED_DOC_ID);
    await setDoc(
      metaRef,
      {
        isMeta: true,
        deletedIds: [],
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
    const chunkSize = 250;
    for (let i = 0; i < INITIAL_MARKETPLACE_ITEMS.length; i += chunkSize) {
      const chunk = INITIAL_MARKETPLACE_ITEMS.slice(i, i + chunkSize);
      const batch = writeBatch(db);
      for (const item of chunk) {
        const docRef = doc(db, 'marketplace_items', item.id);
        batch.set(docRef, cleanForFirestore(item));
      }
      await batch.commit();
    }
    console.log('[restoreMarketplaceDefaults] Successfully restored default Raizer & partner items in Firestore.');
  } catch (err) {
    console.warn('[restoreMarketplaceDefaults] Notice:', err);
  }
}
