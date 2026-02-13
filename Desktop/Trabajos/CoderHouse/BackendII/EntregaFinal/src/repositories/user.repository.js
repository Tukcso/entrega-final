import UserDAO from '../dao/user.dao.js';
import UserDTO from '../dto/user.dto.js';

const userDao = new UserDAO();

export default class UserRepository {
    async getUserByEmail(email) {
        return await userDao.getByEmail(email);
    }
    async createUser(user) {
        return await userDao.create(user);
    }
    async updatePassword(email, newPassword) {
        return await userDao.updatePassword(email, newPassword);
    }
    getCurrentUser(user) {
        // Devuelve el usuario filtrado por el DTO para no enviar la contraseña
        return new UserDTO(user);
    }
}