import React from "react";
import { useQuery } from "@apollo/client/react";
import { GET_ALL_COMPTES } from "../graphql/queries";

const CompteList = () => {
  const { loading, error, data } = useQuery(GET_ALL_COMPTES);
  
  if (loading) return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
        <h2 className="text-xl font-bold text-gray-800">Liste des Comptes</h2>
      </div>
      <div className="p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Chargement des comptes...</span>
        </div>
      </div>
    </div>
  );

  if (error) return (
    <div className="bg-white rounded-xl shadow-lg border border-red-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-red-100 bg-red-50">
        <h2 className="text-xl font-bold text-red-800">Erreur</h2>
      </div>
      <div className="p-6">
        <div className="flex items-center justify-center py-4">
          <div className="bg-red-100 p-3 rounded-full">
            <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="ml-4">
            <p className="text-red-600 font-medium">Erreur lors du chargement</p>
            <p className="text-red-500 text-sm">{error.message}</p>
          </div>
        </div>
      </div>
    </div>
  );

  const getTypeIcon = (type) => {
    switch (type) {
      case 'COURANT':
        return '💳';
      case 'EPARGNE':
        return '💰';
      default:
        return '🏦';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'COURANT':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'EPARGNE':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTotalSolde = () => {
    return data.allComptes.reduce((total, compte) => total + parseFloat(compte.solde), 0);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden fade-in">
      {/* Header avec statistiques */}
      <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Liste des Comptes</h2>
            <p className="text-sm text-gray-600 mt-1">{data.allComptes.length} compte(s) au total</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">Solde total</p>
            <p className="text-2xl font-bold text-green-600">{getTotalSolde().toFixed(2)} €</p>
          </div>
        </div>
      </div>

      {/* Liste des comptes */}
      <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
        {data.allComptes.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <p className="text-gray-500 text-lg">Aucun compte trouvé</p>
            <p className="text-gray-400 text-sm mt-1">Créez votre premier compte pour commencer</p>
          </div>
        ) : (
          data.allComptes.map((compte, index) => (
            <div 
              key={compte.id} 
              className="p-6 hover:bg-gray-50 transition-colors duration-200 group"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${getTypeColor(compte.type)} border`}>
                    {getTypeIcon(compte.type)}
                  </div>
                  <div>
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                        Compte {compte.type === 'COURANT' ? 'Courant' : 'Épargne'}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getTypeColor(compte.type)}`}>
                        {compte.type}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Numéro</p>
                        <p className="font-mono text-gray-900">{compte.id.slice(-8)}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Solde</p>
                        <p className={`text-lg font-bold ${parseFloat(compte.solde) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {parseFloat(compte.solde).toFixed(2)} €
                        </p>
                      </div>
                    </div>
                    {compte.dateCreation && (
                      <p className="text-xs text-gray-400 mt-3">
                        Créé le {new Date(compte.dateCreation).toLocaleDateString('fr-FR', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    )}
                  </div>
                </div>
                <button className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                  </svg>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      {data.allComptes.length > 0 && (
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
          <div className="flex justify-between items-center text-sm text-gray-500">
            <span>Dernière mise à jour : {new Date().toLocaleTimeString('fr-FR')}</span>
            <span>{data.allComptes.length} compte(s)</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompteList;