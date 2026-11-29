import { Request, Response } from 'express';
import { ServiceCatalogService } from '../services/ServiceCatalogService';

const serviceCatalogService = new ServiceCatalogService();

export class ServiceController {
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const { categoryId } = req.query;
      let services;
      if (categoryId) {
        services = await serviceCatalogService.getServicesByCategory(Number(categoryId));
      } else {
        services = await serviceCatalogService.getAllServices();
      }
      res.status(200).json({ success: true, data: services });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const service = await serviceCatalogService.getServiceById(id);
      if (!service) {
        res.status(404).json({ success: false, message: 'Service not found' });
        return;
      }
      res.status(200).json({ success: true, data: service });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async create(req: Request, res: Response): Promise<void> {
    try {
      const {
        title,
        description,
        price,
        duration,
        icon,
        badge,
        image,
        categoryId,
        specialistIds,
      } = req.body;

      if (!title || price === undefined || !categoryId) {
        res.status(400).json({
          success: false,
          message: 'Title, price, and categoryId are required fields',
        });
        return;
      }

      const service = await serviceCatalogService.createService({
        title,
        description,
        price: Number(price),
        duration,
        icon,
        badge,
        image,
        categoryId: Number(categoryId),
        specialistIds,
      });

      res.status(201).json({
        success: true,
        message: 'Service created successfully',
        data: service,
      });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async update(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const updated = await serviceCatalogService.updateService(id, req.body);
      res.status(200).json({
        success: true,
        message: 'Service updated successfully',
        data: updated,
      });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async delete(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const deleted = await serviceCatalogService.deleteService(id);
      if (!deleted) {
        res.status(404).json({ success: false, message: 'Service not found' });
        return;
      }
      res.status(200).json({ success: true, message: 'Service deleted successfully' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
