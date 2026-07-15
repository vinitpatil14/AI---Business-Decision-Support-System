const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Clear existing data
  await prisma.auditLog.deleteMany({});
  await prisma.aILog.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.report.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.invoice.deleteMany({});
  await prisma.saleItem.deleteMany({});
  await prisma.sale.deleteMany({});
  await prisma.expense.deleteMany({});
  await prisma.inventory.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.supplier.deleteMany({});
  await prisma.employee.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.customer.deleteMany({});

  // 2. Create Users & Employees
  const adminPassword = await bcrypt.hash('admin123', 10);
  const managerPassword = await bcrypt.hash('manager123', 10);
  const staffPassword = await bcrypt.hash('staff123', 10);

  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@bdss.com',
      passwordHash: adminPassword,
      role: 'ADMIN',
    },
  });

  const managerUser = await prisma.user.create({
    data: {
      email: 'manager@bdss.com',
      passwordHash: managerPassword,
      role: 'MANAGER',
    },
  });

  const staffUser = await prisma.user.create({
    data: {
      email: 'staff@bdss.com',
      passwordHash: staffPassword,
      role: 'STAFF',
    },
  });

  await prisma.employee.createMany({
    data: [
      {
        userId: adminUser.id,
        name: 'John Doe',
        email: 'admin@bdss.com',
        phone: '+1 (555) 111-2222',
        position: 'General Manager',
        salary: 95000,
        status: 'Active',
      },
      {
        userId: managerUser.id,
        name: 'Sarah Smith',
        email: 'manager@bdss.com',
        phone: '+1 (555) 333-4444',
        position: 'Operations Lead',
        salary: 72000,
        status: 'Active',
      },
      {
        userId: staffUser.id,
        name: 'David Jones',
        email: 'staff@bdss.com',
        phone: '+1 (555) 555-6666',
        position: 'Sales Representative',
        salary: 48000,
        status: 'Active',
      },
    ],
  });

  // 3. Create Customers
  const customerAcme = await prisma.customer.create({
    data: {
      name: 'Acme Corporation',
      email: 'procurement@acme.com',
      phone: '+1 (555) 999-0000',
      address: '123 Industrial Parkway, Suite A, Metropolis',
    },
  });

  const customerJane = await prisma.customer.create({
    data: {
      name: 'Jane Doe',
      email: 'jane.doe@personal.com',
      phone: '+1 (555) 888-7777',
      address: '456 Maple Street, Greenfield',
    },
  });

  const customerNexus = await prisma.customer.create({
    data: {
      name: 'Nexus Retail Inc.',
      email: 'billing@nexusretail.com',
      phone: '+1 (555) 777-6666',
      address: '789 Commercial Ave, Ridgefield',
    },
  });

  // 4. Create Categories
  const catElectronics = await prisma.category.create({
    data: { name: 'Electronics', description: 'Tech gadgets, hardware, and accessories' },
  });
  const catOffice = await prisma.category.create({
    data: { name: 'Office Supplies', description: 'Stationery, binders, organizers' },
  });
  const catFurniture = await prisma.category.create({
    data: { name: 'Furniture', description: 'Desks, ergonomic chairs, cabinets' },
  });

  // 5. Create Suppliers
  const supTech = await prisma.supplier.create({
    data: {
      name: 'TechDistributors Inc.',
      contactPerson: 'Alex Mercer',
      email: 'sales@techdist.com',
      phone: '+1 (555) 606-7070',
      address: '10 Silicon Valley Blvd, San Jose, CA',
    },
  });

  const supOffice = await prisma.supplier.create({
    data: {
      name: 'Global Office Goods',
      contactPerson: 'Emma Watson',
      email: 'bulk@globaloffice.com',
      phone: '+1 (555) 404-5050',
      address: '400 Paper Street, Scranton, PA',
    },
  });

  const supFurniture = await prisma.supplier.create({
    data: {
      name: 'Luxe Furniture Ltd.',
      contactPerson: 'Hans Gruber',
      email: 'custom@luxefurniture.de',
      phone: '+49 (89) 123-4567',
      address: '12 Berlin Str, Munich, Germany',
    },
  });

  // 6. Create Products and Inventory
  const prodLaptop = await prisma.product.create({
    data: {
      name: 'Titan Pro 15 Laptop',
      sku: 'PROD-LAPTOP-01',
      description: 'High performance business laptop with 16GB RAM and 512GB SSD',
      price: 1200.00,
      cost: 800.00,
      categoryId: catElectronics.id,
      supplierId: supTech.id,
      inventory: {
        create: {
          quantity: 28,
          minStockLevel: 10,
          maxStockLevel: 50,
          location: 'Aisle 3 - Shelf A',
        },
      },
    },
  });

  const prodPhone = await prisma.product.create({
    data: {
      name: 'AeroMax 5G Smartphone',
      sku: 'PROD-PHONE-02',
      description: 'Unlocked Android smartphone with triple-lens camera',
      price: 650.00,
      cost: 420.00,
      categoryId: catElectronics.id,
      supplierId: supTech.id,
      inventory: {
        create: {
          quantity: 42,
          minStockLevel: 15,
          maxStockLevel: 100,
          location: 'Aisle 3 - Shelf B',
        },
      },
    },
  });

  const prodChair = await prisma.product.create({
    data: {
      name: 'Ergonomic Mesh Chair',
      sku: 'PROD-CHAIR-03',
      description: 'Adjustable lumbar support ergonomic office chair with armrests',
      price: 249.99,
      cost: 130.00,
      categoryId: catFurniture.id,
      supplierId: supFurniture.id,
      inventory: {
        create: {
          quantity: 6, // Low stock relative to minStockLevel (10)
          minStockLevel: 10,
          maxStockLevel: 40,
          location: 'Bulky Goods Area - Row 1',
        },
      },
    },
  });

  const prodDesk = await prisma.product.create({
    data: {
      name: 'Executive Mahogany Desk',
      sku: 'PROD-DESK-04',
      description: 'Solid mahogany desk with 5 soft-close drawers',
      price: 899.00,
      cost: 500.00,
      categoryId: catFurniture.id,
      supplierId: supFurniture.id,
      inventory: {
        create: {
          quantity: 12,
          minStockLevel: 5,
          maxStockLevel: 20,
          location: 'Bulky Goods Area - Row 2',
        },
      },
    },
  });

  const prodNotebook = await prisma.product.create({
    data: {
      name: 'A5 Classic Dotted Journal',
      sku: 'PROD-NOTE-05',
      description: 'Premium 120gsm paper dotted notebook with elastic band',
      price: 15.99,
      cost: 5.50,
      categoryId: catOffice.id,
      supplierId: supOffice.id,
      inventory: {
        create: {
          quantity: 140,
          minStockLevel: 30,
          maxStockLevel: 300,
          location: 'Aisle 1 - Shelf D',
        },
      },
    },
  });

  // 7. Create Expenses
  const expenses = [
    { category: 'Rent', amount: 2500.00, description: 'Monthly main office lease payment', date: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000), status: 'APPROVED' },
    { category: 'Utilities', amount: 480.50, description: 'Electricity & Water bill for building', date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), status: 'APPROVED' },
    { category: 'Marketing', amount: 1500.00, description: 'Google Ads & Social Media marketing campaign', date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), status: 'APPROVED' },
    { category: 'Salaries', amount: 5000.00, description: 'Part-time contractor payments', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), status: 'APPROVED' },
    { category: 'Utilities', amount: 120.00, description: 'High-speed internet package', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), status: 'APPROVED' },
    { category: 'Inventory', amount: 3900.00, description: 'Supplier restock order from Luxe Furniture', date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000), status: 'APPROVED' },
    { category: 'Marketing', amount: 4200.00, description: 'Promotional Billboard Campaign (Anomaly spike)', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), status: 'PENDING' },
  ];

  for (const exp of expenses) {
    await prisma.expense.create({ data: exp });
  }

  // 8. Create Sales & Invoices & Payments (to simulate rich weekly sales trends)
  const salesData = [
    // Week 1 (around 28 days ago)
    {
      customerId: customerAcme.id,
      userId: staffUser.id,
      totalAmount: 12000.00,
      tax: 960.00,
      discount: 200.00,
      paymentStatus: 'PAID',
      items: [{ productId: prodLaptop.id, quantity: 10, unitPrice: 1200.00 }],
      daysAgo: 28,
    },
    // Week 2 (around 21 days ago)
    {
      customerId: customerJane.id,
      userId: staffUser.id,
      totalAmount: 1149.98,
      tax: 92.00,
      discount: 0.00,
      paymentStatus: 'PAID',
      items: [
        { productId: prodPhone.id, quantity: 1, unitPrice: 650.00 },
        { productId: prodChair.id, quantity: 2, unitPrice: 249.99 },
      ],
      daysAgo: 21,
    },
    {
      customerId: customerNexus.id,
      userId: managerUser.id,
      totalAmount: 4396.00,
      tax: 351.68,
      discount: 100.00,
      paymentStatus: 'PAID',
      items: [
        { productId: prodDesk.id, quantity: 4, unitPrice: 899.00 },
        { productId: prodNotebook.id, quantity: 50, unitPrice: 15.99 },
      ],
      daysAgo: 19,
    },
    // Week 3 (around 14 days ago)
    {
      customerId: customerAcme.id,
      userId: staffUser.id,
      totalAmount: 6000.00,
      tax: 480.00,
      discount: 0.00,
      paymentStatus: 'PAID',
      items: [{ productId: prodLaptop.id, quantity: 5, unitPrice: 1200.00 }],
      daysAgo: 14,
    },
    {
      customerId: customerJane.id,
      userId: staffUser.id,
      totalAmount: 249.99,
      tax: 20.00,
      discount: 0.00,
      paymentStatus: 'PARTIAL',
      items: [{ productId: prodChair.id, quantity: 1, unitPrice: 249.99 }],
      daysAgo: 11,
      partialPaidAmount: 100.00,
    },
    // Week 4 (recent 1-7 days ago)
    {
      customerId: customerNexus.id,
      userId: staffUser.id,
      totalAmount: 9750.00,
      tax: 780.00,
      discount: 150.00,
      paymentStatus: 'PAID',
      items: [{ productId: prodPhone.id, quantity: 15, unitPrice: 650.00 }],
      daysAgo: 5,
    },
    {
      customerId: customerAcme.id,
      userId: staffUser.id,
      totalAmount: 1798.00,
      tax: 143.84,
      discount: 0.00,
      paymentStatus: 'UNPAID',
      items: [{ productId: prodDesk.id, quantity: 2, unitPrice: 899.00 }],
      daysAgo: 2,
    },
  ];

  for (const s of salesData) {
    const saleDate = new Date(Date.now() - s.daysAgo * 24 * 60 * 60 * 1000);
    const sale = await prisma.sale.create({
      data: {
        customerId: s.customerId,
        userId: s.userId,
        totalAmount: s.totalAmount,
        tax: s.tax,
        discount: s.discount,
        paymentStatus: s.paymentStatus,
        createdAt: saleDate,
        updatedAt: saleDate,
        items: {
          create: s.items.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
          })),
        },
      },
    });

    const dueDate = new Date(saleDate);
    dueDate.setDate(dueDate.getDate() + 14); // Due in 14 days

    const invoiceStatus = s.paymentStatus === 'PAID' ? 'PAID' : (s.paymentStatus === 'PARTIAL' ? 'SENT' : 'SENT');

    const invoice = await prisma.invoice.create({
      data: {
        saleId: sale.id,
        invoiceNumber: `INV-${String(sale.id).padStart(5, '0')}`,
        status: invoiceStatus,
        dueDate: dueDate,
        createdAt: saleDate,
        updatedAt: saleDate,
      },
    });

    if (s.paymentStatus === 'PAID') {
      await prisma.payment.create({
        data: {
          invoiceId: invoice.id,
          amount: s.totalAmount + s.tax - s.discount,
          paymentMethod: 'Bank Transfer',
          transactionRef: `TXN-${Math.floor(Math.random() * 900000) + 100000}`,
          createdAt: saleDate,
        },
      });
    } else if (s.paymentStatus === 'PARTIAL' && s.partialPaidAmount) {
      await prisma.payment.create({
        data: {
          invoiceId: invoice.id,
          amount: s.partialPaidAmount,
          paymentMethod: 'UPI',
          transactionRef: `TXN-${Math.floor(Math.random() * 900000) + 100000}`,
          createdAt: saleDate,
        },
      });
    }
  }

  // 9. Create Notifications
  await prisma.notification.createMany({
    data: [
      {
        message: 'Product "Ergonomic Mesh Chair" (PROD-CHAIR-03) has dropped below minimum stock level. Current stock: 6, Minimum: 10.',
        type: 'Low Stock',
        isRead: false,
      },
      {
        message: 'A high value expense (Marketing: $4200.00) is pending approval.',
        type: 'High Expense',
        isRead: false,
      },
      {
        message: 'Database backup succeeded automatically.',
        type: 'System',
        isRead: true,
      },
    ],
  });

  console.log('Seeding finished successfully.');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
