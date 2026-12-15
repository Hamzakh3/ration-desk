"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ITEMS, ITEM_UNITS, createRationDesk, type Item } from "@/lib/ration-desk";
import { loadDesk, saveDesk } from "@/utils/storage";
import { capitalize, toNumber } from "@/utils";
import Button from "@/app/components/Button";
import LowStockWarning from "@/app/components/LowStockWarning";

type Message = { kind: "ok" | "error"; text: string };
type View = { stock: Record<Item, number>; low: Item[] };

const fieldStyle = { display: "block", width: "100%", padding: 6, marginTop: 4 };

function readView(): View {
  const desk = createRationDesk(loadDesk());
  return { stock: desk.getStock(), low: desk.getLowStockItems() };
}

export default function StockPage() {
  const [view, setView] = useState<View | null>(null);
  const [item, setItem] = useState("");
  const [quantity, setQuantity] = useState("");
  const [message, setMessage] = useState<Message | null>(null);

  // Load after mount, so server and browser render the same first HTML.
  useEffect(() => {
    setView(readView());
  }, []);

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const desk = createRationDesk(loadDesk());
    const amount = toNumber(quantity);
    const result = desk.addStock(item, amount);
    if (!result.ok) {
      setMessage({ kind: "error", text: result.error });
      return;
    }
    saveDesk(desk.getData());
    setView({ stock: desk.getStock(), low: desk.getLowStockItems() });
    setMessage({ kind: "ok", text: `Added ${amount} ${ITEM_UNITS[item as Item]} of ${item}` });
    setQuantity("");
  }

  return (
    <main>
      <p>
        <Link href="/">← Home</Link>
      </p>
      <h1>Stock</h1>

      {view && <LowStockWarning low={view.low} stock={view.stock} />}

      <form onSubmit={add} style={{ display: "grid", gap: 12, maxWidth: 420 }}>
        <label>
          Item
          <select style={fieldStyle} value={item} onChange={(e) => setItem(e.target.value)}>
            <option value="">Choose an item</option>
            {ITEMS.map((name) => (
              <option key={name} value={name}>
                {capitalize(name)} ({ITEM_UNITS[name]})
              </option>
            ))}
          </select>
        </label>
        <label>
          Quantity
          <input style={fieldStyle} type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        </label>
        <div>
          <Button type="submit">Add</Button>
        </div>
      </form>

      {message && (
        <p
          role={message.kind === "error" ? "alert" : "status"}
          style={{
            padding: 10,
            borderRadius: 4,
            background: message.kind === "ok" ? "#dff3e4" : "#fbe0e0",
            color: message.kind === "ok" ? "#1b6b33" : "#9b1c1c",
          }}
        >
          {message.text}
        </p>
      )}

      <h2>In stock</h2>
      {view && (
        <table style={{ width: "100%", maxWidth: 420, borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "1px solid #ccc" }}>
              <th>Item</th>
              <th>In stock</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {ITEMS.map((name) => (
              <tr key={name} style={{ borderBottom: "1px solid #eee" }}>
                <td>{capitalize(name)}</td>
                <td>
                  {view.stock[name].toLocaleString("en-US")} {ITEM_UNITS[name]}
                </td>
                <td>{view.low.includes(name) && <strong style={{ color: "#7a5a00" }}>Low</strong>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
