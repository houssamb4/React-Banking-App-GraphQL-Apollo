import React from "react";
import { useQuery } from "@apollo/client/react";
import { GET_ALL_TRANSACTIONS } from "../graphql/queries";

const TransactionList = () => {
  const { loading, error, data } = useQuery(GET_ALL_TRANSACTIONS);

  if (loading) return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-pink-50">
        <h2 className="text-xl font-bold text-gray-800">Historique des Transactions</h2>
      </div>
      <div className="p-6">
        <div className="space-y-4">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="animate-pulse flex items-center space-x-4">
              <div className="w-12 h-12 bg-gray-200 rounded-xl"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
              <div className="h-8 bg-gray-200 rounded w-20"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  if (error) return (
    <div className="bg-white rounded-xl shadow-lg border border-red-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-red-100 bg-red-50">
        <h2 className="text-xl font-bold text-red-800">Erreur de chargement</h2>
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

  if (!data || !data.allTransactions || data.allTransactions.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden fade-in">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-pink-50">
          <h2 className="text-xl font-bold text-gray-800">Historique des Transactions</h2>
        </div>
        <div className="text-center py-12">
          <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
          </div>
          <p className="text-gray-500 text-lg">Aucune transaction</p>
          <p className="text-gray-400 text-sm mt-1">Les transactions apparaîtront ici</p>
        </div>
      </div>
    );
  }

  const getTransactionIcon = (type) => {
    return type === 'CREDIT' ? '📥' : '📤';
  };

  const getTransactionColor = (type) => {
    return type === 'CREDIT' 
      ? 'bg-green-100 text-green-800 border-green-200' 
      : 'bg-red-100 text-red-800 border-red-200';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return `Aujourd'hui à ${date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (diffDays === 1) {
      return `Hier à ${date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
    } else {
      return date.toLocaleDateString('fr-FR', { 
        day: 'numeric', 
        month: 'short',
        hour: '2-digit', 
        minute: '2-digit' 
      });
    }
  };

  const getTotalTransactions = () => {
    return data.allTransactions.reduce((total, transaction) => {
      const amount = parseFloat(transaction.montant);
      return transaction.type === 'CREDIT' ? total + amount : total - amount;
    }, 0);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden fade-in">
      {/* Header avec statistiques */}
      <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-pink-50">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Historique des Transactions</h2>
            <p className="text-sm text-gray-600 mt-1">{data.allTransactions.length} opération(s)</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">Solde net</p>
            <p className={`text-2xl font-bold ${getTotalTransactions() >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {getTotalTransactions().toFixed(2)} €
            </p>
          </div>
        </div>
      </div>

      {/* Liste des transactions */}
      <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto custom-scrollbar">
        {data.allTransactions.map((transaction, index) => (
          <div 
            key={transaction.id} 
            className="p-6 hover:bg-gray-50 transition-colors duration-200 group"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl border ${getTransactionColor(transaction.type)}`}>
                  {getTransactionIcon(transaction.type)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="font-semibold text-gray-900 group-hover:text-purple-600 transition-colors">
                      {transaction.type === 'CREDIT' ? 'Dépôt' : 'Retrait'}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getTransactionColor(transaction.type)}`}>
                      {transaction.type}
                    </span>
                    {transaction.description && (
                      <span className="text-sm text-gray-500 truncate max-w-xs">
                        {transaction.description}
                      </span>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Montant</p>
                      <p className={`text-lg font-bold ${transaction.type === 'CREDIT' ? 'text-green-600' : 'text-red-600'}`}>
                        {transaction.type === 'CREDIT' ? '+' : '-'}{parseFloat(transaction.montant).toFixed(2)} €
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">Compte</p>
                      <p className="font-mono text-gray-900 text-xs bg-gray-100 px-2 py-1 rounded">
                        {transaction.compteId ? transaction.compteId.slice(-8) : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">Date</p>
                      <p className="text-gray-900">{formatDate(transaction.date)}</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <button className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
        <div className="flex justify-between items-center text-sm text-gray-500">
          <span>Dernière mise à jour : {new Date().toLocaleTimeString('fr-FR')}</span>
          <div className="flex space-x-4">
            <span className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-1"></div>
              {data.allTransactions.filter(t => t.type === 'CREDIT').length} dépôts
            </span>
            <span className="flex items-center">
              <div className="w-3 h-3 bg-red-500 rounded-full mr-1"></div>
              {data.allTransactions.filter(t => t.type === 'DEBIT').length} retraits
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionList;