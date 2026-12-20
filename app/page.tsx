import Home from "./Home"
import { dodoConfig } from "@/lib/server/dodo"

export default function Page() {
  return <Home dodoMode={dodoConfig()?.mode} />
}
