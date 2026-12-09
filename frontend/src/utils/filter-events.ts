import type { CampusEvent } from "../types/campus-event";

// Context'teki listeden tek etkinlik ya da undefined (başlık için; süzme backend'de)
export function findEventById(
  list: CampusEvent[],
  id: string
): CampusEvent | undefined {
  return list.find((e) => e._id === id);
}
