import { useCallback, useState } from "react";

export function useNotificationSheet() {
  const [visible, setVisible] = useState(false);

  const openSheet = useCallback(() => {
    setVisible(true);
  }, []);

  const closeSheet = useCallback(() => {
    setVisible(false);
  }, []);

  return { visible, openSheet, closeSheet };
}
