
export function openEditPublisher(
    id,
    publishers,
    inputName,
    inputCnpj,
    inputEmail,
    inputPhone,
    inputAddress,
    modalTitle,
    modalCreate
) {
    const publisher = publishers.find(function (publisher) {
        return publisher.id === id
    })

    if (!publisher) {
        return null
    }

    inputName.value = publisher.name
    inputCnpj.value = publisher.cnpj
    inputEmail.value = publisher.email
    inputPhone.value = publisher.phone
    inputAddress.value = publisher.address

    modalTitle.textContent = "Editar Editora"

    modalCreate.showModal()

    return publisher.id
}

export function editPublisher(publishers, editingPublisherId, publisherData) {
    const publisher = publishers.find(function (publisher) {
        return publisher.id === editingPublisherId
    })

    if (!publisher) {
        return false
    }

    const publisherExists = publishers.find(function (otherPublisher) {
        return (
            otherPublisher.cnpj === publisherData.cnpj ||
            otherPublisher.email === publisherData.email
        ) && otherPublisher.id !== editingPublisherId
    })

    if (publisherExists) {
        alert("Já existe outra editora com esse CNPJ ou e-mail!")
        return false
    }

    publisher.name = publisherData.name
    publisher.cnpj = publisherData.cnpj
    publisher.email = publisherData.email
    publisher.phone = publisherData.phone
    publisher.address = publisherData.address

    localStorage.setItem("publishers", JSON.stringify(publishers))

    const books = JSON.parse(localStorage.getItem("books")) || []

    books.forEach(function (book) {
        if (Number(book.publisherId) === Number(publisher.id)) {
            book.publisherName = publisher.name
        }
    })

    localStorage.setItem("books", JSON.stringify(books))

    return true
}
