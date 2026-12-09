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

const checkoutHandoffMessages: Record<Locale, string> = {
  en: "Booking #{id} was created. We couldn't open the payment page. Contact us with this booking number for help completing payment.",
  fr: "La réservation nº {id} a été créée. La page de paiement n’a pas pu s’ouvrir. Contactez-nous avec ce numéro pour obtenir de l’aide pour votre paiement.",
  de: "Buchung Nr. {id} wurde erstellt. Die Zahlungsseite konnte nicht geöffnet werden. Kontaktieren Sie uns mit dieser Buchungsnummer, wenn Sie Hilfe beim Bezahlen benötigen.",
  it: "La prenotazione n. {id} è stata creata. Non è stato possibile aprire la pagina di pagamento. Contattaci con questo numero di prenotazione per ricevere assistenza con il pagamento.",
  pt: "A reserva nº {id} foi criada. Não foi possível abrir a página de pagamento. Entre em contato conosco e informe esse número para receber ajuda com o pagamento.",
  es: "Se ha creado la reserva n.º {id}. No se pudo abrir la página de pago. Contáctanos con este número de reserva para obtener ayuda con el pago.",
  zh: "预订 #{id} 已创建。无法打开支付页面。请提供此预订编号联系我们，获取付款帮助。",
};

export function checkoutHandoffMessage(locale: Locale, bookingId: number) {
  return checkoutHandoffMessages[locale].replace("{id}", String(bookingId));
}

export const checkoutUnconfirmedMessage: Record<Locale, string> = {
  en: "We couldn’t confirm whether your booking was created. Check for an existing booking before trying again. Contact us if you need help.",
  fr: "Nous n’avons pas pu confirmer la création de votre réservation. Vérifiez si elle existe avant de réessayer. Contactez-nous si vous avez besoin d’aide.",
  de: "Wir konnten die Erstellung Ihrer Buchung nicht bestätigen. Prüfen Sie vor einem weiteren Versuch, ob die Buchung bereits vorliegt. Kontaktieren Sie uns, wenn Sie Hilfe benötigen.",
  it: "Non abbiamo potuto confermare la creazione della tua prenotazione. Verifica se esiste già prima di riprovare. Contattaci se hai bisogno di aiuto.",
  pt: "Não foi possível confirmar se sua reserva foi criada. Verifique se ela já existe antes de tentar novamente. Fale conosco se precisar de ajuda.",
  es: "No pudimos confirmar si se creó tu reserva. Comprueba si ya existe antes de volver a intentarlo. Contáctanos si necesitas ayuda.",
  zh: "我们无法确认预订是否已创建。请在重试前检查是否已有预订。如需帮助，请联系我们。",
};
