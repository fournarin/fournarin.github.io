// Filters the list on the press pages. Without it, every link is still there.
var form = document.getElementById('filter'), rows = [].slice.call(document.querySelectorAll('li[data-l]'))
var box = form.q, pick = form.l, found = form.querySelector('output'), address = new URLSearchParams(location.search)
var links = [].slice.call(document.querySelectorAll('.side a, .see a, section h2 a, .lang')).map(function (a) { return [a, a.getAttribute('href')] })
function show() {
  var words = box.value.toLowerCase().split(/\s+/).filter(Boolean), on = words.length > 0 || pick.value !== '', n = 0
  document.body.classList.toggle('filtering', on)
  rows.forEach(function (li) {
    var text = li.textContent.toLowerCase()
    var ok = (!pick.value || li.dataset.l === pick.value) && words.every(function (w) { return text.indexOf(w) >= 0 })
    li.hidden = !ok
    if (ok) n++
  })
  document.querySelectorAll('section').forEach(function (s) { s.hidden = on && !s.querySelector('li[data-l]:not([hidden])') })
  document.getElementById('none').hidden = n > 0
  found.textContent = on ? n + ' / ' + rows.length : ''
  var q = new URLSearchParams()
  if (box.value) q.set('q', box.value)
  if (pick.value) q.set('l', pick.value)
  q = q.toString() ? '?' + q : ''
  history.replaceState(null, '', location.pathname + q)
  links.forEach(function (x) { x[0].href = x[1] + q })
}
form.hidden = false
box.value = address.get('q') || ''
pick.value = address.get('l') || ''
if (pick.selectedIndex < 0) pick.value = ''
box.oninput = pick.onchange = show
form.onsubmit = function (e) { e.preventDefault() }
form.onreset = function () { setTimeout(show) }
show()

// gone.json lists the pages that no longer open. Their links open the saved copy.
fetch('/gone.json').then(function (r) { return r.json() }).then(function (gone) {
  rows.forEach(function (li) {
    var all = li.querySelectorAll('a'), link = all[all.length - 1]
    if (!li.dataset.copy || gone.indexOf(link.getAttribute('href')) < 0) return
    all.forEach(function (a) { a.href = li.dataset.copy })
    var small = document.createElement('small')
    small.textContent = document.documentElement.lang === 'th' ? 'หน้าเดิมหายไปแล้ว ลิงก์นี้เปิดสำเนา' : 'The page is gone. This opens a saved copy.'
    li.append(document.createElement('br'), small)
  })
}).catch(function () {})
