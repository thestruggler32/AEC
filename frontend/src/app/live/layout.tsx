import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Live Match Center | PitchVision AI",
  description: "Ball-by-ball simulated cricket analytics, live win probability graphs, and real-time commentary.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
