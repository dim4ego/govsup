const fs = require('fs')
const path = require('path')
const { ipcRenderer } = require('electron')

const userPath = ipcRenderer.sendSync('get-user-path')
const budgetFilePath = path.join(userPath, 'budget.json')

const tableBody = document.querySelector("#budgetTable tbody")

function copyBudgetField(button, fieldType) {
  const row = button.closest('tr')
  let value = ''
  
  switch(fieldType) {
    case 'name':
      value = row.querySelector('.name').value
      break
    case 'price':
      value = row.querySelector('.price').value
      break
    case 'qty':
      value = row.querySelector('.qty').value
      break
    case 'attracted':
      value = row.querySelector('.attracted').value
      break
    case 'own':
      value = row.querySelector('.own').value
      break
  }
  
  navigator.clipboard.writeText(value).then(() => {
    // Показываем уведомление об успешном копировании
    const originalText = button.textContent
    button.textContent = 'Скопировано!'
    button.style.background = '#28a745'
    
    setTimeout(() => {
      button.textContent = originalText
      button.style.background = ''
    }, 1500)
  }).catch(err => {
    console.error('Ошибка при копировании:', err)
    alert('Не удалось скопировать значение')
  })
}

function collectData() {
  const rows = []

  document.querySelectorAll("#budgetTable tbody tr").forEach(row => {
    rows.push({
      name: row.querySelector(".name").value,
      price: row.querySelector(".price").value,
      qty: row.querySelector(".qty").value,
      attracted: row.querySelector(".attracted").value,
      own: row.querySelector(".own").value
    })
  })

  return rows
}

function saveBudget() {
  const data = collectData()
  fs.writeFileSync(budgetFilePath, JSON.stringify(data, null, 2))
  alert("Бюджет сохранён")
}

function loadBudget() {
  if (fs.existsSync(budgetFilePath)) {
    const data = JSON.parse(fs.readFileSync(budgetFilePath))
    data.forEach(row => addRow(row))
  }
}

function clearBudget() {
  if (fs.existsSync(budgetFilePath)) {
    fs.unlinkSync(budgetFilePath)
  }
  tableBody.innerHTML = ""
  recalc()
  alert("Сохранённые данные удалены")
}

function addRow(data = {}) {
  const row = document.createElement("tr")

  row.innerHTML = `
    <td>
      <input class="name" value="${data.name || ''}">
      <div class="field-actions">
        <button class="copy-btn" onclick="copyBudgetField(this, 'name')">Скопировать</button>
      </div>
    </td>
    <td>
      <input class="price" type="number" value="${data.price || 0}">
      <div class="field-actions">
        <button class="copy-btn" onclick="copyBudgetField(this, 'price')">Скопировать</button>
      </div>
    </td>
    <td>
      <input class="qty" type="number" value="${data.qty || 0}">
      <div class="field-actions">
        <button class="copy-btn" onclick="copyBudgetField(this, 'qty')">Скопировать</button>
      </div>
    </td>
    <td class="sum">0</td>
    <td>
      <input class="attracted" type="number" value="${data.attracted || 0}">
      <div class="field-actions">
        <button class="copy-btn" onclick="copyBudgetField(this, 'attracted')">Скопировать</button>
      </div>
    </td>
    <td>
      <input class="own" type="number" value="${data.own || 0}">
      <div class="field-actions">
        <button class="copy-btn" onclick="copyBudgetField(this, 'own')">Скопировать</button>
      </div>
    </td>
    <td class="request">0</td>
    <td><button class="deleteRow">X</button></td>
  `

  tableBody.appendChild(row)

  row.querySelectorAll("input").forEach(input => {
    input.addEventListener("input", recalc)
  })

  row.querySelector(".deleteRow").addEventListener("click", () => {
    row.remove()
    recalc()
  })

  recalc()
}

function recalc() {
  let total = 0
  let cofin = 0
  let request = 0

  document.querySelectorAll("#budgetTable tbody tr").forEach(row => {
    const price = Number(row.querySelector(".price").value) || 0
    const qty = Number(row.querySelector(".qty").value) || 0
    const attracted = Number(row.querySelector(".attracted").value) || 0
    const own = Number(row.querySelector(".own").value) || 0

    const sum = price * qty
    row.querySelector(".sum").innerText = sum

    const req = sum - (attracted + own)
    row.querySelector(".request").innerText = req

    total += sum
    cofin += attracted + own
    request += req
  })

  document.getElementById("totalSum").innerText = total
  document.getElementById("totalCofin").innerText = cofin
  document.getElementById("totalRequest").innerText = request
}

document.getElementById("addRow").addEventListener("click", () => addRow())
document.getElementById("saveBudget").addEventListener("click", saveBudget)
document.getElementById("clearBudget").addEventListener("click", clearBudget)

window.addEventListener("DOMContentLoaded", loadBudget)