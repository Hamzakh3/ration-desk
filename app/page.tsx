import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Ration Desk</h1>
      <ul>
        <li>
          <Link href="/families">Families</Link>
        </li>
        <li>
          <Link href="/stock">Stock</Link>
        </li>
      </ul>
    </main>
  );
}
