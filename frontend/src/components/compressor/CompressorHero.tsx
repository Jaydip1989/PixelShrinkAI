import { useEffect, useLayoutEffect } from "preact/hooks";
import { useImageTool } from "./hooks/useImageTool";
import WorkspaceBody from "./WorkspaceBody";

export default function CompressorHero() {
  const {
    step,
    image,
    compressedImage,
    error,
    settings,
    setSettings,
    fileInputRef,
    selectImage,
    handleFileChange,
    compressImage,
  } = useImageTool();

  // Open the existing image-selection dialog from CompressorIntro.
  useEffect(() => {
  const handleOpenCompressor = () => {
    selectImage();
  };

  window.addEventListener(
    "pixelshrinkai:open-compressor",
    handleOpenCompressor,
  );

  return () => {
    window.removeEventListener(
      "pixelshrinkai:open-compressor",
      handleOpenCompressor,
    );
  };
}, [selectImage]);

  // Keep the existing workspace state notification.
  useLayoutEffect(() => {
    window.dispatchEvent(
      new CustomEvent("pixelshrinkai:tool-state", {
        detail: { step },
      }),
    );
  }, [step]);

  return (
    <>
      <WorkspaceBody
        step={step}
        image={image}
        compressedImage={compressedImage}
        error={error}
        settings={settings}
        setSettings={setSettings}
        selectImage={selectImage}
        handleFileChange={handleFileChange}
        compressImage={compressImage}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
    </>
  );
}
