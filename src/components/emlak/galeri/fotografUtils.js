export const MAX_FILES = 99;

export const MAX_SIZE = 10 * 1024 * 1024;

export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export { getMediaUrl as getPhotoUrl } from "@/utils/mediaUrl";
export function moveItem(items, from, to) {
  if (
    from === to ||
    from < 0 ||
    to < 0 ||
    from >= items.length ||
    to >= items.length
  ) {
    return items;
  }

  const result = [...items];
  const [item] = result.splice(from, 1);
  result.splice(to, 0, item);

  return result;
}
