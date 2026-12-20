// Configuração centralizada do link de contato para parcerias via WhatsApp.
// O número permanece apenas no destino do link (nunca exibido como texto solto na tela).

const PARTNER_WHATSAPP_E164 = '5551985017108';

export const PARTNER_WHATSAPP_MESSAGE =
  'Olá! Tenho interesse em ser parceiro e vender produtos no MelichefApp. Meu nome é ___ e vendo ___.';

export const PARTNER_WHATSAPP_URL = `https://wa.me/${PARTNER_WHATSAPP_E164}?text=${encodeURIComponent(
  PARTNER_WHATSAPP_MESSAGE
)}`;

export const PARTNER_CTA_LABEL = 'Seja Parceiro';

export const PARTNER_CTA_ARIA_LABEL =
  'Seja Parceiro — abrir WhatsApp para conversar sobre parceria no MelichefApp (abre em nova aba)';

export const PARTNER_SUPPORT_HEADLINE =
  'Vende produtos para meliponicultura? Fale com a gente para entrar na vitrine do MelichefApp.';

export const PARTNER_SUPPORT_DETAILS =
  'O contato é feito pelo WhatsApp e a participação na vitrine depende de avaliação da administração. Na conversa, pediremos seu nome, cidade/UF, produtos e links ou loja para análise.';
