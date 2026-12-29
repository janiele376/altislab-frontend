export function openEditUser(id, usuarios, fields, modalEditUser, setEditingUserId) {
    const user = usuarios.find(function (user) {
        return user.id === id
    })

    if (!user) return

    setEditingUserId(user.id)

    fields.name.value = user.name
    fields.email.value = user.email
    fields.phone.value = user.phone
    fields.cpf.value = user.cpf
    fields.birth.value = user.dateBirth
    fields.address.value = user.local

    modalEditUser.showModal()
}

export function editUser(usuarios, editingUserId, fields, saveUsers) {
    const user = usuarios.find(function (user) {
        return user.id === editingUserId
    })

    if (!user) return false

    const userExists = usuarios.find(function (otherUser) {
        return (
            otherUser.email === fields.email.value ||
            otherUser.cpf === fields.cpf.value
        ) && otherUser.id !== editingUserId
    })

    if (userExists) {
        alert("Já existe outro usuário com esse CPF ou e-mail!")
        return false
    }

    user.name = fields.name.value
    user.email = fields.email.value
    user.phone = fields.phone.value
    user.cpf = fields.cpf.value
    user.dateBirth = fields.birth.value
    user.local = fields.address.value

    saveUsers()

    return true
}
