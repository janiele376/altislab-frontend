
export function openEditRental(id, rentals, elements) {
    const rental = rentals.find(function (rental) {
        return rental.id === id
    })

    if (!rental || rental.status === "Inativo") {
        return
    }

    elements.editUserId.value = rental.userId
    elements.editBookId.value = rental.bookId
    elements.editStartDate.value = rental.startDate
    elements.editDueDate.value = rental.dueDate

    elements.editDueDate.readOnly = true

    elements.editStartDate.onchange = function () {
        if (!elements.editStartDate.value) {
            elements.editDueDate.value = ""
            return
        }

        const startDate = new Date(elements.editStartDate.value + "T00:00:00")
        startDate.setDate(startDate.getDate() + 14)

        elements.editDueDate.value = formatDate(startDate)
    }

    elements.selectedRentalId = id
    elements.modalEdit.showModal()
}

export function editRental(rentals, usuarios, books, elements, onSuccess) {
    const rental = rentals.find(function (rental) {
        return rental.id === elements.selectedRentalId
    })

    if (!rental || rental.status === "Inativo") {
        return
    }

    const userId = elements.editUserId.value.trim()
    const bookId = elements.editBookId.value.trim()

    const user = usuarios.find(function (user) {
        return String(user.id) === userId
    })

    if (!user) {
        alert("Usuário não encontrado!")
        return
    }

    const book = books.find(function (book) {
        return String(book.id) === bookId
    })

    if (!book) {
        alert("Livro não encontrado!")
        return
    }

    if (!elements.editStartDate.value) {
        alert("Informe a data de início!")
        return
    }

    const lateRental = rentals.find(function (item) {
        return item.id !== rental.id &&
            String(item.userId) === String(user.id) &&
            item.status === "Atrasado"
    })

    if (lateRental) {
        alert("Esse usuário possui um aluguel atrasado!")
        return
    }

    const oldBook = books.find(function (item) {
        return String(item.id) === String(rental.bookId)
    })

    const newBook = String(book.id) !== String(rental.bookId)

    if (newBook && book.quantity <= 0) {
        alert("Esse livro não está disponível!")
        return
    }

    if (newBook && !oldBook) {
        alert("Não foi possível localizar o livro do aluguel atual!")
        return
    }

    const startDate = new Date(elements.editStartDate.value + "T00:00:00")
    const dueDate = new Date(startDate)

    dueDate.setDate(dueDate.getDate() + 14)

    if (newBook) {
        oldBook.quantity++
        book.quantity--
    }

    rental.userId = user.id
    rental.userName = user.name
    rental.userCpf = user.cpf
    rental.bookId = book.id
    rental.bookName = book.name
    rental.bookCod = book.cod
    rental.startDate = elements.editStartDate.value
    rental.dueDate = formatDate(dueDate)

    updateStatus(rental)

    saveRentals(rentals)
    saveBooks(books)

    elements.selectedRentalId = null
    elements.modalEdit.close()

    onSuccess()
}

export function openRenewModal(id, rentals, elements) {
    const rental = rentals.find(function (rental) {
        return rental.id === id
    })

    if (!rental || rental.status === "Inativo") {
        return
    }

    elements.selectedRentalId = id
    elements.renewUserName.textContent = rental.userName
    elements.renewBookName.textContent = rental.bookName

    const currentDueDate = new Date(rental.dueDate + "T00:00:00")
    currentDueDate.setDate(currentDueDate.getDate() + 14)

    elements.renewDate.value = formatDate(currentDueDate)
    elements.renewDate.min = formatDate(new Date())

    elements.modalRenew.showModal()
}

export function renewRental(rentals, elements, onSuccess) {
    const rental = rentals.find(function (rental) {
        return rental.id === elements.selectedRentalId
    })

    if (!rental || rental.status === "Inativo") {
        return
    }

    const newDueDate = elements.renewDate.value

    if (!newDueDate) {
        alert("Informe a nova data de devolução!")
        return
    }

    if (newDueDate < formatDate(new Date())) {
        alert("A nova data de devolução não pode ser anterior à data atual!")
        return
    }

    if (newDueDate <= rental.dueDate) {
        alert("A nova data deve ser posterior à previsão atual!")
        return
    }

    rental.dueDate = newDueDate
    updateStatus(rental)

    saveRentals(rentals)

    elements.selectedRentalId = null
    elements.modalRenew.close()

    onSuccess()
}

export function openReturnModal(id, rentals, elements) {
    const rental = rentals.find(function (rental) {
        return rental.id === id
    })

    if (!rental || rental.status === "Inativo") {
        return
    }

    elements.selectedRentalId = id
    elements.returnUserName.textContent = rental.userName
    elements.returnBookName.textContent = rental.bookName
    elements.returnDate.value = formatDate(new Date())

    elements.modalReturn.showModal()
}

export function returnRental(rentals, books, elements, onSuccess) {
    const rental = rentals.find(function (rental) {
        return rental.id === elements.selectedRentalId
    })

    if (!rental || rental.status === "Inativo") {
        return
    }

    if (!elements.returnDate.value) {
        alert("Informe a data de devolução!")
        return
    }

    const book = books.find(function (book) {
        return String(book.id) === String(rental.bookId)
    })

    if (!book) {
        alert("Não foi possível localizar o livro deste aluguel!")
        return
    }

    rental.returnDate = elements.returnDate.value
    rental.status = "Inativo"

    book.quantity++

    saveRentals(rentals)
    saveBooks(books)

    elements.selectedRentalId = null
    elements.modalReturn.close()

    onSuccess()
}

export function updateRentalStatus(rentals) {
    const today = formatDate(new Date())

    rentals.forEach(function (rental) {
        if (rental.status !== "Inativo") {
            rental.status = rental.dueDate < today ? "Atrasado" : "Ativo"
        }
    })

    saveRentals(rentals)
}

function updateStatus(rental) {
    const today = formatDate(new Date())

    rental.status = rental.dueDate < today ? "Atrasado" : "Ativo"
}

function formatDate(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const day = String(date.getDate()).padStart(2, "0")

    return `${year}-${month}-${day}`
}

function saveRentals(rentals) {
    localStorage.setItem("rentals", JSON.stringify(rentals))
}

function saveBooks(books) {
    localStorage.setItem("books", JSON.stringify(books))
}
