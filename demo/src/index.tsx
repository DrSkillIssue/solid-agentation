import { render } from "solid-js/web"
import App from "./App"

if (import.meta.env.DEV) {
  import("solid-devtools")
}

render(() => <App />, document.getElementById("root")!)
