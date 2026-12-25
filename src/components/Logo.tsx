import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'full' | 'compact' | 'white';
}

export const Logo: React.FC<LogoProps> = ({ className = '', variant = 'full' }) => {
  if (variant === 'white') {
    return (
      <div className={`flex items-center gap-2.5 sm:gap-3 ${className}`}>
        <div className="bg-white rounded-xl px-2 py-1.5 flex items-center justify-center shadow-sm shrink-0">
          <img
            src="/assets/cdg-emblem.png"
            alt="CDG"
            className="h-7 sm:h-8 w-auto object-contain"
          />
        </div>
        <div className="inline-flex flex-col justify-center">
          <div className="flex items-center gap-1 font-black text-base sm:text-lg md:text-xl tracking-tight text-white leading-none whitespace-nowrap">
            <span>Ctrl</span>
            <span className="text-[#3B8EFF]">+</span>
            <span>Data</span>
            <span className="text-[#4ADE38]">+</span>
            <span>Grow</span>
          </div>
          <div className="w-full flex items-center justify-center mt-1.5 overflow-hidden">
            <span className="text-[6px] sm:text-[6.5px] md:text-[7px] tracking-[0.14em] font-semibold text-sky-200 uppercase leading-none whitespace-nowrap">
              Campuses Connects Industry
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <img src="/assets/cdg-emblem.png" alt="CDG Logo" className="h-8 w-auto object-contain" />
        <span className="font-bold text-base tracking-tight text-[#021D41]">
          Ctrl <span className="text-[#0364ED]">+</span> Data <span className="text-[#3CB829]">+</span> Grow
        </span>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2.5 sm:gap-3 ${className}`}>
      <img
        src="/assets/cdg-emblem.png"
        alt="Ctrl + Data + Grow"
        className="h-8 sm:h-9 md:h-10 w-auto object-contain shrink-0"
      />
      <div className="inline-flex flex-col justify-center">
        <div className="flex items-center gap-1 font-black text-base sm:text-lg md:text-xl tracking-tight text-[#021D41] leading-none whitespace-nowrap">
          <span>Ctrl</span>
          <span className="text-[#0364ED]">+</span>
          <span>Data</span>
          <span className="text-[#3CB829]">+</span>
          <span>Grow</span>
        </div>
        <div className="w-full flex items-center justify-center mt-1 sm:mt-1.5 overflow-hidden">
          <span className="text-[6px] sm:text-[6.5px] md:text-[7px] tracking-[0.14em] font-bold text-[#021D41] uppercase leading-none whitespace-nowrap">
            Campuses Connects Industry
          </span>
        </div>
      </div>
    </div>
  );
};
