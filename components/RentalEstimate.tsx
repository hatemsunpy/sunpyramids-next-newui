import type { Locale } from "@/types/api";
import { useCurrency } from "@/components/CurrencyProvider";
import { plannerCopy } from "@/lib/planner-copy";

type PriceBand = {
  from: number;
  to: number;
  car_type: string;
  oneway_price: number;
  rounded_price: number;
};

export type RentalRoute = {
  pickup_location_id: number;
  destination_id: number;
  prices: PriceBand[];
};

const messages = {
  en: ["Estimated total", "Passengers", "No vehicle listed for this group size. Contact us for a quote.", "Price unavailable for this route."],
  fr: ["Total estimé", "Passagers", "Aucun véhicule indiqué pour ce groupe. Contactez-nous pour un devis.", "Tarif indisponible pour ce trajet."],
  de: ["Geschätzter Gesamtpreis", "Fahrgäste", "Kein Fahrzeug für diese Gruppengröße aufgeführt. Kontaktieren Sie uns für ein Angebot.", "Für diese Strecke ist kein Preis verfügbar."],
  it: ["Totale stimato", "Passeggeri", "Nessun veicolo indicato per questo gruppo. Contattaci per un preventivo.", "Prezzo non disponibile per questa tratta."],
  pt: ["Total estimado", "Passageiros", "Nenhum veículo listado para este grupo. Solicite um orçamento.", "Preço indisponível para este trajeto."],
  es: ["Total estimado", "Pasajeros", "No hay vehículos indicados para este grupo. Solicita un presupuesto.", "Precio no disponible para esta ruta."],
  zh: ["预估总价", "乘客人数", "没有适合该人数的车辆，请联系我们获取报价。", "此路线暂无报价。"],
};

// Display only. Laravel assigns the vehicle and charges the cart.
export function RentalEstimate({ route, pickup, destination, passengers, roundTrip, locale }: {
  route?: RentalRoute;
  pickup: string;
  destination: string;
  passengers: number;
  roundTrip: boolean;
  locale: Locale;
}) {
  const { format, selected } = useCurrency();
  const [total, seats, capacityWarning, unavailable] = messages[locale];
  const labels = plannerCopy(locale);
  const sameRoute = route && (
    (String(route.pickup_location_id) === pickup && String(route.destination_id) === destination) ||
    (String(route.pickup_location_id) === destination && String(route.destination_id) === pickup)
  );
  const bands = sameRoute && Array.isArray(route.prices) ? route.prices : [];
  const valid = bands.length > 0 && bands.every(b => b && Number.isInteger(b.from) &&
    Number.isInteger(b.to) && b.from >= 1 && b.to >= b.from);
  const matches = valid ? bands.filter(b => b.from <= passengers && passengers <= b.to) : [];
  const band = matches.length === 1 ? matches[0] : undefined;
  const amount = roundTrip ? band?.rounded_price : band?.oneway_price;

  return (
    <div className="rental-estimate" role="status" aria-atomic="true">
      {valid && !matches.length ? capacityWarning :
        band && typeof band.car_type === "string" && band.car_type.trim() &&
        typeof amount === "number" && Number.isFinite(amount) && amount > 0 && selected ? (
          <>
            <div>
              <strong>{band.car_type}</strong>
              <div>{seats} · {band.from}–{band.to} · {roundTrip ? labels.returnService : labels.singleTransfer}</div>
            </div>
            <div>
              {total}
              <strong>{format(amount)} {selected.name}</strong>
            </div>
          </>
        ) : unavailable}
    </div>
  );
}
