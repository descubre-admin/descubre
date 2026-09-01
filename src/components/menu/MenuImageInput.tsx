"use client";
import { useRef, useState } from "react";
import { optimizeCatalogImage } from "@/utils/catalogImageOptimization";
export function MenuImageInput(){
 const ref=useRef<HTMLInputElement>(null); const [status,setStatus]=useState("Opcional. JPG, PNG o WebP.");
 async function change(){
  const input=ref.current,file=input?.files?.[0]; if(!input||!file)return;
  setStatus("Optimizando…");
  try{const result=await optimizeCatalogImage(file);const dt=new DataTransfer();dt.items.add(result.file);input.files=dt.files;setStatus(`Lista · ${result.width}×${result.height}px · ${Math.round(result.optimizedBytes/1024)} KB`);}
  catch(e){input.value="";setStatus(e instanceof Error?e.message:"No pudimos procesar la imagen.");}
 }
 return <div><input ref={ref} name="image" type="file" accept="image/jpeg,image/png,image/webp" onChange={change} className="mt-2 block w-full rounded-xl border border-border bg-white p-2 text-sm"/><p className="mt-1 text-xs text-muted-foreground">{status}</p></div>;
}
