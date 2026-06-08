import { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, X } from 'lucide-react';
import Button from './Button';

interface WebcamCaptureProps {
  onCapture: (file: File) => void;
  onCancel: () => void;
}

export default function WebcamCapture({ onCapture, onCancel }: WebcamCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    async function setupCamera() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        alert("Could not access camera. Please ensure you have granted camera permissions.");
      }
    }
    setupCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const captureFrame = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], "capture.jpg", { type: "image/jpeg" });
            
            if (stream) {
              stream.getTracks().forEach(track => track.stop());
            }
            onCapture(file);
          }
        }, 'image/jpeg', 0.9);
      }
    }
  }, [onCapture, stream]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#1a1a1a] border border-white/10 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-white/5 flex items-center justify-between">
          <h3 className="font-bold text-lg text-white flex items-center gap-2">
            <Camera size={20} className="text-orange-400" />
            Live Camera
          </h3>
          <button onClick={() => {
            if (stream) stream.getTracks().forEach(track => track.stop());
            onCancel();
          }} className="text-white/40 hover:text-white">
            <X size={20} />
          </button>
        </div>
        
        <div className="relative bg-black aspect-video flex items-center justify-center">
          {!stream && <p className="text-white/40">Requesting camera access...</p>}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-contain"
          />
          <canvas ref={canvasRef} className="hidden" />
        </div>
        
        <div className="p-4 flex justify-center bg-white/5 border-t border-white/10">
          <Button size="lg" onClick={captureFrame} icon={<Camera size={18} />}>
            Snap Photo
          </Button>
        </div>
      </div>
    </div>
  );
}
