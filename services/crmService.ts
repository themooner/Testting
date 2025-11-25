import { supabase, isSupabaseConfigured } from '../supabaseClient';
import { Lead, Client, AnyStatus } from '../types';

// Mock data for demonstration if Supabase is not configured
const MOCK_LEADS: Lead[] = [
  {
    id: '1',
    prenom: 'Jean',
    nom: 'Tremblay',
    telephone: '514-555-1234',
    courriel: 'jean.t@example.com',
    adresse: '123 Rue Principale',
    code_postal: 'H1A 1A1',
    ville: 'Montréal',
    source_decouverte: 'Facebook',
    code_promo: '',
    type_propriete: 'Maison unifamiliale',
    extension_vitree: false,
    vitres_lavees_2ans: true,
    frequence_souhaitee: '2 fois par an',
    estimation_option1: 199,
    estimation_option2: 398,
    estimation_option3: 547,
    prix_base_note: '',
    services_souhaites: 'Intérieur + Extérieur',
    statut_lead: 'colonne_1',
    notes: 'Intéressé par le forfait complet.'
  }
];

const MOCK_CLIENTS: Client[] = [
  {
    id: '101',
    prenom: 'Marie',
    nom: 'Dubois',
    telephone: '438-555-9876',
    courriel: 'marie.d@example.com',
    adresse: '456 Boul. Saint-Laurent',
    code_postal: 'H2Z 1B2',
    ville: 'Laval',
    source_decouverte: 'Google',
    code_promo: 'HIVER2024',
    services_pris: 'Lavage complet',
    valeur_client: 398,
    frequence_services: '2 fois par an',
    dernier_service: '2024-10-15',
    prochain_service: '2025-04-15',
    statut_client_2025: 'colonne_5',
    notes: 'Client fidèle depuis 3 ans.'
  }
];

let localLeads = [...MOCK_LEADS];
let localClients = [...MOCK_CLIENTS];

export const fetchLeads = async (): Promise<Lead[]> => {
  if (!isSupabaseConfigured()) return Promise.resolve([...localLeads]);
  const { data, error } = await supabase.from('leads').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
};

export const fetchClients = async (): Promise<Client[]> => {
  if (!isSupabaseConfigured()) return Promise.resolve([...localClients]);
  const { data, error } = await supabase.from('clients').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
};

export const createLead = async (lead: Omit<Lead, 'id'>): Promise<Lead | null> => {
  if (!isSupabaseConfigured()) {
    const newLead = { ...lead, id: Math.random().toString(36).substr(2, 9), created_at: new Date().toISOString() };
    localLeads.push(newLead as Lead);
    return Promise.resolve(newLead as Lead);
  }
  const { data, error } = await supabase.from('leads').insert([lead]).select();
  if (error) throw error;
  return data ? data[0] : null;
};

export const updateLead = async (id: string, updates: Partial<Lead>): Promise<void> => {
  if (!isSupabaseConfigured()) {
    localLeads = localLeads.map(l => l.id === id ? { ...l, ...updates } : l);
    return Promise.resolve();
  }
  const { error } = await supabase.from('leads').update(updates).eq('id', id);
  if (error) throw error;
};

export const deleteLead = async (id: string): Promise<void> => {
  if (!isSupabaseConfigured()) {
    localLeads = localLeads.filter(l => l.id !== id);
    return Promise.resolve();
  }
  const { error } = await supabase.from('leads').delete().eq('id', id);
  if (error) throw error;
};

export const updateClient = async (id: string, updates: Partial<Client>): Promise<void> => {
  if (!isSupabaseConfigured()) {
    localClients = localClients.map(c => c.id === id ? { ...c, ...updates } : c);
    return Promise.resolve();
  }
  const { error } = await supabase.from('clients').update(updates).eq('id', id);
  if (error) throw error;
};

export const convertLeadToClient = async (lead: Lead, option: 1 | 2 | 3): Promise<void> => {
  let valeur = 0;
  if (option === 1) valeur = lead.estimation_option1;
  else if (option === 2) valeur = lead.estimation_option2;
  else if (option === 3) valeur = lead.estimation_option3;

  const newClient: Omit<Client, 'id'> = {
    prenom: lead.prenom,
    nom: lead.nom,
    telephone: lead.telephone,
    courriel: lead.courriel,
    adresse: lead.adresse,
    code_postal: lead.code_postal,
    ville: lead.ville,
    source_decouverte: lead.source_decouverte,
    code_promo: lead.code_promo,
    services_pris: lead.services_souhaites,
    valeur_client: valeur,
    frequence_services: lead.frequence_souhaitee,
    dernier_service: null,
    prochain_service: null,
    statut_client_2025: 'colonne_5',
    notes: lead.notes,
  };

  if (!isSupabaseConfigured()) {
    const client = { ...newClient, id: Math.random().toString(36).substr(2, 9), created_at: new Date().toISOString() };
    localClients.push(client as Client);
    localLeads = localLeads.filter(l => l.id !== lead.id);
    return Promise.resolve();
  }

  // Transaction-like logic
  const { error: insertError } = await supabase.from('clients').insert([newClient]);
  if (insertError) throw insertError;

  const { error: deleteError } = await supabase.from('leads').delete().eq('id', lead.id);
  if (deleteError) throw deleteError;
};
