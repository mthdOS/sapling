import { Agentation } from "agentation";
import { Esqia } from "esqia";
import { createRoot } from "react-dom/client";
import { PHONE, REFRESH, STAGE } from "./names";
import { refresh } from "./refresh";

const onStage = location.pathname === STAGE;

if (!onStage) import.meta.hot?.on(REFRESH, refresh);

// The stage frames the site twice. The tools belong on the copy in its window.
if (!onStage && window.name !== PHONE) {
  const root = document.createElement("div");
  document.body.append(root);
  createRoot(root).render(
    <>
      <Esqia />
      <Agentation endpoint="http://localhost:4747" />
    </>,
  );
}
