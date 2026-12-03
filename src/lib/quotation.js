import { jsPDF } from "jspdf";
import { formatZAR } from "@/lib/format";

export function downloadQuotation(booking) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const navy = [7, 29, 48];
  const blue = [36, 155, 197];

  doc.setFillColor(...navy);
  doc.rect(0, 0, 595, 96, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("KIMOPAX", 40, 46);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(190, 214, 230);
  doc.text("Your future in safe hands", 40, 64);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("RENTAL QUOTATION", 395, 44);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(String(booking.reference || ""), 395, 62);
  doc.text(String(booking.start_date || ""), 395, 76);

  let y = 130;
  doc.setTextColor(...navy);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Machinery", 40, y);
  y += 16;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`${booking.machinery_name} — ${booking.supplier_name}`, 40, y);
  y += 14;
  doc.setTextColor(90, 100, 110);
  doc.text(`Rental of ${booking.hours} hours from ${booking.start_date} ${booking.start_time || ""}`, 40, y);
  y += 26;

  doc.setTextColor(...navy);
  doc.setFont("helvetica", "bold");
  doc.text("Delivery site", 40, y);
  y += 14;
  doc.setFont("helvetica", "normal");
  doc.setTextColor(90, 100, 110);
  const address = doc.splitTextToSize(String(booking.delivery_address || ""), 300);
  doc.text(address, 40, y);
  y += address.length * 12 + 4;
  doc.text(`Distance from depot: ${booking.distance_km} km`, 40, y);
  y += 12;
  doc.text(`Site contact: ${booking.contact_name} · ${booking.contact_phone}`, 40, y);

  y += 28;
  doc.setDrawColor(225, 230, 235);
  doc.line(40, y, 555, y);
  y += 22;

  const lines = [
    [`Machinery rental (${booking.hours} hours)`, formatZAR(booking.rental_subtotal)],
    ["Delivery", formatZAR(booking.delivery_cost)],
    ["Collection", formatZAR(booking.collection_cost)],
    ["Operator", formatZAR(booking.operator_cost)],
    ["Subtotal excl. VAT", formatZAR(booking.subtotal_excl_vat)],
    ["VAT at 15%", formatZAR(booking.vat_amount)],
  ];

  doc.setFontSize(10);
  lines.forEach(([label, value]) => {
    doc.setTextColor(90, 100, 110);
    doc.text(label, 40, y);
    doc.setTextColor(...navy);
    doc.text(value, 555, y, { align: "right" });
    y += 18;
  });

  y += 4;
  doc.setFillColor(...navy);
  doc.rect(40, y - 14, 515, 38, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Estimated total", 54, y + 9);
  doc.setFontSize(14);
  doc.text(formatZAR(booking.total), 541, y + 10, { align: "right" });

  y += 58;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(120, 130, 140);
  doc.text(
    doc.splitTextToSize(
      "This is an estimated quotation generated from the Kimopax marketplace. Rates, transport and availability are confirmed by the supplier before a machine is reserved. Distance and delivery are provisional routing estimates. Cancellation within 24 hours of dispatch may carry a transport charge.",
      515
    ),
    40,
    y
  );

  doc.setTextColor(...blue);
  doc.setFontSize(9);
  doc.text("kimopax.com", 40, 800);

  doc.save(`Kimopax-quotation-${booking.reference || booking.id}.pdf`);
}