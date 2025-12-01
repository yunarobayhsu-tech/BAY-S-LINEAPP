/**
 * Processes an image to remove white background and resize it to LINE sticker standards (Max 370x320).
 */
export const processForLineSticker = (
    imageUrl: string, 
    threshold: number = 240
  ): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          reject(new Error("Could not get canvas context"));
          return;
        }
  
        // 1. Resize logic (Maintain aspect ratio, max 370x320)
        const MAX_W = 370;
        const MAX_H = 320;
        let width = img.width;
        let height = img.height;
  
        if (width > height) {
          if (width > MAX_W) {
            height *= MAX_W / width;
            width = MAX_W;
          }
        } else {
          if (height > MAX_H) {
            width *= MAX_H / height;
            height = MAX_H;
          }
        }
  
        canvas.width = width;
        canvas.height = height;
  
        // Draw original image resized
        ctx.drawImage(img, 0, 0, width, height);
  
        // 2. Remove White Background (Simple Chroma Key)
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;
  
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          
          // If pixel is near white
          if (r > threshold && g > threshold && b > threshold) {
            data[i + 3] = 0; // Set alpha to 0 (transparent)
          }
        }
  
        ctx.putImageData(imageData, 0, 0);
  
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = (e) => reject(e);
      img.src = imageUrl;
    });
  };
  
  // Helper to trigger download
  export const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  