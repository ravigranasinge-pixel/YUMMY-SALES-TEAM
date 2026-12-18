import type { EmployeeItem, PriceTier, ProductItem } from '../data/seedData';
import type { StaffAccount } from './portalStore';

export function getTierRate(product: ProductItem, tier: PriceTier): number {
  switch (tier) {
    case 'CNF':
      return product.cnfRate;
    case 'SS':
      return product.ssRate;
    case 'DIST':
      return product.distRate;
    case 'RET':
    default:
      return product.retRate;
  }
}

export function getTierLabel(tier: PriceTier): string {
  switch (tier) {
    case 'CNF':
      return 'C&F Agency';
    case 'SS':
      return 'Super Stockiest (SS)';
    case 'DIST':
      return 'Distributor';
    case 'RET':
    default:
      return 'Retailer';
  }
}

export function getSubordinateEmployees(
  employees: EmployeeItem[],
  activeStaff: StaffAccount | null,
  isAdmin: boolean,
): EmployeeItem[] {
  if (isAdmin) return employees;
  if (!activeStaff) return [];

  const cleanMobile = activeStaff.mobile.replace(/\D/g, '').slice(-10);
  const self = employees.find((e) => e.mobile.replace(/\D/g, '').slice(-10) === cleanMobile);

  if (!self) {
    return [
      {
        id: activeStaff.id,
        code: activeStaff.id.toUpperCase().slice(0, 10),
        name: activeStaff.name,
        role: activeStaff.role === 'Partner' ? 'SR' : activeStaff.role,
        status: activeStaff.status || 'Active',
        zone: activeStaff.zone,
        mobile: activeStaff.mobile,
        email: activeStaff.email,
        homeAddress: activeStaff.zone,
        healthStatus: 'Fit • Active',
        attendanceDays: 22,
        totalDays: 26,
        leaveDays: 1,
        monthlyTarget: 250000,
        totalSales: 185000,
        outstandingAmount: 18000,
        newAppointments: 2,
        ordersCount: 42,
        visitsCount: 38,
        claimsAmount: 1200,
        avatar: activeStaff.photoUrl || './images/avatar_rohan.png',
      },
    ];
  }

  const result = new Map<string, EmployeeItem>();
  result.set(self.code, self);
  const queue = [self.code];

  while (queue.length > 0) {
    const mgrCode = queue.shift()!;
    for (const emp of employees) {
      if (emp.managerCode === mgrCode && !result.has(emp.code)) {
        result.set(emp.code, emp);
        queue.push(emp.code);
      }
    }
  }
  return Array.from(result.values());
}

/** Downloads an Admin-synced Printable HTML/PDF Price List reflecting live edited prices */
export function downloadAdminSyncedPriceListPdf(
  products: ProductItem[],
  selectedTier: PriceTier | 'ALL' = 'ALL',
) {
  const today = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const rowsHtml = products
    .map((p) => {
      const pcs = Math.max(1, p.pcsPerBox || 1);
      const tierCells =
        selectedTier === 'ALL'
          ? `
            <td>₹${p.cnfRate.toFixed(2)}<br/><small>₹${(p.cnfRate / pcs).toFixed(2)}/pc</small></td>
            <td>₹${p.ssRate.toFixed(2)}<br/><small>₹${(p.ssRate / pcs).toFixed(2)}/pc</small></td>
            <td>₹${p.distRate.toFixed(2)}<br/><small>₹${(p.distRate / pcs).toFixed(2)}/pc</small></td>
            <td>₹${p.retRate.toFixed(2)}<br/><small>₹${(p.retRate / pcs).toFixed(2)}/pc</small></td>
          `
          : `<td>₹${getTierRate(p, selectedTier).toFixed(2)}<br/><small>₹${(getTierRate(p, selectedTier) / pcs).toFixed(2)}/pc</small></td>`;

      return `
        <tr>
          <td><strong>${p.skuCode}</strong></td>
          <td>${p.name}<br/><small style="color:#666">${p.cat} • ${p.weight} • ${p.boxSize}</small></td>
          <td>₹${p.mrpPerPiece}/pc</td>
          <td>₹${p.mrp.toFixed(0)}</td>
          <td>${p.gst}%</td>
          ${tierCells}
        </tr>
      `;
    })
    .join('');

  const tierHeaders =
    selectedTier === 'ALL'
      ? '<th>C&F Box / Pc</th><th>SS Box / Pc</th><th>Dist. Box / Pc</th><th>Ret. Box / Pc</th>'
      : `<th>${getTierLabel(selectedTier)} Rate (Box / Pc)</th>`;

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Yummy Foods Official Price List - ${today}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 24px; color: #1b1815; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #D97706; padding-bottom: 12px; margin-bottom: 18px; }
    h1 { margin: 0; font-size: 20px; color: #7C2D12; }
    p { margin: 2px 0; font-size: 12px; color: #555; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th, td { border: 1px solid #d4d4d8; padding: 6px 8px; text-align: left; }
    th { background: #1e293b; color: #fff; }
    tr:nth-child(even) { background: #fffbeb; }
    @media print { .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>YUMMY FOODS — OFFICIAL MASTER PRICE LIST</h1>
      <p>Ready Mix | Ready To Cook | Noodles | Spices & Pickles • Plot No 47/64, MIDC, Satara</p>
      <p>Website: www.yummybazar.in • Email: contact@yummybazar.in • Synced as on: ${today}</p>
    </div>
    <button class="no-print" onclick="window.print()" style="padding:8px 14px;background:#D97706;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;">Print / Save as PDF</button>
  </div>
  <table>
    <thead>
      <tr>
        <th>SKU Code</th>
        <th>Product & Pack Specs</th>
        <th>MRP / Pc</th>
        <th>MRP / Box</th>
        <th>GST</th>
        ${tierHeaders}
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
</body>
</html>`;

  const w = window.open('', '_blank', 'width=1024,height=760');
  if (w) {
    w.document.open();
    w.document.write(html);
    w.document.close();
    setTimeout(() => w.print(), 350);
    return;
  }

  // Fallback for embedded WebView where popup is blocked
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `YummyFoods-PriceList-${new Date().toISOString().slice(0, 10)}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** Downloads scoped Sales Hierarchy report as an Excel-readable .xls file */
export function downloadScopedHierarchyExcel(
  employees: EmployeeItem[],
  activeStaff: StaffAccount | null,
  isAdmin: boolean,
) {
  const scoped = getSubordinateEmployees(employees, activeStaff, isAdmin);
  const reportDate = new Date().toISOString().slice(0, 10);

  const tableRows = scoped
    .map((e) => {
      const pendingTarget = Math.max(0, e.monthlyTarget - e.totalSales);
      return `<tr>
        <td>${e.code}</td>
        <td>${e.name}</td>
        <td>${e.role}</td>
        <td>${e.zone}</td>
        <td>${reportDate}</td>
        <td>${e.totalSales}</td>
        <td>${e.outstandingAmount || 0}</td>
        <td>${e.newAppointments || 0}</td>
        <td>${e.monthlyTarget}</td>
        <td>${pendingTarget}</td>
        <td>${e.status || 'Active'}</td>
      </tr>`;
    })
    .join('');

  const excelHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8" /></head>
<body>
<table>
  <thead>
    <tr>
      <th>Code</th>
      <th>Staff Name</th>
      <th>Designation</th>
      <th>Zone / Territory</th>
      <th>Date</th>
      <th>Total Sale (INR)</th>
      <th>Total Outstanding (INR)</th>
      <th>New Appointments</th>
      <th>Target as on Date (INR)</th>
      <th>Pending Target (INR)</th>
      <th>Status</th>
    </tr>
  </thead>
  <tbody>${tableRows}</tbody>
</table>
</body>
</html>`;

  const blob = new Blob([excelHtml], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const tag = (activeStaff?.name || 'Admin').replace(/\s+/g, '_');
  a.href = url;
  a.download = `YummyFoods_Sales_Team_${tag}_${reportDate}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
