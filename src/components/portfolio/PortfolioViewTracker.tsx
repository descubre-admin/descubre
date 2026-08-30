"use client";
import { useEffect } from "react";

export function PortfolioViewTracker({slug}:{slug:string}) {
  useEffect(()=>{
    void fetch(`/api/portfolio/${encodeURIComponent(slug)}/event`,{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({type:"view"}),
      keepalive:true,
    });
  },[slug]);
  return null;
}

export function trackPortfolioEvent(slug:string,type:"property_click"|"whatsapp_click"|"share",establishmentId?:string) {
  void fetch(`/api/portfolio/${encodeURIComponent(slug)}/event`,{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({type,establishmentId:establishmentId??null}),
    keepalive:true,
  });
}
