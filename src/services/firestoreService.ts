import { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import {
  AppBuild,
  BrandingData,
  BusinessPlanData,
  BusinessProfileData,
  BusinessProject,
  BusinessStage,
  CoachMessage,
  FinancialsData,
  MarketResearchData,
  MarketingKitData,
  UserProfile,
} from '../types/business';

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const payload = {
        uid: user.uid,
        email: (user.email || 'user@example.com').slice(0, 254),
        displayName: (user.displayName || 'Founder').slice(0, 120),
        photoURL: (user.photoURL || '').slice(0, 500),
        plan: 'free' as const,
        aiGenerationsCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(ref, payload);
      return { ...payload };
    }
    const existing = snap.data() as UserProfile;
    const nextDisplayName = (user.displayName || existing.displayName || 'Founder').slice(0, 120);
    const nextPhoto = (user.photoURL || existing.photoURL || '').slice(0, 500);
    const nextEmail = (user.email || existing.email || '').slice(0, 254);

    if (
      nextDisplayName !== existing.displayName ||
      nextPhoto !== (existing.photoURL || '') ||
      nextEmail !== existing.email
    ) {
      await updateDoc(ref, {
        displayName: nextDisplayName,
        photoURL: nextPhoto,
        email: nextEmail,
        updatedAt: serverTimestamp(),
      });
    }
    return {
      ...existing,
      displayName: nextDisplayName,
      photoURL: nextPhoto,
      email: nextEmail,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function incrementAiUsage(uid: string, currentCount: number): Promise<number> {
  const path = `users/${uid}`;
  try {
    const nextCount = currentCount + 1;
    await updateDoc(doc(db, 'users', uid), {
      aiGenerationsCount: nextCount,
      updatedAt: serverTimestamp(),
    });
    return nextCount;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeBusinesses(
  uid: string,
  onData: (items: BusinessProject[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'businesses';
  const q = query(
    collection(db, path),
    where('ownerId', '==', uid),
    orderBy('updatedAt', 'desc')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: BusinessProject[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<BusinessProject, 'id'>),
      }));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function createBusiness(
  uid: string,
  input: {
    name: string;
    idea: string;
    industry?: string;
    region?: string;
    tagline?: string;
  }
): Promise<string> {
  const path = 'businesses';
  try {
    const docRef = await addDoc(collection(db, path), {
      ownerId: uid,
      name: input.name.trim().slice(0, 120) || 'Untitled Venture',
      idea: input.idea.trim().slice(0, 4000),
      industry: (input.industry || 'General').trim().slice(0, 120),
      region: (input.region || 'Global').trim().slice(0, 120),
      tagline: (input.tagline || '').trim().slice(0, 240),
      stage: 'idea' as BusinessStage,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateBusinessCore(
  businessId: string,
  fields: {
    name: string;
    idea: string;
    industry: string;
    region: string;
    tagline: string;
    stage: BusinessStage;
  }
): Promise<void> {
  const path = `businesses/${businessId}`;
  try {
    await updateDoc(doc(db, 'businesses', businessId), {
      name: fields.name.slice(0, 120),
      idea: fields.idea.slice(0, 4000),
      industry: fields.industry.slice(0, 120),
      region: fields.region.slice(0, 120),
      tagline: fields.tagline.slice(0, 240),
      stage: fields.stage,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveBusinessProfile(
  businessId: string,
  data: {
    name: string;
    tagline: string;
    industry: string;
    stage: BusinessStage;
    profile: BusinessProfileData;
  }
): Promise<void> {
  const path = `businesses/${businessId}`;
  try {
    await updateDoc(doc(db, 'businesses', businessId), {
      name: data.name.slice(0, 120),
      tagline: data.tagline.slice(0, 240),
      industry: data.industry.slice(0, 120),
      stage: data.stage,
      profile: data.profile,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveBusinessPlan(
  businessId: string,
  businessPlan: BusinessPlanData,
  stage: BusinessStage
): Promise<void> {
  const path = `businesses/${businessId}`;
  try {
    await updateDoc(doc(db, 'businesses', businessId), {
      businessPlan,
      stage,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveMarketResearch(
  businessId: string,
  marketResearch: MarketResearchData
): Promise<void> {
  const path = `businesses/${businessId}`;
  try {
    await updateDoc(doc(db, 'businesses', businessId), {
      marketResearch,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveBranding(
  businessId: string,
  branding: BrandingData,
  stage: BusinessStage
): Promise<void> {
  const path = `businesses/${businessId}`;
  try {
    await updateDoc(doc(db, 'businesses', businessId), {
      branding,
      stage,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveFinancials(
  businessId: string,
  financials: FinancialsData
): Promise<void> {
  const path = `businesses/${businessId}`;
  try {
    await updateDoc(doc(db, 'businesses', businessId), {
      financials,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveMarketingKit(
  businessId: string,
  marketingKit: MarketingKitData
): Promise<void> {
  const path = `businesses/${businessId}`;
  try {
    await updateDoc(doc(db, 'businesses', businessId), {
      marketingKit,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBusiness(businessId: string): Promise<void> {
  const path = `businesses/${businessId}`;
  try {
    await deleteDoc(doc(db, 'businesses', businessId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- App Builds Subcollection ---
export function subscribeAppBuilds(
  uid: string,
  businessId: string,
  onData: (builds: AppBuild[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = `businesses/${businessId}/appBuilds`;
  const q = query(
    collection(db, path),
    where('ownerId', '==', uid),
    orderBy('updatedAt', 'desc')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: AppBuild[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AppBuild, 'id'>),
      }));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function createAppBuild(
  uid: string,
  businessId: string,
  input: Omit<AppBuild, 'id' | 'ownerId' | 'businessId' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const path = `businesses/${businessId}/appBuilds`;
  try {
    const docRef = await addDoc(collection(db, path), {
      ownerId: uid,
      businessId,
      appName: input.appName.slice(0, 120),
      appType: input.appType.slice(0, 80),
      prompt: input.prompt.slice(0, 4000),
      techStack: input.techStack.slice(0, 200),
      architectureSummary: input.architectureSummary.slice(0, 4000),
      files: input.files.slice(0, 25),
      previewHtml: input.previewHtml.slice(0, 200000),
      status: input.status,
      version: Math.max(1, Math.floor(input.version)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAppBuild(
  businessId: string,
  buildId: string,
  fields: Pick<AppBuild, 'appName' | 'prompt' | 'architectureSummary' | 'files' | 'previewHtml' | 'version' | 'status'>
): Promise<void> {
  const path = `businesses/${businessId}/appBuilds/${buildId}`;
  try {
    await updateDoc(doc(db, `businesses/${businessId}/appBuilds`, buildId), {
      appName: fields.appName.slice(0, 120),
      prompt: fields.prompt.slice(0, 4000),
      architectureSummary: fields.architectureSummary.slice(0, 4000),
      files: fields.files.slice(0, 25),
      previewHtml: fields.previewHtml.slice(0, 200000),
      version: Math.max(1, Math.floor(fields.version)),
      status: fields.status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateAppBuildStatus(
  businessId: string,
  buildId: string,
  status: AppBuild['status']
): Promise<void> {
  const path = `businesses/${businessId}/appBuilds/${buildId}`;
  try {
    await updateDoc(doc(db, `businesses/${businessId}/appBuilds`, buildId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- AI Business Coach Messages Subcollection ---
export function subscribeCoachMessages(
  uid: string,
  businessId: string,
  onData: (messages: CoachMessage[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = `businesses/${businessId}/coachMessages`;
  const q = query(
    collection(db, path),
    where('ownerId', '==', uid),
    orderBy('createdAt', 'asc')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: CoachMessage[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<CoachMessage, 'id'>),
      }));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function addCoachMessage(
  uid: string,
  businessId: string,
  role: 'user' | 'assistant',
  content: string
): Promise<string> {
  const path = `businesses/${businessId}/coachMessages`;
  try {
    const docRef = await addDoc(collection(db, path), {
      ownerId: uid,
      businessId,
      role,
      content: content.slice(0, 20000),
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
