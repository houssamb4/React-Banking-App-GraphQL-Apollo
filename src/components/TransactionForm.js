import React, { useState } from 'react';
import { useQuery, useMutation } from "@apollo/client/react";
import { GET_ALL_COMPTES, GET_ALL_TRANSACTIONS } from '../graphql/queries';
import { ADD_TRANSACTION } from '../graphql/mutations';

const TransactionForm = () => {
  const [compteId, setCompteId] = useState('');
  const [montant, setMontant] = useState('');
  const [type, setType] = useState('CREDIT');
  const [description, setDescription] = useState('');

  const { data: dataComptes, loading: loadingComptes } = useQuery(GET_ALL_COMPTES);

  const [addTransaction, { loading: saving }] = useMutation(ADD_TRANSACTION, {
    refetchQueries: [{ query: GET_ALL_TRANSACTIONS }, { query: GET_ALL_COMPTES }],
    onCompleted: () => {
      setMontant('');
      setCompteId('');
      setType('CREDIT');
      setDescription('');
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!compteId) {
      alert("Veuillez sélectionner un compte");
      return;
    }
    try {
      await addTransaction({
        variables: {
          transaction: {
            compteId,
            montant: parseFloat(montant),
            date: new Date().toISOString(),
            type,
            description,
          },
        },
      });
    } catch (err) {
      console.error('Erreur transaction:', err);
    }
  };

  const getCompteSolde = (compteId) => {
    const compte = dataComptes?.allComptes.find(c => c.id === compteId);
    return compte ? parseFloat(compte.solde).toFixed(2) : '0.00';
  };

  const transactionTypes = [
    {
      value: 'CREDIT',
      label: 'Dépôt',
      description: 'Ajouter des fonds au compte',
      icon: '📥',
      color: 'from-green-500 to-emerald-600',
      textColor: 'text-green-600'
    },
    {
      value: 'DEBIT',
      label: 'Retrait',
      description: 'Retirer des fonds du compte',
      icon: '📤',
      color: 'from-red-500 to-orange-600',
      textColor: 'text-red-600'
    }
  ];

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden fade-in">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-green-50 to-teal-50">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Nouvelle Transaction</h2>
            <p className="text-sm text-gray-600">Effectuer une opération bancaire</p>
          </div>
        </div>
      </div>

      {/* Formulaire */}
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* Sélection du compte */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Compte bancaire
          </label>
          {loadingComptes ? (
            <div className="animate-pulse bg-gray-200 rounded-xl h-12"></div>
          ) : (
            <select
              value={compteId}
              onChange={(e) => setCompteId(e.target.value)}
              required
              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 bg-gray-50 focus:bg-white appearance-none"
            >
              <option value="">Sélectionnez un compte...</option>
              {dataComptes?.allComptes.map(compte => (
                <option key={compte.id} value={compte.id}>
                  {compte.type === 'COURANT' ? '💳' : '💰'} Compte {compte.type} - {compte.id.slice(-8)} (Solde: {parseFloat(compte.solde).toFixed(2)} €)
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Montant */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Montant de la transaction
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-500 text-lg">€</span>
            </div>
            <input
              type="number"
              value={montant}
              onChange={(e) => setMontant(e.target.value)}
              required
              min="0.01"
              step="0.01"
              placeholder="0,00"
              className="block w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 bg-gray-50 focus:bg-white"
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
              <span className="text-gray-400 text-sm">EUR</span>
            </div>
          </div>
        </div>

        {/* Type de transaction */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Type d'opération
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {transactionTypes.map((transactionType) => (
              <div
                key={transactionType.value}
                className={`relative cursor-pointer transition-all duration-200 ${
                  type === transactionType.value 
                    ? 'ring-2 ring-green-500 transform scale-105' 
                    : 'hover:scale-105'
                }`}
                onClick={() => setType(transactionType.value)}
              >
                <div className={`bg-gradient-to-r ${transactionType.color} p-4 text-white shadow-md`}>
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{transactionType.icon}</span>
                    <div>
                      <p className="font-semibold">{transactionType.label}</p>
                      <p className="text-white text-opacity-80 text-xs">{transactionType.description}</p>
                    </div>
                  </div>
                </div>
                {type === transactionType.value && (
                  <div className="absolute -top-2 -right-2">
                    <div className="bg-green-500 rounded-full p-1">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Description (optionnelle)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex: Virement salaire, Retrait DAB, Paiement carte..."
            className="block w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 bg-gray-50 focus:bg-white"
          />
        </div>

        {/* Informations de synthèse */}
        {compteId && montant && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <h4 className="font-semibold text-blue-800 mb-2">Résumé de l'opération</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-blue-600">Nouveau solde:</span>
                <p className={`font-bold ${type === 'CREDIT' ? 'text-green-600' : 'text-red-600'}`}>
                  {type === 'CREDIT' 
                    ? (parseFloat(getCompteSolde(compteId)) + parseFloat(montant)).toFixed(2)
                    : (parseFloat(getCompteSolde(compteId)) - parseFloat(montant)).toFixed(2)
                  } €
                </p>
              </div>
              <div>
                <span className="text-blue-600">Type:</span>
                <p className={`font-bold ${type === 'CREDIT' ? 'text-green-600' : 'text-red-600'}`}>
                  {type === 'CREDIT' ? 'Dépôt' : 'Retrait'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Bouton de soumission */}
        <button
          type="submit"
          disabled={saving || !compteId || !montant}
          className={`w-full py-4 px-6 rounded-xl font-semibold text-white transition-all duration-200 transform ${
            saving || !compteId || !montant
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl'
          }`}
        >
          {saving ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Traitement en cours...</span>
            </div>
          ) : (
            <div className="flex items-center justify-center space-x-2">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Confirmer la transaction</span>
            </div>
          )}
        </button>
      </form>
    </div>
  );
};

export default TransactionForm;