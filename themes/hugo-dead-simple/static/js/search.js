// Client-side search. The index (/index.json) is only downloaded when a query is run.
(function () {
  const script = document.currentScript
  const indexURL = (script && script.dataset.index) || '/index.json'
  const searchResults = document.getElementById('results')
  const query = new URLSearchParams(window.location.search).get('query')
  if (!query || !searchResults) return

  const input = document.getElementById('search-input')
  if (input) input.value = query

  function esc (s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  }

  function display (results, store) {
    if (!results.length) {
      searchResults.textContent = 'No results found.'
      return
    }
    searchResults.innerHTML = results.map(r => {
      const item = store[r.ref]
      return '<li><p><a href="' + esc(item.permalink) + '">' + esc(item.title) + '</a></p>' +
        '<p>' + esc((item.contents || '').substring(0, 150)) + '...</p></li>'
    }).join('')
  }

  searchResults.textContent = 'Searching...'
  fetch(indexURL)
    .then(r => r.json())
    .then(pages => {
      const store = {}
      pages.forEach(p => { store[p.permalink] = p })
      const idx = lunr(function () {
        this.ref('permalink')
        this.field('title', { boost: 15 })
        this.field('tags', { boost: 5 })
        this.field('contents', { boost: 10 })
        pages.forEach(p => this.add({
          permalink: p.permalink,
          title: p.title,
          tags: (p.tags || []).join(' '),
          contents: p.contents
        }))
      })
      let results
      try { results = idx.search(query) } catch (e) { results = idx.search(query.replace(/[:~^+\-*]/g, ' ')) }
      display(results, store)
    })
    .catch(() => { searchResults.textContent = 'Search is unavailable right now.' })
})()
