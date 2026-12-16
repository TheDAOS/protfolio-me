"use client";
import { useEffect, useRef, useState } from "react";
export function CopyEmail({ address }: { address: string }) {
  const [status, setStatus] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div className="copy-email" data-component-part="copy-email">
      <button
        type="button"
        onClick={async () => {
          clearTimeout(timer.current);
          try {
            await navigator.clipboard.writeText(address);
            setStatus("Email copied");
          } catch {
            setStatus("Couldn’t copy. Use the email link.");
          }
          timer.current = setTimeout(() => setStatus(""), 3500);
        }}
      >
        Copy email address
      </button>
      <span role="status" aria-live="polite">
        {status}
      </span>
    </div>
  );
}
