
import { isFirebaseEnabled } from './firebaseConfig';

export type DataSourceType = 'local' | 'firebase' | 'mysql';

// CONFIGURAÇÃO CENTRAL DE DADOS
// Altere esta variável para mudar a fonte de dados de toda a aplicação
// 'local'    = Usa sessionStorage (Simulação)
// 'firebase' = Usa Firestore (Requer chaves no firebaseConfig.ts)
// 'mysql'    = Usa API REST (Requer backend rodando)
export const APP_DATA_SOURCE: DataSourceType = 'firebase'; // Usar Firestore (Requer chaves no firebaseConfig.ts)

// Configurações da API para MySQL
// Em desenvolvimento (local), aponta para a porta 3000.
// Em produção (build), aponta para /api para que o Nginx faça o proxy reverso.
// No ambiente de preview do AI Studio, /api funciona melhor que localhost:3000
export const API_BASE_URL = '/api';

// Helpers para UI
export const getDataSourceLabel = () => {
    switch (APP_DATA_SOURCE as DataSourceType) {
        case 'firebase': return 'Firebase (Nuvem)';
        case 'mysql': return 'MySQL (Corporativo)';
        default: return 'Modo Local (Simulação)';
    }
};
