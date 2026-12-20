import React from 'react';

interface AsfIconProps {
  className?: string;
}

/**
 * Ícone autêntico de potes ovóides de cerume de abelhas sem ferrão (Meliponini),
 * sem favo hexagonal de Apis mellifera e sem colher de mel genérica.
 */
export const CerumenPotsIcon: React.FC<AsfIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <ellipse cx="8" cy="14" rx="4.2" ry="5.5" />
    <ellipse cx="16" cy="13.5" rx="4.2" ry="5.8" />
    <ellipse cx="12" cy="8.2" rx="3.4" ry="4.2" />
    <path d="M10.5 7.4c.8-.5 2.2-.5 3 0" />
    <path d="M6.7 12.6c.7-.4 1.9-.4 2.6 0" />
    <path d="M14.7 12.1c.7-.4 1.9-.4 2.6 0" />
  </svg>
);

/**
 * Ícone autêntico de discos horizontais de cria empilhados (típicos de Melipona/Scaptotrigona/Plebeia).
 */
export const BroodDiscsIcon: React.FC<AsfIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <ellipse cx="12" cy="6.5" rx="7" ry="2.5" />
    <path d="M5 11.5c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5" />
    <path d="M5 16.5c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5" />
    <path d="M9 9v2.5M15 9v2.5M9 14v2.5M15 14v2.5" />
  </svg>
);

/**
 * Ícone autêntico de entrada/pito de cerume de colmeia de ASF.
 */
export const NestEntranceIcon: React.FC<AsfIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="3" y="4" width="11" height="16" rx="2.5" />
    <path d="M14 9.5h4.5c1.4 0 2.5 1.1 2.5 2.5s-1.1 2.5-2.5 2.5H14" />
    <ellipse cx="18.8" cy="12" rx="1.2" ry="1.8" />
    <path d="M6.5 8.5h4M6.5 12h3.5M6.5 15.5h4" />
  </svg>
);
