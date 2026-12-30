
import { useEffect, useState } from "react";
import axios from "axios";
import {
    FaTimes,
    FaBookOpen,
    FaCalendarAlt,
    FaFileAlt,
    FaBuilding,
    FaBarcode,
} from "react-icons/fa";

type BookDetailsType = {
    status: string;
    id: string;
    title: string;
    subtitle: string;
    description: string;
    authors: string;
    publisher: string;
    pages: string;
    year: string;
    image: string;
    url: string;
    download: string;
};

type BookDetailsProps = {
    bookId: string;
    onClose: () => void;
};

function BookDetails({ bookId, onClose }: BookDetailsProps) {
    const [book, setBook] = useState<BookDetailsType | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showFullDescription, setShowFullDescription] = useState(false);

    // Fetch book details
    useEffect(() => {
        const controller = new AbortController();

        const fetchBookDetails = async () => {
            try {
                setLoading(true);
                setError("");

                const res = await axios.get<BookDetailsType>(
                    `https://www.dbooks.org/api/book/${encodeURIComponent(bookId)}`,
                    { signal: controller.signal }
                );

                setBook(res.data);
            } catch (error) {
                if (!controller.signal.aborted) {
                    console.error(error);
                    setError("Failed to load book details.");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchBookDetails();

        return () => controller.abort();
    }, [bookId]);

    // Close modal with Escape
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };

        document.addEventListener("keydown", handleEscape);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", handleEscape);
            document.body.style.overflow = "";
        };
    }, [onClose]);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div
                className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-2xl"
                role="dialog"
                aria-modal="true"
                aria-label="Book details"
            >
                {/* Close Button */}
                <button
                    onClick={onClose}
                    aria-label="Close modal"
                    className="absolute right-4 top-4 z-10 rounded-full bg-gray-100 p-2 text-gray-600 transition hover:bg-gray-200"
                >
                    <FaTimes />
                </button>

                {loading ? (
                    <div className="flex min-h-80 items-center justify-center">
                        <p className="text-gray-500">Loading book details...</p>
                    </div>
                ) : error || !book ? (
                    <div className="flex min-h-80 flex-col items-center justify-center gap-4 p-6">
                        <p className="text-red-500">
                            {error || "Book not found."}
                        </p>
                        <button
                            onClick={onClose}
                            className="rounded-lg bg-gray-900 px-5 py-2 text-white"
                        >
                            Close
                        </button>
                    </div>
                ) : (
                    <div className="p-5 sm:p-7">

                        {/* Book Information */}
                        <div className="flex flex-col gap-5 sm:flex-row">

                            {/* Cover */}
                            <div className="flex shrink-0 justify-center sm:w-40">
                                <img
                                    src={book.image}
                                    alt={book.title}
                                    className="h-56 w-40 rounded-lg object-contain shadow-sm"
                                />
                            </div>

                            {/* Details */}
                            <div className="flex-1">
                                <h2 className="pr-8 text-xl font-bold text-gray-900">
                                    {book.title}
                                </h2>

                                {book.subtitle && (
                                    <p className="mt-1 text-sm text-gray-500">
                                        {book.subtitle}
                                    </p>
                                )}

                                <p className="mt-3 text-sm font-medium text-green-600">
                                    {book.authors}
                                </p>

                                <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600">
                                    {book.year && (
                                        <span className="flex items-center gap-2">
                                            <FaCalendarAlt />
                                            {book.year}
                                        </span>
                                    )}

                                    {book.pages && (
                                        <span className="flex items-center gap-2">
                                            <FaFileAlt />
                                            {book.pages} pages
                                        </span>
                                    )}
                                </div>

                                {/* Description */}
                                {book.description && (
                                    <div className="mt-5">
                                        <h3 className="mb-2 font-semibold text-gray-900">
                                            Description
                                        </h3>

                                        <p className="text-sm leading-6 text-gray-600">
                                            {showFullDescription
                                                ? book.description
                                                : `${book.description.slice(0, 180)}${book.description.length > 180 ? "..." : ""
                                                }`}
                                        </p>

                                        {book.description.length > 180 && (
                                            <button
                                                onClick={() =>
                                                    setShowFullDescription(!showFullDescription)
                                                }
                                                className="mt-2 text-sm font-medium text-green-600 hover:underline"
                                            >
                                                {showFullDescription ? "Read less" : "Read more"}
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Additional Information */}
                        <div className="mt-7 border-t border-gray-200 pt-3">

                            {book.publisher && (
                                <div className="flex items-center justify-between gap-4 border-b border-gray-100 py-3 text-sm">
                                    <span className="flex items-center gap-2 font-medium text-gray-700">
                                        <FaBuilding className="text-gray-400" />
                                        Publisher
                                    </span>
                                    <span className="text-gray-600">
                                        {book.publisher}
                                    </span>
                                </div>
                            )}

                            {book.year && (
                                <div className="flex items-center justify-between gap-4 border-b border-gray-100 py-3 text-sm">
                                    <span className="flex items-center gap-2 font-medium text-gray-700">
                                        <FaCalendarAlt className="text-gray-400" />
                                        Published Year
                                    </span>
                                    <span className="text-gray-600">
                                        {book.year}
                                    </span>
                                </div>
                            )}

                            <div className="flex items-center justify-between gap-4 border-b border-gray-100 py-3 text-sm">
                                <span className="flex items-center gap-2 font-medium text-gray-700">
                                    <FaBarcode className="text-gray-400" />
                                    ISBN
                                </span>
                                <span className="text-gray-600">
                                    {book.id}
                                </span>
                            </div>
                        </div>

                        {/* View Book */}
                        <a
                            href={book.download || book.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-green-950 py-3 font-medium text-white transition hover:bg-blue-900"
                        >
                            <FaBookOpen />
                            View Book
                        </a>

                    </div>
                )}
            </div>
        </div>
    );
}

export default BookDetails;
