"use client";

import { useState, useRef } from "react";
import { UploadCloud, Image as ImageIcon, CheckCircle, AlertCircle, X, Loader2, Link2 } from "lucide-react";
import { api } from "@/lib/api";

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  folder?: string;
  label?: string;
}

export default function ImageUpload({ value = "", onChange, folder = "gotrip", label = "Cover / Media Image" }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPEG, PNG, WebP)");
      return;
    }
    setError(null);
    setUploading(true);
    try {
      const res = await api.uploadImage(file, folder);
      if (res.url) {
        onChange(res.url);
      }
    } catch (err: any) {
      setError(err.message || "Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
      <label style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.82rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.4rem" }}>
        <ImageIcon size={14} color="#60A5FA" /> {label}
      </label>

      {value ? (
        <div style={{
          position: "relative",
          borderRadius: "0.875rem",
          overflow: "hidden",
          border: "1px solid rgba(255,255,255,0.12)",
          background: "#0F172A",
          height: "160px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}>
          <img
            src={value}
            alt="Preview"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
            onError={(e) => {
              (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80";
            }}
          />
          <div style={{
            position: "absolute",
            top: "0.6rem",
            right: "0.6rem",
            display: "flex",
            gap: "0.4rem",
          }}>
            <button
              type="button"
              onClick={() => onChange("")}
              style={{
                background: "rgba(15,23,42,0.85)",
                border: "1px solid rgba(255,255,255,0.2)",
                borderRadius: "0.5rem",
                padding: "0.3rem 0.5rem",
                display: "flex",
                alignItems: "center",
                gap: "0.3rem",
                color: "#F87171",
                fontSize: "0.75rem",
                cursor: "pointer",
                backdropFilter: "blur(6px)",
              }}
              title="Remove image"
            >
              <X size={13} /> Remove
            </button>
          </div>
          <div style={{
            position: "absolute",
            bottom: "0.6rem",
            left: "0.6rem",
            background: "rgba(15,23,42,0.85)",
            backdropFilter: "blur(6px)",
            padding: "0.25rem 0.6rem",
            borderRadius: "0.5rem",
            fontSize: "0.72rem",
            color: "#34D399",
            display: "flex",
            alignItems: "center",
            gap: "0.35rem",
            border: "1px solid rgba(52,211,153,0.2)",
          }}>
            <CheckCircle size={12} /> Image Ready
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: `1.5px dashed ${isDragOver ? "#0066FF" : "rgba(255,255,255,0.14)"}`,
            borderRadius: "0.875rem",
            padding: "1.25rem 1rem",
            textAlign: "center",
            cursor: uploading ? "not-allowed" : "pointer",
            background: isDragOver ? "rgba(0,102,255,0.08)" : "rgba(255,255,255,0.02)",
            transition: "all 0.2s",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.5rem",
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFile(e.target.files[0]);
              }
            }}
          />

          {uploading ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem", padding: "0.5rem 0" }}>
              <Loader2 size={24} color="#0066FF" className="animate-spin" />
              <span style={{ color: "#60A5FA", fontSize: "0.82rem", fontWeight: 600 }}>Uploading to ImageKit...</span>
            </div>
          ) : (
            <>
              <div style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                background: "rgba(0,102,255,0.1)",
                border: "1px solid rgba(0,102,255,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}>
                <UploadCloud size={20} color="#60A5FA" />
              </div>
              <div>
                <div style={{ color: "white", fontSize: "0.85rem", fontWeight: 600 }}>
                  Click to upload or drag & drop photo
                </div>
                <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.72rem", marginTop: "2px" }}>
                  PNG, JPG, WebP (Optimized via ImageKit CDN)
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Direct URL input option */}
      <div style={{ position: "relative", marginTop: "0.15rem" }}>
        <Link2 size={13} style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.35)" }} />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Or paste external image URL (https://...)"
          className="input-admin"
          style={{ fontSize: "0.8rem", padding: "0.45rem 0.75rem 0.45rem 2.2rem" }}
        />
      </div>

      {error && (
        <div style={{ color: "#F87171", fontSize: "0.75rem", display: "flex", alignItems: "center", gap: "0.3rem" }}>
          <AlertCircle size={12} /> {error}
        </div>
      )}
    </div>
  );
}
