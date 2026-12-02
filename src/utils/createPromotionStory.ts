type StoryPromotion = {
  title: string;
  establishment: string;
  locality?: string;
  price: string | null;
  originalPrice?: string | null;
  period: string | null;
  description?: string | null;
  imageUrl?: string | null;
  coverImageUrl?: string | null;
  hostname: string;
};

function loadImage(url?: string | null): Promise<HTMLImageElement | null> {
  if (!url) return Promise.resolve(null);
  return new Promise((resolve) => {
    const image = new Image();
    const timeout = window.setTimeout(() => resolve(null), 8000);
    image.crossOrigin = "anonymous";
    image.onload = () => {
      window.clearTimeout(timeout);
      resolve(image);
    };
    image.onerror = () => {
      window.clearTimeout(timeout);
      resolve(null);
    };
    image.src = url;
  });
}

function drawCover(
  ctx: CanvasRenderingContext2D, image: HTMLImageElement,
  x: number, y: number, width: number, height: number,
) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const sourceWidth = width / scale;
  const sourceHeight = height / scale;
  ctx.drawImage(image, (image.naturalWidth - sourceWidth) / 2,
    (image.naturalHeight - sourceHeight) / 2, sourceWidth, sourceHeight, x, y, width, height);
}

// Image URLs can differ even when the underlying photo is the same.
function isSamePhoto(first: HTMLImageElement, second: HTMLImageElement): boolean {
  const sample = document.createElement("canvas");
  sample.width = 24;
  sample.height = 24;
  const ctx = sample.getContext("2d", { willReadFrequently: true });
  if (!ctx) return true;

  ctx.drawImage(first, 0, 0, 24, 24);
  const a = ctx.getImageData(0, 0, 24, 24).data;
  ctx.clearRect(0, 0, 24, 24);
  ctx.drawImage(second, 0, 0, 24, 24);
  const b = ctx.getImageData(0, 0, 24, 24).data;
  let difference = 0;
  for (let index = 0; index < a.length; index += 4) {
    difference += Math.abs(a[index] - b[index]);
    difference += Math.abs(a[index + 1] - b[index + 1]);
    difference += Math.abs(a[index + 2] - b[index + 2]);
  }
  return difference / (24 * 24 * 3) < 12;
}

export function formatStoryStay(description?: string | null): string | null {
  const match = description?.match(/^\s*del\s+(\d{1,2})\/(\d{1,2})\s+al\s+(\d{1,2})\/(\d{1,2})(?=\s|[.,;]|$)/im);
  if (!match) return null;
  const [startDay, startMonth, endDay, endMonth] = match.slice(1).map(Number);
  const validDate = (day: number, month: number) =>
    month >= 1 && month <= 12 && day >= 1 &&
    day <= new Date(Date.UTC(2000, month, 0)).getUTCDate();
  if (!validDate(startDay, startMonth) || !validDate(endDay, endMonth)) return null;
  if (startMonth === endMonth && endDay < startDay) return null;
  const monthName = (month: number) =>
    new Intl.DateTimeFormat("es-AR", { month: "long", timeZone: "UTC" })
      .format(new Date(Date.UTC(2000, month - 1, 1)));
  const start = startMonth === endMonth ? startDay : `${startDay} de ${monthName(startMonth)}`;
  return `Del ${start} al ${endDay} de ${monthName(endMonth)}`;
}

function drawTitle(ctx: CanvasRenderingContext2D, title: string) {
  const words = title.trim().split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > 928) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  lines.push(line);
  for (const [index, value] of lines.slice(0, 2).entries()) {
    ctx.fillText(value + (index === 1 && lines.length > 2 ? "…" : ""), 76, 1070 + index * 96, 928);
  }
  return 1070 + Math.min(lines.length, 2) * 96;
}

function drawBrand(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.translate(76, 244);
  ctx.scale(0.48, 0.48);
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(64, 64, 47, 0, 2 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.fill(new Path2D("M64 7L68 25H60Z M121 64L103 68V60Z M64 121L60 103H68Z M7 64L25 60V68Z M35.5 93.5L54.5 56.5L72.5 71.5Z"));
  ctx.fillStyle = "#2CB7B2";
  ctx.fill(new Path2D("M91.5 34.5L72.5 71.5L54.5 56.5Z"));
  ctx.fillStyle = "#0D2B45";
  ctx.beginPath();
  ctx.arc(64, 64, 7, 0, 2 * Math.PI);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 39px system-ui";
  ctx.fillText("DESCUBRE", 155, 287);
}

export async function createPromotionStory(promo: StoryPromotion): Promise<string> {
  const [photo, cover] = await Promise.all([
    loadImage(promo.imageUrl),
    loadImage(promo.coverImageUrl === promo.imageUrl ? null : promo.coverImageUrl),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable");

  ctx.fillStyle = "#0D2B45";
  ctx.fillRect(0, 0, 1080, 1920);
  const mainPhoto = photo ?? cover;
  if (mainPhoto) {
    drawCover(ctx, mainPhoto, 0, 0, 1080, 1000);
  } else {
    const background = ctx.createLinearGradient(0, 0, 1080, 1000);
    background.addColorStop(0, "#166977");
    background.addColorStop(1, "#0D2B45");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, 1080, 1000);
  }
  const bottomShade = ctx.createLinearGradient(0, 760, 0, 1000);
  bottomShade.addColorStop(0, "rgba(13,43,69,0)");
  bottomShade.addColorStop(1, "#0D2B45");
  ctx.fillStyle = bottomShade;
  ctx.fillRect(0, 760, 1080, 240);
  ctx.fillStyle = "rgba(13,43,69,0.78)";
  ctx.beginPath();
  ctx.roundRect(54, 232, 350, 86, 26);
  ctx.fill();
  drawBrand(ctx);

  if (photo && cover && !isSamePhoto(photo, cover)) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(666, 686, 344, 224);
    drawCover(ctx, cover, 672, 692, 332, 212);
  }

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 86px Georgia";
  const title = promo.title.replace(/^promo(?:ción)?\s+de\s+/iu, "").trim();
  const displayTitle = title ? title[0].toLocaleUpperCase("es-AR") + title.slice(1) : promo.title;
  const detailY = drawTitle(ctx, displayTitle);
  ctx.font = "bold 42px system-ui";
  const location = [promo.establishment, promo.locality].filter(Boolean).join(" · ");
  ctx.fillText(location, 76, detailY, 928);
  ctx.fillStyle = "#CFDFEB";
  ctx.font = "39px system-ui";
  const stay = formatStoryStay(promo.description);
  const dateLine = stay ?? promo.period;
  if (dateLine) ctx.fillText(dateLine, 76, detailY + 69, 928);

  const priceY = detailY + (dateLine ? 198 : 121);
  const description = promo.description ?? "";
  const perNight = /\bpor noche\b/iu.test(description);
  const perStay = /\bpor (?:toda )?la estad[ií]a\b/iu.test(description);
  const priceUnit = perNight === perStay ? "" : perNight ? "por noche" : "por la estadía";
  let priceX = 76;
  if (promo.originalPrice) {
    ctx.font = "bold 42px system-ui";
    ctx.fillText(promo.originalPrice, priceX, priceY - 10, 245);
    const width = Math.min(ctx.measureText(promo.originalPrice).width, 245);
    ctx.fillStyle = "#5EEAD4";
    ctx.fillRect(priceX - 4, priceY - 25, width + 8, 4);
    priceX += width + 52;
  }
  ctx.fillStyle = "#5EEAD4";
  ctx.font = "bold 102px system-ui";
  if (promo.price) {
    const priceWidth = 1004 - priceX;
    ctx.fillText(promo.price, priceX, priceY, priceWidth);
    if (priceUnit) {
      ctx.fillStyle = "#CFDFEB";
      ctx.font = "32px system-ui";
      ctx.fillText(priceUnit, 76, priceY + 46, 928);
    }
  }
  const actionY = promo.price
    ? priceY + (priceUnit ? 116 : 82)
    : detailY + (dateLine ? 158 : 90);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 38px system-ui";
  ctx.fillText("Consultá disponibilidad", 76, actionY, 928);
  ctx.fillStyle = "#5EEAD4";
  ctx.fillText(promo.hostname.replace(/^www\./, ""), 76, actionY + 49, 928);

  return canvas.toDataURL("image/png");
}
