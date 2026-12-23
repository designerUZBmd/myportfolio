import { revalidatePath, revalidateTag } from "next/cache";

/** Admin paneldagi o'zgarish saytning hamma sahifasida darhol ko'rinsin */
export function refreshSite() {
  for (const tag of ["home", "portfolio", "gallery", "about"]) revalidateTag(tag, { expire: 0 });
  revalidatePath("/", "layout");
}
