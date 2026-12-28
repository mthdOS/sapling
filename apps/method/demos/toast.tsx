import { Button } from "@compose/ui/components/button";
import { ToastProvider, toastManager } from "@compose/ui/components/toast";

/** Render `ToastProvider` once, around the app. Any module can then call `toastManager`. */
export default function ToastDemo() {
  const archive = () =>
    toastManager.add({
      title: "Project archived",
      actionProps: {
        children: "Undo",
        onClick: () => toastManager.add({ title: "Project restored" }),
      },
    });

  return (
    <ToastProvider position="bottom-center">
      <Button onClick={archive} variant="raised">
        Archive project
      </Button>
    </ToastProvider>
  );
}
