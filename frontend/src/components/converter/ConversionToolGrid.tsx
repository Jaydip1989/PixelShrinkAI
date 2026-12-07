export type SupportedInputFormat = "jpeg" | "png" | "webp" | "svg" | "avif";
export type AvifOutputFormat = "jpg" | "png" | "webp";

export type ConversionId =
    | "image-to-svg"
    | "image-to-pdf"
    | "svg-to-pdf"
    | "image-to-avif"
    | "avif-to-image";

interface ConversionRoute {
    id: string;
    label: string;
    inputFormat: SupportedInputFormat;
    conversionId: ConversionId;
    outputFormat?: AvifOutputFormat;
}

interface ConversionGroup {
    id: string;
    title: string;
    colorClass: string;
    routes: ConversionRoute[];
}

interface ConversionToolGridProps {
    inputFormat: SupportedInputFormat | null;
    onSelectConversion: (
        conversionId: ConversionId,
        outputFormat?: AvifOutputFormat,
    ) => void;
}

const conversionGroups: ConversionGroup[] = [
    {
        id: "svg",
        title: "SVG Conversion",
        colorClass: "text-yellow-400 dark:text-yellow-500",
        routes: [
            { id: "jpeg-svg", label: "JPEG / JPG → SVG", inputFormat: "jpeg", conversionId: "image-to-svg" },
            { id: "png-svg", label: "PNG → SVG", inputFormat: "png", conversionId: "image-to-svg" },
            { id: "webp-svg", label: "WEBP → SVG", inputFormat: "webp", conversionId: "image-to-svg" },
        ],
    },
    {
        id: "pdf",
        title: "PDF Conversion",
        colorClass: "text-red-400 dark:text-red-500",
        routes: [
            { id: "jpeg-pdf", label: "JPEG / JPG → PDF", inputFormat: "jpeg", conversionId: "image-to-pdf" },
            { id: "png-pdf", label: "PNG → PDF", inputFormat: "png", conversionId: "image-to-pdf" },
            { id: "webp-pdf", label: "WEBP → PDF", inputFormat: "webp", conversionId: "image-to-pdf" },
        ],
    },
    {
        id: "pdf-ii",
        title: "PDF-II Conversion",
        colorClass: "text-orange-500 dark:text-orange-500",
        routes: [
            { id: "svg-pdf", label: "SVG → PDF", inputFormat: "svg", conversionId: "svg-to-pdf" },
        ],
    },
    {
        id: "image-avif",
        title: "Image → AVIF",
        colorClass: "text-emerald-400 dark:text-emerald-500",
        routes: [
            { id: "jpeg-avif", label: "JPEG / JPG → AVIF", inputFormat: "jpeg", conversionId: "image-to-avif" },
            { id: "png-avif", label: "PNG → AVIF", inputFormat: "png", conversionId: "image-to-avif" },
            { id: "webp-avif", label: "WEBP → AVIF", inputFormat: "webp", conversionId: "image-to-avif" },
        ],
    },
    {
        id: "avif-image",
        title: "AVIF → Image",
        colorClass: "text-pink-400 dark:text-pink-500",
        routes: [
            { id: "avif-jpg", label: "AVIF → JPG", inputFormat: "avif", conversionId: "avif-to-image", outputFormat: "jpg" },
            { id: "avif-png", label: "AVIF → PNG", inputFormat: "avif", conversionId: "avif-to-image", outputFormat: "png" },
            { id: "avif-webp", label: "AVIF → WEBP", inputFormat: "avif", conversionId: "avif-to-image", outputFormat: "webp" },
        ],
    },
];

export default function ConversionToolGrid({
    inputFormat,
    onSelectConversion,
}: ConversionToolGridProps) {
    return (
        <section
            className="w-full px-4 pb-5 pt-4 sm:px-5"
            aria-labelledby="quick-converters-heading"
        >
            <h3
                id="quick-converters-heading"
                className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-100"
            >
                Quick Image Converters
            </h3>

            <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-5">
                {conversionGroups.map((group) => (
                    <div key={group.id} className="min-w-0">
                        <h4 className={`mb-1.5 text-xs font-semibold leading-5 ${group.colorClass}`}>
                            {group.title}
                        </h4>

                        <ul className="space-y-1">
                            {group.routes.map((route) => {
                                const isCompatible = inputFormat === route.inputFormat;
                                // Before upload, keep every route visibly colour-coded.
                                // After upload, disable and mute only incompatible routes.
                                const isDisabled = inputFormat !== null && !isCompatible;

                                return (
                                    <li key={route.id}>
                                        <button
                                            type="button"
                                            disabled={isDisabled}
                                            aria-label={`Convert ${route.label}`}
                                            title={
                                                inputFormat === null
                                                    ? "Upload a file to check compatibility and enable conversions"
                                                    : isCompatible
                                                        ? `Choose ${route.label}`
                                                        : `Unavailable for ${inputFormat.toUpperCase()} files`
                                            }
                                            onClick={() =>
                                                onSelectConversion(route.conversionId, route.outputFormat)
                                            }
                                            className={`block w-full rounded-sm text-left text-xs leading-5 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${group.colorClass} ${
                                                isDisabled
                                                    ? "cursor-not-allowed opacity-30"
                                                    : inputFormat === null
                                                        ? "cursor-not-allowed"
                                                        : "cursor-pointer hover:opacity-75"
                                            }`}
                                        >
                                            {route.label}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </div>
        </section>
    );
}
