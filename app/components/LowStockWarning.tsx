import { ITEM_UNITS, type Item } from "@/lib/ration-desk";
import { capitalize } from "@/utils";

type Props = { low: Item[]; stock: Record<Item, number> };

/** R14: yellow box listing each low item. Hidden when nothing is low. */
export default function LowStockWarning({ low, stock }: Props) {
  if (low.length === 0) return null;
  const list = low.map((item) => `${capitalize(item)} (${stock[item]} ${ITEM_UNITS[item]})`).join(", ");
  return (
    <p role="alert" style={{ padding: 10, borderRadius: 4, background: "#fff3cd", color: "#7a5a00" }}>
      Running low: {list}
    </p>
  );
}
