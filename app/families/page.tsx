"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { AREAS, cleanInput, createRationDesk, maskCnic, type Family, type FamilyInput } from "@/lib/ration-desk";
import { loadDesk, saveDesk } from "@/utils/storage";
import { formatRupees } from "@/utils";
import Button from "@/app/components/Button";
import StatusBadge, { statusLabel } from "@/app/components/StatusBadge";

type Form = { name: string; cnic: string; phone: string; area: string; members: string; income: string };
type Message = { kind: "ok" | "error"; text: string };

const EMPTY_FORM: Form = { name: "", cnic: "", phone: "", area: "", members: "", income: "" };

/** Empty or text becomes NaN, so lib refuses it with a clear message. */
function toNumber(text: string): number {
  return text.trim() === "" ? NaN : Number(text);
}

function toInput(form: Form): FamilyInput {
  return { ...form, members: toNumber(form.members), income: toNumber(form.income) };
}

const fieldStyle = { display: "block", width: "100%", padding: 6, marginTop: 4 };

export default function FamiliesPage() {
  const [form, setForm] = useState<Form>(EMPTY_FORM);
  const [families, setFamilies] = useState<Family[]>([]);
  const [message, setMessage] = useState<Message | null>(null);

  // Load after mount, so server and browser render the same first HTML.
  useEffect(() => {
    setFamilies(createRationDesk(loadDesk()).listFamilies());
  }, []);

  function change(field: keyof Form, value: string) {
    setForm({ ...form, [field]: value });
  }

  function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const desk = createRationDesk(loadDesk());
    const input = cleanInput(toInput(form));
    const result = desk.registerFamily(input);
    if (!result.ok) {
      setMessage({ kind: "error", text: result.error });
      return;
    }
    saveDesk(desk.getData());
    setFamilies(desk.listFamilies());
    setMessage({ kind: "ok", text: `Registered ${maskCnic(input.cnic)}: ${statusLabel(result.status)}` });
    setForm(EMPTY_FORM);
  }

  return (
    <main>
      <p>
        <Link href="/">← Home</Link>
      </p>
      <h1>Families</h1>

      <form onSubmit={register} style={{ display: "grid", gap: 12, maxWidth: 420 }}>
        <label>
          Head of family name
          <input style={fieldStyle} value={form.name} onChange={(e) => change("name", e.target.value)} />
        </label>
        <label>
          CNIC
          <input
            style={fieldStyle}
            value={form.cnic}
            placeholder="42101-1234567-1"
            onChange={(e) => change("cnic", e.target.value)}
          />
        </label>
        <label>
          Phone
          <input
            style={fieldStyle}
            value={form.phone}
            placeholder="03001234567"
            onChange={(e) => change("phone", e.target.value)}
          />
        </label>
        <label>
          Area
          <select style={fieldStyle} value={form.area} onChange={(e) => change("area", e.target.value)}>
            <option value="">Choose an area</option>
            {AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </label>
        <label>
          Members
          <input
            style={fieldStyle}
            type="number"
            value={form.members}
            onChange={(e) => change("members", e.target.value)}
          />
        </label>
        <label>
          Monthly family income (Rs)
          <input
            style={fieldStyle}
            type="number"
            value={form.income}
            onChange={(e) => change("income", e.target.value)}
          />
        </label>
        <div>
          <Button type="submit">Register</Button>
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

      <h2>Registered families ({families.length})</h2>
      {families.length === 0 ? (
        <p>No families yet.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "1px solid #ccc" }}>
              <th>Name</th>
              <th>CNIC</th>
              <th>Phone</th>
              <th>Area</th>
              <th>Members</th>
              <th>Income</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {families.map((f) => (
              <tr key={f.cnic} style={{ borderBottom: "1px solid #eee" }}>
                <td>{f.name}</td>
                <td>{maskCnic(f.cnic)}</td>
                <td>{f.phone}</td>
                <td>{f.area}</td>
                <td>{f.members}</td>
                <td>{formatRupees(f.income)}</td>
                <td>
                  <StatusBadge status={f.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
