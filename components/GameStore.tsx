import React from 'react';
import { MOCK_STORE_ITEMS } from '../constants';
import type { StoreItem } from '../types';
import { PuzzleIcon, PaintbrushIcon } from './Icons';
import { useToast } from './ToastProvider';

interface GameStoreProps {
  t: (key: string) => string;
  mindCoins: number;
  ownedItems: number[];
  onPurchase: (item: StoreItem) => boolean;
}

const GameStore: React.FC<GameStoreProps> = ({ t, mindCoins, ownedItems, onPurchase }) => {
    const toast = useToast();

    const handlePurchaseClick = (item: StoreItem) => {
        const success = onPurchase(item);
        if (success) {
            toast.show(t('item_purchased'), { type: 'success' });
        } else if (!ownedItems.includes(item.id)) {
            toast.show(t('not_enough_coins'), { type: 'warning' });
        }
    };

    const getItemTypePill = (type: 'game' | 'theme') => {
        const isGame = type === 'game';
        const bgColor = isGame ? 'bg-[--color-info-bg]' : 'bg-purple-100 dark:bg-purple-900/50';
        const textColor = isGame ? 'text-[--color-info-text]' : 'text-purple-800 dark:text-purple-300';
        const Icon = isGame ? PuzzleIcon : PaintbrushIcon;
        return (
            <div className={`absolute top-3 right-3 flex items-center px-2 py-1 text-xs font-medium rounded-full ${bgColor} ${textColor}`}>
                <Icon className="w-3 h-3 mr-1" />
                <span className="capitalize">{type}</span>
            </div>
        );
    };

    return (
        <div className="space-y-8">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                <div>
                    <h1 className="text-3xl font-bold text-[--color-text-main]">{t('store')}</h1>
                    <p className="text-[--color-text-secondary] mt-1">Unlock new games and themes with your MindCoins.</p>
                </div>
                <div className="mt-4 sm:mt-0 bg-[--color-warning-bg] text-[--color-warning-text] font-bold py-2 px-4 rounded-lg">
                    <span>{t('your_balance')}: {mindCoins} {t('mind_coins')} 🪙</span>
                </div>
            </header>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {MOCK_STORE_ITEMS.map(item => {
                    const isOwned = ownedItems.includes(item.id);
                    const canAfford = mindCoins >= item.price;
                    const isDisabled = isOwned || !canAfford;
                    // Ensure the icon is a valid component and assign it to a capitalized variable.
                    const ItemIcon = item.icon;
                    if (!ItemIcon) return null;


                    return (
                        <div key={item.id} className="relative bg-[--color-bg-card] rounded-lg shadow-md overflow-hidden flex flex-col">
                            {getItemTypePill(item.type)}
                            <div className="p-6 flex-grow flex flex-col">
                                <div className="mb-4">
                                    <ItemIcon className="w-12 h-12 text-[--color-primary] mx-auto" />
                                </div>
                                <h2 className="text-xl font-semibold text-center">{item.name}</h2>
                                <p className="text-[--color-text-secondary] text-center mt-2 flex-grow">{item.description}</p>
                                <div className="text-center text-2xl font-bold text-[--color-primary] my-4">
                                    {item.price} 🪙
                                </div>
                                <button
                                    onClick={() => handlePurchaseClick(item)}
                                    disabled={isDisabled}
                                    className={`w-full px-4 py-2 font-semibold rounded-md transition-colors duration-200 ${
                                        isOwned
                                            ? 'bg-[--color-success-main] text-white cursor-not-allowed'
                                            : isDisabled
                                                ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
                                                : 'bg-[--color-primary] text-[--color-text-on-primary] hover:bg-[--color-primary-hover]'
                                    }`}
                                >
                                    {isOwned ? t('owned') : t('purchase')}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default GameStore;