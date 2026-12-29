export function createUser(userData, usuarios, saveUsers) {
    const userExists = usuarios.some(function (user) {
        return (
            user.email === userData.email ||
            user.cpf === userData.cpf
        )
    })

    if (userExists) {
        alert("Já existe um usuário com esse CPF ou e-mail!")
        return false
    }

    const newUser = {
        id: Date.now(),
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        cpf: userData.cpf,
        dateBirth: userData.dateBirth,
        local: userData.local
    }

    usuarios.push(newUser)

    saveUsers()

    return true
}
