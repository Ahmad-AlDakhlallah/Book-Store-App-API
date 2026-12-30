
import { useEffect, useState } from "react";
import axios from "axios";
import { FaSearch } from "react-icons/fa";
import BookDetails from "./BookDetails";


type Book = {
  id: string;
  title: string;
  authors: string;
  image: string;
};

function App() {
  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedBookId, setSelectedBookId] = useState<string | null>(
    null
  );

  // Fetch recent books or search books
  useEffect(() => {
    const controller = new AbortController();

    const fetchBooks = async () => {
      try {
        setLoading(true);
        setError("");

        const query = search.trim();

        const url = query
          ? `https://www.dbooks.org/api/search/${encodeURIComponent(query)}`
          : "https://www.dbooks.org/api/recent";

        const res = await axios.get(url, {
          signal: controller.signal,
        });

        setBooks(res.data.books || []);
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error(error);
          setError("Failed to load books. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    const timer = setTimeout(fetchBooks, search.trim() ? 500 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search]);


  return (
    <div className="mx-auto max-w-6xl px-4 py-6">

      {/* Header */}
      <h1 className="mb-8 text-center text-3xl font-bold">
        Explore Our Library
      </h1>

      {/* Search */}
      <div className="mb-8 flex items-center justify-between rounded-md border border-gray-300 p-2 px-4">
        <input
          type="text"
          className="flex-1 outline-none"
          placeholder="Search by title or author..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <FaSearch className="text-gray-500" />
      </div>

      {/* Books Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">

        {loading ? (
          <p className="col-span-full py-10 text-center text-gray-500">
            Loading books...
          </p>
        ) : error ? (
          <p className="col-span-full py-10 text-center text-red-500">
            {error}
          </p>
        ) : books.length === 0 ? (
          <p className="col-span-full py-10 text-center text-gray-500">
            No books found.
          </p>
        ) : (
          books.map((book) => (
            <div
              key={book.id}
              onClick={() => setSelectedBookId(book.id)}
              className="h-full cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-white shadow-md transition hover:shadow-lg"
            >
              <img
                src={book.image}
                alt={book.title}
                className="h-62 w-full object-contain"
                loading="lazy"
              />

              <div className="p-4">
                <h4 className="font-semibold">
                  {book.title}
                </h4>

                <h5 className="mt-2 line-clamp-2 text-sm text-gray-500">
                  {book.authors}
                </h5>
              </div>
            </div>
          ))
        )}

      </div>

  {selectedBookId && ( // Show book details
  <BookDetails
    bookId={selectedBookId}
    onClose={() => setSelectedBookId(null)}
  />
)}
    </div>
  );
}

export default App;
