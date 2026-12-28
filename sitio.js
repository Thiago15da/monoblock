const menu = document.querySelector('.menu')
const nav = document.querySelector('nav')
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', nav.classList.toggle('open'))
})
const cover = document.querySelector('#cover')
if (cover) {
  const slides = [
    ['foto-catalogo-descarga.webp', 'Pavers de color', 'Sendero de pavers entre jardines'],
    ['foto-ladrillos.webp', 'Ladrillos de diseño', 'Muro de ladrillos a la vista'],
    ['foto-pavers2.webp', 'Accesos vehiculares', 'Entrada de vivienda con pavers']
  ]
  let index = 0
  document.querySelectorAll('.controls button').forEach((button, direction) => {
    button.addEventListener('click', () => {
      index = (index + (direction ? 1 : -1) + slides.length) % slides.length
      const [photo, caption, alt] = slides[index]
      cover.src = 'img/' + photo
      cover.alt = alt
      document.querySelector('#caption').textContent = caption
    })
  })
}
const params = new URLSearchParams(location.search)
const attribution = new URLSearchParams()
for (const key of ['utm_source','utm_medium','utm_campaign']) {
  const value = params.get(key)
  if (value) attribution.set(key, value.slice(0,80).replace(/[\r\n]/g,' '))
}
for (const link of document.querySelectorAll('a[href]')) {
  const url = new URL(link.href)
  if (url.protocol !== location.protocol || !url.pathname.endsWith('.html')) continue
  attribution.forEach((value,key) => url.searchParams.set(key,value))
  if (url.pathname.endsWith('/contacto.html') && !url.searchParams.has('linea')) {
    url.searchParams.set('linea',location.pathname.split('/').pop().replace('.html',''))
  }
  link.href = url.href
}
const form = document.querySelector('form')
if (form) {
  const fields = form.elements
  const line = params.get('linea')
  const product = params.get('producto') || ({pavers:'Pavers',ladrillos:'Ladrillos de diseño','obra-gris':'Obra gris'}[line] || '')
  fields.producto.value = /^Pavers · |^Paver /.test(product) ? 'Pavers' : product
  if (/^Pavers · /.test(product)) fields.acabado.value = product.slice(9)
  if (/^Paver /.test(product)) fields.formato.value = product.slice(6)
  const options = document.querySelector('#paver-options')
  const review = document.querySelector('#review')
  form.addEventListener('input', () => { review.hidden = true })
  fields.producto.addEventListener('input', updateType)
  fields.tipo.value = params.get('tipo') === 'gris' || line === 'obra-gris' ? 'gris' : 'proyecto'
  function updateType() {
    const gray = fields.tipo.value === 'gris'
    options.hidden = gray || !/^paver/i.test(fields.producto.value.trim())
    options.disabled = options.hidden
    fields.cantidad.required = gray
    fields.cantidad.type = gray ? 'text' : 'number'
    if (!gray) {
      fields.cantidad.min = '0.01'
      fields.cantidad.step = 'any'
    }
    document.querySelector('#project').hidden = gray
    fields.obra.disabled = gray
    document.querySelector('#quantity').textContent = gray ? 'Cantidad y unidad' : 'Superficie estimada (m²)'
    fields.cantidad.placeholder = gray ? 'Ej. 500 unidades' : 'Ej. 120'
  }
  fields.tipo.addEventListener('change', updateType)
  updateType()
  form.addEventListener('submit', event => {
    event.preventDefault()
    const data = new FormData(form)
    const gray = data.get('tipo') === 'gris'
    const message = [
      'Hola, soy ' + data.get('nombre') + '. Quisiera cotizar ' + (gray ? 'un pedido de obra gris.' : 'un proyecto de diseño.'),
      'Producto: ' + data.get('producto'),
      'Ciudad: ' + data.get('ciudad')
    ]
    for (const [field, label] of [['formato','Formato'],['acabado','Acabado'],['uso','Uso']]) {
      if (data.get(field)) message.push(label + ': ' + data.get(field))
    }
    if (data.get('obra')) message.push('Obra: ' + data.get('obra'))
    if (data.get('cantidad')) message.push(gray ? 'Cantidad: ' + data.get('cantidad') : 'Superficie: ' + data.get('cantidad') + ' m²')
    if (data.get('detalle')) message.push(data.get('detalle'))
    const origin = ['utm_source','utm_medium','utm_campaign'].map(key => attribution.get(key)).filter(Boolean)
    if (origin.length) message.push('Referencia: ' + origin.join(' / '))
    const text = message.join('\n')
    document.querySelector('#message').textContent = text
    document.querySelector('#send').href = 'https://wa.me/595972250018?text=' + encodeURIComponent(text)
    review.hidden = false
    review.scrollIntoView({block:'nearest'})
  })
}
