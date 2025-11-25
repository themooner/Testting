import React, { useState, useEffect } from 'react';
import { fetchLeads, fetchClients, createLead, updateLead, deleteLead, updateClient, convertLeadToClient } from './services/crmService';
import { Lead, Client, AnyStatus } from './types';
import { KanbanBoard } from './components/KanbanBoard';
import { ClientTable } from './components/ClientTable';
import { LeadModal } from './components/modals/LeadModal';
import { ClientModal } from './components/modals/ClientModal';
import { ConversionModal } from './components/modals/ConversionModal';
import { Toast, ToastType } from './components/ui/Toast';
import { LayoutDashboard, Users, RefreshCw, Plus, Search } from 'lucide-react';
import { isSupabaseConfigured } from './supabaseClient';

export default function App() {
  const [activeTab, setActiveTab] = useState<'pipeline' | 'clients'>('pipeline');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterText, setFilterText] = useState('');
  const [toast, setToast] = useState<{ msg: string, type: ToastType } | null>(null);

  // Modal States
  const [isAddLeadOpen, setIsAddLeadOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [convertingLead, setConvertingLead] = useState<Lead | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [l, c] = await Promise.all([fetchLeads(), fetchClients()]);
      setLeads(l);
      setClients(c);
    } catch (err: any) {
      setToast({ msg: "Erreur lors du chargement des données", type: 'error' });
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    if (!isSupabaseConfigured()) {
        setTimeout(() => setToast({ msg: "Mode démo : Supabase non configuré (données locales)", type: 'info' }), 1000);
    }
  }, []);

  const handleCreateLead = async (leadData: Omit<Lead, 'id'> | Lead) => {
    try {
      await createLead(leadData);
      setToast({ msg: '✅ Lead créé avec succès', type: 'success' });
      setIsAddLeadOpen(false);
      loadData();
    } catch (e) {
      setToast({ msg: 'Erreur lors de la création', type: 'error' });
    }
  };

  const handleUpdateLead = async (leadData: Omit<Lead, 'id'> | Lead) => {
    if (!editingLead) return;
    try {
      await updateLead(editingLead.id, leadData as Lead);
      setToast({ msg: '✅ Lead mis à jour', type: 'success' });
      setEditingLead(null);
      loadData();
    } catch (e) {
      setToast({ msg: 'Erreur lors de la mise à jour', type: 'error' });
    }
  };

  const handleDeleteLead = async (id: string) => {
    if(!window.confirm("Êtes-vous sûr de vouloir supprimer ce lead ?")) return;
    try {
      await deleteLead(id);
      setToast({ msg: '🗑️ Lead supprimé', type: 'success' });
      setEditingLead(null);
      loadData();
    } catch (e) {
      setToast({ msg: 'Erreur suppression', type: 'error' });
    }
  };

  const handleUpdateClient = async (id: string, updates: Partial<Client>) => {
    try {
      await updateClient(id, updates);
      setToast({ msg: '✅ Client mis à jour', type: 'success' });
      setEditingClient(null);
      loadData();
    } catch (e) {
      setToast({ msg: 'Erreur lors de la mise à jour', type: 'error' });
    }
  };

  const handleConvertLead = async (lead: Lead, option: 1 | 2 | 3) => {
    try {
      await convertLeadToClient(lead, option);
      setToast({ msg: '🎉 Lead converti en client !', type: 'success' });
      setConvertingLead(null);
      setEditingLead(null); // Close lead modal if open
      loadData();
    } catch (e) {
      setToast({ msg: 'Erreur lors de la conversion', type: 'error' });
    }
  };

  const handleStatusChange = async (id: string, type: 'lead' | 'client', newStatus: AnyStatus) => {
      // Optimistic Update
      if (type === 'lead') {
          setLeads(prev => prev.map(l => l.id === id ? { ...l, statut_lead: newStatus } : l));
          try { await updateLead(id, { statut_lead: newStatus }); } catch (e) { loadData(); } // Revert on error
      } else {
          setClients(prev => prev.map(c => c.id === id ? { ...c, statut_client_2025: newStatus } : c));
          try { await updateClient(id, { statut_client_2025: newStatus }); } catch (e) { loadData(); }
      }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900 font-sans">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
             <div className="bg-blue-600 p-2 rounded-lg">
                <RefreshCw className="w-5 h-5 text-white" />
             </div>
             <h1 className="text-xl font-bold tracking-tight text-gray-900">CleanView CRM</h1>
          </div>

          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
             <button
               onClick={() => setActiveTab('pipeline')}
               className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'pipeline' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
             >
               <LayoutDashboard className="w-4 h-4" /> Pipeline
             </button>
             <button
               onClick={() => setActiveTab('clients')}
               className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'clients' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
             >
               <Users className="w-4 h-4" /> Clients
             </button>
          </div>

          <div className="text-xs text-gray-400 hidden md:block">
            {loading ? 'Synchronisation...' : `Dernière sync: ${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1920px] mx-auto w-full p-4 sm:p-6 lg:p-8 flex flex-col">
        {/* Toolbar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
           <h2 className="text-3xl font-bold text-gray-800">
             {activeTab === 'pipeline' ? 'Pipeline de ventes 2025' : 'Mes Clients'}
           </h2>

           <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <div className="relative">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                 <input
                    type="text"
                    placeholder="Rechercher..."
                    value={filterText}
                    onChange={(e) => setFilterText(e.target.value)}
                    className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full sm:w-64 shadow-sm"
                 />
              </div>

              {activeTab === 'pipeline' && (
                <button onClick={() => setIsAddLeadOpen(true)} className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 shadow-md transition-colors font-semibold">
                  <Plus className="w-4 h-4" /> Ajouter lead
                </button>
              )}
               <button onClick={loadData} className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600 shadow-sm">
                  <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
               </button>
           </div>
        </div>

        {/* Dynamic Content */}
        <div className="flex-1 relative">
           {activeTab === 'pipeline' ? (
              <KanbanBoard
                leads={leads}
                clients={clients}
                filterText={filterText}
                onLeadClick={setEditingLead}
                onClientClick={setEditingClient}
                onStatusChange={handleStatusChange}
              />
           ) : (
              <ClientTable
                clients={clients}
                filterText={filterText}
                onClientClick={setEditingClient}
              />
           )}
        </div>
      </main>

      {/* Modals */}
      <LeadModal
        isOpen={isAddLeadOpen}
        onClose={() => setIsAddLeadOpen(false)}
        onSave={handleCreateLead}
      />

      <LeadModal
        isOpen={!!editingLead}
        initialData={editingLead || undefined}
        onClose={() => setEditingLead(null)}
        onSave={handleUpdateLead}
        onDelete={handleDeleteLead}
        onConvert={(lead) => setConvertingLead(lead)}
      />

      <ClientModal
        isOpen={!!editingClient}
        client={editingClient}
        onClose={() => setEditingClient(null)}
        onSave={handleUpdateClient}
      />

      <ConversionModal
        isOpen={!!convertingLead}
        lead={convertingLead}
        onClose={() => setConvertingLead(null)}
        onConfirm={handleConvertLead}
      />
    </div>
  );
}