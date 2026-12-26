// The one boundary between the current district and its readers. Keep the original bindings:
// a room being furnished or a street closing changes what everybody sees in the same tick.
// Nothing here chooses another district or adds state to a saved life.
export type { Building, Goz, Prop, Spot } from "./map.ts";
export {
  W, H, T, CANAL, TRAM_XS, GANGWAY,
  BUILDINGS, VENUES, HOMES, SHOP_ROOMS, REAR, PROPS, SPOTS, SERVICES, BINS, GOZLER,
  STROLL, ROUTES, CAT_NAPS, OPEN_HOURS,
  buildingById, isHome, isShopRoom, homeOfTier, comfortOf, homeName, homeSpots,
  areaName, inMap, tileAt, roomAt, venueAt, isSheltered, isGround, isOpen, isOpenAt,
  solid, canCross, fixedAt, blockAt, furnished, setFurniture, setSpots,
} from "./map.ts";
