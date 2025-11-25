import React, { useState, useMemo } from 'react';
import { Client } from '../types';
import { ArrowUpDown, Eye, Search } from 'lucide-react';

interface ClientTableProps {
  clients: Client[];
  filterText: string;
  onClientClick: (client: Client) => void;
}

export const ClientTable: React.FC<ClientTableProps> = ({ clients, filterText, onClientClick }) => {
  const [sortConfig, setSortConfig] = useState<{ key: keyof Client, direction: 'asc' | 'desc' } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const handleSort = (key: keyof Client) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const filteredClients = useMemo(() => {
    return clients.filter(c =>
      c.prenom.toLowerCase().includes(filterText.toLowerCase()) ||
      c.nom.toLowerCase().includes(filterText.toLowerCase()) ||
      c.telephone.includes(filterText) ||
      c.ville.toLowerCase().includes(filterText.toLowerCase()) ||
      c.courriel.toLowerCase().includes(filterText.toLowerCase())
    );
  }, [clients, filterText]);

  const sortedClients = useMemo(() => {
    if (!sortConfig) return filteredClients;
    return [...filteredClients].sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];
      if (aVal === null || bVal === null) return 0;
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredClients, sortConfig]);

  const totalPages = Math.ceil(sortedClients.length / itemsPerPage);
  const paginatedClients = sortedClients.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const getAnnualValue = (client: Client) => {
     let mult = 1;
     if (client.frequence_services.includes('2')) mult = 2;
     if (client.frequence_services.includes('3')) mult = 3;
     return client.valeur_client * mult;
  };

  const getStatusBadge = (status: string) => {
      switch(status) {
          case 'colonne_5': return <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">Non contacté</span>;
          case 'colonne_6': return <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700">Contacté</span>;
          case 'colonne_7': return <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">Closé</span>;
          default: return <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-500">{status}</span>;
      }
  };

  const calculateKPIs = () => {
      const total = filteredClients.length;
      const totalValue = filteredClients.reduce((acc, c) => acc + getAnnualValue(c), 0);
      const avgValue = total > 0 ? totalValue / total : 0;
      return { total, totalValue, avgValue };
  };

  const kpis = calculateKPIs();

  return (
    <div className="flex flex-col h-full space-y-6">
       {/* KPI Cards */}
       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
             <div className="text-gray-500 text-sm font-medium">Total clients</div>
             <div className="text-3xl font-bold text-gray-800 mt-1">{kpis.total}</div>
             <div className="text-xs text-gray-400 mt-1">clients actifs</div>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
             <div className="text-gray-500 text-sm font-medium">Valeur annuelle</div>
             <div className="text-3xl font-bold text-green-600 mt-1">{kpis.totalValue.toLocaleString('fr-CA', {style:'currency', currency:'CAD'})}</div>
             <div className="text-xs text-gray-400 mt-1">revenus estimés</div>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
             <div className="text-gray-500 text-sm font-medium">Valeur moyenne</div>
             <div className="text-3xl font-bold text-blue-600 mt-1">{kpis.avgValue.toLocaleString('fr-CA', {style:'currency', currency:'CAD'})}</div>
             <div className="text-xs text-gray-400 mt-1">par client</div>
          </div>
       </div>

       {/* Table Container */}
       <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex-1 flex flex-col">
          <div className="overflow-auto flex-1">
            {sortedClients.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                    <Search className="w-12 h-12 mb-2 opacity-50"/>
                    <p>Aucun client trouvé</p>
                </div>
            ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600 font-semibold border-b">
                <tr>
                  {['Nom', 'Téléphone', 'Ville', 'Valeur', 'Statut'].map((header, idx) => {
                      const key = ['nom', 'telephone', 'ville', 'valeur_client', 'statut_client_2025'][idx] as keyof Client;
                      return (
                          <th key={header} onClick={() => handleSort(key)} className="px-6 py-4 cursor-pointer hover:bg-gray-100 transition-colors">
                            <div className="flex items-center gap-1">
                                {header}
                                <ArrowUpDown className="w-3 h-3 opacity-50" />
                            </div>
                          </th>
                      );
                  })}
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginatedClients.map(client => (
                  <tr key={client.id} className="hover:bg-blue-50/50 transition-colors group">
                    <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">{client.prenom} {client.nom}</div>
                        <div className="text-xs text-gray-500">{client.courriel}</div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{client.telephone}</td>
                    <td className="px-6 py-4 text-gray-600 capitalize">{client.ville}</td>
                    <td className="px-6 py-4">
                        <div className="font-bold text-green-700">{getAnnualValue(client).toLocaleString()}$</div>
                        <div className="text-xs text-gray-400">{client.frequence_services}</div>
                    </td>
                    <td className="px-6 py-4">
                        {getStatusBadge(client.statut_client_2025)}
                    </td>
                    <td className="px-6 py-4 text-right">
                        <button onClick={() => onClientClick(client)} className="text-blue-600 hover:text-blue-800 hover:bg-blue-100 p-2 rounded-lg transition-all opacity-0 group-hover:opacity-100">
                            <Eye className="w-4 h-4" />
                        </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
              <div className="px-6 py-4 border-t flex justify-between items-center bg-gray-50">
                  <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="px-3 py-1 bg-white border rounded disabled:opacity-50">Précédent</button>
                  <span className="text-sm text-gray-600">Page {currentPage} sur {totalPages}</span>
                  <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="px-3 py-1 bg-white border rounded disabled:opacity-50">Suivant</button>
              </div>
          )}
       </div>
    </div>
  );
};