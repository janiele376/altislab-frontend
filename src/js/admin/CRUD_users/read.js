export function showUsers(userList, usersList, currentPage, itemsPerPage, currentPageText, totalPagesText, openEditUser, deleteUser) {
    usersList.innerHTML = ""

    let totalPages = Math.ceil(userList.length / itemsPerPage)

    if (totalPages === 0) {
        totalPages = 1
    }

    if (currentPage > totalPages) {
        currentPage = totalPages
    }

    let start = (currentPage - 1) * itemsPerPage
    let end = start + itemsPerPage

    const usersPage = userList.slice(start, end)

    usersPage.forEach(function (user) {
        let userRow = document.createElement("div")
        userRow.classList.add("container-table")

        let id = document.createElement("p")
        id.textContent = user.id

        let name = document.createElement("p")
        name.textContent = user.name

        let cpf = document.createElement("p")
        cpf.textContent = user.cpf

        let birth = document.createElement("p")
        birth.textContent = user.dateBirth

        let address = document.createElement("p")
        address.textContent = user.local

        let actions = document.createElement("div")
        actions.classList.add("container-btns")

        let btnEdit = document.createElement("button")
        btnEdit.classList.add("btn-edit-user")

        let imgEdit = document.createElement("img")
        imgEdit.src = "../../imgs/edit.svg"
        imgEdit.alt = "Edit user"

        btnEdit.appendChild(imgEdit)

        btnEdit.addEventListener("click", function () {
            openEditUser(user.id)
        })

        let btnDelete = document.createElement("button")
        btnDelete.classList.add("btn-delete-user")

        let imgDelete = document.createElement("img")
        imgDelete.src = "../../imgs/delete.svg"
        imgDelete.alt = "Delete user"

        btnDelete.appendChild(imgDelete)

        btnDelete.addEventListener("click", function () {
            deleteUser(user.id)
        })

        actions.appendChild(btnEdit)
        actions.appendChild(btnDelete)

        userRow.appendChild(id)
        userRow.appendChild(name)
        userRow.appendChild(cpf)
        userRow.appendChild(birth)
        userRow.appendChild(address)
        userRow.appendChild(actions)

        usersList.appendChild(userRow)
    })

    currentPageText.textContent = currentPage
    totalPagesText.textContent = totalPages

    return currentPage
}

export function filterUsers(usuarios, search) {
    search = search.toLowerCase()

    return usuarios.filter(function (user) {
        return String(user.id).toLowerCase().includes(search) ||
            user.name.toLowerCase().includes(search) ||
            user.cpf.toLowerCase().includes(search) ||
            user.email.toLowerCase().includes(search) ||
            user.phone.toLowerCase().includes(search) ||
            user.local.toLowerCase().includes(search)
    })
}
