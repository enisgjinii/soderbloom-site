import type { Metadata } from "next";
import DockConfigurator from "@/components/configurator/DockConfigurator";

export const metadata: Metadata = {
  title: "3D Aluminum Dock Builder",
  description: "Design an Aluma-Lite roll-in aluminum dock in 3D: choose the kit length, add L sections, a sundeck, ramps and accessories, and see an itemized estimate from Soderbloom's published 2026 prices.",
  alternates: { canonical: "/dock-configurator" },
};

export default function Page() {
  return <DockConfigurator />;
}
