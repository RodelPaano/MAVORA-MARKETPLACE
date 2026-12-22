import { Ionicons } from "@expo/vector-icons";

import { MavoraColors } from "@/constants/theme";
import { isOrderStatusDone } from "@/core/constants/status";

type Props = {
  status: string;
  size?: number;
  color?: string;
};

/** Shows a check mark only when the order status is delivered, picked up, or completed. */
export function OrderDoneCheck({
  status,
  size = 12,
  color = MavoraColors.success,
}: Props) {
  if (!isOrderStatusDone(status)) return null;
  return <Ionicons name="checkmark-circle" size={size} color={color} />;
}
