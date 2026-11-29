import { AppDataSource } from '../config/data-source';
import { User, RoleType } from '../models';

export class UserService {
  private userRepository = AppDataSource.getRepository(User);

  async getAllUsers(): Promise<User[]> {
    return await this.userRepository.find({
      relations: ['role'],
      order: { createdAt: 'DESC' },
    });
  }

  async getSpecialists(): Promise<User[]> {
    return await this.userRepository.find({
      where: {
        role: { name: RoleType.SPECIALIST },
        isActive: true,
      },
      relations: ['role', 'specialistServices'],
      order: { name: 'ASC' },
    });
  }

  async getUserById(id: number): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { id },
      relations: ['role', 'specialistServices', 'customerAppointments', 'specialistAppointments'],
    });
  }

  async updateUser(id: number, updateData: Partial<User>): Promise<User | null> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new Error('User not found');
    }

    Object.assign(user, updateData);
    return await this.userRepository.save(user);
  }

  async deleteUser(id: number): Promise<boolean> {
    const result = await this.userRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }
}
