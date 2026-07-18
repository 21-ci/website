import { useEffect, useState } from "react";
import * as THREE from "three";

interface BadgeParams {
  name: string;
  role: string;
  photoUrl: string;
  logoUrl: string;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

// GLB card face: 0.716 wide × 1.0 tall (units); UV canvas: 512 × 543.6 px
// H-density: 512/0.716=715 px/unit; V-density: 543.6/1.0=543.6 px/unit
// Without correction, canvas content appears 715/543.6 = 1.316× taller on card.
// Pre-compress photo vertically by VCORR so it renders with natural proportions.
const VCORR = 543.6 / 715.1; // ≈ 0.760

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  yBias = 0.35,
) {
  const scale = Math.max(dw / img.width, dh / img.height);
  const sw = dw / scale;
  const sh = dh / scale;
  const sx = (img.width - sw) / 2;
  const sy = (img.height - sh) * yBias;
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

/**
 * Portrait badge: full-bleed photo, bottom caption strip with name + role.
 * Canvas 1024x720 creates an atlas where the front face sits on the left half.
 */
export function useBadgeTexture({ name: _name, role: _role, photoUrl, logoUrl }: BadgeParams) {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    let cancelled = false;
    
    // Atlas requires double width so the front face falls within U: 0.0 to 0.5
    const ATLAS_W = 1024; 
    const H = 720;
    
    // Drawing boundary for a single face
    const FACE_W = 512; 

    // Card face UV: v goes 0.002 → 0.757 (top 75.7% of canvas is visible on card)
    const VISIBLE_H = Math.round(0.757 * H); // 545 - bottom of card face in canvas px

    const canvas = document.createElement("canvas");
    canvas.width = ATLAS_W;
    canvas.height = H;
    const ctx = canvas.getContext("2d")!;

    function paint(photo: HTMLImageElement | null, logo: HTMLImageElement | null) {
      // Base fill for the entire 1024x720 atlas
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, ATLAS_W, H);

      // --- Draw Front Face on the Left Half (0 to 512) ---
      const photoH = VISIBLE_H;
      if (photo) {
        ctx.save();
        ctx.scale(1, VCORR);
        drawCover(ctx, photo, 0, 0, FACE_W, photoH / VCORR);
        ctx.restore();
      } else {
        ctx.fillStyle = "#d1d5db";
        ctx.fillRect(0, 0, FACE_W, photoH);
      }

      // Draw Logo (Top Right)
      if (logo) {
        ctx.save();
        ctx.scale(1, VCORR); // Prevents the logo from stretching vertically on the 3D model
        const logoSize = 80;
        const padding = 24;
        ctx.drawImage(
          logo, 
          FACE_W - logoSize - padding, 
          padding / VCORR, 
          logoSize, 
          60
        );
        ctx.restore();
      }

      // Semicircle tab at the bottom of the card face (drawn below the photo)
      ctx.fillStyle = "#9ca3af";
      ctx.beginPath();
      ctx.arc(FACE_W / 2, VISIBLE_H, 48, 0, Math.PI, false);
      ctx.fill();

      // --- Mirror to Back Face ---
      // Copies the front face onto the right half (512 to 1024) 
      ctx.drawImage(canvas, 0, 0, FACE_W, H, FACE_W, 0, FACE_W, H);

      const tex = new THREE.CanvasTexture(canvas);
      tex.flipY = false;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 16;
      tex.needsUpdate = true;
      if (!cancelled) setTexture(tex);
    }

    // Load both the photo and the logo simultaneously
    Promise.allSettled([loadImage(photoUrl), loadImage(logoUrl)]).then(([p, l]) => {
      if (cancelled) return;
      const photo = p.status === "fulfilled" ? p.value : null;
      const logo = l.status === "fulfilled" ? l.value : null;
      
      const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
      if (fonts?.ready) {
        fonts.ready.then(() => !cancelled && paint(photo, logo));
      } else {
        paint(photo, logo);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [photoUrl, logoUrl]);

  return texture;
}