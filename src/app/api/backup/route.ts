import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import * as XLSX from "xlsx";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");
  const status = searchParams.get("status");
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // 1. Ambil semua data dari database
    const whereLoan: any = {};
    if (startDate) whereLoan.startDate = { ...(whereLoan.startDate || {}), gte: new Date(startDate) };
    if (endDate) whereLoan.startDate = { ...(whereLoan.startDate || {}), lte: new Date(endDate) };
    if (status) whereLoan.status = status;

    const wherePayment: any = {};
    if (startDate) wherePayment.paymentDate = { ...(wherePayment.paymentDate || {}), gte: new Date(startDate) };
    if (endDate) wherePayment.paymentDate = { ...(wherePayment.paymentDate || {}), lte: new Date(endDate) };
    if (status) wherePayment.loan = { status };

    const whereBorrower: any = {};
    if (startDate) whereBorrower.createdAt = { ...(whereBorrower.createdAt || {}), gte: new Date(startDate) };
    if (endDate) whereBorrower.createdAt = { ...(whereBorrower.createdAt || {}), lte: new Date(endDate) };

    const borrowers = await prisma.borrower.findMany({ where: whereBorrower });
    const loans = await prisma.loan.findMany({ where: whereLoan, include: { borrower: true } });
    const payments = await prisma.payment.findMany({ where: wherePayment, include: { loan: { include: { borrower: true } } } });

    // 2. Format data Nasabah
    const borrowerData = borrowers.map(b => ({
      ID: b.id,
      Nama: b.name,
      Telepon: b.phone,
      Alamat: b.address,
      Terdaftar: b.createdAt.toLocaleDateString('id-ID')
    }));

    // 3. Format data Pinjaman
    const loanData = loans.map(l => ({
      ID_Pinjaman: l.id,
      Sistem_Pinjaman: l.loanType === 'PERIODIC' ? 'Bunga Berkala' : 'Angsuran Tetap',
      Nama_Nasabah: l.borrower.name,
      Pokok_Pinjaman: l.amount,
      Jenis_Bunga: l.interestType === "PERCENTAGE" ? "Persentase (%)" : "Nominal (Rp)",
      Nilai_Bunga: l.interestValue,
      Frekuensi_Bayar: l.paymentFrequency === "DAILY" ? "Harian" : l.paymentFrequency === "WEEKLY" ? "Mingguan" : l.paymentFrequency === "MONTHLY" ? "Bulanan" : "Sekaligus",
      Durasi: l.loanType === 'PERIODIC' ? "-" : l.duration,
      Total_Awal: l.totalToPay,
      Sisa_Saldo: l.remainingBalance,
      Status: l.status,
      Tanggal_Mulai: l.startDate.toLocaleDateString('id-ID')
    }));

    // 4. Format data Setoran (Payments)
    const paymentData = payments.map(p => ({
      ID_Setoran: p.id,
      Nama_Nasabah: p.loan.borrower.name,
      Jenis_Setoran: p.paymentType === 'INTEREST' ? 'Bunga' : p.paymentType === 'PRINCIPAL' ? 'Pokok' : 'Angsuran',
      Jumlah_Setoran: p.amountPaid,
      Metode: p.paymentMethod,
      Tanggal_Setoran: p.paymentDate.toLocaleDateString('id-ID'),
      Referensi: p.referenceNumber || "-"
    }));

    // 5. Buat Workbook Excel
    const wb = XLSX.utils.book_new();

    // 6. Masukkan data ke masing-masing sheet
    const wsBorrowers = XLSX.utils.json_to_sheet(borrowerData);
    const wsLoans = XLSX.utils.json_to_sheet(loanData);
    const wsPayments = XLSX.utils.json_to_sheet(paymentData);

    XLSX.utils.book_append_sheet(wb, wsBorrowers, "Data Nasabah");
    XLSX.utils.book_append_sheet(wb, wsLoans, "Data Pinjaman");
    XLSX.utils.book_append_sheet(wb, wsPayments, "Riwayat Setoran");

    // 7. Konversi ke buffer
    const excelBuffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

    // 8. Kembalikan response sebagai file download
    return new NextResponse(excelBuffer, {
      status: 200,
      headers: {
        "Content-Disposition": `attachment; filename=Backup_KelolaKas_${new Date().toISOString().slice(0, 10)}.xlsx`,
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      },
    });

  } catch (error) {
    console.error("Backup failed:", error);
    return NextResponse.json({ error: "Gagal membuat backup data" }, { status: 500 });
  }
}
