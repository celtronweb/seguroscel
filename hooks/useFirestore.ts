
import { useState, useEffect, useRef, Dispatch, SetStateAction, useCallback } from 'react';
import useCachedState from './useCachedState';
import { db, handleFirestoreError, OperationType } from '../firebaseConfig';
import { APP_DATA_SOURCE, API_BASE_URL } from '../config';
// @ts-ignore
import { collection, onSnapshot, doc, setDoc, deleteDoc } from 'firebase/firestore';

/**
 * Hook Híbrido de Dados: Gerencia Local, Firebase ou MySQL (via API)
 */
const useFirestore = <T extends { id: string | number }>(
  collectionName: string,
  initialValue: T[]
): [T[], Dispatch<SetStateAction<T[]>>] => {

  // 1. Estado Local (Fallback e Cache)
  const [localState, setLocalState] = useCachedState<T[]>(collectionName, initialValue);

  // 2. Estado Gerenciado
  const [dataState, setDataState] = useState<T[]>(localState);
  const hasFetched = useRef(false);
  
  // Efeito para Sincronização de Leitura
  useEffect(() => {
    let isMounted = true;

    // MODO FIREBASE
    if (APP_DATA_SOURCE === 'firebase' && db) {
      const unsubscribe = onSnapshot(collection(db, collectionName), async (snapshot: any) => {
        // Ignora atualizações do servidor enquanto existem escritas locais pendentes
        // para evitar "flicker" (o estado local sendo sobrescrito pelo estado antigo do servidor)
        if (snapshot.metadata.hasPendingWrites && hasFetched.current) {
            return;
        }

        const data = snapshot.docs.map((doc: any) => {
            const docData = doc.data();
            const id = /^\d+$/.test(doc.id) ? Number(doc.id) : doc.id;
            return { ...docData, id };
        }) as unknown as T[];
        
        if (isMounted) {
            if (data.length === 0 && initialValue.length > 0 && !hasFetched.current) {
                console.log(`[useFirestore] ${collectionName}: Banco Firebase vazio, semeando...`);
                for (const item of initialValue) {
                    try {
                        const docId = item.id.toString();
                        await setDoc(doc(db, collectionName, docId), item);
                    } catch (e) {
                        console.error(`Erro ao semear ${collectionName}:`, e);
                    }
                }
            } else {
                setDataState(data);
                setLocalState(data);
                hasFetched.current = true;
            }
        }
      }, (error: any) => {
        console.error(`[useFirestore] Erro em onSnapshot para ${collectionName}:`, error);
        if (isMounted) {
            hasFetched.current = true;
        }
      });
      return () => { isMounted = false; unsubscribe(); };
    }

    // MODO MYSQL (API REST)
    if (APP_DATA_SOURCE === 'mysql') {
        const fetchData = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/${collectionName}`);
                if (response.ok) {
                    const result = await response.json();
                    if (!isMounted) return;

                    if (Array.isArray(result)) {
                        // Só atualiza se os dados mudaram (evita re-renders infinitos)
                        const currentDataStr = JSON.stringify(dataState);
                        const newDataStr = JSON.stringify(result);
                        
                        if (newDataStr !== currentDataStr) {
                            if (result.length > 0) {
                                console.log(`[useFirestore] ${collectionName}: Carregado do servidor (${result.length} itens)`);
                                setDataState(result);
                                setLocalState(result);
                                hasFetched.current = true;
                            } else if (initialValue.length > 0 && !hasFetched.current) {
                                console.log(`[useFirestore] ${collectionName}: Banco vazio, semeando...`);
                                const postRes = await fetch(`${API_BASE_URL}/${collectionName}`, {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify(initialValue)
                                });
                                if (postRes.ok && isMounted) {
                                    setDataState(initialValue);
                                    setLocalState(initialValue);
                                    hasFetched.current = true;
                                }
                            } else {
                                console.log(`[useFirestore] ${collectionName}: Carregado do servidor (vazio)`);
                                hasFetched.current = true;
                            }
                        } else {
                            // Mesmo que os dados sejam iguais, marcamos como carregado
                            hasFetched.current = true;
                        }
                    }
                } else {
                    const errorText = await response.text();
                    console.error(`[useFirestore] Erro API (${collectionName}): ${response.status} - ${errorText}`);
                }
            } catch (error) {
                console.error(`Erro de conexão com API MySQL (${collectionName}):`, error);
            }
        };
        fetchData();
        const interval = setInterval(fetchData, 30000); // 30 segundos
        return () => { isMounted = false; clearInterval(interval); };
    }

    // MODO LOCAL
    if (APP_DATA_SOURCE === 'local') {
        setDataState(localState);
        hasFetched.current = true;
    }
  }, [collectionName]); // Removido localState para evitar loops de re-render e race conditions

  // Função de Escrita (Setter) - Memoizada para evitar loops de re-render em componentes dependentes
  const setData: Dispatch<SetStateAction<T[]>> = useCallback((action) => {
    setDataState(prev => {
        const newValue = action instanceof Function ? action(prev) : action;
        
        if (JSON.stringify(prev) === JSON.stringify(newValue)) {
            return prev;
        }

        // Se os dados ainda não foram carregados, marcamos como fetched se for a primeira escrita local
        if (!hasFetched.current && newValue.length > 0) {
            hasFetched.current = true;
        }

        console.log(`[useFirestore] ${collectionName}: Detectada mudança no estado, processando persistência...`);

        // Persistência assíncrona fora do ciclo de atualização do estado
        setTimeout(() => {
            if (APP_DATA_SOURCE === 'local') {
                setLocalState(newValue);
            } 
            else if (APP_DATA_SOURCE === 'firebase' && db) {
                // 1. Lidar com Adições e Atualizações
                const updatePromises = newValue.map(async (item) => {
                    const oldItem = prev.find(old => String(old.id) === String(item.id));
                    if (!oldItem || JSON.stringify(oldItem) !== JSON.stringify(item)) {
                        try {
                            const docId = item.id.toString();
                            const docRef = doc(db, collectionName, docId);
                            await setDoc(docRef, item, { merge: true });
                        } catch (e) {
                            console.error(`[useFirestore] Erro ao salvar ${collectionName}/${item.id}:`, e);
                            handleFirestoreError(e, OperationType.WRITE, `${collectionName}/${item.id}`);
                        }
                    }
                });

                // 2. Lidar com Remoções
                const deletePromises = prev.map(async (oldItem) => {
                    const existsInNew = newValue.some(newItem => String(newItem.id) === String(oldItem.id));
                    if (!existsInNew) {
                        try {
                            const docId = oldItem.id.toString();
                            console.log(`[useFirestore] ${collectionName}: Removendo ${docId} do Firebase...`);
                            await deleteDoc(doc(db, collectionName, docId));
                        } catch (e) {
                            console.error(`[useFirestore] Erro ao deletar ${collectionName}/${oldItem.id}:`, e);
                            handleFirestoreError(e, OperationType.DELETE, `${collectionName}/${oldItem.id}`);
                        }
                    }
                });

                // Espera por todas as operações (opcional, mas garante que erros sejam logados)
                Promise.all([...updatePromises, ...deletePromises]).catch(err => {
                    console.error(`[useFirestore] Erro geral na persistência de ${collectionName}:`, err);
                });
            }
            else if (APP_DATA_SOURCE === 'mysql') {
                setLocalState(newValue);
                window.dispatchEvent(new CustomEvent('sync-status', { detail: { collection: collectionName, status: 'saving' } }));
                fetch(`${API_BASE_URL}/${collectionName}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newValue)
                })
                .then(async (res) => {
                    if (res.ok) {
                        console.log(`[useFirestore] ${collectionName}: Sincronizado com sucesso.`);
                        window.dispatchEvent(new CustomEvent('sync-status', { detail: { collection: collectionName, status: 'saved' } }));
                    } else {
                        const text = await res.text();
                        console.error(`[useFirestore] Erro ao sincronizar ${collectionName}:`, text);
                        window.dispatchEvent(new CustomEvent('sync-status', { detail: { collection: collectionName, status: 'error', message: text } }));
                    }
                })
                .catch(err => {
                    console.error(`[useFirestore] Erro de rede ao sincronizar ${collectionName}:`, err);
                    window.dispatchEvent(new CustomEvent('sync-status', { detail: { collection: collectionName, status: 'error', message: err.message } }));
                });
            }
        }, 0);

        return newValue;
    });
  }, [collectionName, setLocalState]);

  return [dataState, setData];
};

export default useFirestore;
