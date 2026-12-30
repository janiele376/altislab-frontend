const usuarios = JSON.parse(localStorage.getItem("usuarios")) || []
const rentals = JSON.parse(localStorage.getItem("rentals")) || []
const books = JSON.parse(localStorage.getItem("books")) || []

const userLoggedId = Number(localStorage.getItem("userLoggedId"))

let tenantLoggedName = document.querySelector("#tenant-logged-name")
let profilePhoto = document.querySelector(".img-user")

let latestRentalsList = document.querySelector("#tenant-latest-rentals")
let statusTable = document.querySelector("#tenant-status-table")
let availableBooksList = document.querySelector("#available-books-list")

let mostRentedTitle = document.querySelector("#most-rented-title")
let mostRentedPublisher = document.querySelector("#most-rented-publisher")
let mostRentedRelease = document.querySelector("#most-rented-release")
let mostRentedQuantity = document.querySelector("#most-rented-quantity")

const situations = {
    ontime: { label: "EM DIA", tag: "tag-green", color: "#2E7D32" },
    warning: { label: "PERTO DE VENCER", tag: "tag-yellow", color: "#E67E22" },
    late: { label: "ATRASADO", tag: "tag-red", color: "#C0392B" }
}

const userLogged = usuarios.find(function (user) {
    return user.id === userLoggedId
})

if (!userLogged) {
    window.location.href = "../index.html"
}
else {
    loadUser()
    showSummary()
    showMonthlyChart()
    showLatestRentals()
    showRentalStatus()
    showAvailableBooks()
    showPopularBooks()
    showMostRentedBook()
}

function loadUser() {

    tenantLoggedName.textContent = userLogged.name.trim().split(/\s+/)[0]

    if (userLogged.photoProfile) {
        profilePhoto.src = userLogged.photoProfile
    }
    else {
        profilePhoto.src = "../../imgs/user.svg"
    }
}

function showLatestRentals() {

    latestRentalsList.innerHTML = ""

    let userRentals = rentals.filter(function (rental) {
        return rental.userId === userLoggedId
    })

    if (userRentals.length === 0) {

        let item = document.createElement("li")
        item.textContent = "Nenhum aluguel realizado"

        latestRentalsList.appendChild(item)

        return
    }

    userRentals.sort(function (a, b) {
        return b.id - a.id
    })

    let latestRentals = userRentals.slice(0, 5)

    latestRentals.forEach(function (rental) {

        let item = document.createElement("li")

        item.textContent =
            rental.bookName + " - " + formatDate(rental.startDate)

        latestRentalsList.appendChild(item)
    })
}

function showRentalStatus() {

    statusTable.innerHTML = ""

    const activeRentals = getActiveRentals()

    if (activeRentals.length === 0) {
        statusTable.appendChild(createElement("p", "", "Nenhum aluguel ativo"))
        return
    }

    activeRentals.forEach(function (rental) {
        const situation = getSituation(rental)

        const row = createElement("div", "status-row")
        const info = createElement("div", "")

        info.appendChild(createElement("strong", "", rental.bookName))
        info.appendChild(createElement(
            "p",
            "",
            `Devolver em ${formatDate(rental.dueDate)} (${describeDays(rental.dueDate)})`
        ))

        row.appendChild(info)
        row.appendChild(createElement("span", "status-tag " + situation.tag, situation.label))

        statusTable.appendChild(row)
    })
}

function showAvailableBooks() {

    availableBooksList.innerHTML = ""

    let availableBooks = books.filter(function (book) {
        return book.quantity > 0
    })

    if (availableBooks.length === 0) {

        let item = document.createElement("div")
        item.classList.add("item-qty")

        let name = document.createElement("span")
        name.textContent = "Nenhum livro disponível"

        let quantity = document.createElement("span")
        quantity.textContent = "qtd. 0"

        item.appendChild(name)
        item.appendChild(quantity)

        availableBooksList.appendChild(item)

        return
    }

    availableBooks.forEach(function (book) {

        let item = document.createElement("div")
        item.classList.add("item-qty")

        let name = document.createElement("span")
        name.textContent = book.name

        let quantity = document.createElement("span")
        quantity.textContent = "qtd. " + book.quantity

        item.appendChild(name)
        item.appendChild(quantity)

        availableBooksList.appendChild(item)
    })
}

function showMostRentedBook() {

    if (rentals.length === 0) {
        return
    }

    let rentedBooks = []

    rentals.forEach(function (rental) {

        let bookExists = rentedBooks.find(function (book) {
            return book.bookId === rental.bookId
        })

        if (bookExists) {
            bookExists.quantity++
        }
        else {
            rentedBooks.push({
                bookId: rental.bookId,
                quantity: 1
            })
        }
    })

    rentedBooks.sort(function (a, b) {
        return b.quantity - a.quantity
    })

    let mostRented = rentedBooks[0]

    let book = books.find(function (book) {
        return book.id === mostRented.bookId
    })

    if (!book) {
        return
    }

    mostRentedTitle.textContent = book.name

    if (book.image) {
        document.querySelector(".book-cover img").src = book.image
    }
    mostRentedPublisher.textContent = book.publisherName
    mostRentedRelease.textContent = book.releaseDate
    mostRentedQuantity.textContent = mostRented.quantity
}

function calculateDaysRemaining(dueDate) {

    // compara só as datas, sem considerar o horário
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    return Math.round((parseDate(dueDate) - today) / (1000 * 60 * 60 * 24))
}

function getActiveRentals() {
    return rentals
        .filter(function (rental) {
            return rental.userId === userLoggedId && rental.status !== "Inativo"
        })
        .sort(function (a, b) {
            // quem vence primeiro aparece primeiro
            return calculateDaysRemaining(a.dueDate) - calculateDaysRemaining(b.dueDate)
        })
}

function getSituation(rental) {
    const days = calculateDaysRemaining(rental.dueDate)

    if (days < 0) {
        return situations.late
    }

    if (days <= 3) {
        return situations.warning
    }

    return situations.ontime
}

function describeDays(dueDate) {
    const days = calculateDaysRemaining(dueDate)
    const word = Math.abs(days) === 1 ? "dia" : "dias"

    if (days < 0) {
        return `atrasado há ${-days} ${word}`
    }

    if (days === 0) {
        return "vence hoje"
    }

    return `faltam ${days} ${word}`
}

// cria um elemento com classe e texto (textContent evita injeção de HTML)
function createElement(tag, className, text) {
    const element = document.createElement(tag)

    if (className) {
        element.className = className
    }

    if (text !== undefined) {
        element.textContent = text
    }

    return element
}

// cartões de resumo, próxima devolução e gráfico de rosca
function showSummary() {
    const active = getActiveRentals()

    const groups = Object.values(situations).map(function (situation) {
        return {
            ...situation,
            total: active.filter(function (rental) {
                return getSituation(rental) === situation
            }).length
        }
    })

    document.querySelector("#stat-active").textContent = active.length
    document.querySelector("#stat-warning").textContent = groups[1].total
    document.querySelector("#stat-late").textContent = groups[2].total
    document.querySelector("#stat-total").textContent = rentals.filter(function (rental) {
        return rental.userId === userLoggedId
    }).length

    const nextDue = document.querySelector("#next-due")

    if (active.length === 0) {
        nextDue.textContent = "Você não tem devoluções pendentes. Que tal escolher um novo livro?"
    }
    else {
        const first = active[0]
        const situation = getSituation(first)

        nextDue.textContent = `Próxima devolução: ${first.bookName}, ${formatDate(first.dueDate)} (${describeDays(first.dueDate)})`

        if (situation === situations.late) {
            nextDue.classList.add("late")
        }
        else if (situation === situations.warning) {
            nextDue.classList.add("warning")
        }
    }

    const donut = document.querySelector("#status-donut")
    const legend = document.querySelector("#status-legend")

    document.querySelector("#donut-total").textContent = active.length
    legend.innerHTML = ""

    let start = 0
    const slices = []

    groups.forEach(function (group) {
        const item = createElement("li", "")
        const color = createElement("span", "legend-color")

        color.style.backgroundColor = group.color

        item.appendChild(color)
        item.appendChild(createElement("span", "", `${group.label}: ${group.total}`))
        legend.appendChild(item)

        if (group.total > 0) {
            const end = start + (group.total / active.length) * 100
            slices.push(`${group.color} ${start}% ${end}%`)
            start = end
        }
    })

    donut.style.background = slices.length > 0
        ? `conic-gradient(${slices.join(", ")})`
        : "var(--bg-page, #E9E4DE)"
}

function showMonthlyChart() {
    const chart = document.querySelector("#monthly-chart")
    const today = new Date()
    const months = []

    for (let i = 5; i >= 0; i--) {
        const date = new Date(today.getFullYear(), today.getMonth() - i, 1)

        const total = rentals.filter(function (rental) {
            const start = parseDate(rental.startDate)

            return rental.userId === userLoggedId &&
                start.getFullYear() === date.getFullYear() &&
                start.getMonth() === date.getMonth()
        }).length

        months.push({
            name: date.toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""),
            total: total
        })
    }

    const max = Math.max(1, ...months.map(month => month.total))

    chart.innerHTML = ""

    months.forEach(function (month) {
        const column = createElement("div", "column")
        const track = createElement("div", "column-track")
        const fill = createElement("div", "column-fill")

        column.title = `${month.name}: ${month.total} aluguel(éis)`
        fill.style.height = `${(month.total / max) * 100}%`
        track.appendChild(fill)

        column.appendChild(createElement("strong", "", month.total))
        column.appendChild(track)
        column.appendChild(createElement("span", "", month.name))

        chart.appendChild(column)
    })
}

// os 5 livros mais alugados por todos os usuários
function showPopularBooks() {
    const chart = document.querySelector("#popular-chart")
    const totals = {}

    rentals.forEach(function (rental) {
        totals[rental.bookName] = (totals[rental.bookName] || 0) + 1
    })

    const top = Object.entries(totals)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)

    chart.innerHTML = ""

    if (top.length === 0) {
        chart.appendChild(createElement("p", "", "Nenhum aluguel realizado"))
        return
    }

    top.forEach(function ([name, total]) {
        const item = createElement("div", "")
        const header = createElement("div", "bar-header")
        const fill = createElement("div", "bar-fill")

        item.title = `${name}: ${total} aluguel(éis)`
        header.appendChild(createElement("span", "", name))
        header.appendChild(createElement("strong", "", total))
        fill.style.width = `${(total / top[0][1]) * 100}%`

        item.appendChild(header)
        item.appendChild(fill)
        chart.appendChild(item)
    })
}

// aceita datas "AAAA-MM-DD" e "DD/MM/AAAA"
function parseDate(value) {
    const text = String(value || "")

    if (text.includes("/")) {
        const [day, month, year] = text.split("/").map(Number)
        return new Date(year, month - 1, day)
    }

    return new Date(text.slice(0, 10) + "T00:00:00")
}

function formatDate(value) {
    const date = parseDate(value)

    return isNaN(date) ? "-" : date.toLocaleDateString("pt-BR")
}