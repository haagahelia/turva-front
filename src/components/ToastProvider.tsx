import { useCallback, useState } from "react";
import { Portal, Snackbar } from "react-native-paper";
import { ToastContext } from "@/src/hooks/useToast";

type ToastState = {
  id: number;
  message: string;
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastState>({ id: 0, message: "" });
  const show = useCallback(
    (message: string) => setToast((prev) => ({ id: prev.id + 1, message })),
    [],
  );

  const dismiss = useCallback(
    () => setToast((prev) => ({ ...prev, message: "" })),
    [],
  );

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <Portal>
        <Snackbar
          key={toast.id}
          visible={toast.message.length > 0}
          onDismiss={dismiss}
          duration={3000}
          wrapperStyle={{ marginBottom: 72 }}
        >
          {toast.message}
        </Snackbar>
      </Portal>
    </ToastContext.Provider>
  );
}
