import React, { useState, useEffect } from 'react';
import { X, Save, Archive } from 'lucide-react';
import { Client } from '../../types';

interface ClientModalProps {
  isOpen: boolean;
  client: Client | null;
  onClose: () => void;
  onSave: (id: string, updates: Partial<Client>) => void;
}

export const ClientModal: React.FC<ClientModalProps> = ({ isOpen, client, onClose, onSave }) => {
  const [formData, setFormData] = useState<Client | null>(null);

  useEffect(() => {
    if (isOpen && client) {
      setFormData(client);
    }
  }, [isOpen, client]);

  if (!isOpen || !formData) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => prev ? ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }) : null);
  };

  const calculateAnnual = () => {
    let multiplier = 1;
    if (formData.frequence_services.includes('2')) multiplier = 2;
    if (formData.frequence_services.includes('3')) multiplier = 3;
    return (formData.valeur_client * multiplier).toFixed(2);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData) {
      onSave(formData.id, formData);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-40 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col">
        <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-gray-800">Client - {formData.prenom} {formData.nom}</h2>
            <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-medium">Client actif</span>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X className="w-6 h-6 text-gray-500" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <section className="space-y-4">
             <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">📋 Informations personnelles</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input name="prenom" value={formData.prenom} onChange={handleChange} required className="border p-2 rounded-lg" placeholder="Prénom" />
              <input name="nom" value={formData.nom} onChange={handleChange} required className="border p-2 rounded-lg" placeholder="Nom" />
              <input name="telephone" value={formData.telephone} onChange={handleChange} required className="border p-2 rounded-lg" placeholder="Téléphone" />
              <input name="courriel" value={formData.courriel} onChange={handleChange} required className="border p-2 rounded-lg" placeholder="Courriel" />
             </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">💼 Services et facturation</h3>
            <textarea name="services_pris" rows={2} value={formData.services_pris} onChange={handleChange} className="border p-2 rounded-lg w-full" placeholder="Services..." />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div>
                 <label className="block text-sm text-gray-600 mb-1">Valeur du contrat ($)</label>
                 <input type="number" name="valeur_client" value={formData.valeur_client} onChange={handleChange} className="border p-2 rounded-lg w-full" />
               </div>
               <div>
                 <label className="block text-sm text-gray-600 mb-1">Fréquence</label>
                 <select name="frequence_services" value={formData.frequence_services} onChange={handleChange} className="border p-2 rounded-lg w-full">
                    <option>1 fois par an</option>
                    <option>2 fois par an</option>
                    <option>3 fois ou plus par an</option>
                 </select>
               </div>
            </div>
            <div className="p-3 bg-green-50 text-green-800 rounded-lg text-center font-medium">
               💰 Valeur annuelle estimée : {calculateAnnual()}$
            </div>
          </section>

          <section className="space-y-4">
             <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">📅 Planification</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div>
                  <label className="block text-sm text-gray-600 mb-1">Dernier service</label>
                  <input type="date" name="dernier_service" value={formData.dernier_service || ''} onChange={handleChange} className="border p-2 rounded-lg w-full" />
               </div>
               <div>
                  <label className="block text-sm text-gray-600 mb-1">Prochain service</label>
                  <input type="date" name="prochain_service" value={formData.prochain_service || ''} onChange={handleChange} className="border p-2 rounded-lg w-full" />
               </div>
             </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">📝 Notes internes</h3>
            <textarea name="notes" rows={4} value={formData.notes} onChange={handleChange} className="border p-2 rounded-lg w-full" placeholder="Notes..." />
          </section>

          <div className="flex gap-4 pt-4 border-t">
            <button type="button" onClick={onClose} className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors">Annuler</button>
            <div className="flex-1"></div>
            <button type="button" className="px-4 py-2 bg-orange-100 text-orange-700 hover:bg-orange-200 rounded-lg flex items-center gap-2 transition-colors">
              <Archive className="w-4 h-4" /> Archiver
            </button>
            <button type="submit" className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 transition-colors font-semibold">
              <Save className="w-4 h-4" /> Sauvegarder
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};