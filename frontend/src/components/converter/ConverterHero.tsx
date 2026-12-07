import { useEffect, useRef, useState } from "preact/hooks";

import {
    conversions,
    type ConversionDefinition,
} from "./ConversionSelector";
import ConversionToolGrid, {
    type AvifOutputFormat,
    type ConversionId,
    type SupportedInputFormat,
} from "./ConversionToolGrid";

import PreviewView from "./views/PreviewView";
import ProcessingView from "./views/ProcessingView";
import DownloadView from "./views/DownloadView";

const API_BASE_URL = (
    import.meta.env.PUBLIC_API_BASE_URL ?? ""
).replace(/\/+$/, "");

type ConverterStep = "upload" | "select" | "preview" | "processing" | "download";

interface SelectedFile {
    file: File;
    name: string;
    size: number;
    type: string;
    previewUrl: string | null;
}

interface ConvertedFile {
    name: string;
    size: number | null;
    type: string;
    previewUrl: string | null;
    file: File | null;
}

const SUPPORTED_INPUTS = [
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
    ".svg",
    ".avif",
] as const;

function detectInputFormat(file: File): SupportedInputFormat | null {
    const extension = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;

    if (extension === ".jpg" || extension === ".jpeg" || file.type === "image/jpeg") {
        return "jpeg";
    }
    if (extension === ".png" || file.type === "image/png") {
        return "png";
    }
    if (extension === ".webp" || file.type === "image/webp") {
        return "webp";
    }
    if (extension === ".svg" || file.type === "image/svg+xml") {
        return "svg";
    }
    if (extension === ".avif" || file.type === "image/avif") {
        return "avif";
    }

    return null;
}

function getConversion(
    conversionId: ConversionId,
    outputFormat?: AvifOutputFormat,
): ConversionDefinition {
    const definition = conversions.find((item) => item.id === conversionId);

    if (!definition) {
        throw new Error(`Unknown conversion: ${conversionId}`);
    }

    if (conversionId !== "avif-to-image") {
        return definition;
    }

    const target = outputFormat ?? "jpg";

    return {
        ...definition,
        outputLabel: target.toUpperCase(),
        outputExtension: target,
        outputMimeType:
            target === "jpg"
                ? "image/jpeg"
                : target === "png"
                    ? "image/png"
                    : "image/webp",
        target,
    };
}

export default function ConverterHero() {
    const [step, setStep] = useState<ConverterStep>("upload");
    const [selectedFile, setSelectedFile] = useState<SelectedFile | null>(null);
    const [convertedFile, setConvertedFile] = useState<ConvertedFile | null>(null);
    const [inputFormat, setInputFormat] = useState<SupportedInputFormat | null>(null);
    const [currentConversion, setCurrentConversion] = useState<ConversionDefinition | null>(null);
    const [error, setError] = useState("");
    const [isDragging, setIsDragging] = useState(false);

    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        window.dispatchEvent(
            new CustomEvent("pixelshrinkai:tool-state", {
                detail: {
                    active: true,
                    tool: "converter",
                    step,
                },
            }),
        );
    }, [step]);

    useEffect(() => {
        const previewUrl = selectedFile?.previewUrl;
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [selectedFile?.previewUrl]);

    useEffect(() => {
        const previewUrl = convertedFile?.previewUrl;
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [convertedFile?.previewUrl]);

    const handleBrowse = () => {
        inputRef.current?.click();
    };

    const selectFile = (file: File) => {
        setError("");
        const detectedFormat = detectInputFormat(file);

        if (!detectedFormat) {
            setSelectedFile(null);
            setConvertedFile(null);
            setInputFormat(null);
            setCurrentConversion(null);
            setStep("upload");
            setError("Please select a supported JPG, JPEG, PNG, WEBP, SVG or AVIF file.");
            return;
        }

        const previewUrl = file.type.startsWith("image/")
            ? URL.createObjectURL(file)
            : null;

        setSelectedFile({
            file,
            name: file.name,
            size: file.size,
            type: file.type,
            previewUrl,
        });
        setInputFormat(detectedFormat);
        setConvertedFile(null);
        setCurrentConversion(null);
        setStep("select");
    };

    const handleFileChange = (event: Event) => {
        const input = event.currentTarget as HTMLInputElement;
        const file = input.files?.[0];

        if (file) {
            selectFile(file);
        }

        // Allows selecting the same file again after reset.
        input.value = "";
    };

    const handleDragOver = (event: DragEvent) => {
        event.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (event: DragEvent) => {
        event.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (event: DragEvent) => {
        event.preventDefault();
        setIsDragging(false);
        const file = event.dataTransfer?.files?.[0];

        if (file) {
            selectFile(file);
        }
    };

    const resetWorkflow = () => {
        setSelectedFile(null);
        setConvertedFile(null);
        setInputFormat(null);
        setCurrentConversion(null);
        setError("");
        setIsDragging(false);
        setStep("upload");

        if (inputRef.current) {
            inputRef.current.value = "";
        }
    };

    const handleSelectConversion = (
        conversionId: ConversionId,
        outputFormat?: AvifOutputFormat,
    ) => {
        if (!selectedFile || !inputFormat) {
            return;
        }

        const nextConversion = getConversion(conversionId, outputFormat);

        // Guard the route selection independently of the disabled UI state.
        if (!nextConversion.acceptedExtensions.some((extension) =>
            selectedFile.name.toLowerCase().endsWith(extension),
        ) && !nextConversion.acceptedMimeTypes.includes(selectedFile.type)) {
            return;
        }

        setCurrentConversion(nextConversion);
        setConvertedFile(null);
        setError("");
        setStep("preview");
    };

    const handleSelectAnother = () => {
        resetWorkflow();
    };

    const handleConvert = async () => {
        if (!selectedFile || !currentConversion) {
            return;
        }

        setError("");
        setStep("processing");

        try {
            const formData = new FormData();
            formData.append("file", selectedFile.file);

            // AVIF → Image conversions require a target form field.
            if (currentConversion.target) {
                formData.append("target", currentConversion.target);
            }

            const endpoint = `${API_BASE_URL}${currentConversion.endpoint}`;
            const response = await fetch(endpoint, {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                let message = `Conversion failed (HTTP ${response.status}).`;

                try {
                    const body = await response.json();
                    if (typeof body.detail === "string") {
                        message = body.detail;
                    }
                } catch {
                    // Keep the HTTP status message if the response is not JSON.
                }

                throw new Error(message);
            }

            const contentType = response.headers
                .get("content-type")
                ?.split(";")[0]
                .trim()
                .toLowerCase();

            const expectedType = currentConversion.outputMimeType.toLowerCase();

            if (contentType !== expectedType) {
                throw new Error(
                    `The server returned an unexpected file format. Expected ${expectedType}; received ${contentType ?? "unknown"}.`,
                );
            }

            const blob = await response.blob();

            if (
                blob.size > selectedFile.size &&
                expectedType !== "image/svg+xml"
            ) {
                throw new Error(
                    "The converted file is larger than the original. This does not meet PixelShrinkAI's file-size requirement.",
                );
            }

            // Validate output signatures/content for known document formats.
            if (expectedType === "image/svg+xml") {
                const svgText = await blob.text();
                if (!/<svg\b/i.test(svgText)) {
                    throw new Error("The server response does not contain valid SVG markup.");
                }
            } else if (expectedType === "application/pdf") {
                const signature = new Uint8Array(await blob.slice(0, 5).arrayBuffer());

                if (
                    signature.length !== 5 ||
                    String.fromCharCode(...signature) !== "%PDF-"
                ) {
                    throw new Error("The server did not return a valid PDF.");
                }
            }

            const baseName = selectedFile.name.replace(/\.[^.]+$/, "");
            const outputFile = new File(
                [blob],
                `${baseName || "converted"}.${currentConversion.outputExtension}`,
                { type: expectedType },
            );
            const previewUrl = URL.createObjectURL(outputFile);

            setConvertedFile({
                name: outputFile.name,
                size: outputFile.size,
                type: outputFile.type,
                previewUrl,
                file: outputFile,
            });
            setStep("download");
        } catch (conversionError) {
            setError(
                conversionError instanceof Error
                    ? conversionError.message
                    : "Conversion failed. Please try again.",
            );
            setStep("preview");
        }
    };

    return (
        <div className="w-full">
            <div
                className="
                    mx-auto w-full max-w-5xl overflow-visible
                    rounded-3xl border border-slate-200 bg-white shadow-sm
                    dark:border-slate-700 dark:bg-slate-900
                "
            >
                <div className="px-4 pb-1 pt-4 text-center sm:px-6">
                    <h2 className="text-xl font-bold tracking-tight text-pink-700 dark:text-blue-400 sm:text-2xl">
                        Image Converter
                    </h2>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                        Convert images between supported formats, quickly and easily.
                    </p>
                </div>

                {step === "upload" && (
                    <div className="px-4 pb-1 pt-4 sm:px-5">
                        <div
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            className={`
                                flex min-h-40 flex-col items-center justify-center
                                rounded-2xl border-2 border-dashed px-5 py-5 text-center
                                transition-colors sm:min-h-44
                                ${isDragging
                                    ? "border-blue-500 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/20"
                                    : "border-slate-300 bg-slate-50/50 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800/30 dark:hover:border-slate-600"
                                }
                            `}
                        >
                            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                                <svg
                                    aria-hidden="true"
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-5 w-5"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={1.7}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M4 16.5V19a2 2 0 002 2h12a2 2 0 002-2v-2.5M12 16V3m0 0L7.5 7.5M12 3l4.5 4.5"
                                    />
                                </svg>
                            </div>

                            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                                Drag and drop your image
                            </h3>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                or click to browse
                            </p>

                            <button
                                type="button"
                                onClick={handleBrowse}
                                className="mt-3 rounded-full bg-linear-to-r from-blue-600 via-indigo-500 to-pink-500 px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
                            >
                                Select Image
                            </button>

                            <p className="mt-3 text-[10px] text-slate-500 dark:text-slate-400">
                                Supported inputs: JPEG, JPG, PNG, WEBP, SVG and AVIF
                            </p>

                            {error && (
                                <p role="alert" className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
                                    {error}
                                </p>
                            )}
                        </div>
                    </div>
                )}

                {step === "select" && selectedFile && inputFormat && (
                    <div className="mx-4 mt-4 flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/40 sm:mx-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                Image uploaded · {inputFormat.toUpperCase()}
                            </p>
                            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                                {selectedFile.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Select a conversion tool below to continue.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={handleBrowse}
                            className="shrink-0 text-xs font-semibold text-blue-600 underline-offset-4 hover:underline dark:text-blue-400"
                        >
                            Change image
                        </button>
                    </div>
                )}

                <ConversionToolGrid
                    inputFormat={inputFormat}
                    onSelectConversion={handleSelectConversion}
                />

                {error && step !== "upload" && (
                    <div
                        role="alert"
                        className="mx-4 mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-300"
                    >
                        {error}
                    </div>
                )}

                {step === "preview" && selectedFile && currentConversion && (
                    <div className="border-t border-slate-200 px-3 py-4 dark:border-slate-700 sm:px-5">
                        <PreviewView
                            selectedFile={selectedFile}
                            conversion={currentConversion}
                            onConvert={handleConvert}
                            onSelectAnother={handleSelectAnother}
                        />
                    </div>
                )}

                {step === "processing" && currentConversion && (
                    <div className="border-t border-slate-200 px-3 py-6 dark:border-slate-700 sm:px-5">
                        <ProcessingView outputLabel={currentConversion.outputLabel} />
                    </div>
                )}

                {step === "download" && selectedFile && convertedFile && currentConversion && (
                    <div className="border-t border-slate-200 px-3 py-4 dark:border-slate-700 sm:px-5">
                        <DownloadView
                            selectedFile={selectedFile}
                            convertedFile={convertedFile}
                            conversion={currentConversion}
                            onSelectAnother={handleSelectAnother}
                        />
                    </div>
                )}

                <input
                    ref={inputRef}
                    type="file"
                    accept={SUPPORTED_INPUTS.join(",")}
                    className="hidden"
                    onChange={handleFileChange}
                />
            </div>
        </div>
    );
}
