import React, { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { SAVE_COMPTE } from '../graphql/mutations';
import { GET_ALL_COMPTES } from '../graphql/queries';

const CreateCompte = () => {
  const [solde, setSolde] = useState('');
  const [type, setType] = useState('COURANT');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [saveCompte] = useMutation(SAVE_COMPTE, {
    refetchQueries: [{ query: GET_ALL_COMPTES }],
    onCompleted: () => {
      setIsSubmitting(false);
      setSolde('');
      setType('COURANT');
    },
    onError: () => {
      setIsSubmitting(false);
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!solde || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await saveCompte({
        variables: {
          compte: {
            solde: parseFloat(solde),
            type,
          },
        },
      });
    } catch (error) {
      console.error('Erreur lors de la création du compte :', error);
    }
  };

  const accountTypes = [
    {
      value: 'COURANT',
      label: 'Compte Courant',
      description: 'Pour les transactions quotidiennes',
      icon: '💳',
      color: 'from-blue-500 to-blue-600'
    },
    {
      value: 'EPARGNE',
      label: 'Compte Épargne',
      description: 'Pour épargner et faire fructifier',
      icon: '💰',
      color: 'from-green-500 to-green-600'
    }
  ];

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden fade-in">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-pink-50">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Nouveau Compte</h2>
            <p className="text-sm text-gray-600">Créez un nouveau compte bancaire</p>
          </div>
        </div>
      </div>

      {/* Formulaire */}
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* Type de compte */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Type de compte
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {accountTypes.map((accountType) => (
              <div
                key={accountType.value}
                className={`relative cursor-pointer transition-all duration-200 ${
                  type === accountType.value 
                    ? 'ring-2 ring-blue-500 transform scale-105' 
                    : 'hover:scale-105'
                }`}
                onClick={() => setType(accountType.value)}
              >
                <div className={`bg-gradient-to-r ${accountType.color} p-4 text-white shadow-md`}>
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{accountType.icon}</span>
                    <div>
                      <p className="font-semibold">{accountType.label}</p>
                      <p className="text-white text-opacity-80 text-xs">{accountType.description}</p>
                    </div>
                  </div>
                </div>
                {type === accountType.value && (
                  <div className="absolute -top-2 -right-2">
                    <div className="bg-blue-500 rounded-full p-1">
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

        {/* Solde initial */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Solde initial
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-500 text-lg">€</span>
            </div>
            <input
              type="number"
              value={solde}
              onChange={(e) => setSolde(e.target.value)}
              required
              min="0"
              step="0.01"
              placeholder="0,00"
              className="block w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50 focus:bg-white"
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
              <span className="text-gray-400 text-sm">EUR</span>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Entrez le montant initial à déposer sur le compte
          </p>
        </div>

        {/* Bouton de soumission */}
        <button
          type="submit"
          disabled={!solde || isSubmitting}
          className={`w-full py-4 px-6 rounded-xl font-semibold text-white transition-all duration-200 transform ${
            !solde || isSubmitting
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl'
          }`}
        >
          {isSubmitting ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Création en cours...</span>
            </div>
          ) : (
            <div className="flex items-center justify-center space-x-2">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              <span>Créer le compte</span>
            </div>
          )}
        </button>
      </form>
    </div>
  );
};

export default CreateCompte;