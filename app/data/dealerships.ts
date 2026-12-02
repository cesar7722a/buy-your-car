import type { Dealership } from "~/types"

/**
 * Concessionários fictícios usados em todo o ambiente de demonstração.
 */
export const SEED_DEALERSHIPS: Dealership[] = [
  {
    id: "dealer-luanda",
    name: "Hyundai Luanda Centro (Exemplo)",
    province: "Luanda",
    city: "Luanda",
    address: "Avenida Deolinda Rodrigues, 250, Luanda",
    phone: "+244 923 100 201",
    email: "luanda@exemplo.ao",
    scheduleWeekdays: "Segunda a sexta: 08h00–18h00",
    scheduleSaturday: "Sábado: 08h30–13h00",
    coordinates: { lat: -8.8383, lng: 13.2344 },
    services: ["Venda de veículos", "Test drive", "Pós-venda", "Peças"],
  },
  {
    id: "dealer-benguela",
    name: "Hyundai Benguela (Exemplo)",
    province: "Benguela",
    city: "Benguela",
    address: "Rua Cidade de Coimbra, 74, Benguela",
    phone: "+244 924 200 302",
    email: "benguela@exemplo.ao",
    scheduleWeekdays: "Segunda a sexta: 08h00–17h30",
    scheduleSaturday: "Sábado: 08h30–12h30",
    coordinates: { lat: -12.5763, lng: 13.4055 },
    services: ["Venda de veículos", "Test drive", "Pós-venda"],
  },
  {
    id: "dealer-huambo",
    name: "Hyundai Huambo (Exemplo)",
    province: "Huambo",
    city: "Huambo",
    address: "Rua Norton de Matos, 118, Huambo",
    phone: "+244 925 300 403",
    email: "huambo@exemplo.ao",
    scheduleWeekdays: "Segunda a sexta: 08h00–17h30",
    scheduleSaturday: "Sábado: 08h30–12h30",
    coordinates: { lat: -12.7761, lng: 15.7392 },
    services: ["Venda de veículos", "Test drive", "Pós-venda"],
  },
  {
    id: "dealer-lubango",
    name: "Hyundai Lubango (Exemplo)",
    province: "Huíla",
    city: "Lubango",
    address: "Rua Presidente Kwame Nkrumah, 33, Lubango",
    phone: "+244 926 400 504",
    email: "lubango@exemplo.ao",
    scheduleWeekdays: "Segunda a sexta: 08h00–17h30",
    scheduleSaturday: "Sábado: 08h30–12h30",
    coordinates: { lat: -14.9177, lng: 13.4925 },
    services: ["Venda de veículos", "Test drive", "Pós-venda"],
  },
]
