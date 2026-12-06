import type { CarAdminFormInput } from "~/schemas"
import type { Car } from "~/types"

export function emptyCarFormValues(): CarAdminFormInput {
  return {
    slug: "",
    name: "",
    category: "suv",
    fuel: "Gasolina",
    transmission: "Automática",
    seats: 5,
    power: "",
    consumption: "",
    description: "",
    highlightsText: "",
    specsText: "",
    versions: [
      {
        id: crypto.randomUUID(),
        name: "",
        priceAoa: 0,
        equipmentText: "",
      },
    ],
    colors: [
      { id: crypto.randomUUID(), name: "", hex: "#FFFFFF" },
      { id: crypto.randomUUID(), name: "", hex: "#000000" },
      { id: crypto.randomUUID(), name: "", hex: "#808080" },
    ],
    cardImageId: "",
    heroImageId: "",
    galleryText: "",
    accessoriesText: "",
    status: "active",
    featured: false,
  }
}

export function carToFormValues(car: Car): CarAdminFormInput {
  return {
    slug: car.slug,
    name: car.name,
    category: car.category,
    fuel: car.fuel,
    transmission: car.transmission,
    seats: car.seats,
    power: car.power,
    consumption: car.consumption,
    description: car.description,
    highlightsText: car.highlights.join("\n"),
    specsText: car.specs
      .flatMap((group) =>
        group.items.map((item) => `${group.group} | ${item.label} | ${item.value}`)
      )
      .join("\n"),
    versions: car.versions.map((version) => ({
      id: version.id,
      name: version.name,
      priceAoa: version.priceAoa,
      equipmentText: version.equipment.join("\n"),
    })),
    colors: car.colors.map((color) => ({ ...color })),
    cardImageId: car.cardImageId,
    heroImageId: car.heroImageId ?? "",
    galleryText: car.galleryImageIds.join("\n"),
    accessoriesText: car.accessories
      .map(
        (accessory) =>
          `${accessory.name} | ${accessory.description} | ${accessory.priceAoa}`
      )
      .join("\n"),
    status: car.status,
    featured: car.featured,
  }
}
