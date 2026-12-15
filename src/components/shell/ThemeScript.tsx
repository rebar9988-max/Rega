import { headers } from "next/headers";

/** Runs before first paint so there is no light/dark flash. Inline by design; carries the request's CSP nonce. */
const code = `try{var t=localStorage.getItem("rega-theme");if(t!=="dark"&&t!=="light")t="light";document.documentElement.dataset.theme=t}catch(e){}`;

export async function ThemeScript() {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return <script nonce={nonce} dangerouslySetInnerHTML={{ __html: code }} />;
}
