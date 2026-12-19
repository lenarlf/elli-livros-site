const i18n = window.ElliI18n
const heroImage = document.getElementById('hero-product-image')
const heroFrame = document.querySelector('.hero-book')
const heroButtons = document.querySelectorAll('[data-hero-button]')

function updateHeroAlt() {
  const active = document.querySelector('[data-hero-button][aria-pressed="true"]')
  if (active) heroImage.alt = i18n.t(active.dataset.alt)
}

heroButtons.forEach((button) => {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return
    heroButtons.forEach((item) => {
      const active = item === button
      item.classList.toggle('is-active', active)
      item.setAttribute('aria-pressed', String(active))
    })
    heroFrame.classList.add('is-changing')
    heroImage.src = button.dataset.image
    updateHeroAlt()
    const reveal = () => heroFrame.classList.remove('is-changing')
    if (heroImage.complete) reveal()
    else heroImage.addEventListener('load', reveal, { once: true })
  })
})

const bookVideo = document.getElementById('book-video')
const sceneTitle = document.getElementById('scene-title')
const sceneText = document.getElementById('scene-text')
document.querySelectorAll('[data-video-button]').forEach((button) => {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return
    bookVideo.pause()
    bookVideo.src = button.dataset.video
    bookVideo.poster = button.dataset.poster
    bookVideo.load()
    document.querySelectorAll('[data-video-button]').forEach((item) => {
      const active = item === button
      item.classList.toggle('is-active', active)
      item.setAttribute('aria-pressed', String(active))
    })
    updateScene()
  })
})

const menuDialog = document.getElementById('menu-dialog')
const orderDialog = document.getElementById('order-dialog')
const infoDialog = document.getElementById('info-dialog')
document.getElementById('open-menu').addEventListener('click', () => menuDialog.showModal())
menuDialog.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => menuDialog.close()))
document.querySelectorAll('[data-close-dialog]').forEach((button) => {
  button.addEventListener('click', () => button.closest('dialog').close())
})
document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close()
  })
})
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return
  const openDialog = document.querySelector('dialog[open]')
  if (openDialog) openDialog.close()
})

const formatPrices = { A5: 16500, A4: 23000 }
const formatDimensions = { A5: '14,8 × 21 cm', A4: '21 × 29,7 cm' }
const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const giftDate = document.getElementById('gift-date')
const orderLink = document.getElementById('whatsapp-order')
const now = new Date()
giftDate.min = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().split('T')[0]

function selectedFormat() {
  return document.querySelector('input[name="format"]:checked').value
}

function updateOrder() {
  const format = selectedFormat()
  const price = money.format(formatPrices[format] / 100)
  const russian = i18n.language === 'ru'
  document.getElementById('summary-label').textContent = russian ? `Книга ${format}, обычная цена` : `Livro ${format}, preço regular`
  document.getElementById('summary-price').textContent = price
  orderLink.setAttribute('aria-label', russian ? `Продолжить заказ книги ${format} в WhatsApp` : `Continuar encomenda do livro ${format} no WhatsApp`)
  const lines = russian ? [
    'Здравствуйте! Хочу заказать персонализированную книгу Elli Livros.',
    '',
    'Модель: Lilac',
    `Формат: ${format} (${formatDimensions[format]})`,
    `Обычная цена: ${price}`,
  ] : [
    'Olá! Quero encomendar um livro personalizado Elli Livros.',
    '',
    'Modelo: Lilac',
    `Formato: ${format} (${formatDimensions[format]})`,
    `Preço regular: ${price}`,
  ]
  if (giftDate.value) {
    const [year, month, day] = giftDate.value.split('-')
    lines.push(`${russian ? 'Желаемая дата' : 'Data especial desejada'}: ${day}/${month}/${year}`)
  }
  lines.push('', russian
    ? 'Подтвердите, пожалуйста, доступность, сроки, доставку и условия оплаты.'
    : 'Podem confirmar disponibilidade, prazo, frete e condições de pagamento?')
  orderLink.href = `https://wa.me/5513920033921?text=${encodeURIComponent(lines.join('\n'))}`
}

document.querySelectorAll('input[name="format"]').forEach((input) => input.addEventListener('change', updateOrder))
giftDate.addEventListener('change', updateOrder)
document.getElementById('order-form').addEventListener('submit', (event) => event.preventDefault())
document.querySelectorAll('[data-open-order]').forEach((button) => {
  button.addEventListener('click', () => {
    if (menuDialog.open) menuDialog.close()
    const format = button.dataset.format || 'A5'
    document.querySelector(`input[name="format"][value="${format}"]`).checked = true
    updateOrder()
    orderDialog.showModal()
  })
})

const infoContent = {
  privacy: {
    title: 'Privacidade',
    description: 'Como este site e a encomenda tratam seus dados.',
    copy: '<p>Este site não possui cadastro, pagamento, upload de fotos ou ferramentas de análise. As escolhas feitas na janela de encomenda são usadas apenas para montar a mensagem no seu dispositivo.</p><p>Ao continuar, você abre o WhatsApp e decide se deseja enviar a mensagem à Elli Livros. Fotos e informações da criança devem ser compartilhadas pelo responsável, apenas pelo canal combinado para a encomenda.</p><p>A autorização para criar o livro não é uma autorização de divulgação. Imagens só devem ser usadas em portfólio ou publicidade com permissão específica do responsável.</p>',
  },
  purchase: {
    title: 'Informações de compra',
    description: 'Condições gerais confirmadas antes de cada encomenda.',
    copy: '<p>Cada livro é personalizado e produzido sob encomenda. Modelo, formato, composição, personalização da capa e personagem são alinhados antes da produção.</p><p>A produção costuma levar de 2 a 4 dias úteis. A entrega tem estimativa separada de 3 a 7 dias úteis, conforme CEP e serviço de envio. Datas especiais precisam ser informadas antes da confirmação.</p><p>O pagamento é realizado por Pix no atendimento, em condições combinadas antes da finalização. Este site não processa pagamentos.</p><p>O produto contém peças pequenas e removíveis. Consulte as orientações de faixa etária e uso antes da compra. Para cancelamento, devolução ou atendimento pós-venda, fale com a Elli Livros para consultar as condições aplicáveis à encomenda.</p>',
  },
}
const infoContentRu = {
  privacy: {
    title: 'Конфиденциальность',
    description: 'Как сайт и процесс заказа обрабатывают ваши данные.',
    copy: '<p>На сайте нет регистрации, оплаты, загрузки фотографий и аналитики. Параметры, выбранные в окне заказа, используются только для формирования сообщения на вашем устройстве.</p><p>После перехода в WhatsApp вы сами решаете, отправлять ли сообщение Elli Livros. Фотографии и информацию о ребёнке передаёт только законный представитель и исключительно в согласованном для заказа канале.</p><p>Разрешение на создание книги не означает разрешение на публикацию. Использовать изображения в портфолио или рекламе можно только с отдельного разрешения представителя ребёнка.</p>',
  },
  purchase: {
    title: 'Условия покупки',
    description: 'Общие условия подтверждаются перед каждым заказом.',
    copy: '<p>Каждая книга персонализируется и изготавливается на заказ. Модель, формат, комплектация, оформление обложки и персонаж согласуются до производства.</p><p>Изготовление обычно занимает 2–4 рабочих дня. Доставка оценивается отдельно в 3–7 рабочих дней в зависимости от индекса и службы отправки. Если книга нужна к особой дате, сообщите об этом до подтверждения заказа.</p><p>Оплата проходит через Pix при общении, на условиях, согласованных до оформления. Сайт не принимает платежи.</p><p>Изделие содержит мелкие съёмные детали. Перед покупкой ознакомьтесь с возрастными рекомендациями и правилами использования. По вопросам отмены, возврата и послепродажного обслуживания свяжитесь с Elli Livros, чтобы уточнить условия для вашего заказа.</p>',
  },
}
let activeInfo = null
function renderInfo() {
  if (!activeInfo) return
  const content = (i18n.language === 'ru' ? infoContentRu : infoContent)[activeInfo]
  document.getElementById('info-title').textContent = content.title
  document.getElementById('info-description').textContent = content.description
  document.getElementById('info-copy').innerHTML = content.copy
}
document.querySelectorAll('[data-info]').forEach((button) => {
  button.addEventListener('click', () => {
    activeInfo = button.dataset.info
    renderInfo()
    infoDialog.showModal()
  })
})
function updateScene() {
  const activeScene = document.querySelector('[data-video-button][aria-pressed="true"]')
  if (!activeScene) return
  sceneTitle.textContent = i18n.t(activeScene.dataset.title)
  sceneText.textContent = i18n.t(activeScene.dataset.text)
  bookVideo.setAttribute('aria-label', `${i18n.language === 'ru' ? 'Видео' : 'Vídeo'}: ${i18n.t(activeScene.dataset.title)}`)
}
window.addEventListener('elli:languagechange', () => {
  updateHeroAlt()
  updateScene()
  updateOrder()
  renderInfo()
})

updateHeroAlt()
updateScene()
updateOrder()
