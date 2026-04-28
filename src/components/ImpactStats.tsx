"use client";
import { Leaf, Users, Package, Wind } from "lucide-react";

interface Props {
  totalFoodDonated?: string;
  successfulPickups?: number;
  peopleHelped?: number;
  co2Saved?: string;
}

export default function ImpactStats({ totalFoodDonated = "—", successfulPickups = 0, peopleHelped = 0, co2Saved = "—" }: Props) {
  const items = [
    { label: "Food Saved", value: totalFoodDonated, icon: <Package className="w-5 h-5 text-mongo-green" />, bg: "bg-mongo-green/10" },
    { label: "People Helped", value: peopleHelped.toLocaleString(), icon: <Users className="w-5 h-5 text-blue-400" />, bg: "bg-blue-500/10" },
    { label: "Pickups Done", value: successfulPickups.toLocaleString(), icon: <Leaf className="w-5 h-5 text-mongo-green" />, bg: "bg-mongo-green/10" },
    { label: "CO₂ Offset", value: co2Saved, icon: <Wind className="w-5 h-5 text-teal-400" />, bg: "bg-teal-500/10" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {items.map((item) => (
        <div key={item.label} className={`${item.bg} border border-mongo-border rounded-xl p-5 space-y-3`}>
          <div className="w-10 h-10 bg-mongo-surface-2 rounded-xl flex items-center justify-center">{item.icon}</div>
          <div className="text-2xl font-extrabold text-white">{item.value}</div>
          <div className="text-xs text-mongo-muted">{item.label}</div>
        </div>
      ))}
    </div>
  );
}
