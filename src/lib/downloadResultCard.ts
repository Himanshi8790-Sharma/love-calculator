import type { LoveResultDetails } from "@/lib/resultDetails";

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(/\s+/);
  let line = "";
  let currentY = y;

  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = word;
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

export function downloadResultAsPng(details: LoveResultDetails) {
  const width = 1200;
  const height = 900;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Background gradient matching site theme
  const bgGradient = ctx.createLinearGradient(0, 0, width, height);
  bgGradient.addColorStop(0, "#fff8f7");
  bgGradient.addColorStop(1, "#fcecf2");
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);

  // Soft radial highlight
  const radial = ctx.createRadialGradient(980, 140, 20, 980, 140, 420);
  radial.addColorStop(0, "rgba(249, 220, 231, 0.75)");
  radial.addColorStop(1, "rgba(249, 220, 231, 0)");
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, width, height);

  // Main white card
  ctx.save();
  ctx.shadowColor = "rgba(132, 32, 65, 0.14)";
  ctx.shadowBlur = 45;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = "#ffffff";
  drawRoundedRect(ctx, 70, 60, width - 140, height - 120, 36);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "#eed8e0";
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 70, 60, width - 140, height - 120, 36);
  ctx.stroke();

  // Brand tag
  ctx.fillStyle = "#861b41";
  ctx.font = "700 20px Poppins, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    `LoveCalculator • ${details.mode.toUpperCase()} COMPATIBILITY RESULT`,
    width / 2,
    130,
  );

  // Couple names (exact entered names)
  ctx.fillStyle = "#391b29";
  ctx.font = "700 42px Poppins, system-ui, sans-serif";
  const pairText = `${details.firstName}  ♥  ${details.secondName}`;
  wrapText(ctx, pairText, width / 2, 195, width - 240, 48);

  // Score pill box
  ctx.fillStyle = "#fff1f6";
  drawRoundedRect(ctx, 180, 250, width - 360, 220, 28);
  ctx.fill();
  ctx.strokeStyle = "#eed8e0";
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 180, 250, width - 360, 220, 28);
  ctx.stroke();

  ctx.fillStyle = "#861b41";
  ctx.font = "700 108px Poppins, system-ui, sans-serif";
  ctx.fillText(`${details.overallScore}%`, width / 2, 375);

  ctx.fillStyle = "#391b29";
  ctx.font = "600 26px Poppins, system-ui, sans-serif";
  ctx.fillText(`${details.bandLabel}!`, width / 2, 430);

  // Summary description
  ctx.fillStyle = "#674354";
  ctx.font = "400 21px Poppins, system-ui, sans-serif";
  wrapText(ctx, details.summaryDescription, width / 2, 520, width - 260, 32);

  // Breakdown 4 mini cards
  const cardWidth = 225;
  const gap = 20;
  const startX = (width - (cardWidth * 4 + gap * 3)) / 2;
  const cardY = 610;

  details.breakdown.forEach((metric, index) => {
    const x = startX + index * (cardWidth + gap);
    ctx.fillStyle = "#fff9fb";
    drawRoundedRect(ctx, x, cardY, cardWidth, 120, 20);
    ctx.fill();
    ctx.strokeStyle = "#ead3dd";
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, x, cardY, cardWidth, 120, 20);
    ctx.stroke();

    ctx.fillStyle = "#861b41";
    ctx.font = "700 34px Poppins, system-ui, sans-serif";
    ctx.fillText(`${metric.score}%`, x + cardWidth / 2, cardY + 56);

    ctx.fillStyle = "#391b29";
    ctx.font = "600 15px Poppins, system-ui, sans-serif";
    const label = metric.key === "longTerm" ? "Long-Term" : metric.label;
    ctx.fillText(label, x + cardWidth / 2, cardY + 90);
  });

  // Footer note inside card
  ctx.fillStyle = "#714052";
  ctx.font = "500 17px Poppins, system-ui, sans-serif";
  ctx.fillText(
    `Lucky Color: ${details.luckyColor.name}  •  Lucky Day: ${details.luckyDay.day}  •  Just for fun`,
    width / 2,
    792,
  );

  const dataUrl = canvas.toDataURL("image/png");
  const anchor = document.createElement("a");
  const safePair = `${details.firstName}-${details.secondName}`
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  anchor.download = `LoveCalculator-${safePair || "result"}.png`;
  anchor.href = dataUrl;
  anchor.click();
}
