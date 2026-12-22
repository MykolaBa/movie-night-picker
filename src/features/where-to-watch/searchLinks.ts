interface SearchLink {
  name: string
  url: (title: string) => string
}

// Legal services TMDB has no data for, by country. Each address was checked
// to open that service's search with the title filled in; most services (Apple
// TV, Rakuten, HBO Max) have no such address.
const LINKS: Record<string, SearchLink[]> = {
  UA: [
    {
      name: 'MEGOGO',
      url: title => `https://megogo.net/ua/search-extended?q=${encodeURIComponent(title)}`,
    },
    {
      name: 'SWEET.TV',
      url: title => `https://sweet.tv/search?q=${encodeURIComponent(title)}`,
    },
  ],
}

export function getSearchLinks(region: string, title: string) {
  return (LINKS[region] ?? []).map(({ name, url }) => ({ name, url: url(title) }))
}
