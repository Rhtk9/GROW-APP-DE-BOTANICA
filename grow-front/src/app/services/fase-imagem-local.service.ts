import { Injectable } from '@angular/core';

interface FaseImagemRecord {
  faseId: number;
  imagem: string;
}

@Injectable({
  providedIn: 'root'
})
export class FaseImagemLocalService {
  private readonly databaseName = 'biogrow-local';
  private readonly storeName = 'imagens-fases';
  private databasePromise?: Promise<IDBDatabase>;

  async salvar(faseId: number, imagem: string): Promise<void> {
    const database = await this.abrirBanco();
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(this.storeName, 'readwrite');
      transaction.objectStore(this.storeName).put({ faseId, imagem } satisfies FaseImagemRecord);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error('Falha ao salvar imagem local.'));
      transaction.onabort = () => reject(transaction.error || new Error('Salvamento local cancelado.'));
    });
  }

  async obter(faseId: number): Promise<string | null> {
    const database = await this.abrirBanco();
    return new Promise<string | null>((resolve, reject) => {
      const transaction = database.transaction(this.storeName, 'readonly');
      const request = transaction.objectStore(this.storeName).get(faseId);
      request.onsuccess = () => {
        const record = request.result as FaseImagemRecord | undefined;
        resolve(record?.imagem || null);
      };
      request.onerror = () => reject(request.error || new Error('Falha ao carregar imagem local.'));
    });
  }

  private abrirBanco(): Promise<IDBDatabase> {
    if (this.databasePromise) return this.databasePromise;
    if (typeof indexedDB === 'undefined') {
      return Promise.reject(new Error('IndexedDB não está disponível neste dispositivo.'));
    }

    this.databasePromise = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(this.databaseName, 1);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(this.storeName)) {
          database.createObjectStore(this.storeName, { keyPath: 'faseId' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        this.databasePromise = undefined;
        reject(request.error || new Error('Não foi possível abrir o armazenamento local.'));
      };
    });

    return this.databasePromise;
  }
}
