import userModel from '../models/userModel.js';

export default class UserDAO {
    async getById(id) {
        return await userModel.findById(id);
    }
    async getByEmail(email) {
        return await userModel.findOne({ email });
    }
    async create(user) {
        return await userModel.create(user);
    }
    async updatePassword(email, newPassword) {
        return await userModel.updateOne({ email }, { password: newPassword });
    }
}