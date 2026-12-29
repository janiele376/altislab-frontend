
export function deletePublisher(id, publishers) {
    const books = JSON.parse(localStorage.getItem("books")) || []

    const publisherHasBooks = books.some(function (book) {
        return Number(book.publisherId) === Number(id)
    })

    if (publisherHasBooks) {
        alert("Não é possível excluir esta editora porque existem livros vinculados a ela!")
        return false
    }

    const confirmDelete = confirm("Tem certeza que deseja excluir esta editora?")

    if (!confirmDelete) {
        return false
    }

    const publisherIndex = publishers.findIndex(function (publisher) {
        return publisher.id === id
    })

    if (publisherIndex === -1) {
        return false
    }

    publishers.splice(publisherIndex, 1)

    localStorage.setItem("publishers", JSON.stringify(publishers))

    return true
}
