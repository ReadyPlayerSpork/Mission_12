using Microsoft.EntityFrameworkCore;
using mission_12_backend.Models;

namespace mission_12_backend.Data;

public class BookstoreDbContext : DbContext
{
    public BookstoreDbContext(DbContextOptions<BookstoreDbContext> options)
        : base(options)
    {
    }

    public DbSet<Book> Books => Set<Book>();
}
