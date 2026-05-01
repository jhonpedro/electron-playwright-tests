interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export const SearchBar = ({ value, onChange }: SearchBarProps): JSX.Element => (
  <input
    type="search"
    className="search-input"
    data-testid="search-input"
    placeholder="Search todos…"
    value={value}
    onChange={(event) => onChange(event.target.value)}
  />
);
