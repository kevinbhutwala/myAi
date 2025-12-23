"use client";
export default function CodeOutput({ code }) {
  return (
    <pre className="bg-neutral-900 p-4 rounded-xl overflow-auto text-sm">
      <code>{code}</code>
    </pre>
  );
}