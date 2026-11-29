export interface Dealership {
  id: string
  name: string
  province: string
  city: string
  address: string
  phone: string
  email: string
  scheduleWeekdays: string
  scheduleSaturday: string
  coordinates: {
    lat: number
    lng: number
  }
  services: string[]
}
