import { getCameraRect } from "./cameraLayout";
import { CameraLayout, Picture } from "./types";

export const even = (value: number) => Math.max(2, Math.round(value / 2) * 2);

export function drawFrame(
  context: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  screen: Picture,
  camera: Picture | null,
  layout: CameraLayout,
) {
  const { width, height } = context.canvas;
  const scale = Math.min(width / screen.width, height / screen.height);
  const sw = screen.width * scale;
  const sh = screen.height * scale;

  if (sw < width - 1 || sh < height - 1) {
    context.fillStyle = "#000";
    context.fillRect(0, 0, width, height);
  }
  context.drawImage(screen.image, (width - sw) / 2, (height - sh) / 2, sw, sh);

  if (!camera) return;

  const target = getCameraRect(layout, width, height);

  const ratio = target.width / target.height;
  const cropWidth = Math.min(camera.width, camera.height * ratio);
  const cropHeight = cropWidth / ratio;

  context.save();
  context.beginPath();
  if (layout.shape === "circle") {
    context.arc(
      target.x + target.width / 2,
      target.y + target.height / 2,
      target.width / 2,
      0,
      Math.PI * 2,
    );
    context.clip();
  } else if (typeof context.roundRect === "function") {
    context.roundRect(
      target.x,
      target.y,
      target.width,
      target.height,
      target.width * 0.06,
    );
    context.clip();
  }
  context.drawImage(
    camera.image,
    (camera.width - cropWidth) / 2,
    (camera.height - cropHeight) / 2,
    cropWidth,
    cropHeight,
    target.x,
    target.y,
    target.width,
    target.height,
  );
  context.restore();
}
