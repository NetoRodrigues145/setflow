export type Role = "owner" | "editor" | "reader";
export type Action = "read" | "transposePersonal" | "reorder" | "addSong" |
  "removeSong" | "editSharedChart" | "manageAccess" | "deletePlaylist";

// Esta política só considera recursos da playlist. A biblioteca privada
// exige uma verificação separada de propriedade.
export function allows(role: Role | null, action: Action): boolean {
  if (role !== "owner" && role !== "editor" && role !== "reader") return false;
  switch (action) {
    case "read":
    case "transposePersonal": return true;
    case "reorder":
    case "addSong":
    case "removeSong":
    case "editSharedChart": return role !== "reader";
    case "manageAccess":
    case "deletePlaylist": return role === "owner";
    default: return false;
  }
}
