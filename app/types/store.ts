import type { Car, StockEntry } from "./car"
import type { Dealership } from "./dealership"
import type {
  BannerItem,
  ContactMessage,
  FaqItem,
  FavoriteItem,
  TestDriveRequest,
} from "./engagement"
import type { Order } from "./order"
import type { AppSettings } from "./settings"
import type { User } from "./user"

export interface DemoStore {
  cars: Car[]
  stock: StockEntry[]
  dealerships: Dealership[]
  users: User[]
  orders: Order[]
  testDrives: TestDriveRequest[]
  messages: ContactMessage[]
  favorites: FavoriteItem[]
  faq: FaqItem[]
  banners: BannerItem[]
  settings: AppSettings
}
