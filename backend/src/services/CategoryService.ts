import { AppDataSource } from '../config/data-source';
import { Category } from '../models';

export class CategoryService {
  private categoryRepository = AppDataSource.getRepository(Category);

  async getAllCategories(): Promise<Category[]> {
    return await this.categoryRepository.find({
      relations: ['services'],
      order: { name: 'ASC' },
    });
  }

  async getCategoryById(id: number): Promise<Category | null> {
    return await this.categoryRepository.findOne({
      where: { id },
      relations: ['services'],
    });
  }

  async createCategory(data: Partial<Category>): Promise<Category> {
    const category = this.categoryRepository.create(data);
    return await this.categoryRepository.save(category);
  }

  async updateCategory(id: number, data: Partial<Category>): Promise<Category | null> {
    const category = await this.categoryRepository.findOne({ where: { id } });
    if (!category) {
      throw new Error('Category not found');
    }
    Object.assign(category, data);
    return await this.categoryRepository.save(category);
  }

  async deleteCategory(id: number): Promise<boolean> {
    const result = await this.categoryRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }
}
