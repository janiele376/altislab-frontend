const usuarios = JSON.parse(localStorage.getItem("usuarios")) || []
const rentals = JSON.parse(localStorage.getItem("rentals")) || []
const books = JSON.parse(localStorage.getItem("books")) || []
const publishers = JSON.parse(localStorage.getItem("publishers")) || []

const situations = {
    ontime: { id: "ontime", label: "EM DIA", tag: "tag-green", color: "#2E7D32" },
    warning: { id: "warning", label: "PERTO DE VENCER", tag: "tag-yellow", color: "#E67E22" },
    late: { id: "late", label: "ATRASADO", tag: "tag-red", color: "#C0392B" }
}

showStatus()
showGlobalCounts()
showMonthlyChart()
showPendingRentals()
showTopRentedBooks()
showPublisherChart()
showLatestRentals()
showMostRentedBook()
showStock()

function getActiveRentals() {
    return rentals
        .filter(function (rental) {
            return rental.status !== "Inativo"
        })
        .sort(function (a, b) {
            return calculateDaysRemaining(a.dueDate) - calculateDaysRemaining(b.dueDate)
        })
}

function showStatus() {
    const active = getActiveRentals()

    const [ontime, warning, late] = Object.values(situations).map(function (situation) {
        return {
            ...situation,
            total: active.filter(function (rental) {
                return getSituation(rental) === situations[situation.id]
            }).length
        }
    })

    document.querySelector("#card-ontime-val").textContent = plural(ontime.total)
    document.querySelector("#card-expiring-val").textContent = plural(warning.total)
    document.querySelector("#card-late-val").textContent = plural(late.total)

    const alertBox = document.querySelector("#admin-alert")

    if (late.total > 0) {
        alertBox.textContent = `Atenção: ${plural(late.total)} em atraso. Entre em contato com os usuários.`
        alertBox.classList.add("late")
    }
    else if (warning.total > 0) {
        alertBox.textContent = `${plural(warning.total)} perto de vencer.`
        alertBox.classList.add("warning")
    }
    else {
        alertBox.textContent = "Nenhuma devolução atrasada ou perto de vencer."
    }

    const legend = document.querySelector("#status-legend")
    let start = 0
    const slices = []

    legend.innerHTML = ""
    document.querySelector("#donut-total").textContent = active.length

    ;[ontime, warning, late].forEach(function (group) {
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

    document.querySelector("#status-donut").style.background = slices.length > 0
        ? `conic-gradient(${slices.join(", ")})`
        : "var(--bg-page, #E9E4DE)"
}

function plural(total) {
    return total === 1 ? "1 Aluguel" : `${total} Aluguéis`
}

function showGlobalCounts() {
    document.querySelector("#global-rentals-count").textContent = rentals.length
    document.querySelector("#global-books-count").textContent = books.length
    document.querySelector("#global-publishers-count").textContent = publishers.length
    document.querySelector("#global-users-count").textContent = usuarios.length
}

function showMonthlyChart() {
    const chart = document.querySelector("#monthly-chart")
    const today = new Date()
    const months = []

    for (let i = 5; i >= 0; i--) {
        const date = new Date(today.getFullYear(), today.getMonth() - i, 1)

        const total = rentals.filter(function (rental) {
            const start = parseDate(rental.startDate)

            return start.getFullYear() === date.getFullYear() &&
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

        column.title = `${month.name}: ${plural(month.total)}`
        fill.style.height = `${(month.total / max) * 100}%`
        track.appendChild(fill)

        column.appendChild(createElement("strong", "", month.total))
        column.appendChild(track)
        column.appendChild(createElement("span", "", month.name))

        chart.appendChild(column)
    })
}

function showPendingRentals() {
    const table = document.querySelector("#pending-table")

    const pending = getActiveRentals().filter(function (rental) {
        return getSituation(rental) !== situations.ontime
    })

    table.innerHTML = ""

    if (pending.length === 0) {
        table.appendChild(createElement("p", "", "Nenhuma pendência"))
        return
    }

    pending.forEach(function (rental) {
        const situation = getSituation(rental)
        const row = createElement("div", "status-row")
        const info = createElement("div", "")

        info.appendChild(createElement("strong", "", `${rental.userName} - ${rental.bookName}`))
        info.appendChild(createElement(
            "p",
            "",
            `Devolução em ${formatDate(rental.dueDate)} (${describeDays(rental.dueDate)})`
        ))

        row.appendChild(info)
        row.appendChild(createElement("span", "status-tag " + situation.tag, situation.label))
        table.appendChild(row)
    })
}

function showBarChart(selector, names) {
    const chart = document.querySelector(selector)
    const totals = {}

    names.forEach(function (name) {
        totals[name] = (totals[name] || 0) + 1
    })

    const top = Object.entries(totals)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)

    chart.innerHTML = ""

    if (top.length === 0) {
        chart.appendChild(createElement("p", "", "Nenhum aluguel computado"))
        return
    }

    top.forEach(function ([name, total]) {
        const item = createElement("div", "")
        const header = createElement("div", "bar-header")
        const fill = createElement("div", "bar-fill")

        item.title = `${name}: ${plural(total)}`
        header.appendChild(createElement("span", "", name))
        header.appendChild(createElement("strong", "", total))
        fill.style.width = `${(total / top[0][1]) * 100}%`

        item.appendChild(header)
        item.appendChild(fill)
        chart.appendChild(item)
    })
}

function showTopRentedBooks() {
    showBarChart("#top-rented-books-list", rentals.map(rental => rental.bookName))
}

function showPublisherChart() {
    showBarChart("#publisher-chart", rentals.map(function (rental) {
        const book = books.find(book => book.id === rental.bookId)

        return (book && book.publisherName) || "Sem editora"
    }))
}

function showLatestRentals() {
    const list = document.querySelector("#latest-rentals-list")

    list.innerHTML = ""

    if (rentals.length === 0) {
        list.appendChild(createElement("li", "", "Nenhum aluguel registrado"))
        return
    }

    rentals.slice()
        .sort((a, b) => b.id - a.id)
        .slice(0, 5)
        .forEach(function (rental) {
            list.appendChild(createElement("li", "", `${rental.bookName} - ${rental.userName}`))
        })
}

function showMostRentedBook() {
    const totals = {}

    rentals.forEach(function (rental) {
        totals[rental.bookId] = (totals[rental.bookId] || 0) + 1
    })

    const top = Object.entries(totals).sort((a, b) => b[1] - a[1])[0]

    if (!top) {
        return
    }

    const book = books.find(book => String(book.id) === top[0])

    if (!book) {
        return
    }

    document.querySelector("#most-rented-title").textContent = book.name

    if (book.image) {
        document.querySelector(".book-cover img").src = book.image
    }
    document.querySelector("#most-rented-publisher").textContent = book.publisherName
    document.querySelector("#most-rented-release").textContent = book.releaseDate
    document.querySelector("#most-rented-quantity").textContent = top[1]
}

function showStock() {
    const list = document.querySelector("#stock-list")

    list.innerHTML = ""

    if (books.length === 0) {
        list.appendChild(createElement("p", "", "Nenhum livro cadastrado"))
        return
    }

    books.slice()
        .sort((a, b) => a.quantity - b.quantity)
        .forEach(function (book) {
            const item = createElement("div", "item-qty")
            const quantity = Number(book.quantity) > 0 ? "qtd. " + book.quantity : "Esgotado"

            item.appendChild(createElement("span", "", book.name))
            item.appendChild(createElement("strong", "", quantity))
            list.appendChild(item)
        })
}

function calculateDaysRemaining(dueDate) {

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    return Math.round((parseDate(dueDate) - today) / (1000 * 60 * 60 * 24))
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