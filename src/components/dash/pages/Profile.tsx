"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowSquareOut, Camera, FloppyDisk, ImageSquare, MapPin, Clock } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { Shop } from "@/lib/types";
import { db, useSession } from "@/lib/db";
import { CAT, FLOOR } from "@/lib/catalog";
import { img } from "@/lib/utils";
import { Btn, Card, PageHeader } from "../kit";
import { RoleGate } from "../Shell";
import { ShopLogo, Stars, fileToDataUrl } from "../../ui";

export function ProfilePage() {
  return (
    <RoleGate role="shop">
      <Profile />
    </RoleGate>
  );
}

function Profile() {
  const shopId = useSession((s) => s.shopId)!;
  const shop = db.shops.use().find((s) => s.id === shopId);
  const [f, setF] = useState<Shop | null>(shop ?? null);
  const logoIn = useRef<HTMLInputElement>(null);
  const coverIn = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (shop && !f) setF(shop);
  }, [shop, f]);
  if (!f || !shop) return null;
  const up = (p: Partial<Shop>) => setF({ ...f, ...p });
  const pick = async (file: File | undefined, key: "logo" | "cover") => {
    if (!file) return;
    up({ [key]: await fileToDataUrl(file, key === "logo" ? 300 : 1600, 0.82) });
  };

  return (
    <>
      <PageHeader
        title="Shop profile"
        sub="This is how your shop appears on the website, floor map and marketplace."
        actions={
          <>
            <Link href={`/shops/${shop.id}`} target="_blank">
              <Btn>
                <ArrowSquareOut size={15} /> View public page
              </Btn>
            </Link>
            <Btn
              variant="primary"
              onClick={() => {
                db.shops.update(shop.id, { name: f.name, tagline: f.tagline, description: f.description, phone: f.phone, email: f.email, hours: f.hours, logo: f.logo, cover: f.cover, owner: f.owner });
                toast.success("Profile saved — live on the website");
              }}
            >
              <FloppyDisk size={15} /> Save changes
            </Btn>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_400px]">
        <Card title="Details">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">Shop name</label>
              <input className="field" value={f.name} onChange={(e) => up({ name: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Tagline</label>
              <input className="field" value={f.tagline} onChange={(e) => up({ tagline: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">About the shop</label>
              <textarea className="field" rows={4} value={f.description} onChange={(e) => up({ description: e.target.value })} />
            </div>
            <div>
              <label className="label">Owner / manager</label>
              <input className="field" value={f.owner} onChange={(e) => up({ owner: e.target.value })} />
            </div>
            <div>
              <label className="label">Opening hours</label>
              <input className="field" value={f.hours} onChange={(e) => up({ hours: e.target.value })} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="field" value={f.phone} onChange={(e) => up({ phone: e.target.value })} />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="field" value={f.email} onChange={(e) => up({ email: e.target.value })} />
            </div>
            <div className="sm:col-span-2 grid grid-cols-2 gap-4 rounded-[10px] bg-bg-soft p-4 text-[13px]">
              <div>
                <p className="text-ink-muted">Unit (set by mall)</p>
                <p className="font-semibold text-ink">
                  {shop.unitId} · {FLOOR[shop.floor].name}
                </p>
              </div>
              <div>
                <p className="text-ink-muted">Category</p>
                <p className="font-semibold text-ink">{CAT[shop.category].label}</p>
              </div>
            </div>
          </div>
        </Card>
        <div className="space-y-6">
          <Card title="Logo & cover">
            <div className="flex items-center gap-4">
              <ShopLogo shop={f} size={72} />
              <div className="space-y-2">
                <Btn size="sm" onClick={() => logoIn.current?.click()}>
                  <Camera size={14} /> Upload logo
                </Btn>
                {f.logo && (
                  <button onClick={() => up({ logo: undefined })} className="block text-[12.5px] text-ink-muted hover:text-bad-ink">
                    Remove logo
                  </button>
                )}
              </div>
              <input ref={logoIn} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0], "logo")} />
            </div>
            <button onClick={() => coverIn.current?.click()} className="group relative mt-4 block aspect-[16/7] w-full overflow-hidden rounded-[10px] border border-dashed border-line bg-bg-soft">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.cover ?? img(CAT[shop.category].image, 900)} alt="" className="h-full w-full object-cover opacity-80 transition group-hover:opacity-60" />
              <span className="absolute inset-0 grid place-items-center">
                <span className="flex items-center gap-2 rounded-full bg-black/60 px-3 py-1.5 text-[12.5px] font-medium text-white">
                  <ImageSquare size={15} /> Change cover photo
                </span>
              </span>
            </button>
            <input ref={coverIn} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0], "cover")} />
          </Card>
          <Card title="Preview">
            <div className="overflow-hidden rounded-[10px] border border-line">
              <div className="relative h-28 bg-bg-deep">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.cover ?? img(CAT[shop.category].image, 700)} alt="" className="h-full w-full object-cover opacity-70" />
                <div className="absolute -bottom-6 start-4">
                  <ShopLogo shop={f} size={52} className="ring-4 ring-surface" />
                </div>
              </div>
              <div className="p-4 pt-8">
                <p className="text-[16px] font-semibold text-ink">{f.name}</p>
                <p className="text-[13px] text-ink-muted">{f.tagline}</p>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-[12px] text-ink-muted">
                  <span className="flex items-center gap-1">
                    <MapPin size={12} /> {shop.unitId}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={12} /> {f.hours}
                  </span>
                  <Stars value={shop.rating} size={11} showValue />
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
