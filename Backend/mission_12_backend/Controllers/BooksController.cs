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
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<BooksPageResponse>> GetBooks(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 5,
        [FromQuery] string titleSort = "asc",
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

        var descending = string.Equals(titleSort, "desc", StringComparison.OrdinalIgnoreCase);
        var ordered = descending
            ? _db.Books.OrderByDescending(b => b.Title)
            : _db.Books.OrderBy(b => b.Title);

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
}

public class BooksPageResponse
{
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public List<Book> Books { get; set; } = [];
}
