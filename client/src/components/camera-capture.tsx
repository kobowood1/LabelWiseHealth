import { useRef, useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Camera, X, Redo, ImagePlus, Upload, Utensils, Pill, Loader2 } from "lucide-react";

interface CameraCaptureProps {
  onClose: () => void;
}

type Step = "choose" | "capture" | "analyze";

export default function CameraCapture({ onClose }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [analysisType, setAnalysisType] = useState<"food" | "medicine">("food");

  const videoCallbackRef = (node: HTMLVideoElement | null) => {
    videoRef.current = node;
    if (node && stream) {
      node.srcObject = stream;
    }
  };

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stream]);

  const currentStep: Step = !stream && !capturedImage ? "choose" : stream ? "capture" : "analyze";
  const steps: { key: Step; label: string }[] = [
    { key: "choose", label: "Choose" },
    { key: "capture", label: "Capture" },
    { key: "analyze", label: "Analyze" },
  ];
  const stepIndex = steps.findIndex((s) => s.key === currentStep);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      console.error("Error accessing camera:", error);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext("2d");
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context?.drawImage(videoRef.current, 0, 0, videoRef.current.videoWidth, videoRef.current.videoHeight);
      setCapturedImage(canvasRef.current.toDataURL("image/jpeg"));
      stopCamera();
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCapturedImage(reader.result as string);
        if (stream) stopCamera();
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      if (!capturedImage) return;
      const formData = new FormData();
      const blob = await (await fetch(capturedImage)).blob();
      formData.append("image", blob, "image.jpg");
      formData.append("type", analysisType);
      const res = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to analyze image");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/analyses"] });
      onClose();
    },
  });

  return (
    <div className="fixed inset-0 z-50 glass-dark animate-fade-in">
      <div className="h-full flex flex-col max-w-lg mx-auto">
        <div className="flex items-center justify-between p-4">
          <h2 className="text-white font-semibold text-lg">Scan Label</h2>
          <button
            onClick={() => { stopCamera(); onClose(); }}
            className="h-9 w-9 rounded-xl bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors btn-press"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center justify-center gap-2 px-6 mb-6">
          {steps.map((s, i) => (
            <div key={s.key} className="flex items-center gap-2 flex-1">
              <div className={`flex items-center gap-2 flex-1 ${i <= stepIndex ? "opacity-100" : "opacity-40"}`}>
                <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  i <= stepIndex ? "bg-white text-primary" : "bg-white/20 text-white"
                }`}>
                  {i + 1}
                </div>
                <span className="text-xs text-white font-medium">{s.label}</span>
              </div>
              {i < steps.length - 1 && (
                <div className={`h-0.5 flex-1 rounded-full transition-all duration-300 ${
                  i < stepIndex ? "bg-white" : "bg-white/20"
                }`} />
              )}
            </div>
          ))}
        </div>

        <div className="flex-1 px-4 flex flex-col">
          {currentStep === "choose" && (
            <div className="flex-1 flex flex-col items-center justify-center gap-6 animate-scale-in">
              <div className="text-center mb-4">
                <p className="text-white/80 text-sm">How would you like to add your label?</p>
              </div>
              <div className="grid grid-cols-2 gap-4 w-full max-w-xs">
                <button
                  onClick={startCamera}
                  className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-white/10 hover:bg-white/20 transition-all duration-200 text-white btn-press"
                >
                  <div className="h-14 w-14 rounded-xl bg-white/20 flex items-center justify-center">
                    <Camera className="h-7 w-7" />
                  </div>
                  <span className="text-sm font-medium">Camera</span>
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-white/10 hover:bg-white/20 transition-all duration-200 text-white btn-press"
                >
                  <div className="h-14 w-14 rounded-xl bg-white/20 flex items-center justify-center">
                    <ImagePlus className="h-7 w-7" />
                  </div>
                  <span className="text-sm font-medium">Gallery</span>
                </button>
              </div>
              <Input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileUpload}
              />
            </div>
          )}

          {currentStep === "capture" && (
            <div className="flex-1 flex flex-col animate-scale-in">
              <div className="flex-1 relative rounded-2xl overflow-hidden bg-black">
                <video
                  ref={videoCallbackRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex justify-center py-6">
                <button
                  onClick={captureImage}
                  className="relative h-20 w-20 btn-press"
                >
                  <div className="absolute inset-0 rounded-full bg-white/30 animate-pulse-ring" />
                  <div className="relative h-16 w-16 mx-auto mt-2 rounded-full bg-white shadow-xl flex items-center justify-center hover:scale-105 transition-transform">
                    <div className="h-12 w-12 rounded-full border-4 border-primary" />
                  </div>
                </button>
              </div>
            </div>
          )}

          {currentStep === "analyze" && (
            <div className="flex-1 flex flex-col gap-5 animate-scale-in">
              <div className="rounded-2xl overflow-hidden bg-black/20 max-h-[40vh]">
                <img
                  src={capturedImage!}
                  alt="Captured label"
                  className="w-full h-full object-contain"
                />
              </div>

              <div>
                <p className="text-white/80 text-xs font-semibold uppercase tracking-wider mb-3">Label Type</p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: "food" as const, icon: Utensils, label: "Food" },
                    { value: "medicine" as const, icon: Pill, label: "Medicine" },
                  ].map(({ value, icon: Icon, label }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setAnalysisType(value)}
                      className={`flex items-center gap-3 p-4 rounded-xl transition-all duration-200 btn-press ${
                        analysisType === value
                          ? "bg-white text-primary shadow-lg"
                          : "bg-white/10 text-white hover:bg-white/20"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="text-sm font-semibold">{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 mt-auto pb-6">
                <Button
                  variant="outline"
                  onClick={() => {
                    setCapturedImage(null);
                    startCamera();
                  }}
                  className="flex-1 h-12 rounded-xl bg-white/10 border-white/20 text-white hover:bg-white/20 hover:text-white btn-press"
                >
                  <Redo className="mr-2 h-4 w-4" />
                  Retake
                </Button>
                <Button
                  onClick={() => analyzeMutation.mutate()}
                  disabled={analyzeMutation.isPending}
                  className="flex-1 h-12 rounded-xl bg-white text-primary font-semibold hover:bg-white/90 shadow-lg btn-press"
                >
                  {analyzeMutation.isPending ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Upload className="h-4 w-4" />
                      Analyze
                    </span>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>

        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
}
