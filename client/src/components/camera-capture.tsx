import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Camera, X, Upload, Redo, ImagePlus } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface CameraCaptureProps {
  onClose: () => void;
}

export default function CameraCapture({ onClose }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [analysisType, setAnalysisType] = useState<"food" | "medicine">("food");

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      setStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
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
      context?.drawImage(
        videoRef.current,
        0,
        0,
        videoRef.current.videoWidth,
        videoRef.current.videoHeight
      );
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

      if (!res.ok) {
        throw new Error("Failed to analyze image");
      }

      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/analyses"] });
      onClose();
    },
  });

  return (
    <Card className="mx-auto max-w-md">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Capture Label</CardTitle>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
      </CardHeader>

      <CardContent className="space-y-4">
        {!stream && !capturedImage && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Button onClick={startCamera} className="w-full">
                <Camera className="mr-2 h-5 w-5" />
                Use Camera
              </Button>
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="w-full"
              >
                <ImagePlus className="mr-2 h-5 w-5" />
                Upload Photo
              </Button>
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

        {stream && (
          <div className="relative aspect-video bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
            <Button
              className="absolute bottom-4 left-1/2 -translate-x-1/2"
              onClick={captureImage}
            >
              Capture
            </Button>
          </div>
        )}

        {capturedImage && (
          <div className="space-y-4">
            <img
              src={capturedImage}
              alt="Captured"
              className="w-full aspect-video object-cover rounded-lg"
            />

            <RadioGroup
              value={analysisType}
              onValueChange={(value) => setAnalysisType(value as "food" | "medicine")}
              className="grid grid-cols-2 gap-4"
            >
              <div>
                <RadioGroupItem
                  value="food"
                  id="food"
                  className="peer sr-only"
                />
                <Label
                  htmlFor="food"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-transparent p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                >
                  Food Label
                </Label>
              </div>
              <div>
                <RadioGroupItem
                  value="medicine"
                  id="medicine"
                  className="peer sr-only"
                />
                <Label
                  htmlFor="medicine"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-transparent p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                >
                  Medicine Label
                </Label>
              </div>
            </RadioGroup>
          </div>
        )}

        <canvas ref={canvasRef} className="hidden" />
      </CardContent>

      {capturedImage && (
        <CardFooter className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => {
              setCapturedImage(null);
              if (stream) {
                startCamera();
              }
            }}
          >
            <Redo className="mr-2 h-4 w-4" />
            Retake
          </Button>
          <Button
            onClick={() => analyzeMutation.mutate()}
            disabled={analyzeMutation.isPending}
          >
            <Upload className="mr-2 h-4 w-4" />
            {analyzeMutation.isPending ? "Analyzing..." : "Analyze"}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}