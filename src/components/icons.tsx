"use client";
import {
  Dress, TShirt, Sneaker, Handbag, Sunglasses, Watch, Diamond, Drop, Baby, Couch, DeviceMobile, Laptop, SoccerBall,
  ForkKnife, FilmSlate, Bank, Storefront, type Icon,
} from "@phosphor-icons/react";
import type { ShopCategory } from "@/lib/types";
import { CAT } from "@/lib/catalog";

const MAP: Record<string, Icon> = {
  dress: Dress,
  shirt: TShirt,
  sneaker: Sneaker,
  bag: Handbag,
  sunglasses: Sunglasses,
  watch: Watch,
  diamond: Diamond,
  drop: Drop,
  baby: Baby,
  couch: Couch,
  phone: DeviceMobile,
  laptop: Laptop,
  ball: SoccerBall,
  fork: ForkKnife,
  film: FilmSlate,
  bank: Bank,
};

export function CatIcon({ cat, size = 20, weight = "regular", className }: { cat: ShopCategory; size?: number; weight?: "regular" | "fill" | "duotone" | "bold" | "light"; className?: string }) {
  const I = MAP[CAT[cat]?.icon] ?? Storefront;
  return <I size={size} weight={weight} className={className} />;
}
