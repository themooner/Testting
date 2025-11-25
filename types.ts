export type LeadStatus = 'colonne_1' | 'colonne_2' | 'colonne_3' | 'colonne_4';
export type ClientStatus = 'colonne_5' | 'colonne_6' | 'colonne_7';
export type AnyStatus = LeadStatus | ClientStatus;

export interface Lead {
  id: string;
  created_at?: string;
  prenom: string;
  nom: string;
  telephone: string;
  courriel: string;
  adresse: string;
  code_postal: string;
  ville: string;
  source_decouverte: string;
  code_promo: string;
  type_propriete: string;
  extension_vitree: boolean;
  vitres_lavees_2ans: boolean;
  frequence_souhaitee: string;
  estimation_option1: number;
  estimation_option2: number;
  estimation_option3: number;
  prix_base_note: string;
  services_souhaites: string;
  statut_lead: AnyStatus; // Relaxed to allow drag to client cols temporarily if needed
  notes: string;
}

export interface Client {
  id: string;
  created_at?: string;
  prenom: string;
  nom: string;
  telephone: string;
  courriel: string;
  adresse: string;
  code_postal: string;
  ville: string;
  source_decouverte: string;
  code_promo: string;
  services_pris: string;
  valeur_client: number;
  frequence_services: string;
  dernier_service: string | null;
  prochain_service: string | null;
  statut_client_2025: AnyStatus;
  notes: string;
}

export interface ColumnDefinition {
  id: AnyStatus;
  title: string;
  type: 'lead' | 'client';
}

export const COLUMNS: ColumnDefinition[] = [
  { id: 'colonne_1', title: 'Nouveaux leads du form', type: 'lead' },
  { id: 'colonne_2', title: 'Nouveaux leads contactés', type: 'lead' },
  { id: 'colonne_3', title: 'Nouveaux leads soumission envoyée', type: 'lead' },
  { id: 'colonne_4', title: 'Nouveaux leads closé', type: 'lead' },
  { id: 'colonne_5', title: 'Clients 2025 non-contactés', type: 'client' },
  { id: 'colonne_6', title: 'Clients 2025 contactés', type: 'client' },
  { id: 'colonne_7', title: 'Clients 2025 closé', type: 'client' },
];