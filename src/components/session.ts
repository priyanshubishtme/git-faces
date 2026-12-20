export function remembered() {
  try {
    const u = JSON.parse(
      localStorage.getItem("gitfaces_session") || "null",
    )?.login;
    return typeof u === "string" && /^[a-z0-9-]{1,39}$/i.test(u) ? u : "";
  } catch {
    return "";
  }
}
export function remember(login: string) {
  try {
    if (login)
      localStorage.setItem("gitfaces_session", JSON.stringify({ login }));
    else localStorage.removeItem("gitfaces_session");
    window.dispatchEvent(new Event("profilechanged"));
  } catch {}
}
