// The one boundary between the current district and its readers. Keep the original bindings:
// a room being furnished or a street closing changes what everybody sees in the same tick.
// Which quarter it is is decided by lay (sim/yer.ts asks for it); nothing here is kept in a saved life.
export type { Building, Goz, Prop, Spot } from "./map.ts";
export {
  HERE, FIRST, lay, know, isKnown, spotsOf, addServices, isHere, evYeri, evKur, evlerOf,
  W, H, T, CANAL, TRAM_XS, GANGWAY,
  BUILDINGS, VENUES, HOMES, SHOP_ROOMS, REAR, PROPS, SPOTS, SERVICES, BINS, GOZLER,
  STROLL, ROUTES, CAT_NAPS, OPEN_HOURS,
  buildingById, isHome, isShopRoom, homeOfTier, comfortOf, homeName, homeSpots,
  areaName, inMap, tileAt, roomAt, venueAt, isSheltered, isGround, isOpen, isOpenAt,
  solid, canCross, fixedAt, blockAt, furnished, setFurniture, setSpots,
} from "./map.ts";
