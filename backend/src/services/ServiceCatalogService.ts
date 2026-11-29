import { AppDataSource } from '../config/data-source';
import { Service, Category, User } from '../models';
import { In } from 'typeorm';

export class ServiceCatalogService {
  private serviceRepository = AppDataSource.getRepository(Service);
  private categoryRepository = AppDataSource.getRepository(Category);
  private userRepository = AppDataSource.getRepository(User);

  async getAllServices(): Promise<Service[]> {
    return await this.serviceRepository.find({
      relations: ['category', 'specialists', 'reviews'],
      order: { id: 'ASC' },
    });
  }

  async getServiceById(id: number): Promise<Service | null> {
    return await this.serviceRepository.findOne({
      where: { id },
      relations: ['category', 'specialists', 'reviews', 'reviews.customer'],
    });
  }

  async getServicesByCategory(categoryId: number): Promise<Service[]> {
    return await this.serviceRepository.find({
      where: { categoryId },
      relations: ['category', 'specialists'],
    });
  }

  async createService(data: {
    title: string;
    description?: string;
    price: number;
    duration?: string;
    icon?: string;
    badge?: string;
    image?: string;
    status?: string;
    categoryId: number;
    specialistIds?: number[];
  }): Promise<Service> {
    const category = await this.categoryRepository.findOne({
      where: { id: data.categoryId },
    });
    if (!category) {
      throw new Error(`Category with ID ${data.categoryId} not found`);
    }

    let specialists: User[] = [];
    if (data.specialistIds && data.specialistIds.length > 0) {
      specialists = await this.userRepository.findBy({
        id: In(data.specialistIds),
      });
    }

    const service = this.serviceRepository.create({
      title: data.title,
      description: data.description,
      price: data.price,
      duration: data.duration || '60 mins',
      icon: data.icon,
      badge: data.badge,
      image: data.image,
      status: data.status || 'Active',
      categoryId: data.categoryId,
      category,
      specialists,
    });

    return await this.serviceRepository.save(service);
  }

  async updateService(
    id: number,
    data: Partial<Service> & { specialistIds?: number[] }
  ): Promise<Service | null> {
    const service = await this.serviceRepository.findOne({
      where: { id },
      relations: ['specialists'],
    });
    if (!service) {
      throw new Error(`Service with ID ${id} not found`);
    }

    if (data.specialistIds) {
      const specialists = await this.userRepository.findBy({
        id: In(data.specialistIds),
      });
      service.specialists = specialists;
    }

    Object.assign(service, data);
    return await this.serviceRepository.save(service);
  }

  async deleteService(id: number): Promise<boolean> {
    const result = await this.serviceRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }
}
