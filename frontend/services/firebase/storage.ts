/**
 * Firebase Storage service
 */

import {
    deleteObject,
    getDownloadURL,
    getStorage,
    ref,
    uploadBytes,
    uploadBytesResumable
} from 'firebase/storage';
import app from './config';

const storage = getStorage(app as any);

export const storageService = {
  // Upload a file
  uploadFile: async (
    path: string,
    fileUri: string,
    metadata?: { contentType?: string; customMetadata?: Record<string, string> }
  ): Promise<string> => {
    const storageRef = ref(storage, path);
    const response = await fetch(fileUri);
    const blob = await response.blob();
    await uploadBytes(storageRef, blob, metadata);
    return await getDownloadURL(storageRef);
  },

  // Upload a file with progress tracking
  uploadFileWithProgress: async (
    path: string,
    fileUri: string,
    onProgress?: (progress: number) => void,
    metadata?: { contentType?: string; customMetadata?: Record<string, string> }
  ): Promise<string> => {
    const storageRef = ref(storage, path);
    const response = await fetch(fileUri);
    const blob = await response.blob();
    const uploadTask = uploadBytesResumable(storageRef, blob, metadata);

    return new Promise((resolve, reject) => {
      uploadTask.on(
        'state_changed',
        (snapshot) => {
          if (onProgress) {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            onProgress(progress);
          }
        },
        (error) => {
          reject(error);
        },
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref as any);
          resolve(downloadURL);
        }
      );
    });
  },

  // Get download URL
  getDownloadURL: async (path: string): Promise<string> => {
    const storageRef = ref(storage, path);
    return await getDownloadURL(storageRef);
  },

  // Delete a file
  deleteFile: async (path: string): Promise<void> => {
    const storageRef = ref(storage, path);
    await deleteObject(storageRef);
  },
};

export { storage };


