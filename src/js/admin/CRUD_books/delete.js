export function deleteBook(id, books) {

    const confirmation = confirm("Tem certeza que deseja excluir este livro?")

    if (!confirmation) {
        return false
    }

    const bookIndex = books.findIndex(function (book) {
        return Number(book.id) === Number(id)
    })

    if (bookIndex === -1) {
        return false
    }

    books.splice(bookIndex, 1)

    localStorage.setItem("books", JSON.stringify(books))

    return true
}