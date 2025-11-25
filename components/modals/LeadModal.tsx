import React, { useState, useEffect } from 'react';
import { X, Save, Trash2, ArrowRight } from 'lucide-react';
import { Lead } from '../../types';

interface LeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (lead: Omit<Lead, 'id'> | Lead) => void;
  onConvert?: (lead: Lead) => void;
  onDelete?: (id: string) => void;
  initialData?: Lead;
}

const DEFAULT_LEAD: Omit<Lead, 'id'> = {
  prenom: '', nom: '', telephone: '', courriel: '', adresse: '', code_postal: '', ville: '',
  source_decouverte: '', code_promo: '', type_propriete: 'Maison unifamiliale',
  extension_vitree: false, vitres_lavees_2ans: false, frequence_souhaitee: '2 fois par an',
  estimation_option1: 0, estimation_option2: 0, estimation_option3: 0, prix_base_note: '',
  services_souhaites: '', statut_lead: 'colonne_1', notes: ''
};

export const LeadModal: React.FC<LeadModalProps> = ({ isOpen, onClose, onSave, onConvert, onDelete, initialData }) => {
  const [formData, setFormData] = useState<Omit<Lead, 'id'> | Lead>(DEFAULT_LEAD);

  useEffect(() => {
    if (isOpen) {
      setFormData(initialData || DEFAULT_LEAD);
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : (type === 'number' ? Number(value) : value)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const isEditMode = !!initialData;

  return (
    <div className="fixed inset-0 bg-black/60 z-40 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col">
        <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-gray-800">
              {isEditMode ? `Lead - ${formData.prenom} ${formData.nom}` : 'Nouveau lead'}
            </h2>
            {isEditMode && <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full font-medium">Nouveau lead</span>}
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X className="w-6 h-6 text-gray-500" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">📋 Informations personnelles</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input name="prenom" placeholder="Prénom *" value={formData.prenom} onChange={handleChange} required className="border p-2 rounded-lg" />
              <input name="nom" placeholder="Nom *" value={formData.nom} onChange={handleChange} required className="border p-2 rounded-lg" />
              <input name="telephone" placeholder="Téléphone *" value={formData.telephone} onChange={handleChange} required className="border p-2 rounded-lg" />
              <input name="courriel" type="email" placeholder="Courriel *" value={formData.courriel} onChange={handleChange} required className="border p-2 rounded-lg" />
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">🏠 Adresse</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input name="adresse" placeholder="Adresse complète" value={formData.adresse} onChange={handleChange} className="border p-2 rounded-lg md:col-span-2" />
              <input name="ville" placeholder="Ville" value={formData.ville} onChange={handleChange} className="border p-2 rounded-lg" />
              <input name="code_postal" placeholder="Code postal" value={formData.code_postal} onChange={handleChange} className="border p-2 rounded-lg" />
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">🏡 Détails de la propriété</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <select name="type_propriete" value={formData.type_propriete} onChange={handleChange} className="border p-2 rounded-lg">
                <option>Maison unifamiliale</option>
                <option>Condo</option>
                <option>Duplex/Triplex</option>
                <option>Commercial</option>
                <option>Autre</option>
              </select>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" name="extension_vitree" checked={formData.extension_vitree} onChange={handleChange} className="w-5 h-5 rounded text-blue-600" />
                  Extension vitrée
                </label>
              </div>
            </div>
          </section>

           <section className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">🧹 Services souhaités</h3>
             <select name="frequence_souhaitee" value={formData.frequence_souhaitee} onChange={handleChange} className="border p-2 rounded-lg w-full">
                <option>1 fois par an</option>
                <option>2 fois par an</option>
                <option>3 fois ou plus par an</option>
              </select>
              <textarea name="services_souhaites" rows={3} placeholder="Services souhaités..." value={formData.services_souhaites} onChange={handleChange} className="border p-2 rounded-lg w-full" />
          </section>

          <section className="space-y-4 bg-blue-50 p-4 rounded-lg">
             <h3 className="text-lg font-semibold text-blue-800 border-b border-blue-200 pb-2">💰 Estimation de prix</h3>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col">
                  <span className="text-xs text-blue-600 font-medium mb-1">Option 1 (Ext)</span>
                  <input type="number" name="estimation_option1" placeholder="Option 1" value={formData.estimation_option1 || ''} onChange={handleChange} disabled={isEditMode} className="border p-2 rounded-lg" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-blue-600 font-medium mb-1">Option 2 (Int+Ext)</span>
                  <input type="number" name="estimation_option2" placeholder="Option 2" value={formData.estimation_option2 || ''} onChange={handleChange} disabled={isEditMode} className="border p-2 rounded-lg" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-blue-600 font-medium mb-1">Option 3 (Complet)</span>
                  <input type="number" name="estimation_option3" placeholder="Option 3" value={formData.estimation_option3 || ''} onChange={handleChange} disabled={isEditMode} className="border p-2 rounded-lg" />
                </div>
             </div>
             <input name="prix_base_note" placeholder="Note sur le prix..." value={formData.prix_base_note} onChange={handleChange} disabled={isEditMode} className="border p-2 rounded-lg w-full mt-2" />
          </section>

          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">📝 Notes internes</h3>
            <textarea name="notes" rows={4} placeholder="Notes..." value={formData.notes} onChange={handleChange} className="border p-2 rounded-lg w-full" />
          </section>

          <div className="flex gap-4 pt-4 border-t">
            <button type="button" onClick={onClose} className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors">Annuler</button>
            <div className="flex-1"></div>
            {isEditMode && onDelete && initialData && (
              <button type="button" onClick={() => onDelete(initialData.id)} className="px-4 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg flex items-center gap-2 transition-colors">
                <Trash2 className="w-4 h-4" /> Supprimer
              </button>
            )}
            {isEditMode && onConvert && initialData && (
              <button type="button" onClick={() => onConvert(initialData)} className="px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-lg flex items-center gap-2 transition-colors">
                <ArrowRight className="w-4 h-4" /> Convertir
              </button>
            )}
            <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 transition-colors font-semibold">
              <Save className="w-4 h-4" /> {isEditMode ? 'Sauvegarder' : 'Créer le lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};