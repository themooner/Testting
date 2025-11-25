import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { Lead } from '../../types';

interface ConversionModalProps {
  isOpen: boolean;
  lead: Lead | null;
  onClose: () => void;
  onConfirm: (lead: Lead, option: 1 | 2 | 3) => void;
}

export const ConversionModal: React.FC<ConversionModalProps> = ({ isOpen, lead, onClose, onConfirm }) => {
  const [selectedOption, setSelectedOption] = useState<1 | 2 | 3>(2);

  if (!isOpen || !lead) return null;

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Conversion du client</h3>
          <p className="text-gray-600 mb-6">Quelle option {lead.prenom} a-t-il choisie ?</p>

          <div className="space-y-3">
            {[1, 2, 3].map((opt) => {
              const val = opt === 1 ? lead.estimation_option1 : opt === 2 ? lead.estimation_option2 : lead.estimation_option3;
              const label = opt === 1 ? "Extérieur seulement" : opt === 2 ? "Intérieur + Extérieur" : "Complet avec rails";
              return (
                <label key={opt} className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer transition-all ${selectedOption === opt ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}>
                  <div className="flex items-center gap-3">
                    <input type="radio" name="conversion-option" checked={selectedOption === opt} onChange={() => setSelectedOption(opt as 1|2|3)} className="w-5 h-5 text-green-600" />
                    <span className="font-medium text-gray-800">{label}</span>
                  </div>
                  <span className="font-bold text-green-700">{val}$</span>
                </label>
              );
            })}
          </div>

          <div className="flex gap-3 mt-8">
            <button onClick={onClose} className="flex-1 py-3 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 transition-colors">Annuler</button>
            <button onClick={() => onConfirm(lead, selectedOption)} className="flex-1 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors flex justify-center items-center gap-2">
              <Check className="w-5 h-5" /> Confirmer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};