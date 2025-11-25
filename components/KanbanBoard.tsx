import React, { useState } from 'react';
import { COLUMNS, Lead, Client, AnyStatus } from '../types';
import { User, Phone, Home, RefreshCw } from 'lucide-react';

interface KanbanBoardProps {
  leads: Lead[];
  clients: Client[];
  filterText: string;
  onLeadClick: (lead: Lead) => void;
  onClientClick: (client: Client) => void;
  onStatusChange: (id: string, type: 'lead' | 'client', newStatus: AnyStatus) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({ leads, clients, filterText, onLeadClick, onClientClick, onStatusChange }) => {
  const [draggedItem, setDraggedItem] = useState<{ id: string, type: 'lead' | 'client', originalStatus: string } | null>(null);

  const handleDragStart = (e: React.DragEvent, id: string, type: 'lead' | 'client', status: string) => {
    setDraggedItem({ id, type, originalStatus: status });
    e.dataTransfer.effectAllowed = 'move';
    // Transparent ghost image could be set here
    (e.target as HTMLElement).style.opacity = '0.5';
  };

  const handleDragEnd = (e: React.DragEvent) => {
    (e.target as HTMLElement).style.opacity = '1';
    setDraggedItem(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, columnId: AnyStatus) => {
    e.preventDefault();
    if (!draggedItem) return;

    if (draggedItem.originalStatus !== columnId) {
      onStatusChange(draggedItem.id, draggedItem.type, columnId);
    }
  };

  // Filter items based on search text
  const filteredLeads = leads.filter(l =>
    l.prenom.toLowerCase().includes(filterText.toLowerCase()) ||
    l.nom.toLowerCase().includes(filterText.toLowerCase()) ||
    l.telephone.includes(filterText)
  );

  const filteredClients = clients.filter(c =>
    c.prenom.toLowerCase().includes(filterText.toLowerCase()) ||
    c.nom.toLowerCase().includes(filterText.toLowerCase()) ||
    c.telephone.includes(filterText)
  );

  return (
    <div className="flex flex-1 overflow-x-auto overflow-y-hidden kanban-scroll pb-4 h-[calc(100vh-220px)]">
      <div className="flex min-w-max px-6 gap-4">
        {COLUMNS.map(column => {
          const isLeadCol = column.type === 'lead';
          const items = isLeadCol
            ? filteredLeads.filter(l => l.statut_lead === column.id)
            : filteredClients.filter(c => c.statut_client_2025 === column.id);

          return (
            <div
              key={column.id}
              className={`w-80 flex-shrink-0 flex flex-col bg-gray-100 rounded-lg shadow-inner border-t-4 ${isLeadCol ? 'border-blue-500' : 'border-green-500'}`}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, column.id)}
            >
              <div className="p-3 border-b border-gray-200 bg-gray-50 rounded-t-lg sticky top-0 z-10">
                <h3 className="font-bold text-gray-700 text-sm uppercase tracking-wide truncate" title={column.title}>{column.title}</h3>
                <span className="text-xs text-gray-500 font-medium">{items.length} {isLeadCol ? 'leads' : 'clients'}</span>
              </div>

              <div className="flex-1 p-3 overflow-y-auto space-y-3">
                {items.length === 0 && (
                   <div className="h-20 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg text-gray-400 text-sm">
                     Vide
                   </div>
                )}
                {items.map((item: any) => {
                   // Polymorphic item rendering
                   const isLead = column.type === 'lead';
                   return (
                     <div
                       key={item.id}
                       draggable
                       onDragStart={(e) => handleDragStart(e, item.id, column.type, isLead ? item.statut_lead : item.statut_client_2025)}
                       onDragEnd={handleDragEnd}
                       onClick={() => isLead ? onLeadClick(item) : onClientClick(item)}
                       className={`bg-white p-4 rounded-lg shadow-sm border-l-4 cursor-pointer hover:shadow-md transition-all active:cursor-grabbing ${isLead ? 'border-blue-500' : 'border-green-500'}`}
                     >
                       <div className="flex justify-between items-start mb-2">
                         <h4 className="font-bold text-gray-800 text-lg">{item.prenom} {item.nom}</h4>
                       </div>
                       <div className="space-y-1">
                         <div className="flex items-center text-sm text-gray-600">
                           <Phone className="w-3 h-3 mr-2" /> {item.telephone}
                         </div>
                         {isLead ? (
                           <>
                             <div className="flex items-center text-sm text-gray-500">
                               <Home className="w-3 h-3 mr-2" /> {item.type_propriete}
                             </div>
                             <div className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded mt-2 truncate">
                               {item.services_souhaites || 'Aucun service spécifié'}
                             </div>
                           </>
                         ) : (
                           <>
                             <div className="flex items-center justify-between mt-2">
                               <span className="text-lg font-bold text-green-600">{item.valeur_client}$</span>
                               <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">{item.frequence_services}</span>
                             </div>
                           </>
                         )}
                       </div>
                     </div>
                   );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};