import {
  createContext,
  useContext,
  useEffect,
  useReducer,
} from 'react';

const ReadingListContext = createContext(null);

const STORAGE_KEY = 'reading_list';

// Restore the reading list from localStorage.
function loadReadingList() {
  try {
    const savedList = localStorage.getItem(STORAGE_KEY);

    if (!savedList) return [];

    const parsedList = JSON.parse(savedList);

    return Array.isArray(parsedList) ? parsedList : [];
  } catch (error) {
    console.error('Failed to load reading list:', error);
    return [];
  }
}

// Reducer handles all reading list actions.
function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const bookExists = state.some(
        (book) => book.id === action.payload.id
      );

      if (bookExists) return state;

      return [...state, action.payload];
    }

    case 'REMOVE_BOOK':
      return state.filter(
        (book) => book.id !== action.payload
      );

    case 'CLEAR_LIST':
      return [];

    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    undefined,
    loadReadingList
  );

  // Persist changes whenever the reading list changes.
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(readingList)
    );
  }, [readingList]);

  const addBook = (book) => {
    dispatch({
      type: 'ADD_BOOK',
      payload: book,
    });
  };

  const removeBook = (bookId) => {
    dispatch({
      type: 'REMOVE_BOOK',
      payload: bookId,
    });
  };

  const clearList = () => {
    dispatch({ type: 'CLEAR_LIST' });
  };

  const value = {
    readingList,
    readingListCount: readingList.length,
    addBook,
    removeBook,
    clearList,
  };

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  );
}

// Custom hook for accessing the reading list.
export function useReadingList() {
  const context = useContext(ReadingListContext);

  if (!context) {
    throw new Error(
      'useReadingList must be used within a ReadingListProvider'
    );
  }

  return context;
}
