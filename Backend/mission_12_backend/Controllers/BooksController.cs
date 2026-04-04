using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using mission_12_backend.Data;
using mission_12_backend.Models;

namespace mission_12_backend.Controllers;

[ApiController]
[Route("[controller]")]
public class BooksController : ControllerBase
{
    private readonly BookstoreDbContext _db;

    public BooksController(BookstoreDbContext db)
    {
        _db = db;
    }

    /// <summary>
    /// Paginated book list. Default: 5 per page, sorted by title ascending.
    /// Optional <paramref name="category" /> values (repeat query key) filter to books in any of those categories (OR). Empty or omitted = no category filter.
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<BooksPageResponse>> GetBooks(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 5,
        [FromQuery] string titleSort = "asc",
        [FromQuery] string[]? category = null,
        CancellationToken cancellationToken = default)
    {
        if (page < 1)
        {
            page = 1;
        }

        if (pageSize is < 1 or > 100)
        {
            pageSize = 5;
        }

        // Build IQueryable first; filter and sort before materializing.
        IQueryable<Book> query = _db.Books;
        if (category is { Length: > 0 })
        {
            var names = category
                .Where(c => !string.IsNullOrWhiteSpace(c))
                .Select(c => c.Trim())
                .Distinct()
                .ToList();
            if (names.Count > 0)
            {
                query = query.Where(b => names.Contains(b.Category));
            }
        }

        var descending = string.Equals(titleSort, "desc", StringComparison.OrdinalIgnoreCase);
        var ordered = descending
            ? query.OrderByDescending(b => b.Title)
            : query.OrderBy(b => b.Title);

        var totalCount = await ordered.CountAsync(cancellationToken);
        var books = await ordered
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return Ok(new BooksPageResponse
        {
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize,
            Books = books
        });
    }

    /// <summary>
    /// Distinct category names for filters (checkboxes), ordered alphabetically.
    /// </summary>
    [HttpGet("categories")]
    public async Task<ActionResult<List<string>>> GetCategories(CancellationToken cancellationToken = default)
    {
        var categories = await _db.Books
            .Select(b => b.Category)
            .Distinct()
            .OrderBy(c => c)
            .ToListAsync(cancellationToken);

        return Ok(categories);
    }

    /// <summary>
    /// Create a new book. BookID is assigned by the database.
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<Book>> CreateBook([FromBody] Book book, CancellationToken cancellationToken = default)
    {
        book.BookID = 0; // ensure EF assigns the key
        _db.Books.Add(book);
        await _db.SaveChangesAsync(cancellationToken);
        return CreatedAtAction(nameof(GetBooks), new { }, book);
    }

    /// <summary>
    /// Update an existing book by ID.
    /// </summary>
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateBook(int id, [FromBody] Book book, CancellationToken cancellationToken = default)
    {
        if (id != book.BookID)
        {
            return BadRequest("ID in URL does not match body.");
        }

        var exists = await _db.Books.AnyAsync(b => b.BookID == id, cancellationToken);
        if (!exists)
        {
            return NotFound();
        }

        _db.Entry(book).State = EntityState.Modified;
        await _db.SaveChangesAsync(cancellationToken);
        return NoContent();
    }

    /// <summary>
    /// Delete a book by ID.
    /// </summary>
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteBook(int id, CancellationToken cancellationToken = default)
    {
        var book = await _db.Books.FindAsync([id], cancellationToken);
        if (book is null)
        {
            return NotFound();
        }

        _db.Books.Remove(book);
        await _db.SaveChangesAsync(cancellationToken);
        return NoContent();
    }
}

public class BooksPageResponse
{
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public List<Book> Books { get; set; } = [];
}
