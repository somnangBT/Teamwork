import bcrypt from 'bcryptjs';
import { AppDataSource } from './data-source';
import { Role, RoleType, User, Category, Service } from '../models';

export const seedDatabase = async () => {
  const roleRepo = AppDataSource.getRepository(Role);
  const userRepo = AppDataSource.getRepository(User);
  const categoryRepo = AppDataSource.getRepository(Category);
  const serviceRepo = AppDataSource.getRepository(Service);

  // 1. Seed Roles
  const roles = [RoleType.ADMIN, RoleType.SPECIALIST, RoleType.CUSTOMER];
  const roleMap: Record<string, Role> = {};

  for (const name of roles) {
    let role = await roleRepo.findOne({ where: { name } });
    if (!role) {
      role = roleRepo.create({ name, description: `${name} role` });
      role = await roleRepo.save(role);
    }
    roleMap[name] = role;
  }

  // 2. Seed Admin & Demo Customer Users
  const defaultAdmins = [
    { name: 'Salon Administrator', email: 'admin@salon.com', rawPassword: 'admin123' },
    { name: 'Tiki Salon Admin', email: 'admin@tikisalon.com', rawPassword: 'password123' },
  ];

  for (const a of defaultAdmins) {
    let admin = await userRepo.findOne({ where: { email: a.email } });
    if (!admin) {
      const password = await bcrypt.hash(a.rawPassword, 10);
      admin = userRepo.create({
        name: a.name,
        email: a.email,
        password,
        phone: '+855 12 345 678',
        roleId: roleMap[RoleType.ADMIN].id,
        role: roleMap[RoleType.ADMIN],
      });
      await userRepo.save(admin);
    }
  }

  const demoCustomerEmail = 'alisa.gitten2910@gmail.com';
  let demoCustomer = await userRepo.findOne({ where: { email: demoCustomerEmail } });
  if (!demoCustomer) {
    const password = await bcrypt.hash('password123', 10);
    demoCustomer = userRepo.create({
      name: 'Alisa Gitten',
      email: demoCustomerEmail,
      password,
      phone: '+4 079 355 05 86',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
      roleId: roleMap[RoleType.CUSTOMER].id,
      role: roleMap[RoleType.CUSTOMER],
    });
    await userRepo.save(demoCustomer);
  }

  // 3. Seed Specialists
  const defaultSpecialists = [
    {
      name: 'Elena Rostova',
      email: 'elena@salon.com',
      specialistRole: 'Creative Hair & Blowout Director',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    },
    {
      name: 'Sophia Laurent',
      email: 'sophia@salon.com',
      specialistRole: 'Botanical Head Spa & Facialist',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
    },
    {
      name: 'Marcus Vance',
      email: 'marcus@salon.com',
      specialistRole: 'Balayage & Color Specialist',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    },
    {
      name: 'Chloe Lin',
      email: 'chloe@salon.com',
      specialistRole: 'Nail Artistry & Lash Stylist',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    },
  ];

  const specialistUsers: User[] = [];
  for (const s of defaultSpecialists) {
    let spec = await userRepo.findOne({ where: { email: s.email } });
    if (!spec) {
      const password = await bcrypt.hash('specialist123', 10);
      spec = userRepo.create({
        name: s.name,
        email: s.email,
        password,
        phone: '+855 98 765 432',
        specialistRole: s.specialistRole,
        avatar: s.avatar,
        roleId: roleMap[RoleType.SPECIALIST].id,
        role: roleMap[RoleType.SPECIALIST],
      });
      spec = await userRepo.save(spec);
    }
    specialistUsers.push(spec);
  }

  // 4. Seed Categories
  const defaultCategories = [
    { name: 'Hair Styling', icon: '✂️', description: 'Cuts, blowouts, and styling' },
    { name: 'Head & Scalp Spa', icon: '🌿', description: 'Herbal and botanical treatments' },
    { name: 'Nails & Beauty', icon: '💅', description: 'Manicures, pedicures, and nail art' },
    { name: 'Facial & Skin', icon: '✨', description: 'Facial rejuvenation and masks' },
    { name: 'VIP Packages', icon: '👑', description: 'Full beauty luxury packages' },
  ];

  const categoryMap: Record<string, Category> = {};
  for (const cat of defaultCategories) {
    let category = await categoryRepo.findOne({ where: { name: cat.name } });
    if (!category) {
      category = categoryRepo.create(cat);
      category = await categoryRepo.save(category);
    }
    categoryMap[cat.name] = category;
  }

  // 5. Seed Services with relational Category & Specialists
  const serviceCount = await serviceRepo.count();
  if (serviceCount === 0) {
    const defaultServices = [
      {
        title: 'Signature Haircut & Silk Blowout',
        categoryName: 'Hair Styling',
        price: 55.0,
        duration: '60 mins',
        description: 'Layered haircut, botanical wash, argan mist, and bouncy blowout finish.',
        icon: '✂️',
        badge: 'POPULAR',
        specialists: [specialistUsers[0]],
      },
      {
        title: 'Herbal Botanical Head Spa & Steam',
        categoryName: 'Head & Scalp Spa',
        price: 65.0,
        duration: '50 mins',
        description: 'Japanese-inspired warm herbal mist rinse, scalp acupressure, and pore detox.',
        icon: '🌿',
        badge: 'TRENDING',
        specialists: [specialistUsers[1]],
      },
      {
        title: 'Gel Manicure & Botanical Nail Care',
        categoryName: 'Nails & Beauty',
        price: 32.0,
        duration: '45 mins',
        description: 'Cuticle refinement, nail shaping, sheer blush gel polish, and rosehip hand massage.',
        icon: '💅',
        badge: 'ESSENTIAL',
        specialists: [specialistUsers[3]],
      },
      {
        title: 'Radiance Botanical Facial Glow',
        categoryName: 'Facial & Skin',
        price: 75.0,
        duration: '60 mins',
        description: 'Enzyme exfoliation, lymphatic jade-roller sculpting, hyaluronic infusion, floral mask.',
        icon: '✨',
        badge: 'SIGNATURE',
        specialists: [specialistUsers[1]],
      },
      {
        title: 'VIP Bridal & Royal Spa Package',
        categoryName: 'VIP Packages',
        price: 125.0,
        duration: '90 mins',
        description: 'Comprehensive luxury package including hair styling, facial glow, and royal nail care.',
        icon: '👑',
        badge: 'VIP',
        specialists: [specialistUsers[0], specialistUsers[2]],
      },
    ];

    for (const svc of defaultServices) {
      const category = categoryMap[svc.categoryName];
      const newService = serviceRepo.create({
        title: svc.title,
        description: svc.description,
        price: svc.price,
        duration: svc.duration,
        icon: svc.icon,
        badge: svc.badge,
        categoryId: category.id,
        category,
        specialists: svc.specialists,
      });
      await serviceRepo.save(newService);
    }
  }

  console.log('✅ Default roles, users, categories, and services seeded successfully!');
};
