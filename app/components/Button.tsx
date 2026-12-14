import type { ButtonHTMLAttributes } from "react";

export default function Button(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      style={{
        padding: "8px 16px",
        border: "none",
        borderRadius: 4,
        background: "#1f5fa8",
        color: "#fff",
        cursor: "pointer",
        ...props.style,
      }}
    />
  );
}
