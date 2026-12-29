
export function createRental(rentals, usuarios, books, inputs, onSuccess) {
    const userId = inputs.userId.value.trim()
    const bookId = inputs.bookId.value.trim()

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

    if (book.quantity <= 0) {
        alert("Esse livro não está disponível!")
        return
    }

    const lateRental = rentals.find(function (rental) {
        return String(rental.userId) === String(user.id) &&
            rental.status === "Atrasado"
    })

    if (lateRental) {
        alert("Resolva seus livros em atraso para conseguir alugar mais livros!")
        return
    }

    const startDate = new Date()
    const dueDate = new Date(startDate)

    dueDate.setDate(dueDate.getDate() + 14)

    const rental = {
        id: Date.now(),
        userId: user.id,
        userName: user.name,
        userCpf: user.cpf,
        bookId: book.id,
        bookName: book.name,
        bookCod: book.cod,
        startDate: formatDate(startDate),
        dueDate: formatDate(dueDate),
        returnDate: null,
        status: "Ativo"
    }

    rentals.push(rental)
    book.quantity--

    saveRentals(rentals)
    saveBooks(books)

    onSuccess()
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
