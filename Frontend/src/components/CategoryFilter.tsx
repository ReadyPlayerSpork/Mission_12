type Props = {
  categories: string[];
  /** Selected category names (checkbox state lifted to the parent page). */
  selectedCategories: string[];
  onToggle: (categoryName: string, checked: boolean) => void;
};

/** Checkbox group: transcript pattern uses onChange and target.value for the category name. */
export function CategoryFilter({
  categories,
  selectedCategories,
  onToggle,
}: Props) {
  const selected = new Set(selectedCategories);

  return (
    <fieldset className="border rounded p-3 bg-white">
      <legend className="float-none w-auto px-2 fs-6 mb-2">Categories</legend>
      <p className="small text-body-secondary mb-2">
        Select one or more; leave all unchecked to show every category.
      </p>
      <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-2">
        {categories.map((name, idx) => (
          <div key={name} className="col">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id={`bookstore-cat-${idx}`}
                value={name}
                checked={selected.has(name)}
                onChange={(e) => onToggle(e.target.value, e.target.checked)}
              />
              <label
                className="form-check-label"
                htmlFor={`bookstore-cat-${idx}`}
              >
                {name}
              </label>
            </div>
          </div>
        ))}
      </div>
    </fieldset>
  );
}
