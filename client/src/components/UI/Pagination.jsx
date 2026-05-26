export default function Pagination({ page, pages, onPageChange }) {
  if (pages <= 1) return null;

  const getPageNumbers = () => {
    const items = [];
    const maxVisible = 5;
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    let end = Math.min(pages, start + maxVisible - 1);

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      items.push(i);
    }

    return items;
  };

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        className="pagination__btn"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        ‹
      </button>

      {getPageNumbers().map((num) => (
        <button
          key={num}
          className={`pagination__btn ${num === page ? 'pagination__btn--active' : ''}`}
          onClick={() => onPageChange(num)}
          aria-label={`Page ${num}`}
          aria-current={num === page ? 'page' : undefined}
        >
          {num}
        </button>
      ))}

      <button
        className="pagination__btn"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= pages}
        aria-label="Next page"
      >
        ›
      </button>

      <span className="pagination__info">
        Page {page} of {pages}
      </span>
    </nav>
  );
}
