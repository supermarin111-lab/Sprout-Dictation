import React from 'react';
import { PastorProfile } from '../types';

interface PastorCardProps {
  pastor: PastorProfile;
  isSelected: boolean;
  onSelect: (pastor: PastorProfile) => void;
}

const PastorCard: React.FC<PastorCardProps> = ({ pastor, isSelected, onSelect }) => {
  return (
    <div
      onClick={() => onSelect(pastor)}
      className={`relative cursor-pointer rounded-xl p-4 transition-all duration-300 border-2 ${
        isSelected
          ? 'border-indigo-600 bg-indigo-50 shadow-lg scale-105'
          : 'border-transparent bg-white hover:border-gray-200 hover:shadow-md'
      }`}
    >
      <div className="flex items-center space-x-4">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-serif text-xl ${pastor.avatarColor}`}>
          {pastor.name.charAt(0)}
        </div>
        <div>
          <h3 className={`font-bold ${isSelected ? 'text-indigo-900' : 'text-gray-900'}`}>
            {pastor.name}
          </h3>
          <p className="text-xs text-gray-500 uppercase tracking-wide">
             {pastor.gender === 'Male' ? '남성' : '여성'} • {pastor.voiceName} 톤
          </p>
        </div>
      </div>
      <p className="mt-3 text-sm text-gray-600 leading-relaxed">
        {pastor.description}
      </p>
      
      {isSelected && (
        <div className="absolute top-2 right-2 text-indigo-600">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
      )}
    </div>
  );
};

export default PastorCard;