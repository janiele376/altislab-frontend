import { createRental } from "./CRUD_rentals/create.js"
import { filterRentals, showRentals } from "./CRUD_rentals/read.js"
import {
    openEditRental,
    editRental,
    openRenewModal,
    renewRental,
    openReturnModal,
    returnRental,
    updateRentalStatus
} from "./CRUD_rentals/update.js"
import { deleteRental } from "./CRUD_rentals/delete.js"

const rentals = JSON.parse(localStorage.getItem("rentals")) || []
const usuarios = JSON.parse(localStorage.getItem("usuarios")) || []
const books = JSON.parse(localStorage.getItem("books")) || []

const elements = {
    rentalsList: document.querySelector("#rentals-list"),
    modal: document.querySelector("#modal"),
    btnOpenModal: document.querySelector("#open-modal"),
    btnCloseModal: document.querySelector("#close-modal"),
    btnSaveRental: document.querySelector("#btn-save-rental"),
    btnCancelCreate: document.querySelector("#cancel-create"),

    userPreview: document.querySelector("#user-preview"),
    bookPreview: document.querySelector("#book-preview"),
    editUserPreview: document.querySelector("#edit-user-preview"),
    editBookPreview: document.querySelector("#edit-book-preview"),

    inputUserId: document.querySelector("#user-id"),
    inputBookId: document.querySelector("#book-id"),
    inputStartDate: document.querySelector("#start-date"),
    inputDueDate: document.querySelector("#due-date"),

    inputSearch: document.querySelector("#input-search"),
    btnSearch: document.querySelector("#btn-search"),

    btnFilter: document.querySelector("#btn-filter"),
    filterDropdown: document.querySelector("#filter-dropdown"),
    filterStatus: document.querySelector("#filter-status"),
    filterSort: document.querySelector("#filter-sort"),
    btnClearFilter: document.querySelector("#btn-clear-filter"),
    btnApplyFilter: document.querySelector("#btn-apply-filter"),

    btnPrev: document.querySelector("#btn-prev"),
    btnNext: document.querySelector("#btn-next"),
    currentPageText: document.querySelector("#current-page"),
    totalPagesText: document.querySelector("#total-pages"),

    modalEdit: document.querySelector("#modal-edit"),
    editUserId: document.querySelector("#edit-user-id"),
    editBookId: document.querySelector("#edit-book-id"),
    editStartDate: document.querySelector("#edit-start-date"),
    editDueDate: document.querySelector("#edit-due-date"),
    btnCloseEdit: document.querySelector("#close-modal-edit"),
    btnCancelEdit: document.querySelector("#cancel-edit"),
    btnConfirmEdit: document.querySelector("#confirm-edit"),

    modalRenew: document.querySelector("#modal-renew"),
    btnCloseRenew: document.querySelector("#close-modal-renew"),
    btnCancelRenew: document.querySelector("#cancel-renew"),
    btnConfirmRenew: document.querySelector("#confirm-renew"),
    renewUserName: document.querySelector("#renew-user-name"),
    renewBookName: document.querySelector("#renew-book-name"),
    renewDate: document.querySelector("#renew-date"),

    modalReturn: document.querySelector("#modal-return"),
    btnCloseReturn: document.querySelector("#close-modal-return"),
    btnCancelReturn: document.querySelector("#cancel-return"),
    btnConfirmReturn: document.querySelector("#confirm-return"),
    returnUserName: document.querySelector("#return-user-name"),
    returnBookName: document.querySelector("#return-book-name"),
    returnDate: document.querySelector("#return-date")
}

let currentPage = 1
let editingRentalId = null
const itemsPerPage = 5

function formatDate(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const day = String(date.getDate()).padStart(2, "0")

    return `${year}-${month}-${day}`
}

function clearInputs() {
    elements.inputUserId.value = ""
    elements.inputBookId.value = ""

    const startDate = new Date()
    const dueDate = new Date(startDate)

    dueDate.setDate(dueDate.getDate() + 14)

    elements.inputStartDate.value = formatDate(startDate)
    elements.inputDueDate.value = formatDate(dueDate)

    updatePreviews()
}

function validDates(startDate, dueDate) {
    if (!startDate || !dueDate) {
        alert("Informe as duas datas!")
        return false
    }

    if (dueDate < startDate) {
        alert("A devolução não pode ser antes do empréstimo!")
        return false
    }

    return true
}

function applyDates(rental, startDate, dueDate) {
    if (!rental) {
        return
    }

    rental.startDate = startDate
    rental.dueDate = dueDate

    if (rental.status !== "Inativo") {
        rental.status = dueDate < formatDate(new Date()) ? "Atrasado" : "Ativo"
    }

    localStorage.setItem("rentals", JSON.stringify(rentals))
}

function suggestDueDate(startInput, dueInput) {
    if (!startInput.value) {
        return
    }

    const date = new Date(startInput.value + "T00:00:00")
    date.setDate(date.getDate() + 14)

    dueInput.value = formatDate(date)
}

function findById(list, id) {
    return list.find(function (item) {
        return Number(item.id) === Number(id)
    })
}

function showPreview(input, preview, list, label) {
    const id = input.value.trim()
    const item = findById(list, id)

    preview.classList.toggle("not-found", id !== "" && !item)

    if (id === "") {
        preview.textContent = ""
    }
    else if (item) {
        preview.textContent = `${label}: ${item.name} - ID ${item.id}`
    }
    else {
        preview.textContent = `${label} não encontrado`
    }
}

function updatePreviews() {
    showPreview(elements.inputUserId, elements.userPreview, usuarios, "Usuário")
    showPreview(elements.inputBookId, elements.bookPreview, books, "Livro")
    showPreview(elements.editUserId, elements.editUserPreview, usuarios, "Usuário")
    showPreview(elements.editBookId, elements.editBookPreview, books, "Livro")
}

function confirmRental(userInput, bookInput) {
    const user = findById(usuarios, userInput.value)
    const book = findById(books, bookInput.value)

    if (!user) {
        alert("Usuário não encontrado!")
        return false
    }

    if (!book) {
        alert("Livro não encontrado!")
        return false
    }

    return confirm(
        `Confirmar o aluguel?\n\nUsuário: ${user.name} - ID ${user.id}\nLivro: ${book.name} - ID ${book.id}`
    )
}

function daysRemaining(dueDate) {
    const today = new Date(formatDate(new Date()) + "T00:00:00")

    return Math.round((new Date(dueDate + "T00:00:00") - today) / (1000 * 60 * 60 * 24))
}

function syncStatus() {
    rentals.forEach(function (rental) {
        if (rental.status !== "Inativo") {
            rental.status = daysRemaining(rental.dueDate) < 0 ? "Atrasado" : "Ativo"
        }
    })

    localStorage.setItem("rentals", JSON.stringify(rentals))
}

function applyStatusColors(pageRentals) {
    const rows = elements.rentalsList.querySelectorAll(".container-table")

    rows.forEach(function (row, index) {
        const rental = pageRentals[index]
        const status = row.querySelector(".status-p")

        if (!rental || !status) {
            return
        }

        let text = "Ativo"
        let color = "status-green"

        if (rental.status === "Inativo") {
            text = "Inativo"
        } else {
            const remainingDays = daysRemaining(rental.dueDate)

            if (remainingDays < 0) {
                text = "Atrasado"
                color = "status-red"
            } else if (remainingDays <= 3) {
                text = "Prestes a vencer"
                color = "status-yellow"
            }
        }

        status.textContent = text

        status.classList.remove(
            "status-green",
            "status-yellow",
            "status-red"
        )

        status.classList.add(color)
    })
}

function saveAndShow() {
    syncStatus()

    const filteredRentals = filterRentals(
        rentals,
        elements.inputSearch.value,
        elements.filterStatus.value,
        elements.filterSort.value
    )

    currentPage = showRentals(
        filteredRentals,
        currentPage,
        itemsPerPage,
        elements,
        {
            edit: function (id) {
                editingRentalId = id
                openEditRental(id, rentals, elements)
                updatePreviews()
            },
            renew: function (id) {
                openRenewModal(id, rentals, elements)
            },
            return: function (id) {
                openReturnModal(id, rentals, elements)
            },
            delete: function (id) {
                deleteRental(id, rentals, saveAndShow)
            }
        }
    )

    applyButtonIcons()

    const start = (currentPage - 1) * itemsPerPage
    applyStatusColors(filteredRentals.slice(start, start + itemsPerPage))
}

const buttonIcons = [
    { match: /return|devol/i, file: "return.svg", label: "Devolver" },
    { match: /renew|renov/i, file: "renew.svg", label: "Renovar" },
    { match: /edit/i, file: "edit.svg", label: "Editar" },
    { match: /delete|exclu/i, file: "delete.svg", label: "Excluir" }
]

function applyButtonIcons() {
    elements.rentalsList.querySelectorAll("button").forEach(function (button) {
        const icon = buttonIcons.find(function (item) {
            return item.match.test(`${button.className} ${button.textContent}`)
        })

        if (!icon) {
            return
        }

        const img = document.createElement("img")
        img.src = "../../imgs/" + icon.file
        img.alt = icon.label

        button.textContent = ""
        button.appendChild(img)
        button.classList.add("btn-icon")
        button.title = icon.label
    })
}

updateRentalStatus(rentals)
saveAndShow()

;[elements.inputUserId, elements.inputBookId, elements.editUserId, elements.editBookId].forEach(function (input) {
    input.addEventListener("input", updatePreviews)
})

elements.inputStartDate.addEventListener("change", function () {
    suggestDueDate(elements.inputStartDate, elements.inputDueDate)
})

elements.editStartDate.addEventListener("change", function () {
    suggestDueDate(elements.editStartDate, elements.editDueDate)
})

elements.btnOpenModal.addEventListener("click", function () {
    clearInputs()
    elements.modal.showModal()
})

elements.btnCloseModal.addEventListener("click", function () {
    elements.modal.close()
})

elements.btnCancelCreate.addEventListener("click", function () {
    clearInputs()
    elements.modal.close()
})

elements.btnSaveRental.addEventListener("click", function () {
    if (
        elements.inputUserId.value.trim() === "" ||
        elements.inputBookId.value.trim() === ""
    ) {
        alert("Informe o ID do usuário e o ID do livro!")
        return
    }

    if (!confirmRental(elements.inputUserId, elements.inputBookId)) {
        return
    }

    const startDate = elements.inputStartDate.value
    const dueDate = elements.inputDueDate.value

    if (!validDates(startDate, dueDate)) {
        return
    }

    createRental(
        rentals,
        usuarios,
        books,
        {
            userId: elements.inputUserId,
            bookId: elements.inputBookId
        },
        function () {
            const newRental = rentals.reduce(function (last, rental) {
                return Number(rental.id) > Number(last.id) ? rental : last
            })

            applyDates(newRental, startDate, dueDate)
            clearInputs()
            elements.modal.close()
            currentPage = 1
            saveAndShow()
        }
    )
})

elements.btnSearch.addEventListener("click", function () {
    currentPage = 1
    saveAndShow()
})

elements.inputSearch.addEventListener("input", function () {
    currentPage = 1
    saveAndShow()
})

elements.btnFilter.addEventListener("click", function () {
    elements.filterDropdown.classList.toggle("active")
})

elements.btnApplyFilter.addEventListener("click", function () {
    currentPage = 1
    saveAndShow()
    elements.filterDropdown.classList.remove("active")
})

elements.btnClearFilter.addEventListener("click", function () {
    elements.filterStatus.value = "todos"
    elements.filterSort.value = "recentes"
    currentPage = 1
    saveAndShow()
})

elements.btnPrev.addEventListener("click", function () {
    if (currentPage > 1) {
        currentPage--
        saveAndShow()
    }
})

elements.btnNext.addEventListener("click", function () {
    const filteredRentals = filterRentals(
        rentals,
        elements.inputSearch.value,
        elements.filterStatus.value,
        elements.filterSort.value
    )

    const totalPages = Math.ceil(filteredRentals.length / itemsPerPage)

    if (currentPage < totalPages) {
        currentPage++
        saveAndShow()
    }
})

elements.btnCloseEdit.addEventListener("click", function () {
    elements.modalEdit.close()
})

elements.btnCancelEdit.addEventListener("click", function () {
    elements.modalEdit.close()
})

elements.btnConfirmEdit.addEventListener("click", function () {
    if (!confirmRental(elements.editUserId, elements.editBookId)) {
        return
    }

    const startDate = elements.editStartDate.value
    const dueDate = elements.editDueDate.value

    if (!validDates(startDate, dueDate)) {
        return
    }

    editRental(rentals, usuarios, books, elements, function () {
        applyDates(findById(rentals, editingRentalId), startDate, dueDate)
        saveAndShow()
    })
})

elements.btnCloseRenew.addEventListener("click", function () {
    elements.modalRenew.close()
})

elements.btnCancelRenew.addEventListener("click", function () {
    elements.modalRenew.close()
})

elements.btnConfirmRenew.addEventListener("click", function () {
    if (!elements.renewDate.value) {
        alert("Informe a nova data de devolução!")
        return
    }

    renewRental(rentals, elements, saveAndShow)
})

elements.btnCloseReturn.addEventListener("click", function () {
    elements.modalReturn.close()
})

elements.btnCancelReturn.addEventListener("click", function () {
    elements.modalReturn.close()
})

elements.btnConfirmReturn.addEventListener("click", function () {
    if (!elements.returnDate.value) {
        alert("Informe a data de devolução!")
        return
    }

    returnRental(rentals, books, elements, saveAndShow)
})