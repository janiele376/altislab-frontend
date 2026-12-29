
export function filterRentals(rentals, search, status, sort) {
    let filteredRentals = rentals.filter(function (rental) {
        const matchesSearch =
            rental.userName.toLowerCase().includes(search.toLowerCase()) ||
            rental.bookName.toLowerCase().includes(search.toLowerCase())

        const matchesStatus =
            status === "todos" || rental.status === status

        return matchesSearch && matchesStatus
    })

    if (sort === "nome") {
        filteredRentals.sort(function (a, b) {
            return a.userName.localeCompare(b.userName)
        })
    }

    if (sort === "vencimento") {
        filteredRentals.sort(function (a, b) {
            return new Date(a.dueDate) - new Date(b.dueDate)
        })
    }

    if (sort === "recentes") {
        filteredRentals.sort(function (a, b) {
            return b.id - a.id
        })
    }

    return filteredRentals
}

export function showRentals(rentalList, currentPage, itemsPerPage, elements, actions) {
    elements.rentalsList.innerHTML = ""

    let totalPages = Math.ceil(rentalList.length / itemsPerPage)

    if (totalPages === 0) {
        totalPages = 1
    }

    if (currentPage > totalPages) {
        currentPage = totalPages
    }

    const start = (currentPage - 1) * itemsPerPage
    const rentalsPage = rentalList.slice(start, start + itemsPerPage)

    rentalsPage.forEach(function (rental) {
        const rentalRow = document.createElement("div")
        rentalRow.classList.add("container-table")

        const userName = document.createElement("p")
        userName.textContent = rental.userName

        const bookName = document.createElement("p")
        bookName.textContent = rental.bookName

        const startDate = document.createElement("p")
        startDate.textContent = rental.startDate

        const dueDate = document.createElement("p")
        dueDate.textContent = rental.dueDate

        const status = document.createElement("p")
        status.textContent = rental.status
        status.classList.add("status-p")

        const actionContainer = document.createElement("div")
        actionContainer.classList.add("container-btns")

        if (rental.status === "Inativo") {
            actionContainer.appendChild(
                createIconButton("delete.svg", "Excluir aluguel", "btn-delete-rental", function () {
                    actions.delete(rental.id)
                })
            )
        } else {
            actionContainer.appendChild(
                createIconButton("edit.svg", "Editar aluguel", "btn-edit-rental", function () {
                    actions.edit(rental.id)
                })
            )

            actionContainer.appendChild(
                createIconButton("renew.svg", "Renovar aluguel", "btn-renew", function () {
                    actions.renew(rental.id)
                })
            )

            actionContainer.appendChild(
                createIconButton("return.svg", "Devolver livro", "btn-return", function () {
                    actions.return(rental.id)
                })
            )
        }

        rentalRow.append(
            userName,
            bookName,
            startDate,
            dueDate,
            status,
            actionContainer
        )

        elements.rentalsList.appendChild(rentalRow)
    })

    elements.currentPageText.textContent = currentPage
    elements.totalPagesText.textContent = totalPages

    return currentPage
}

function createIconButton(imageName, description, className, onClick) {
    const button = document.createElement("button")
    button.type = "button"
    button.classList.add(className)
    button.title = description
    button.setAttribute("aria-label", description)

    const image = document.createElement("img")
    image.src = `../../imgs/${imageName}`
    image.alt = description

    button.appendChild(image)
    button.addEventListener("click", onClick)

    return button
}
