import type { Locale } from "@/types/api";

const en = {
  updated: "Payment updated",
  missingInvoice: "Missing invoice",
  missingInvoiceHint: "The payment link is missing the invoice number.",
  updating: "Updating payment",
  confirming: "Please wait while we confirm your payment with Sun Pyramids Tours.",
  processed: "Your payment status has been updated.",
  requestFailed: "We couldn’t check your payment status. Please try again.",
};

const copies = {
  en,
  fr: {
    updated: "Paiement mis à jour",
    missingInvoice: "Facture manquante",
    missingInvoiceHint: "Le lien de paiement ne contient pas le numéro de facture.",
    updating: "Mise à jour du paiement",
    confirming: "Veuillez patienter pendant la confirmation de votre paiement auprès de Sun Pyramids Tours.",
    processed: "Le statut de votre paiement a été mis à jour.",
    requestFailed: "Nous n’avons pas pu vérifier votre paiement. Veuillez réessayer.",
  },
  de: {
    updated: "Zahlung aktualisiert",
    missingInvoice: "Rechnung fehlt",
    missingInvoiceHint: "Im Zahlungslink fehlt die Rechnungsnummer.",
    updating: "Zahlung wird aktualisiert",
    confirming: "Bitte warten Sie, während wir Ihre Zahlung bei Sun Pyramids Tours bestätigen.",
    processed: "Ihr Zahlungsstatus wurde aktualisiert.",
    requestFailed: "Wir konnten Ihren Zahlungsstatus nicht prüfen. Bitte versuchen Sie es erneut.",
  },
  it: {
    updated: "Pagamento aggiornato",
    missingInvoice: "Fattura mancante",
    missingInvoiceHint: "Nel link di pagamento manca il numero di fattura.",
    updating: "Aggiornamento del pagamento",
    confirming: "Attendi mentre confermiamo il pagamento con Sun Pyramids Tours.",
    processed: "Lo stato del pagamento è stato aggiornato.",
    requestFailed: "Non siamo riusciti a verificare il pagamento. Riprova.",
  },
  pt: {
    updated: "Pagamento atualizado",
    missingInvoice: "Fatura ausente",
    missingInvoiceHint: "O link de pagamento não contém o número da fatura.",
    updating: "Atualizando o pagamento",
    confirming: "Aguarde enquanto confirmamos seu pagamento com a Sun Pyramids Tours.",
    processed: "O status do seu pagamento foi atualizado.",
    requestFailed: "Não foi possível verificar seu pagamento. Tente novamente.",
  },
  es: {
    updated: "Pago actualizado",
    missingInvoice: "Falta la factura",
    missingInvoiceHint: "Falta el número de factura en el enlace de pago.",
    updating: "Actualizando el pago",
    confirming: "Espera mientras confirmamos tu pago con Sun Pyramids Tours.",
    processed: "Se ha actualizado el estado de tu pago.",
    requestFailed: "No pudimos verificar tu pago. Inténtalo de nuevo.",
  },
  zh: {
    updated: "支付状态已更新",
    missingInvoice: "缺少账单",
    missingInvoiceHint: "支付链接缺少账单编号。",
    updating: "正在更新支付状态",
    confirming: "正在确认您向 Sun Pyramids Tours 支付的款项，请稍候。",
    processed: "您的支付状态已更新。",
    requestFailed: "无法查询您的支付状态，请重试。",
  },
} satisfies Record<Locale, typeof en>;

export function paymentCopy(locale: Locale) {
  return copies[locale];
}
