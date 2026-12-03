import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

export default function BookCard({ book }) {
  const { readingList, addBook, removeBook } = useReadingList();

  const isInReadingList = readingList.some(
    (item) => item.id === book.id
  );

  function handleReadingListAction() {
    if (isInReadingList) {
      removeBook(book.id);
    } else {
      addBook(book);
    }
  }

  return (
    <article className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex h-44 items-center justify-center bg-gradient-to-br from-indigo-100 to-purple-100">
        <span className="text-6xl" aria-hidden="true">📚</span>
      </div>

      <div className="p-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-indigo-600">
          {book.genre?.name || 'Uncategorized'}
        </p>

        <h3 className="line-clamp-2 text-lg font-bold text-gray-900">
          {book.title}
        </h3>

        <p className="mt-2 text-sm text-gray-600">
          By {book.author}
        </p>

        <p className="mt-2 text-xs text-gray-500">
          ISBN: {book.isbn}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            to={`/books/${book.id}`}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            View details
          </Link>

          <button
            type="button"
            onClick={handleReadingListAction}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              isInReadingList
                ? 'bg-red-100 text-red-700 hover:bg-red-200'
                : 'bg-green-100 text-green-700 hover:bg-green-200'
            }`}
          >
            {isInReadingList ? 'Remove from List' : 'Add to List'}
          </button>
        </div>
      </div>
    </article>
  );
}
