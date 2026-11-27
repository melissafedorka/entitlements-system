"use client";
import { useEffect, useState } from "react";

export default function Home() {
  const [message, setMessage] = useState("Loading...");

  useEffect(() => {
    void fetch("/api/health")
      .then((res) => res.json())
      .then((data) => setMessage(data.message));
  }, []);

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">Next.js + FastAPI</h1>
      <p className="mt-2">Backend response: {message}</p>
    </main>
  );
}
